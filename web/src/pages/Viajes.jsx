import { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import SearchBar from '../components/SearchBar';
import { exportToCSV } from '../utils/exportData';

const Viajes = () => {
  const [viajes, setViajes] = useState([]);
  const [viajesFiltrados, setViajesFiltrados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('');

  useEffect(() => {
    loadViajes();
  }, []);

  // Filtrar viajes
  useEffect(() => {
    let filtered = viajes;

    // Filtro por búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.empleado_nombre?.toLowerCase().includes(searchLower) ||
          v.conductor_nombre?.toLowerCase().includes(searchLower) ||
          v.vehiculo_info?.toLowerCase().includes(searchLower) ||
          v.origen?.toLowerCase().includes(searchLower) ||
          v.destino?.toLowerCase().includes(searchLower)
      );
    }

    // Filtro por estado
    if (filterEstado) {
      filtered = filtered.filter((v) => v.estado === filterEstado);
    }

    setViajesFiltrados(filtered);
  }, [viajes, searchTerm, filterEstado]);

  const loadViajes = async () => {
    setLoading(true);
    try {
      const viajesSnap = await getDocs(collection(db, 'viajes'));
      const viajesList = [];

      for (const viajeDoc of viajesSnap.docs) {
        const data = viajeDoc.data();
        
        // Obtener datos de la solicitud
        const solicitudDoc = await getDoc(doc(db, 'solicitudes', data.solicitud_id));
        const solicitudData = solicitudDoc.exists() ? solicitudDoc.data() : {};
        
        // Obtener datos del empleado
        const empleadoDoc = await getDoc(doc(db, 'users', solicitudData.empleado_id));
        const empleadoData = empleadoDoc.exists() ? empleadoDoc.data() : {};
        
        // Obtener datos del conductor
        const conductorDoc = await getDoc(doc(db, 'users', data.conductor_id));
        const conductorData = conductorDoc.exists() ? conductorDoc.data() : {};
        
        // Obtener datos del vehículo
        const vehiculoDoc = await getDoc(doc(db, 'vehiculos', data.vehiculo_id));
        const vehiculoData = vehiculoDoc.exists() ? vehiculoDoc.data() : {};

        viajesList.push({
          id: viajeDoc.id,
          ...data,
          empleado_nombre: `${empleadoData.nombre || ''} ${empleadoData.apellido || ''}`.trim(),
          conductor_nombre: `${conductorData.nombre || ''} ${conductorData.apellido || ''}`.trim(),
          vehiculo_info: `${vehiculoData.patente || ''} - ${vehiculoData.marca || ''} ${vehiculoData.modelo || ''}`,
          origen: solicitudData.origen,
          destino: solicitudData.destino,
          motivo: solicitudData.motivo,
        });
      }

      // Ordenar por fecha más reciente
      viajesList.sort((a, b) => {
        const fechaA = a.fecha_asignado?.toDate?.() || new Date(0);
        const fechaB = b.fecha_asignado?.toDate?.() || new Date(0);
        return fechaB - fechaA;
      });

      setViajes(viajesList);
    } catch (error) {
      console.error('Error cargando viajes:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'asignado':
        return 'bg-blue-100 text-blue-800';
      case 'en_progreso':
        return 'bg-yellow-100 text-yellow-800';
      case 'finalizado':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Cargando viajes...</div>
      </div>
    );
  }

  const handleExport = () => {
    const dataToExport = viajesFiltrados.map((v) => ({
      Empleado: v.empleado_nombre,
      Conductor: v.conductor_nombre,
      Vehículo: v.vehiculo_info,
      Origen: v.origen,
      Destino: v.destino,
      Estado: v.estado,
      'KM Inicio': v.km_inicio || '-',
      'KM Fin': v.km_fin || '-',
      Fecha: v.fecha_asignado?.toDate?.()?.toLocaleDateString() || 'N/A',
    }));
    exportToCSV(dataToExport, 'viajes');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Viajes</h1>
        {viajesFiltrados.length > 0 && (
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
            placeholder="Buscar por empleado, conductor, vehículo, origen o destino..."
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
              <option value="asignado">Asignado</option>
              <option value="en_progreso">En Progreso</option>
              <option value="finalizado">Finalizado</option>
            </select>
          </div>
        </div>
        {viajesFiltrados.length !== viajes.length && (
          <p className="mt-2 text-sm text-gray-600">
            Mostrando {viajesFiltrados.length} de {viajes.length} viajes
          </p>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Empleado</th>
              <th className="px-4 py-3 text-left">Conductor</th>
              <th className="px-4 py-3 text-left">Vehículo</th>
              <th className="px-4 py-3 text-left">Origen</th>
              <th className="px-4 py-3 text-left">Destino</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">KM Inicio</th>
              <th className="px-4 py-3 text-left">KM Fin</th>
              <th className="px-4 py-3 text-left">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {viajesFiltrados.length === 0 ? (
              <tr>
                <td colSpan="9" className="px-4 py-8 text-center text-gray-500">
                  {searchTerm || filterEstado
                    ? 'No se encontraron viajes con los filtros aplicados'
                    : 'No hay viajes registrados'}
                </td>
              </tr>
            ) : (
              viajesFiltrados.map((viaje) => (
              <tr key={viaje.id} className="border-t">
                <td className="px-4 py-3">{viaje.empleado_nombre}</td>
                <td className="px-4 py-3">{viaje.conductor_nombre}</td>
                <td className="px-4 py-3">{viaje.vehiculo_info}</td>
                <td className="px-4 py-3">{viaje.origen}</td>
                <td className="px-4 py-3">{viaje.destino}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded text-xs ${getEstadoColor(viaje.estado)}`}>
                    {viaje.estado}
                  </span>
                </td>
                <td className="px-4 py-3">{viaje.km_inicio || '-'}</td>
                <td className="px-4 py-3">{viaje.km_fin || '-'}</td>
                <td className="px-4 py-3">
                  {viaje.fecha_asignado?.toDate?.()?.toLocaleDateString() || 'N/A'}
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

export default Viajes;

