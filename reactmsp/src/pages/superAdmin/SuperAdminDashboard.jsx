import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function SuperadminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div data-rol="superadmin">
      <header className="navbar">
        <Link to="/superadmin/dashboard" className="brand">
          TALLER MSP
          <span>Control Global del Sistema</span>
        </Link>
        <nav className="nav-links">
          <button
            id="btnLogout"
            type="button"
            className="btn btn-outline"
            onClick={handleLogout}
          >
            Cerrar Sesión
          </button>
        </nav>
      </header>

      <section className="dashboard-header">
        <div>
          <h2>
            Control Maestro,{' '}
            <span id="nombreUsuarioActivo">
              {user?.nombre || 'Superadmin'}
            </span>
          </h2>
          <p style={{ color: 'var(--gris-acero)', fontSize: '0.9rem' }}>
            Administración de roles, cuentas de acceso, auditoría y supervisión integral.
          </p>
        </div>
        <span className="badge-rol">Rol: Superadmin</span>
      </section>

      <main className="container">
        <h2 className="section-title">Administración Global y Seguridad</h2>
        <div className="grid-cards">
          <div className="card">
            <h3>Gestión de Usuarios y Roles</h3>
            <p>
              Crear, editar o desactivar cuentas de Administrador, Recepcionista, Técnico y Cliente.
            </p>
            <Link to="/superadmin/usuarios" className="btn btn-primary">
              Administrar Usuarios
            </Link>
          </div>

          <div className="card">
            <h3>Auditoría y Trazabilidad</h3>
            <p>
              Revisar historial de cambios, eliminaciones y movimientos críticos del sistema.
            </p>
            <Link to="/superadmin/auditoria" className="btn btn-primary">
              Ver Auditoría
            </Link>
          </div>

          <div className="card">
            <h3>Supervisión Operativa</h3>
            <p>
              Acceso directo a órdenes de trabajo, cotizaciones, inventarios y facturación.
            </p>
            <Link to="/admin/dashboard" className="btn btn-primary">
              Ir a Panel Admin
            </Link>
          </div>

          <div className="card">
            <h3>Configuración del Sistema</h3>
            <p>
              Ajustar cargos, especialidades técnicas y parámetros generales de Taller MSP.
            </p>
            <Link to="/superadmin/configuracion" className="btn btn-primary">
              Configurar
            </Link>
          </div>
        </div>
      </main>

      <footer>
        &copy; 2026 Taller MSP Ingeniería Automotriz 
      </footer>
    </div>
  );
}
