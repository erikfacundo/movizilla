import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { exportToCSV } from '../utils/exportData';

const Reportes = () => {
  const [stats, setStats] = useState({
    totalViajes: 0,
    viajesFinalizados: 0,
    viajesEnProgreso: 0,
    totalSolicitudes: 0,
    solicitudesPendientes: 0,
    solicitudesAprobadas: 0,
    solicitudesRechazadas: 0,
    vehiculosDisponibles: 0,
    vehiculosEnUso: 0,
    vehiculosMantenimiento: 0,
    totalEmpleados: 0,
    totalConductores: 0,
    totalVehiculos: 0,
    kmTotalRecorridos: 0,
  });

  useEffect(() => {
    loadReportes();
  }, []);

  const loadReportes = async () => {
    try {
      // Viajes
      const viajesSnap = await getDocs(collection(db, 'viajes'));
      const viajes = viajesSnap.docs.map((doc) => doc.data());
      const totalViajes = viajes.length;
      const viajesFinalizados = viajes.filter((v) => v.estado === 'finalizado').length;
      const viajesEnProgreso = viajes.filter((v) => v.estado === 'en_progreso').length;

      // Solicitudes
      const solicitudesSnap = await getDocs(collection(db, 'solicitudes'));
      const solicitudes = solicitudesSnap.docs.map((doc) => doc.data());
      const totalSolicitudes = solicitudes.length;
      const solicitudesPendientes = solicitudes.filter((s) => s.estado === 'pendiente').length;
      const solicitudesAprobadas = solicitudes.filter((s) => s.estado === 'aprobado').length;
      const solicitudesRechazadas = solicitudes.filter((s) => s.estado === 'rechazado').length;

      // Vehículos
      const vehiculosSnap = await getDocs(collection(db, 'vehiculos'));
      const vehiculos = vehiculosSnap.docs.map((doc) => doc.data());
      const vehiculosDisponibles = vehiculos.filter((v) => v.estado === 'disponible').length;
      const vehiculosEnUso = vehiculos.filter((v) => v.estado === 'en_uso').length;
      const vehiculosMantenimiento = vehiculos.filter((v) => v.estado === 'mantenimiento').length;
      const totalVehiculos = vehiculos.length;

      // Empleados y Conductores
      const empleadosSnap = await getDocs(collection(db, 'empleados'));
      const conductoresSnap = await getDocs(collection(db, 'conductores'));
      const totalEmpleados = empleadosSnap.size;
      const totalConductores = conductoresSnap.size;

      // Calcular KM totales recorridos
      const kmTotalRecorridos = viajes
        .filter((v) => v.km_inicio && v.km_fin)
        .reduce((sum, v) => sum + (v.km_fin - v.km_inicio), 0);

      setStats({
        totalViajes,
        viajesFinalizados,
        viajesEnProgreso,
        totalSolicitudes,
        solicitudesPendientes,
        solicitudesAprobadas,
        solicitudesRechazadas,
        vehiculosDisponibles,
        vehiculosEnUso,
        vehiculosMantenimiento,
        totalEmpleados,
        totalConductores,
        totalVehiculos,
        kmTotalRecorridos,
      });
    } catch (error) {
      console.error('Error cargando reportes:', error);
    }
  };

  const handleExportReportes = () => {
    const dataToExport = [
      {
        Métrica: 'Total Viajes',
        Valor: stats.totalViajes,
      },
      {
        Métrica: 'Viajes Finalizados',
        Valor: stats.viajesFinalizados,
      },
      {
        Métrica: 'Viajes en Progreso',
        Valor: stats.viajesEnProgreso,
      },
      {
        Métrica: 'Total Solicitudes',
        Valor: stats.totalSolicitudes,
      },
      {
        Métrica: 'Solicitudes Pendientes',
        Valor: stats.solicitudesPendientes,
      },
      {
        Métrica: 'Solicitudes Aprobadas',
        Valor: stats.solicitudesAprobadas,
      },
      {
        Métrica: 'Solicitudes Rechazadas',
        Valor: stats.solicitudesRechazadas,
      },
      {
        Métrica: 'Total Empleados',
        Valor: stats.totalEmpleados,
      },
      {
        Métrica: 'Total Conductores',
        Valor: stats.totalConductores,
      },
      {
        Métrica: 'Total Vehículos',
        Valor: stats.totalVehiculos,
      },
      {
        Métrica: 'Vehículos Disponibles',
        Valor: stats.vehiculosDisponibles,
      },
      {
        Métrica: 'Vehículos en Uso',
        Valor: stats.vehiculosEnUso,
      },
      {
        Métrica: 'Vehículos en Mantenimiento',
        Valor: stats.vehiculosMantenimiento,
      },
      {
        Métrica: 'KM Totales Recorridos',
        Valor: stats.kmTotalRecorridos,
      },
    ];
    exportToCSV(dataToExport, 'reportes');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Reportes y Métricas</h1>
        <button
          onClick={handleExportReportes}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
        >
          <span>📥</span>
          <span>Exportar Reporte CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Viajes */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-blue-600">Viajes</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Total de Viajes:</span>
              <span className="font-bold">{stats.totalViajes}</span>
            </div>
            <div className="flex justify-between">
              <span>Finalizados:</span>
              <span className="font-bold text-green-600">{stats.viajesFinalizados}</span>
            </div>
            <div className="flex justify-between">
              <span>En Progreso:</span>
              <span className="font-bold text-yellow-600">{stats.viajesEnProgreso}</span>
            </div>
          </div>
        </div>

        {/* Solicitudes */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-indigo-600">Solicitudes</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Total:</span>
              <span className="font-bold">{stats.totalSolicitudes}</span>
            </div>
            <div className="flex justify-between">
              <span>Pendientes:</span>
              <span className="font-bold text-yellow-600">{stats.solicitudesPendientes}</span>
            </div>
            <div className="flex justify-between">
              <span>Aprobadas:</span>
              <span className="font-bold text-green-600">{stats.solicitudesAprobadas}</span>
            </div>
            <div className="flex justify-between">
              <span>Rechazadas:</span>
              <span className="font-bold text-red-600">{stats.solicitudesRechazadas}</span>
            </div>
          </div>
        </div>

        {/* Vehículos */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-purple-600">Vehículos</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Total:</span>
              <span className="font-bold">{stats.totalVehiculos}</span>
            </div>
            <div className="flex justify-between">
              <span>Disponibles:</span>
              <span className="font-bold text-green-600">{stats.vehiculosDisponibles}</span>
            </div>
            <div className="flex justify-between">
              <span>En Uso:</span>
              <span className="font-bold text-blue-600">{stats.vehiculosEnUso}</span>
            </div>
            <div className="flex justify-between">
              <span>Mantenimiento:</span>
              <span className="font-bold text-yellow-600">{stats.vehiculosMantenimiento}</span>
            </div>
          </div>
        </div>

        {/* Personal */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-teal-600">Personal</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Total Empleados:</span>
              <span className="font-bold">{stats.totalEmpleados}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Conductores:</span>
              <span className="font-bold">{stats.totalConductores}</span>
            </div>
          </div>
        </div>

        {/* Estadísticas de Uso */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-orange-600">Uso de Vehículos</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>KM Totales Recorridos:</span>
              <span className="font-bold text-blue-600">{stats.kmTotalRecorridos.toLocaleString()} km</span>
            </div>
            {stats.totalViajes > 0 && (
              <div className="flex justify-between">
                <span>Promedio por Viaje:</span>
                <span className="font-bold">
                  {Math.round(stats.kmTotalRecorridos / stats.totalViajes)} km
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gráficos simples con porcentajes */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Estado de Solicitudes</h3>
          <div className="space-y-2">
            {stats.totalSolicitudes > 0 ? (
              <>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Pendientes</span>
                    <span>
                      {Math.round((stats.solicitudesPendientes / stats.totalSolicitudes) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{
                        width: `${(stats.solicitudesPendientes / stats.totalSolicitudes) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Aprobadas</span>
                    <span>
                      {Math.round((stats.solicitudesAprobadas / stats.totalSolicitudes) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${(stats.solicitudesAprobadas / stats.totalSolicitudes) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <p className="text-gray-500">No hay solicitudes</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Estado de Viajes</h3>
          <div className="space-y-2">
            {stats.totalViajes > 0 ? (
              <>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>Finalizados</span>
                    <span>
                      {Math.round((stats.viajesFinalizados / stats.totalViajes) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${(stats.viajesFinalizados / stats.totalViajes) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span>En Progreso</span>
                    <span>
                      {Math.round((stats.viajesEnProgreso / stats.totalViajes) * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-500 h-2 rounded-full"
                      style={{
                        width: `${(stats.viajesEnProgreso / stats.totalViajes) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <p className="text-gray-500">No hay viajes</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reportes;

