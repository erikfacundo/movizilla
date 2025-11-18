// Script para crear todas las colecciones con documentos de ejemplo
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function initAllCollections() {
  console.log('🚀 Creando todas las colecciones en Firestore...\n');

  try {
    // 1. Vehiculos (ya existe, pero agregamos más ejemplos)
    console.log('📦 Colección "vehiculos"...');
    const vehiculo1 = doc(collection(db, 'vehiculos'));
    await setDoc(vehiculo1, {
      patente: 'ABC123',
      marca: 'Toyota',
      modelo: 'Corolla',
      estado: 'disponible',
      km_actual: 50000
    });
    
    const vehiculo2 = doc(collection(db, 'vehiculos'));
    await setDoc(vehiculo2, {
      patente: 'XYZ789',
      marca: 'Ford',
      modelo: 'Focus',
      estado: 'disponible',
      km_actual: 35000
    });
    console.log('   ✅ 2 vehículos creados\n');

    // 2. Mantenimiento (ya existe, pero agregamos más ejemplos)
    console.log('🔧 Colección "mantenimiento"...');
    const mantenimiento1 = doc(collection(db, 'mantenimiento'));
    await setDoc(mantenimiento1, {
      vehiculo_id: vehiculo1.id,
      descripcion: 'Cambio de aceite y revisión general',
      fecha: Timestamp.now()
    });
    console.log('   ✅ Registro de mantenimiento creado\n');

    // 3. Users - Documento de ejemplo (necesitarás crear los reales desde Authentication)
    console.log('👤 Colección "users"...');
    console.log('   ⚠️  NOTA: Esta colección requiere usuarios reales creados desde Authentication');
    console.log('   Crea usuarios en Authentication y luego agrega documentos aquí con su uid\n');

    // 4. Empleados - Documento de ejemplo
    console.log('👥 Colección "empleados"...');
    const empleado1 = doc(collection(db, 'empleados'));
    await setDoc(empleado1, {
      userId: 'ejemplo_user_id_empleado', // Reemplazar con uid real
      sector: 'Ventas'
    });
    console.log('   ✅ Documento de ejemplo creado (reemplaza userId con uid real)\n');

    // 5. Conductores - Documento de ejemplo
    console.log('🚗 Colección "conductores"...');
    const conductor1 = doc(collection(db, 'conductores'));
    await setDoc(conductor1, {
      userId: 'ejemplo_user_id_conductor', // Reemplazar con uid real
      licencia: '12345678',
      vencimiento: '2025-12-31'
    });
    console.log('   ✅ Documento de ejemplo creado (reemplaza userId con uid real)\n');

    // 6. Solicitudes - Documento de ejemplo
    console.log('📋 Colección "solicitudes"...');
    const solicitud1 = doc(collection(db, 'solicitudes'));
    await setDoc(solicitud1, {
      empleado_id: 'ejemplo_user_id_empleado', // Reemplazar con uid real
      origen: 'Oficina Central',
      destino: 'Cliente XYZ',
      motivo: 'Reunión de ventas',
      estado: 'pendiente',
      fecha_creado: Timestamp.now()
    });
    console.log('   ✅ Solicitud de ejemplo creada\n');

    // 7. Viajes - Documento de ejemplo
    console.log('🗺️  Colección "viajes"...');
    const viaje1 = doc(collection(db, 'viajes'));
    await setDoc(viaje1, {
      solicitud_id: solicitud1.id,
      conductor_id: 'ejemplo_user_id_conductor', // Reemplazar con uid real
      vehiculo_id: vehiculo1.id,
      estado: 'asignado',
      fecha_asignado: Timestamp.now()
    });
    console.log('   ✅ Viaje de ejemplo creado\n');

    console.log('✨ ¡Todas las colecciones creadas!\n');
    console.log('📌 IMPORTANTE:');
    console.log('   1. Ve a Firebase Console y verás todas las colecciones');
    console.log('   2. Crea usuarios reales en Authentication');
    console.log('   3. Crea documentos en "users" con los uid reales');
    console.log('   4. Actualiza los documentos de ejemplo con los uid reales');
    console.log('   5. O simplemente elimina los documentos de ejemplo y úsalos desde la app\n');

  } catch (error) {
    console.error('❌ Error:', error);
    console.error('\n💡 Verifica que:');
    console.error('   - Las reglas de Firestore permitan escritura');
    console.error('   - Firestore esté habilitado en Firebase Console');
  }
}

initAllCollections()
  .then(() => {
    console.log('✅ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });

