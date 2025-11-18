import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig } from './firebase-config';

console.log('🔥 Inicializando Firebase...');
console.log('📋 Config:', {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain
});

// Inicializar app solo si no está inicializada
let app;
try {
  if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    console.log('✅ Firebase App inicializada');
  } else {
    app = getApps()[0];
    console.log('✅ Firebase App ya estaba inicializada');
  }
} catch (error) {
  console.error('❌ Error inicializando Firebase App:', error);
  throw error;
}

// Inicializar Auth con AsyncStorage para persistencia
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
  console.log('✅ Firebase Auth inicializado con AsyncStorage');
} catch (error) {
  // Si ya está inicializado, obtener la instancia existente
  if (error.code === 'auth/already-initialized') {
    console.log('⚠️ Auth ya estaba inicializado, obteniendo instancia existente');
    auth = getAuth(app);
  } else {
    console.error('❌ Error inicializando Auth:', error);
    throw error;
  }
}

// Inicializar Firestore
let db;
try {
  db = getFirestore(app);
  console.log('✅ Firebase Firestore inicializado');
  
  // Verificar conexión
  console.log('🔗 Firestore conectado al proyecto:', firebaseConfig.projectId);
} catch (error) {
  console.error('❌ Error inicializando Firestore:', error);
  throw error;
}

export { auth };
export { db };

