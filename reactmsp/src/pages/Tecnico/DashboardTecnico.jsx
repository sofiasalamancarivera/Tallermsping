import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function TecnicoDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div data-rol="tecnico">
      <header className="navbar">
        <Link to="/tecnico/dashboard" className="brand">
          TALLER MSP
          <span>Área Técnica y Diagnóstico</span>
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
            Bienvenido,{' '}
            <span id="nombreUsuarioActivo">
              {user?.nombre || 'Técnico Especialista'}
            </span>
          </h2>
          <p style={{ color: 'var(--gris-acero)', fontSize: '0.9rem' }}>
            Ejecución de órdenes de trabajo, hoja digital y avance de reparación.
          </p>
        </div>
        <span className="badge-rol">Rol: Técnico Especialista</span>
      </section>

      <main className="container">
        <h2 className="section-title">Tareas en Taller</h2>
        <div className="grid-cards">
          <div className="card">
            <h3>Órdenes de Trabajo Asignadas</h3>
            <p>Revisar vehículos asignados en Motor, Pintura, Latonería o Electricidad.</p>
            <Link to="/tecnico/ordenes" className="btn btn-primary">
              Ver Órdenes
            </Link>
          </div>

          <div className="card">
            <h3>Hoja Digital</h3>
            <p>Registrar hallazgos técnicos, evidencias y checklist de diagnóstico.</p>
            <Link to="/tecnico/hoja-digital" className="btn btn-primary">
              Abrir Hoja Digital
            </Link>
          </div>

          <div className="card">
            <h3>Proceso de Reparación</h3>
            <p>Actualizar el estado del vehículo para visibilidad en tiempo real.</p>
            <Link to="/tecnico/proceso-reparacion" className="btn btn-primary">
              Actualizar Estado
            </Link>
          </div>

          <div className="card">
            <h3>Repuestos y Herramientas</h3>
            <p>Solicitar repuestos necesarios y verificar herramientas asignadas.</p>
            <Link to="/tecnico/insumos" className="btn btn-primary">
              Consultar Insumos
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
