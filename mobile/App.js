import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginScreen from './screens/LoginScreen';
import EmpleadoHomeScreen from './screens/Empleado/HomeScreen';
import SolicitarViajeScreen from './screens/Empleado/SolicitarViajeScreen';
import ConductorHomeScreen from './screens/Conductor/HomeScreen';
import DetalleViajeScreen from './screens/Conductor/DetalleViajeScreen';
import AdminMessageScreen from './screens/AdminMessageScreen';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { userData, loading, logout } = useAuth();

  console.log('AppNavigator - loading:', loading, 'userData:', userData);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10 }}>Cargando...</Text>
      </View>
    );
  }

  if (!userData) {
    console.log('No hay userData, mostrando Login');
    return (
      <Stack.Navigator>
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    );
  }

  console.log('UserData encontrado, rol:', userData.rol);

  // Navegación según el rol
  if (userData.rol === 'empleado') {
    return (
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={EmpleadoHomeScreen}
          options={{
            title: 'MOVIZILLA',
            headerRight: () => (
              <TouchableOpacity onPress={logout} style={styles.logoutButton}>
                <Text style={styles.logoutText}>Salir</Text>
              </TouchableOpacity>
            ),
          }}
        />
        <Stack.Screen
          name="SolicitarViaje"
          component={SolicitarViajeScreen}
          options={{ title: 'Solicitar Viaje' }}
        />
      </Stack.Navigator>
    );
  }

  if (userData.rol === 'conductor') {
    return (
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={ConductorHomeScreen}
          options={{
            title: 'MOVIZILLA',
            headerRight: () => (
              <TouchableOpacity onPress={logout} style={styles.logoutButton}>
                <Text style={styles.logoutText}>Salir</Text>
              </TouchableOpacity>
            ),
          }}
        />
        <Stack.Screen
          name="DetalleViaje"
          component={DetalleViajeScreen}
          options={{ title: 'Detalle del Viaje' }}
        />
      </Stack.Navigator>
    );
  }

  // Si el rol no es empleado ni conductor (es admin o superadmin)
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="AdminMessage"
        component={AdminMessageScreen}
        options={{
          title: 'MOVIZILLA',
          headerRight: () => (
            <TouchableOpacity onPress={logout} style={styles.logoutButton}>
              <Text style={styles.logoutText}>Salir</Text>
            </TouchableOpacity>
          ),
        }}
      />
    </Stack.Navigator>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutButton: {
    marginRight: 10,
    padding: 5,
  },
  logoutText: {
    color: '#2563eb',
    fontWeight: '600',
  },
});

