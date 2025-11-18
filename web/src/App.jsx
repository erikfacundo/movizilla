import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Empleados from './pages/Empleados';
import Conductores from './pages/Conductores';
import Vehiculos from './pages/Vehiculos';
import Solicitudes from './pages/Solicitudes';
import Asignaciones from './pages/Asignaciones';
import Viajes from './pages/Viajes';
import Mantenimiento from './pages/Mantenimiento';
import Reportes from './pages/Reportes';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/empleados"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Empleados />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/conductores"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Conductores />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/vehiculos"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Vehiculos />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/solicitudes"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Solicitudes />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/asignaciones"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Asignaciones />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/viajes"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Viajes />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mantenimiento"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Mantenimiento />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/reportes"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'administrativo']}>
                <Layout>
                  <Reportes />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

