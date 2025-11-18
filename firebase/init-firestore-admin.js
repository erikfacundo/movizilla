// Script alternativo usando Admin SDK (requiere credenciales de servicio)
// Este script requiere un archivo de credenciales de servicio de Firebase
// Para obtenerlo: Firebase Console → Configuración del proyecto → Cuentas de servicio

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

// NOTA: Necesitas descargar el archivo de credenciales de servicio desde Firebase Console
// y guardarlo como 'serviceAccountKey.json' en la carpeta firebase/

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

try {
  const serviceAccount = JSON.parse(readFileSync(join(__dirname, 'serviceAccountKey.json'), 'utf8'));

  initializeApp({
    credential: cert(serviceAccount)
  });

  const db = getFirestore();

  async function initFirestore() {
    console.log('🚀 Inicializando colecciones en Firestore con Admin SDK...\n');

    try {
      // Crear vehículo de ejemplo
      console.log('📦 Creando vehículo de ejemplo...');
      const vehiculoRef = db.collection('vehiculos').doc();
      await vehiculoRef.set({
        patente: 'ABC123',
        marca: 'Toyota',
        modelo: 'Corolla',
        estado: 'disponible',
        km_actual: 50000
      });
      console.log('   ✅ Vehículo creado:', vehiculoRef.id);

      // Crear registro de mantenimiento de ejemplo
      console.log('🔧 Creando registro de mantenimiento...');
      const mantenimientoRef = db.collection('mantenimiento').doc();
      await mantenimientoRef.set({
        vehiculo_id: vehiculoRef.id,
        descripcion: 'Cambio de aceite y revisión general',
        fecha: Timestamp.now()
      });
      console.log('   ✅ Mantenimiento creado:', mantenimientoRef.id);

      console.log('\n✨ ¡Inicialización completada!');
      console.log('\n📌 Próximos pasos:');
      console.log('   1. Crea usuarios en Firebase Authentication');
      console.log('   2. Crea documentos en la colección "users" con los roles');
      console.log('   3. Las demás colecciones se crearán al usar la aplicación\n');

    } catch (error) {
      console.error('❌ Error:', error);
    }
  }

  initFirestore();

} catch (error) {
  console.log('⚠️  No se encontró serviceAccountKey.json');
  console.log('📝 Para usar este script:');
  console.log('   1. Ve a Firebase Console → Configuración del proyecto → Cuentas de servicio');
  console.log('   2. Genera una nueva clave privada');
  console.log('   3. Guarda el archivo JSON como "serviceAccountKey.json" en la carpeta firebase/');
  console.log('\n💡 Alternativa: Usa la Opción 1 del archivo firebase/INICIALIZAR_FIRESTORE.md');
}

