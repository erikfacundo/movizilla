import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import SearchBar from '../components/SearchBar';
import { exportToCSV } from '../utils/exportData';

const Vehiculos = () => {
  const [vehiculos, setVehiculos] = useState([]);
  const [vehiculosFiltrados, setVehiculosFiltrados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [formData, setFormData] = useState({
    patente: '',
    marca: '',
    modelo: '',
    estado: 'disponible',
    km_actual: 0,
  });
  const [formErrors, setFormErrors] = useState({});
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadVehiculos();
  }, []);

  // Filtrar vehículos
  useEffect(() => {
    let filtered = vehiculos;

    // Filtro por búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.patente?.toLowerCase().includes(searchLower) ||
          v.marca?.toLowerCase().includes(searchLower) ||
          v.modelo?.toLowerCase().includes(searchLower)
      );
    }

    // Filtro por estado
    if (filterEstado) {
      filtered = filtered.filter((v) => v.estado === filterEstado);
    }

    setVehiculosFiltrados(filtered);
  }, [vehiculos, searchTerm, filterEstado]);

  const loadVehiculos = async () => {
    try {
      const vehiculosSnap = await getDocs(collection(db, 'vehiculos'));
      setVehiculos(vehiculosSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error('Error cargando vehículos:', error);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.patente || formData.patente.trim().length < 3) {
      errors.patente = 'La patente debe tener al menos 3 caracteres';
    }
    if (!formData.marca || formData.marca.trim().length < 2) {
      errors.marca = 'La marca es requerida';
    }
    if (!formData.modelo || formData.modelo.trim().length < 2) {
      errors.modelo = 'El modelo es requerido';
    }
    if (formData.km_actual < 0) {
      errors.km_actual = 'Los kilómetros no pueden ser negativos';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const data = {
        ...formData,
        patente: formData.patente.toUpperCase().trim(),
        marca: formData.marca.trim(),
        modelo: formData.modelo.trim(),
        km_actual: parseInt(formData.km_actual) || 0,
      };
      
      if (editingId) {
        await updateDoc(doc(db, 'vehiculos', editingId), data);
      } else {
        // Verificar que la patente no esté duplicada
        const existe = vehiculos.some((v) => v.patente.toUpperCase() === data.patente);
        if (existe) {
          alert('Ya existe un vehículo con esta patente');
          setLoading(false);
          return;
        }
        await addDoc(collection(db, 'vehiculos'), data);
      }
      await loadVehiculos();
      setShowForm(false);
      setFormData({
        patente: '',
        marca: '',
        modelo: '',
        estado: 'disponible',
        km_actual: 0,
      });
      setFormErrors({});
      setEditingId(null);
    } catch (error) {
      console.error('Error guardando vehículo:', error);
      alert('Error al guardar vehículo');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const dataToExport = vehiculosFiltrados.map((v) => ({
      Patente: v.patente,
      Marca: v.marca,
      Modelo: v.modelo,
      Estado: v.estado,
      'KM Actual': v.km_actual,
    }));
    exportToCSV(dataToExport, 'vehiculos');
  };

  const handleEdit = (vehiculo) => {
    setFormData({
      patente: vehiculo.patente,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      estado: vehiculo.estado,
      km_actual: vehiculo.km_actual,
    });
    setEditingId(vehiculo.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este vehículo?')) {
      try {
        await deleteDoc(doc(db, 'vehiculos', id));
        await loadVehiculos();
      } catch (error) {
        console.error('Error eliminando vehículo:', error);
        alert('Error al eliminar vehículo');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Vehículos</h1>
        <div className="flex space-x-2">
          {vehiculosFiltrados.length > 0 && (
            <button
              onClick={handleExport}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
            >
              <span>📥</span>
              <span>Exportar CSV</span>
            </button>
          )}
          <button
            onClick={() => {
              setShowForm(true);
              setFormData({
                patente: '',
                marca: '',
                modelo: '',
                estado: 'disponible',
                km_actual: 0,
              });
              setFormErrors({});
              setEditingId(null);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <span>+</span>
            <span>Nuevo Vehículo</span>
          </button>
        </div>
      </div>

      {/* Búsqueda y Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SearchBar
            placeholder="Buscar por patente, marca o modelo..."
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
              <option value="disponible">Disponible</option>
              <option value="en_uso">En Uso</option>
              <option value="mantenimiento">Mantenimiento</option>
            </select>
          </div>
        </div>
        {vehiculosFiltrados.length !== vehiculos.length && (
          <p className="mt-2 text-sm text-gray-600">
            Mostrando {vehiculosFiltrados.length} de {vehiculos.length} vehículos
          </p>
        )}
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Editar Vehículo' : 'Nuevo Vehículo'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Patente <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.patente}
                onChange={(e) => {
                  setFormData({ ...formData, patente: e.target.value });
                  setFormErrors({ ...formErrors, patente: '' });
                }}
                placeholder="Ej: ABC123"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formErrors.patente
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {formErrors.patente && (
                <p className="mt-1 text-sm text-red-600">{formErrors.patente}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Marca <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.marca}
                onChange={(e) => {
                  setFormData({ ...formData, marca: e.target.value });
                  setFormErrors({ ...formErrors, marca: '' });
                }}
                placeholder="Ej: Toyota"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formErrors.marca
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {formErrors.marca && (
                <p className="mt-1 text-sm text-red-600">{formErrors.marca}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Modelo <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.modelo}
                onChange={(e) => {
                  setFormData({ ...formData, modelo: e.target.value });
                  setFormErrors({ ...formErrors, modelo: '' });
                }}
                placeholder="Ej: Corolla"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formErrors.modelo
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {formErrors.modelo && (
                <p className="mt-1 text-sm text-red-600">{formErrors.modelo}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="disponible">Disponible</option>
                <option value="en_uso">En Uso</option>
                <option value="mantenimiento">Mantenimiento</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                KM Actual <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.km_actual}
                onChange={(e) => {
                  setFormData({ ...formData, km_actual: e.target.value });
                  setFormErrors({ ...formErrors, km_actual: '' });
                }}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formErrors.km_actual
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {formErrors.km_actual && (
                <p className="mt-1 text-sm text-red-600">{formErrors.km_actual}</p>
              )}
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
                    patente: '',
                    marca: '',
                    modelo: '',
                    estado: 'disponible',
                    km_actual: 0,
                  });
                  setEditingId(null);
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
              <th className="px-4 py-3 text-left">Patente</th>
              <th className="px-4 py-3 text-left">Marca</th>
              <th className="px-4 py-3 text-left">Modelo</th>
              <th className="px-4 py-3 text-left">Estado</th>
              <th className="px-4 py-3 text-left">KM Actual</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {vehiculosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                  {searchTerm || filterEstado
                    ? 'No se encontraron vehículos con los filtros aplicados'
                    : 'No hay vehículos registrados'}
                </td>
              </tr>
            ) : (
              vehiculosFiltrados.map((vehiculo) => (
              <tr key={vehiculo.id} className="border-t">
                <td className="px-4 py-3">{vehiculo.patente}</td>
                <td className="px-4 py-3">{vehiculo.marca}</td>
                <td className="px-4 py-3">{vehiculo.modelo}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      vehiculo.estado === 'disponible'
                        ? 'bg-green-100 text-green-800'
                        : vehiculo.estado === 'en_uso'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {vehiculo.estado}
                  </span>
                </td>
                <td className="px-4 py-3">{vehiculo.km_actual}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleEdit(vehiculo)}
                    className="text-blue-600 hover:text-blue-800 mr-2"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(vehiculo.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Eliminar
                  </button>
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

export default Vehiculos;

