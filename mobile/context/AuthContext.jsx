import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('🔧 Configurando listener de auth state...');
    
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        console.log('🔔 Auth state changed:', firebaseUser ? `Usuario: ${firebaseUser.uid}` : 'Sin usuario');
        
        if (firebaseUser) {
          setUser(firebaseUser);
          setLoading(true); // Mostrar loading mientras cargamos datos de Firestore
          
          try {
            console.log('📖 Obteniendo datos de Firestore para:', firebaseUser.uid);
            console.log('🔗 Intentando conectar a Firestore...');
            
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
            console.log('📄 Documento obtenido, existe:', userDoc.exists());
            
            if (userDoc.exists()) {
              const userDataFromFirestore = { id: firebaseUser.uid, ...userDoc.data() };
              console.log('✅ UserData cargado:', userDataFromFirestore);
              setUserData(userDataFromFirestore);
            } else {
              console.warn('⚠️ Usuario no encontrado en Firestore para:', firebaseUser.uid);
              console.warn('💡 Verifica que el documento exista en la colección "users"');
              setUserData(null);
              // Si no existe en Firestore, cerrar sesión
              await signOut(auth);
            }
          } catch (error) {
            console.error('❌ Error obteniendo datos del usuario:', error);
            console.error('📋 Detalles del error:', {
              code: error.code,
              message: error.message,
              stack: error.stack
            });
            setUserData(null);
          }
        } else {
          console.log('👤 No hay usuario autenticado');
          setUser(null);
          setUserData(null);
        }
        
        setLoading(false);
        console.log('✅ Estado actualizado, loading:', false);
      },
      (error) => {
        console.error('❌ Error en onAuthStateChanged:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    try {
      console.log('Iniciando login para:', email);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('Login exitoso, UID:', userCredential.user.uid);
      
      // No actualizamos el estado manualmente aquí
      // El onAuthStateChanged se disparará automáticamente y actualizará el estado
      // Esperamos un momento para que se dispare el listener
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return userCredential;
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setUserData(null);
  };

  const value = {
    user,
    userData,
    login,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

