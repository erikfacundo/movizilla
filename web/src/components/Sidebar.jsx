import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { userData, logout } = useAuth();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/empleados', label: 'Empleados', icon: '👥' },
    { path: '/conductores', label: 'Conductores', icon: '🚗' },
    { path: '/vehiculos', label: 'Vehículos', icon: '🚙' },
    { path: '/solicitudes', label: 'Solicitudes', icon: '📝' },
    { path: '/asignaciones', label: 'Asignaciones', icon: '✅' },
    { path: '/viajes', label: 'Viajes', icon: '🗺️' },
    { path: '/mantenimiento', label: 'Mantenimiento', icon: '🔧' },
    { path: '/reportes', label: 'Reportes', icon: '📈' },
  ];

  return (
    <div className="w-64 bg-gray-800 text-white min-h-screen p-4">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">MOVIZILLA</h1>
        <p className="text-sm text-gray-400 mt-1">
          {userData?.nombre} {userData?.apellido}
        </p>
        <p className="text-xs text-gray-500 mt-1">{userData?.rol}</p>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center space-x-2 p-3 rounded-lg transition ${
              location.pathname === item.path
                ? 'bg-blue-600'
                : 'hover:bg-gray-700'
            }`}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-8 pt-8 border-t border-gray-700">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-2 p-3 rounded-lg hover:bg-red-600 transition"
        >
          <span>🚪</span>
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

