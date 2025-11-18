import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

const HomeScreen = ({ navigation }) => {
  const { userData } = useAuth();
  const [solicitudes, setSolicitudes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSolicitudes();
  }, []);

  const loadSolicitudes = async () => {
    try {
      const q = query(
        collection(db, 'solicitudes'),
        where('empleado_id', '==', userData?.id)
      );
      const querySnapshot = await getDocs(q);
      const solicitudesList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      solicitudesList.sort((a, b) => {
        const fechaA = a.fecha_creado?.toDate?.() || new Date(0);
        const fechaB = b.fecha_creado?.toDate?.() || new Date(0);
        return fechaB - fechaA;
      });

      setSolicitudes(solicitudesList);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSolicitudes();
    setRefreshing(false);
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente':
        return '#fbbf24';
      case 'aprobado':
        return '#10b981';
      case 'rechazado':
        return '#ef4444';
      case 'asignado':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const renderSolicitud = ({ item }) => (
    <View style={styles.card}>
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
      <Text style={styles.cardText}>Motivo: {item.motivo}</Text>
      <Text style={styles.cardDate}>
        {item.fecha_creado?.toDate?.()?.toLocaleDateString() || 'N/A'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>
        Bienvenido, {userData?.nombre} {userData?.apellido}
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('SolicitarViaje')}
      >
        <Text style={styles.buttonText}>+ Solicitar Viaje</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Mis Solicitudes</Text>

      <FlatList
        data={solicitudes}
        renderItem={renderSolicitud}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No tienes solicitudes</Text>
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
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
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
  cardDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    marginTop: 20,
  },
});

export default HomeScreen;

