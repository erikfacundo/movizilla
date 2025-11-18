// Script para inicializar las colecciones en Firestore
// Ejecutar con: node init-firestore.js

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore';
import { firebaseConfig } from './firebase-config.js';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function initFirestore() {
  console.log('🚀 Inicializando colecciones en Firestore...\n');

  try {
    // Nota: Firestore crea las colecciones automáticamente al agregar documentos
    // Aquí creamos documentos de ejemplo para cada colección

    console.log('📝 Creando estructura de colecciones...\n');

    // 1. Colección: users (se crea manualmente desde Firebase Console con usuarios reales)
    console.log('✅ Colección "users" - Debe crearse manualmente desde Firebase Console');
    console.log('   Cada usuario debe tener un documento con: nombre, apellido, email, rol\n');

    // 2. Colección: vehiculos
    console.log('📦 Creando colección "vehiculos"...');
    const vehiculosRef = doc(collection(db, 'vehiculos'));
    await setDoc(vehiculosRef, {
      patente: 'ABC123',
      marca: 'Toyota',
      modelo: 'Corolla',
      estado: 'disponible',
      km_actual: 50000
    });
    console.log('   ✅ Vehículo de ejemplo creado: ABC123\n');

    // 3. Colección: empleados (requiere userId de users)
    console.log('👥 Colección "empleados" - Se creará cuando agregues empleados desde la web');
    console.log('   Requiere que exista un usuario con rol "empleado" en la colección "users"\n');

    // 4. Colección: conductores (requiere userId de users)
    console.log('🚗 Colección "conductores" - Se creará cuando agregues conductores desde la web');
    console.log('   Requiere que exista un usuario con rol "conductor" en la colección "users"\n');

    // 5. Colección: solicitudes (se crea automáticamente cuando un empleado solicita un viaje)
    console.log('📋 Colección "solicitudes" - Se creará automáticamente cuando un empleado solicite un viaje\n');

    // 6. Colección: viajes (se crea cuando se asigna un viaje desde la web)
    console.log('🗺️  Colección "viajes" - Se creará cuando asignes un viaje desde la web\n');

    // 7. Colección: mantenimiento
    console.log('🔧 Creando colección "mantenimiento"...');
    const mantenimientoRef = doc(collection(db, 'mantenimiento'));
    await setDoc(mantenimientoRef, {
      vehiculo_id: vehiculosRef.id,
      descripcion: 'Cambio de aceite y revisión general',
      fecha: Timestamp.now()
    });
    console.log('   ✅ Registro de mantenimiento de ejemplo creado\n');

    console.log('✨ ¡Inicialización completada!\n');
    console.log('📌 IMPORTANTE:');
    console.log('   1. Crea usuarios en Firebase Authentication');
    console.log('   2. Crea documentos en la colección "users" con los roles correspondientes');
    console.log('   3. Las demás colecciones se crearán automáticamente al usar la aplicación\n');

  } catch (error) {
    console.error('❌ Error inicializando Firestore:', error);
    console.error('\n💡 Asegúrate de:');
    console.error('   - Tener Firestore habilitado en Firebase Console');
    console.error('   - Tener las reglas de seguridad configuradas (modo prueba inicialmente)');
    console.error('   - Estar autenticado si las reglas lo requieren');
  }
}

// Ejecutar
initFirestore()
  .then(() => {
    console.log('✅ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });

