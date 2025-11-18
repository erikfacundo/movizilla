import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const Mantenimiento = () => {
  const [mantenimientos, setMantenimientos] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    vehiculo_id: '',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadMantenimientos();
    loadVehiculos();
  }, []);

  const loadVehiculos = async () => {
    try {
      const vehiculosSnap = await getDocs(collection(db, 'vehiculos'));
      setVehiculos(vehiculosSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error cargando vehículos:', error);
    }
  };

  const loadMantenimientos = async () => {
    try {
      const mantenimientosSnap = await getDocs(collection(db, 'mantenimiento'));
      const mantenimientosList = [];

      for (const mantDoc of mantenimientosSnap.docs) {
        const data = mantDoc.data();
        const vehiculoDoc = await getDoc(doc(db, 'vehiculos', data.vehiculo_id));
        const vehiculoData = vehiculoDoc.exists() ? vehiculoDoc.data() : {};
        mantenimientosList.push({
          id: mantDoc.id,
          ...data,
          vehiculo_info: `${vehiculoData.patente || ''} - ${vehiculoData.marca || ''} ${vehiculoData.modelo || ''}`,
        });
      }

      // Ordenar por fecha más reciente
      mantenimientosList.sort((a, b) => {
        const fechaA = a.fecha?.toDate?.() || new Date(0);
        const fechaB = b.fecha?.toDate?.() || new Date(0);
        return fechaB - fechaA;
      });

      setMantenimientos(mantenimientosList);
    } catch (error) {
      console.error('Error cargando mantenimientos:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        fecha: new Date(formData.fecha),
      };
      await addDoc(collection(db, 'mantenimiento'), data);
      
      // Actualizar estado del vehículo a mantenimiento
      await updateDoc(doc(db, 'vehiculos', formData.vehiculo_id), {
        estado: 'mantenimiento',
      });

      await loadMantenimientos();
      await loadVehiculos();
      setShowForm(false);
      setFormData({
        vehiculo_id: '',
        descripcion: '',
        fecha: new Date().toISOString().split('T')[0],
      });
      alert('Mantenimiento registrado correctamente');
    } catch (error) {
      console.error('Error guardando mantenimiento:', error);
      alert('Error al guardar mantenimiento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Mantenimiento</h1>
        <button
          onClick={() => {
            setShowForm(true);
            setFormData({
              vehiculo_id: '',
              descripcion: '',
              fecha: new Date().toISOString().split('T')[0],
            });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Nuevo Mantenimiento
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Registrar Mantenimiento</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                required
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha
              </label>
              <input
                type="date"
                value={formData.fecha}
                onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                {loading ? 'Guardando...' : 'Guardar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setFormData({
                    vehiculo_id: '',
                    descripcion: '',
                    fecha: new Date().toISOString().split('T')[0],
                  });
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
              <th className="px-4 py-3 text-left">Vehículo</th>
              <th className="px-4 py-3 text-left">Descripción</th>
              <th className="px-4 py-3 text-left">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {mantenimientos.map((mantenimiento) => (
              <tr key={mantenimiento.id} className="border-t">
                <td className="px-4 py-3">{mantenimiento.vehiculo_info}</td>
                <td className="px-4 py-3">{mantenimiento.descripcion}</td>
                <td className="px-4 py-3">
                  {mantenimiento.fecha?.toDate?.()?.toLocaleDateString() || 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Mantenimiento;

