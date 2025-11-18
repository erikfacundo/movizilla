import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';

const Dashboard = () => {
  const [stats, setStats] = useState({
    empleados: 0,
    conductores: 0,
    vehiculos: 0,
    vehiculosDisponibles: 0,
    vehiculosMantenimiento: 0,
    solicitudes: 0,
    solicitudesPendientes: 0,
    viajes: 0,
    viajesEnProgreso: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        // Empleados
        const empleadosSnap = await getDocs(collection(db, 'empleados'));
        const empleadosCount = empleadosSnap.size;

        // Conductores
        const conductoresSnap = await getDocs(collection(db, 'conductores'));
        const conductoresCount = conductoresSnap.size;

        // Vehículos
        const vehiculosSnap = await getDocs(collection(db, 'vehiculos'));
        const vehiculosCount = vehiculosSnap.size;
        const disponibles = vehiculosSnap.docs.filter(
          (doc) => doc.data().estado === 'disponible'
        ).length;
        const mantenimiento = vehiculosSnap.docs.filter(
          (doc) => doc.data().estado === 'mantenimiento'
        ).length;

        // Solicitudes
        const solicitudesSnap = await getDocs(collection(db, 'solicitudes'));
        const solicitudesCount = solicitudesSnap.size;
        const pendientes = solicitudesSnap.docs.filter(
          (doc) => doc.data().estado === 'pendiente'
        ).length;

        // Viajes
        const viajesSnap = await getDocs(collection(db, 'viajes'));
        const viajesCount = viajesSnap.size;
        const enProgreso = viajesSnap.docs.filter(
          (doc) => doc.data().estado === 'en_progreso'
        ).length;

        setStats({
          empleados: empleadosCount,
          conductores: conductoresCount,
          vehiculos: vehiculosCount,
          vehiculosDisponibles: disponibles,
          vehiculosMantenimiento: mantenimiento,
          solicitudes: solicitudesCount,
          solicitudesPendientes: pendientes,
          viajes: viajesCount,
          viajesEnProgreso: enProgreso,
        });
      } catch (error) {
        console.error('Error cargando estadísticas:', error);
      }
    };

    loadStats();
  }, []);

  const statCards = [
    { 
      label: 'Empleados', 
      value: stats.empleados, 
      color: 'bg-gradient-to-br from-blue-500 to-blue-600',
      icon: '👥'
    },
    { 
      label: 'Conductores', 
      value: stats.conductores, 
      color: 'bg-gradient-to-br from-green-500 to-green-600',
      icon: '🚗'
    },
    { 
      label: 'Vehículos', 
      value: stats.vehiculos, 
      color: 'bg-gradient-to-br from-purple-500 to-purple-600',
      icon: '🚙'
    },
    { 
      label: 'Disponibles', 
      value: stats.vehiculosDisponibles, 
      color: 'bg-gradient-to-br from-green-600 to-green-700',
      icon: '✅'
    },
    { 
      label: 'Mantenimiento', 
      value: stats.vehiculosMantenimiento, 
      color: 'bg-gradient-to-br from-yellow-500 to-yellow-600',
      icon: '🔧'
    },
    { 
      label: 'Solicitudes', 
      value: stats.solicitudes, 
      color: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
      icon: '📋'
    },
    { 
      label: 'Pendientes', 
      value: stats.solicitudesPendientes, 
      color: 'bg-gradient-to-br from-orange-500 to-orange-600',
      icon: '⏳'
    },
    { 
      label: 'Viajes', 
      value: stats.viajes, 
      color: 'bg-gradient-to-br from-pink-500 to-pink-600',
      icon: '🛣️'
    },
    { 
      label: 'En Progreso', 
      value: stats.viajesEnProgreso, 
      color: 'bg-gradient-to-br from-red-500 to-red-600',
      icon: '🚀'
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`${stat.color} text-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-200 transform hover:scale-105`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold mb-2">{stat.label}</h3>
                <p className="text-4xl font-bold">{stat.value}</p>
              </div>
              <div className="text-5xl opacity-80">{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;

