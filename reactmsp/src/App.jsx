import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { ROLE_HOME } from './utils/roleConfig';
import './App.css';

// Páginas públicas / Auth
import Home from './pages/Auth/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import RecoverPassword from './pages/Auth/RecoverPassword';

// SuperAdmin
import SuperAdminDashboard from './pages/superAdmin/SuperAdminDashboard';
import Auditoria from './pages/superAdmin/auditoria';

// Admin
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminPersonal from './pages/Admin/AdminPersonal';
import Facturacion from './pages/Admin/Facturacion';
import Inventario from './pages/Admin/Inventario';

// Recepcionista
import DashboardRecep from './pages/Recepcionista/DashboardRecep';
import AgendarCita from './pages/Recepcionista/AgendarCita';
import Clientes from './pages/Recepcionista/Clientes';
import Vehiculo from './pages/Recepcionista/Vehiculo';

// Técnico
import DashboardTecnico from './pages/Tecnico/DashboardTecnico';
import DiagnosticoVeh from './pages/Tecnico/DiagnosticoVeh';
import OrdentrabajoTec from './pages/Tecnico/OrdentrabajoTec';

// Cliente
import DashboardCliente from './pages/Cliente/DashboardCliente';
import MiVehiculo from './pages/Cliente/MiVehiculo';
import SeguimientoVeh from './pages/Cliente/SeguimientoVeh';

// Componentes compartidos
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Cotizaciones from './components/cotizaciones';
import HojaDigital from './components/HojaDigital';
import OrdenTrabajo from './components/ordentrabajo';

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-5 text-center">Cargando sesión...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const rol = (user.rol || '').toLowerCase();
  if (allowedRoles && !allowedRoles.includes(rol)) {
    return <Navigate to={ROLE_HOME[rol] || '/login'} replace />;
  }

  return children;
}

function ModuloWrapper({ backTo, backLabel, subtitulo, children }) {
  return (
    <div className="app-shell">
      <Navbar subtitulo={subtitulo} />
      <div className="app-content container-fluid px-4 pt-3">
        <div className="mb-2">
          <Link to={backTo} className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1"></i> {backLabel}
          </Link>
        </div>
        {children}
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/recuperar-contrasena" element={<RecoverPassword />} />

          {/* ==================== SUPERADMIN ==================== */}
          <Route
            path="/superadmin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <SuperAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/auditoria"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <Auditoria />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/usuarios"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <Auditoria />
              </ProtectedRoute>
            }
          />
          <Route
            path="/superadmin/configuracion"
            element={
              <ProtectedRoute allowedRoles={['superadmin']}>
                <AdminPersonal />
              </ProtectedRoute>
            }
          />

          {/* ==================== ADMIN (y Superadmin) ==================== */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/personal"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <AdminPersonal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/facturacion"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <Facturacion />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/inventarios"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <Inventario />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/ordenes"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <ModuloWrapper
                  backTo="/admin/dashboard"
                  backLabel="Volver al Panel Admin"
                  subtitulo="Gestión de Órdenes"
                >
                  <OrdenTrabajo canCreate={true} />
                </ModuloWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/clientes"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <Clientes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/citas"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <AgendarCita />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/areas-tecnicas"
            element={
              <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
                <ModuloWrapper
                  backTo="/admin/dashboard"
                  backLabel="Volver al Panel Admin"
                  subtitulo="Hoja Digital y Áreas Técnicas"
                >
                  <HojaDigital />
                </ModuloWrapper>
              </ProtectedRoute>
            }
          />

          {/* ==================== RECEPCIONISTA ==================== */}
          <Route
            path="/recepcionista/dashboard"
            element={
              <ProtectedRoute allowedRoles={['recepcionista', 'admin', 'superadmin']}>
                <DashboardRecep />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recepcionista/citas"
            element={
              <ProtectedRoute allowedRoles={['recepcionista', 'admin', 'superadmin']}>
                <AgendarCita />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recepcionista/clientes"
            element={
              <ProtectedRoute allowedRoles={['recepcionista', 'admin', 'superadmin']}>
                <Clientes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recepcionista/vehiculos"
            element={
              <ProtectedRoute allowedRoles={['recepcionista', 'admin', 'superadmin']}>
                <Vehiculo />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recepcionista/cotizaciones"
            element={
              <ProtectedRoute allowedRoles={['recepcionista', 'admin', 'superadmin']}>
                <ModuloWrapper
                  backTo="/recepcionista/dashboard"
                  backLabel="Volver a Recepción"
                  subtitulo="Cotizaciones Iniciales"
                >
                  <Cotizaciones soloLecturaCliente={false} />
                </ModuloWrapper>
              </ProtectedRoute>
            }
          />

          {/* ==================== TÉCNICO ==================== */}
          <Route
            path="/tecnico/dashboard"
            element={
              <ProtectedRoute allowedRoles={['tecnico', 'admin', 'superadmin']}>
                <DashboardTecnico />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tecnico/ordenes"
            element={
              <ProtectedRoute allowedRoles={['tecnico', 'admin', 'superadmin']}>
                <OrdentrabajoTec />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tecnico/diagnostico"
            element={
              <ProtectedRoute allowedRoles={['tecnico', 'admin', 'superadmin']}>
                <DiagnosticoVeh />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tecnico/hoja-digital"
            element={
              <ProtectedRoute allowedRoles={['tecnico', 'admin', 'superadmin']}>
                <ModuloWrapper
                  backTo="/tecnico/dashboard"
                  backLabel="Volver al Panel Técnico"
                  subtitulo="Hoja Digital Vehicular"
                >
                  <HojaDigital />
                </ModuloWrapper>
              </ProtectedRoute>
            }
          />
          <Route
            path="/tecnico/proceso-reparacion"
            element={
              <ProtectedRoute allowedRoles={['tecnico', 'admin', 'superadmin']}>
                <OrdentrabajoTec />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tecnico/insumos"
            element={
              <ProtectedRoute allowedRoles={['tecnico', 'admin', 'superadmin']}>
                <Inventario />
              </ProtectedRoute>
            }
          />

          {/* ==================== CLIENTE ==================== */}
          <Route
            path="/cliente/dashboard"
            element={
              <ProtectedRoute allowedRoles={['cliente', 'usuario']}>
                <DashboardCliente />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/vehiculos"
            element={
              <ProtectedRoute allowedRoles={['cliente', 'usuario']}>
                <MiVehiculo />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/seguimiento"
            element={
              <ProtectedRoute allowedRoles={['cliente', 'usuario']}>
                <SeguimientoVeh />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/agendar-cita"
            element={
              <ProtectedRoute allowedRoles={['cliente', 'usuario']}>
                <AgendarCita />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cliente/cotizaciones"
            element={
              <ProtectedRoute allowedRoles={['cliente', 'usuario']}>
                <ModuloWrapper
                  backTo="/cliente/dashboard"
                  backLabel="Volver al Portal"
                  subtitulo="Mis Cotizaciones"
                >
                  <Cotizaciones soloLecturaCliente={true} />
                </ModuloWrapper>
              </ProtectedRoute>
            }
          />

          {/* Cualquier otra ruta */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
