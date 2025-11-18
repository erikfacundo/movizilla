import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

const Asignaciones = () => {
  const [solicitudes, setSolicitudes] = useState([]);
  const [conductores, setConductores] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedSolicitud, setSelectedSolicitud] = useState(null);
  const [formData, setFormData] = useState({
    conductor_id: '',
    vehiculo_id: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([loadSolicitudes(), loadConductores(), loadVehiculos()]);
  };

  const loadSolicitudes = async () => {
    try {
      const solicitudesSnap = await getDocs(collection(db, 'solicitudes'));
      const solicitudesList = [];

      for (const solDoc of solicitudesSnap.docs) {
        const data = solDoc.data();
        if (data.estado === 'aprobado' || data.estado === 'pendiente') {
          const userDoc = await getDoc(doc(db, 'users', data.empleado_id));
          const userData = userDoc.exists() ? userDoc.data() : {};
          solicitudesList.push({
            id: solDoc.id,
            ...data,
            empleado_nombre: `${userData.nombre || ''} ${userData.apellido || ''}`.trim(),
          });
        }
      }

      setSolicitudes(solicitudesList);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    }
  };

  const loadConductores = async () => {
    try {
      const conductoresSnap = await getDocs(collection(db, 'conductores'));
      const conductoresList = [];

      for (const condDoc of conductoresSnap.docs) {
        const data = condDoc.data();
        const userDoc = await getDoc(doc(db, 'users', data.userId));
        const userData = userDoc.exists() ? userDoc.data() : {};
        conductoresList.push({
          id: condDoc.id,
          userId: data.userId,
          nombre: `${userData.nombre || ''} ${userData.apellido || ''}`.trim(),
        });
      }

      setConductores(conductoresList);
    } catch (error) {
      console.error('Error cargando conductores:', error);
    }
  };

  const loadVehiculos = async () => {
    try {
      const vehiculosSnap = await getDocs(collection(db, 'vehiculos'));
      const vehiculosList = vehiculosSnap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((v) => v.estado === 'disponible');

      setVehiculos(vehiculosList);
    } catch (error) {
      console.error('Error cargando vehículos:', error);
    }
  };

  const handleAsignar = (solicitud) => {
    setSelectedSolicitud(solicitud);
    setFormData({ conductor_id: '', vehiculo_id: '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Crear viaje
      const viajeData = {
        solicitud_id: selectedSolicitud.id,
        conductor_id: formData.conductor_id,
        vehiculo_id: formData.vehiculo_id,
        estado: 'asignado',
        fecha_asignado: new Date(),
      };

      await addDoc(collection(db, 'viajes'), viajeData);

      // Actualizar solicitud
      await updateDoc(doc(db, 'solicitudes', selectedSolicitud.id), {
        estado: 'asignado',
      });

      // Actualizar vehículo
      await updateDoc(doc(db, 'vehiculos', formData.vehiculo_id), {
        estado: 'en_uso',
      });

      await loadData();
      setShowForm(false);
      setSelectedSolicitud(null);
      alert('Viaje asignado correctamente');
    } catch (error) {
      console.error('Error asignando viaje:', error);
      alert('Error al asignar viaje');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Asignación de Viajes</h1>

      {showForm && selectedSolicitud && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Asignar Viaje</h2>
          <div className="mb-4 p-4 bg-gray-50 rounded">
            <p><strong>Empleado:</strong> {selectedSolicitud.empleado_nombre}</p>
            <p><strong>Origen:</strong> {selectedSolicitud.origen}</p>
            <p><strong>Destino:</strong> {selectedSolicitud.destino}</p>
            <p><strong>Motivo:</strong> {selectedSolicitud.motivo}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Conductor
              </label>
              <select
                value={formData.conductor_id}
                onChange={(e) => setFormData({ ...formData, conductor_id: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Seleccionar conductor</option>
                {conductores.map((conductor) => (
                  <option key={conductor.id} value={conductor.userId}>
                    {conductor.nombre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vehículo
              </label>
              <select
                value={formData.vehiculo_id}
                onChange={(e) => setFormData({ ...formData, vehiculo_id: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Seleccionar vehículo</option>
                {vehiculos.map((vehiculo) => (
                  <option key={vehiculo.id} value={vehiculo.id}>
                    {vehiculo.patente} - {vehiculo.marca} {vehiculo.modelo}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                {loading ? 'Asignando...' : 'Asignar Viaje'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setSelectedSolicitud(null);
                }}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left">Empleado</th>
              <th className="px-4 py-3 text-left">Origen</th>
              <th className="px-4 py-3 text-left">Destino</th>
              <th className="px-4 py-3 text-left">Motivo</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {solicitudes.map((solicitud) => (
              <tr key={solicitud.id} className="border-t">
                <td className="px-4 py-3">{solicitud.empleado_nombre}</td>
                <td className="px-4 py-3">{solicitud.origen}</td>
                <td className="px-4 py-3">{solicitud.destino}</td>
                <td className="px-4 py-3">{solicitud.motivo}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      solicitud.estado === 'aprobado'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {solicitud.estado}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {solicitud.estado === 'aprobado' && (
                    <button
                      onClick={() => handleAsignar(solicitud)}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                    >
                      Asignar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Asignaciones;

