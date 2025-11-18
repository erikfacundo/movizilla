import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    console.log('🖱️ BOTÓN PRESIONADO - handleLogin llamado');
    console.log('📝 Email:', email, 'Password length:', password.length);
    
    if (!email || !password) {
      console.log('⚠️ Campos vacíos');
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    console.log('🚀 Iniciando proceso de login...');
    setLoading(true);
    
    try {
      console.log('📧 Email:', email);
      console.log('🔐 Intentando autenticar con login()...');
      console.log('🔍 login function:', typeof login);
      
      if (!login) {
        throw new Error('La función login no está disponible');
      }
      
      const result = await login(email, password);
      console.log('✅ Login completado exitosamente, resultado:', result);
      // El estado se actualizará automáticamente y la navegación cambiará
    } catch (error) {
      console.error('❌ Error completo en login:', error);
      console.error('📋 Detalles completos:', JSON.stringify(error, null, 2));
      console.error('📋 Tipo de error:', typeof error);
      console.error('📋 Error code:', error?.code);
      console.error('📋 Error message:', error?.message);
      
      let errorMessage = 'Email o contraseña incorrectos';
      if (error?.code === 'auth/user-not-found') {
        errorMessage = 'Usuario no encontrado';
      } else if (error?.code === 'auth/wrong-password') {
        errorMessage = 'Contraseña incorrecta';
      } else if (error?.code === 'auth/invalid-email') {
        errorMessage = 'Email inválido';
      } else if (error?.code === 'auth/network-request-failed') {
        errorMessage = 'Error de conexión. Verifica tu internet';
      } else if (error?.code === 'auth/too-many-requests') {
        errorMessage = 'Demasiados intentos. Intenta más tarde';
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }
      
      console.log('🚨 Mostrando alerta con mensaje:', errorMessage);
      Alert.alert('Error de Login', errorMessage);
    } finally {
      console.log('🏁 Finalizando handleLogin, setLoading(false)');
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MOVIZILLA</Text>
      <Text style={styles.subtitle}>Iniciar Sesión</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={() => {
          console.log('👆 TouchableOpacity onPress ejecutado');
          handleLogin();
        }}
        disabled={loading}
        activeOpacity={0.7}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Iniciar Sesión</Text>
        )}
      </TouchableOpacity>
      
      {/* Botón de prueba para verificar que el contexto funciona */}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: '#10b981', marginTop: 10 }]}
        onPress={() => {
          console.log('🧪 Botón de prueba presionado');
          console.log('🔍 useAuth disponible:', typeof useAuth);
          console.log('🔍 login disponible:', typeof login);
          Alert.alert('Test', `Login function: ${typeof login}`);
        }}
      >
        <Text style={styles.buttonText}>🧪 Test Login Function</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#2563eb',
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LoginScreen;

