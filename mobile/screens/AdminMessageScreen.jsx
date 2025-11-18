import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';

const AdminMessageScreen = () => {
  const { userData } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Acceso Administrativo</Text>
      <Text style={styles.message}>
        Hola {userData?.nombre} {userData?.apellido}
      </Text>
      <Text style={styles.message}>
        Tu rol ({userData?.rol}) tiene acceso a la aplicación web de administración.
      </Text>
      <Text style={styles.instruction}>
        Por favor, utiliza la aplicación web para gestionar el sistema.
      </Text>
      <Text style={styles.note}>
        Esta aplicación mobile está diseñada para empleados y conductores.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1f2937',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 15,
    color: '#374151',
  },
  instruction: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 15,
    color: '#2563eb',
  },
  note: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
    color: '#6b7280',
    fontStyle: 'italic',
  },
});

export default AdminMessageScreen;

