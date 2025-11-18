import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import SearchBar from '../components/SearchBar';
import { exportToCSV } from '../utils/exportData';

const Empleados = () => {
  const [empleados, setEmpleados] = useState([]);
  const [empleadosFiltrados, setEmpleadosFiltrados] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSector, setFilterSector] = useState('');
  const [formData, setFormData] = useState({
    userId: '',
    sector: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadEmpleados();
    loadUsers();
  }, []);

  // Filtrar empleados
  useEffect(() => {
    let filtered = empleados;

    // Filtro por búsqueda
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (emp) =>
          emp.nombre?.toLowerCase().includes(searchLower) ||
          emp.apellido?.toLowerCase().includes(searchLower) ||
          emp.email?.toLowerCase().includes(searchLower) ||
          emp.sector?.toLowerCase().includes(searchLower)
      );
    }

    // Filtro por sector
    if (filterSector) {
      filtered = filtered.filter((emp) => emp.sector === filterSector);
    }

    setEmpleadosFiltrados(filtered);
  }, [empleados, searchTerm, filterSector]);

  const loadUsers = async () => {
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const usersList = usersSnap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((user) => user.rol === 'empleado');
      setUsers(usersList);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    }
  };

  const loadEmpleados = async () => {
    try {
      const empleadosSnap = await getDocs(collection(db, 'empleados'));
      const empleadosList = [];
      
      for (const empDoc of empleadosSnap.docs) {
        const data = empDoc.data();
        const userDoc = await getDoc(doc(db, 'users', data.userId));
        const userData = userDoc.exists() ? userDoc.data() : {};
        empleadosList.push({
          id: empDoc.id,
          ...data,
          nombre: userData.nombre || '',
          apellido: userData.apellido || '',
          email: userData.email || '',
        });
      }
      
      setEmpleados(empleadosList);
    } catch (error) {
      console.error('Error cargando empleados:', error);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.userId) {
      errors.userId = 'Debe seleccionar un usuario';
    }
    if (!formData.sector || formData.sector.trim().length < 2) {
      errors.sector = 'El sector debe tener al menos 2 caracteres';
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
      if (editingId) {
        await updateDoc(doc(db, 'empleados', editingId), formData);
      } else {
        // Verificar que el usuario no esté ya registrado como empleado
        const existe = empleados.some((emp) => emp.userId === formData.userId);
        if (existe) {
          alert('Este usuario ya está registrado como empleado');
          setLoading(false);
          return;
        }
        await addDoc(collection(db, 'empleados'), formData);
      }
      await loadEmpleados();
      setShowForm(false);
      setFormData({ userId: '', sector: '' });
      setFormErrors({});
      setEditingId(null);
    } catch (error) {
      console.error('Error guardando empleado:', error);
      alert('Error al guardar empleado');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const dataToExport = empleadosFiltrados.map((emp) => ({
      Nombre: `${emp.nombre} ${emp.apellido}`,
      Email: emp.email,
      Sector: emp.sector,
    }));
    exportToCSV(dataToExport, 'empleados');
  };

  const sectores = [...new Set(empleados.map((emp) => emp.sector).filter(Boolean))];

  const handleEdit = (empleado) => {
    setFormData({
      userId: empleado.userId,
      sector: empleado.sector,
    });
    setEditingId(empleado.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este empleado?')) {
      try {
        await deleteDoc(doc(db, 'empleados', id));
        await loadEmpleados();
      } catch (error) {
        console.error('Error eliminando empleado:', error);
        alert('Error al eliminar empleado');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Empleados</h1>
        <div className="flex space-x-2">
          {empleadosFiltrados.length > 0 && (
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
              setFormData({ userId: '', sector: '' });
              setFormErrors({});
              setEditingId(null);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <span>+</span>
            <span>Nuevo Empleado</span>
          </button>
        </div>
      </div>

      {/* Búsqueda y Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SearchBar
            placeholder="Buscar por nombre, email o sector..."
            value={searchTerm}
            onChange={setSearchTerm}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Filtrar por Sector
            </label>
            <select
              value={filterSector}
              onChange={(e) => setFilterSector(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todos los sectores</option>
              {sectores.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
          </div>
        </div>
        {empleadosFiltrados.length !== empleados.length && (
          <p className="mt-2 text-sm text-gray-600">
            Mostrando {empleadosFiltrados.length} de {empleados.length} empleados
          </p>
        )}
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Editar Empleado' : 'Nuevo Empleado'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Usuario <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.userId}
                onChange={(e) => {
                  setFormData({ ...formData, userId: e.target.value });
                  setFormErrors({ ...formErrors, userId: '' });
                }}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formErrors.userId
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              >
                <option value="">Seleccionar usuario</option>
                {users
                  .filter((user) => !empleados.some((emp) => emp.userId === user.id && emp.id !== editingId))
                  .map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.nombre} {user.apellido} ({user.email})
                    </option>
                  ))}
              </select>
              {formErrors.userId && (
                <p className="mt-1 text-sm text-red-600">{formErrors.userId}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sector <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.sector}
                onChange={(e) => {
                  setFormData({ ...formData, sector: e.target.value });
                  setFormErrors({ ...formErrors, sector: '' });
                }}
                placeholder="Ej: Ventas, Producción, Administración"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  formErrors.sector
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-blue-500'
                }`}
              />
              {formErrors.sector && (
                <p className="mt-1 text-sm text-red-600">{formErrors.sector}</p>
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
                  setFormData({ userId: '', sector: '' });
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
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Sector</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {empleadosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-4 py-8 text-center text-gray-500">
                  {searchTerm || filterSector
                    ? 'No se encontraron empleados con los filtros aplicados'
                    : 'No hay empleados registrados'}
                </td>
              </tr>
            ) : (
              empleadosFiltrados.map((empleado) => (
              <tr key={empleado.id} className="border-t">
                <td className="px-4 py-3">
                  {empleado.nombre} {empleado.apellido}
                </td>
                <td className="px-4 py-3">{empleado.email}</td>
                <td className="px-4 py-3">{empleado.sector}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleEdit(empleado)}
                    className="text-blue-600 hover:text-blue-800 mr-2"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(empleado.id)}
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

export default Empleados;

