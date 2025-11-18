import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';

const DetalleViajeScreen = ({ route, navigation }) => {
  const { viaje } = route.params;
  const [kmInicio, setKmInicio] = useState(viaje.km_inicio?.toString() || '');
  const [kmFin, setKmFin] = useState(viaje.km_fin?.toString() || '');
  const [loading, setLoading] = useState(false);

  const handleIniciar = async () => {
    if (!kmInicio) {
      Alert.alert('Error', 'Debes ingresar el kilometraje inicial');
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, 'viajes', viaje.id), {
        estado: 'en_progreso',
        km_inicio: parseInt(kmInicio),
      });
      Alert.alert('Éxito', 'Viaje iniciado correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error iniciando viaje:', error);
      Alert.alert('Error', 'No se pudo iniciar el viaje');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalizar = async () => {
    if (!kmFin) {
      Alert.alert('Error', 'Debes ingresar el kilometraje final');
      return;
    }

    setLoading(true);
    try {
      await updateDoc(doc(db, 'viajes', viaje.id), {
        estado: 'finalizado',
        km_fin: parseInt(kmFin),
      });

      // Actualizar vehículo a disponible
      await updateDoc(doc(db, 'vehiculos', viaje.vehiculo_id), {
        estado: 'disponible',
        km_actual: parseInt(kmFin),
      });

      Alert.alert('Éxito', 'Viaje finalizado correctamente', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      console.error('Error finalizando viaje:', error);
      Alert.alert('Error', 'No se pudo finalizar el viaje');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Detalle del Viaje</Text>

      <View style={styles.infoCard}>
        <Text style={styles.label}>Empleado:</Text>
        <Text style={styles.value}>{viaje.empleado_nombre}</Text>

        <Text style={styles.label}>Origen:</Text>
        <Text style={styles.value}>{viaje.origen}</Text>

        <Text style={styles.label}>Destino:</Text>
        <Text style={styles.value}>{viaje.destino}</Text>

        <Text style={styles.label}>Vehículo:</Text>
        <Text style={styles.value}>{viaje.vehiculo_info}</Text>

        <Text style={styles.label}>Estado:</Text>
        <Text style={[styles.value, styles.estado]}>{viaje.estado}</Text>
      </View>

      {viaje.estado === 'asignado' && (
        <View style={styles.form}>
          <Text style={styles.formTitle}>Iniciar Viaje</Text>
          <Text style={styles.inputLabel}>Kilometraje Inicial</Text>
          <TextInput
            style={styles.input}
            placeholder="Ingresa el km inicial"
            value={kmInicio}
            onChangeText={setKmInicio}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={styles.button}
            onPress={handleIniciar}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Iniciar Viaje</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {viaje.estado === 'en_progreso' && (
        <View style={styles.form}>
          <Text style={styles.formTitle}>Finalizar Viaje</Text>
          <Text style={styles.inputLabel}>Kilometraje Final</Text>
          <TextInput
            style={styles.input}
            placeholder="Ingresa el km final"
            value={kmFin}
            onChangeText={setKmFin}
            keyboardType="numeric"
          />
          <TouchableOpacity
            style={[styles.button, styles.buttonSuccess]}
            onPress={handleFinalizar}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Finalizar Viaje</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {viaje.estado === 'finalizado' && (
        <View style={styles.infoCard}>
          <Text style={styles.label}>KM Inicial:</Text>
          <Text style={styles.value}>{viaje.km_inicio || 'N/A'}</Text>

          <Text style={styles.label}>KM Final:</Text>
          <Text style={styles.value}>{viaje.km_fin || 'N/A'}</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
    color: '#1f2937',
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 20,
    margin: 20,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 10,
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  estado: {
    textTransform: 'capitalize',
    color: '#2563eb',
  },
  form: {
    backgroundColor: '#fff',
    padding: 20,
    margin: 20,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#1f2937',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  input: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonSuccess: {
    backgroundColor: '#10b981',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default DetalleViajeScreen;

