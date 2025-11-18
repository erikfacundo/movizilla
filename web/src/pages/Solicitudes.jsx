import { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import SearchBar from '../components/SearchBar';
import { exportToCSV } from '../utils/exportData';

const Solicitudes = () => {
  const [solicitudes, setSolicitudes] = useState([]);
  const [solicitudesFiltradas, setSolicitudesFiltradas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('');

  useEffect(() => {
    loadSolicitudes();
  }, []);

  // Filtrar solicitudes
  useEffect(() => {
    let filtered = solicitudes;

    // Filtro por búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (sol) =>
          sol.empleado_nombre?.toLowerCase().includes(searchLower) ||
          sol.empleado_email?.toLowerCase().includes(searchLower) ||
          sol.origen?.toLowerCase().includes(searchLower) ||
          sol.destino?.toLowerCase().includes(searchLower) ||
          sol.motivo?.toLowerCase().includes(searchLower)
      );
    }

    // Filtro por estado
    if (filterEstado) {
      filtered = filtered.filter((sol) => sol.estado === filterEstado);
    }

    setSolicitudesFiltradas(filtered);
  }, [solicitudes, searchTerm, filterEstado]);

  const loadSolicitudes = async () => {
    try {
      const solicitudesSnap = await getDocs(collection(db, 'solicitudes'));
      const solicitudesList = [];

      for (const solDoc of solicitudesSnap.docs) {
        const data = solDoc.data();
        const userDoc = await getDoc(doc(db, 'users', data.empleado_id));
        const userData = userDoc.exists() ? userDoc.data() : {};
        solicitudesList.push({
          id: solDoc.id,
          ...data,
          empleado_nombre: `${userData.nombre || ''} ${userData.apellido || ''}`.trim(),
          empleado_email: userData.email || '',
        });
      }

      // Ordenar por fecha más reciente
      solicitudesList.sort((a, b) => {
        const fechaA = a.fecha_creado?.toDate?.() || new Date(0);
        const fechaB = b.fecha_creado?.toDate?.() || new Date(0);
        return fechaB - fechaA;
      });

      setSolicitudes(solicitudesList);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    }
  };

  const handleUpdateEstado = async (id, nuevoEstado) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'solicitudes', id), { estado: nuevoEstado });
      await loadSolicitudes();
    } catch (error) {
      console.error('Error actualizando solicitud:', error);
      alert('Error al actualizar solicitud');
    } finally {
      setLoading(false);
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800';
      case 'aprobado':
        return 'bg-green-100 text-green-800';
      case 'rechazado':
        return 'bg-red-100 text-red-800';
      case 'asignado':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleExport = () => {
    const dataToExport = solicitudesFiltradas.map((sol) => ({
      Empleado: sol.empleado_nombre,
      Email: sol.empleado_email,
      Origen: sol.origen,
      Destino: sol.destino,
      Motivo: sol.motivo,
      Estado: sol.estado,
      Fecha: sol.fecha_creado?.toDate?.()?.toLocaleDateString() || 'N/A',
    }));
    exportToCSV(dataToExport, 'solicitudes');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Solicitudes de Viaje</h1>
        {solicitudesFiltradas.length > 0 && (
          <button
            onClick={handleExport}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
          >
            <span>📥</span>
            <span>Exportar CSV</span>
          </button>
        )}
      </div>

      {/* Búsqueda y Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SearchBar
            placeholder="Buscar por empleado, origen, destino o motivo..."
            value={searchTerm}
            onChange={setSearchTerm}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filtrar por Estado
            </label>
            <select
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="aprobado">Aprobado</option>
              <option value="rechazado">Rechazado</option>
              <option value="asignado">Asignado</option>
            </select>
          </div>
        </div>
        {solicitudesFiltradas.length !== solicitudes.length && (
          <p className="mt-2 text-sm text-gray-600">
            Mostrando {solicitudesFiltradas.length} de {solicitudes.length} solicitudes
          </p>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Empleado</th>
              <th className="px-4 py-3 text-left">Origen</th>
              <th className="px-4 py-3 text-left">Destino</th>
              <th className="px-4 py-3 text-left">Motivo</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {solicitudesFiltradas.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                  {searchTerm || filterEstado
                    ? 'No se encontraron solicitudes con los filtros aplicados'
                    : 'No hay solicitudes registradas'}
                </td>
              </tr>
            ) : (
              solicitudesFiltradas.map((solicitud) => (
              <tr key={solicitud.id} className="border-t">
                <td className="px-4 py-3">
                  <div>
                    <div className="font-medium">{solicitud.empleado_nombre}</div>
                    <div className="text-sm text-gray-500">{solicitud.empleado_email}</div>
                  </div>
                </td>
                <td className="px-4 py-3">{solicitud.origen}</td>
                <td className="px-4 py-3">{solicitud.destino}</td>
                <td className="px-4 py-3">{solicitud.motivo}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${getEstadoColor(solicitud.estado)}`}>
                    {solicitud.estado}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {solicitud.fecha_creado?.toDate?.()?.toLocaleDateString() || 'N/A'}
                </td>
                <td className="px-4 py-3">
                  {solicitud.estado === 'pendiente' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleUpdateEstado(solicitud.id, 'aprobado')}
                        disabled={loading}
                        className="text-green-600 hover:text-green-800 text-sm"
                      >
                        Aprobar
                      </button>
                      <button
                        onClick={() => handleUpdateEstado(solicitud.id, 'rechazado')}
                        disabled={loading}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Rechazar
                      </button>
                    </div>
                  )}
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Solicitudes;

