import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import { collection, query, where, getDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

const ConductorHomeScreen = ({ navigation }) => {
  const { userData } = useAuth();
  const [viajes, setViajes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadViajes();
  }, []);

  const loadViajes = async () => {
    try {
      const q = query(
        collection(db, 'viajes'),
        where('conductor_id', '==', userData?.id)
      );
      const querySnapshot = await getDocs(q);
      const viajesList = [];

      for (const viajeDoc of querySnapshot.docs) {
        const data = viajeDoc.data();
        
        // Obtener datos de la solicitud
        const solicitudDoc = await getDoc(doc(db, 'solicitudes', data.solicitud_id));
        const solicitudData = solicitudDoc.exists() ? solicitudDoc.data() : {};
        
        // Obtener datos del empleado
        const empleadoDoc = await getDoc(doc(db, 'users', solicitudData.empleado_id));
        const empleadoData = empleadoDoc.exists() ? empleadoDoc.data() : {};
        
        // Obtener datos del vehículo
        const vehiculoDoc = await getDoc(doc(db, 'vehiculos', data.vehiculo_id));
        const vehiculoData = vehiculoDoc.exists() ? vehiculoDoc.data() : {};

        viajesList.push({
          id: viajeDoc.id,
          ...data,
          empleado_nombre: `${empleadoData.nombre || ''} ${empleadoData.apellido || ''}`.trim(),
          vehiculo_info: `${vehiculoData.patente || ''} - ${vehiculoData.marca || ''} ${vehiculoData.modelo || ''}`,
          origen: solicitudData.origen,
          destino: solicitudData.destino,
        });
      }

      viajesList.sort((a, b) => {
        const fechaA = a.fecha_asignado?.toDate?.() || new Date(0);
        const fechaB = b.fecha_asignado?.toDate?.() || new Date(0);
        return fechaB - fechaA;
      });

      setViajes(viajesList);
    } catch (error) {
      console.error('Error cargando viajes:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadViajes();
    setRefreshing(false);
  };

  const handleIniciarViaje = async (viajeId) => {
    try {
      await updateDoc(doc(db, 'viajes', viajeId), {
        estado: 'en_progreso',
      });
      await loadViajes();
    } catch (error) {
      console.error('Error iniciando viaje:', error);
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'asignado':
        return '#3b82f6';
      case 'en_progreso':
        return '#fbbf24';
      case 'finalizado':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  const renderViaje = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('DetalleViaje', { viaje: item })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>
          {item.origen} → {item.destino}
        </Text>
        <View
          style={[
            styles.estadoBadge,
            { backgroundColor: getEstadoColor(item.estado) },
          ]}
        >
          <Text style={styles.estadoText}>{item.estado}</Text>
        </View>
      </View>
      <Text style={styles.cardText}>Empleado: {item.empleado_nombre}</Text>
      <Text style={styles.cardText}>Vehículo: {item.vehiculo_info}</Text>
      {item.estado === 'asignado' && (
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleIniciarViaje(item.id)}
        >
          <Text style={styles.actionButtonText}>Iniciar Viaje</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>
        Bienvenido, {userData?.nombre} {userData?.apellido}
      </Text>

      <Text style={styles.sectionTitle}>Viajes Asignados</Text>

      <FlatList
        data={viajes}
        renderItem={renderViaje}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tienes viajes asignados</Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  welcome: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1f2937',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#1f2937',
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    color: '#1f2937',
  },
  estadoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  estadoText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  cardText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 5,
  },
  actionButton: {
    backgroundColor: '#2563eb',
    padding: 10,
    borderRadius: 6,
    marginTop: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    marginTop: 20,
  },
});

export default ConductorHomeScreen;

