// Script para crear usuarios de prueba con diferentes roles
// Este script requiere el Admin SDK de Firebase

import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function createUsers() {
  console.log('🚀 Creando usuarios de prueba...\n');

  try {
    // Intentar cargar credenciales de servicio
    let serviceAccount;
    const possiblePaths = [
      join(__dirname, 'serviceAccountKey.json'),
      join(__dirname, 'movi-935b0-firebase-adminsdk-fbsvc-9d5c36e1a7.json'),
      join(__dirname, '..', 'serviceAccountKey.json')
    ];
    
    let found = false;
    for (const path of possiblePaths) {
      try {
        serviceAccount = JSON.parse(readFileSync(path, 'utf8'));
        found = true;
        console.log(`✅ Credenciales encontradas en: ${path}\n`);
        break;
      } catch (error) {
        // Continuar buscando
      }
    }
    
    if (!found) {
      console.log('⚠️  No se encontró el archivo de credenciales de servicio');
      console.log('\n📝 Buscando en:');
      possiblePaths.forEach(p => console.log(`   - ${p}`));
      console.log('\n💡 Alternativa: Crea los usuarios manualmente desde Firebase Console (ver CREAR_USUARIOS.md)\n');
      return;
    }

    // Inicializar Admin SDK
    initializeApp({
      credential: cert(serviceAccount)
    });

    const auth = getAuth();
    const db = getFirestore();

    const users = [
      {
        email: 'superadmin@movizilla.com',
        password: 'superadmin123',
        nombre: 'Super',
        apellido: 'Admin',
        rol: 'superadmin'
      },
      {
        email: 'admin@movizilla.com',
        password: 'admin123',
        nombre: 'Admin',
        apellido: 'Sistema',
        rol: 'administrativo'
      },
      {
        email: 'empleado@movizilla.com',
        password: 'empleado123',
        nombre: 'Juan',
        apellido: 'Pérez',
        rol: 'empleado',
        sector: 'Ventas'
      },
      {
        email: 'conductor@movizilla.com',
        password: 'conductor123',
        nombre: 'Carlos',
        apellido: 'García',
        rol: 'conductor',
        licencia: '12345678',
        vencimiento: '2025-12-31'
      }
    ];

    console.log('📝 Creando usuarios en Authentication...\n');

    for (const userData of users) {
      try {
        // Crear usuario en Authentication
        const userRecord = await auth.createUser({
          email: userData.email,
          password: userData.password,
          displayName: `${userData.nombre} ${userData.apellido}`
        });

        console.log(`✅ Usuario creado: ${userData.email} (${userData.rol})`);
        console.log(`   UID: ${userRecord.uid}`);

        // Crear documento en Firestore users
        await db.collection('users').doc(userRecord.uid).set({
          nombre: userData.nombre,
          apellido: userData.apellido,
          email: userData.email,
          rol: userData.rol
        });
        console.log(`   ✅ Documento creado en Firestore\n`);

        // Si es empleado, crear documento en empleados
        if (userData.rol === 'empleado') {
          await db.collection('empleados').add({
            userId: userRecord.uid,
            sector: userData.sector || 'General'
          });
          console.log(`   ✅ Documento creado en empleados\n`);
        }

        // Si es conductor, crear documento en conductores
        if (userData.rol === 'conductor') {
          await db.collection('conductores').add({
            userId: userRecord.uid,
            licencia: userData.licencia || '00000000',
            vencimiento: userData.vencimiento || '2025-12-31'
          });
          console.log(`   ✅ Documento creado en conductores\n`);
        }

      } catch (error) {
        if (error.code === 'auth/email-already-exists') {
          console.log(`⚠️  Usuario ${userData.email} ya existe, omitiendo...\n`);
        } else {
          console.error(`❌ Error creando ${userData.email}:`, error.message);
        }
      }
    }

    console.log('✨ ¡Usuarios creados exitosamente!\n');
    console.log('📋 Credenciales de acceso:');
    console.log('   Superadmin: superadmin@movizilla.com / superadmin123');
    console.log('   Admin: admin@movizilla.com / admin123');
    console.log('   Empleado: empleado@movizilla.com / empleado123');
    console.log('   Conductor: conductor@movizilla.com / conductor123\n');

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

createUsers()
  .then(() => {
    console.log('✅ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error fatal:', error);
    process.exit(1);
  });

