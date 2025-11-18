import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const Conductores = () => {
  const [conductores, setConductores] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    userId: '',
    licencia: '',
    vencimiento: '',
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadConductores();
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      const usersList = usersSnap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((user) => user.rol === 'conductor');
      setUsers(usersList);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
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
          ...data,
          nombre: userData.nombre || '',
          apellido: userData.apellido || '',
          email: userData.email || '',
        });
      }
      
      setConductores(conductoresList);
    } catch (error) {
      console.error('Error cargando conductores:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingId) {
        await updateDoc(doc(db, 'conductores', editingId), formData);
      } else {
        await addDoc(collection(db, 'conductores'), formData);
      }
      await loadConductores();
      setShowForm(false);
      setFormData({ userId: '', licencia: '', vencimiento: '' });
      setEditingId(null);
    } catch (error) {
      console.error('Error guardando conductor:', error);
      alert('Error al guardar conductor');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (conductor) => {
    setFormData({
      userId: conductor.userId,
      licencia: conductor.licencia,
      vencimiento: conductor.vencimiento,
    });
    setEditingId(conductor.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este conductor?')) {
      try {
        await deleteDoc(doc(db, 'conductores', id));
        await loadConductores();
      } catch (error) {
        console.error('Error eliminando conductor:', error);
        alert('Error al eliminar conductor');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Conductores</h1>
        <button
          onClick={() => {
            setShowForm(true);
            setFormData({ userId: '', licencia: '', vencimiento: '' });
            setEditingId(null);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          + Nuevo Conductor
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Editar Conductor' : 'Nuevo Conductor'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Usuario
              </label>
              <select
                value={formData.userId}
                onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Seleccionar usuario</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.nombre} {user.apellido} ({user.email})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Licencia
              </label>
              <input
                type="text"
                value={formData.licencia}
                onChange={(e) => setFormData({ ...formData, licencia: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vencimiento
              </label>
              <input
                type="date"
                value={formData.vencimiento}
                onChange={(e) => setFormData({ ...formData, vencimiento: e.target.value })}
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
                  setFormData({ userId: '', licencia: '', vencimiento: '' });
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
              <th className="px-4 py-3 text-left">Licencia</th>
              <th className="px-4 py-3 text-left">Vencimiento</th>
              <th className="px-4 py-3 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {conductores.map((conductor) => (
              <tr key={conductor.id} className="border-t">
                <td className="px-4 py-3">
                  {conductor.nombre} {conductor.apellido}
                </td>
                <td className="px-4 py-3">{conductor.email}</td>
                <td className="px-4 py-3">{conductor.licencia}</td>
                <td className="px-4 py-3">{conductor.vencimiento}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handleEdit(conductor)}
                    className="text-blue-600 hover:text-blue-800 mr-2"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(conductor.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Conductores;

