import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function ClienteDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div data-rol="usuario">
      <header className="navbar">
        <Link to="/cliente/dashboard" className="brand">
          TALLER MSP
          <span>Portal de Clientes</span>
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
            Hola,{' '}
            <span id="nombreUsuarioActivo">
              {user?.nombre || 'Cliente'}
            </span>
          </h2>
          <p style={{ color: 'var(--gris-acero)', fontSize: '0.9rem' }}>
            Consulta el estado de tu vehículo, agenda citas o solicita cotizaciones.
          </p>
        </div>
        <span className="badge-rol">Rol: Cliente</span>
      </section>

      <main className="container">
        <h2 className="section-title">Servicios Disponibles</h2>
        <div className="grid-cards">
          <div className="card">
            <h3>Agendamiento de Cita</h3>
            <p>Programa una revisión para tu vehículo en la fecha y hora que prefieras.</p>
            <Link to="/cliente/agendar-cita" className="btn btn-primary">
              Agendar Cita
            </Link>
          </div>

          <div className="card">
            <h3>Mis Cotizaciones</h3>
            <p>Revisa y aprueba los presupuestos generados para tus servicios.</p>
            <Link to="/cliente/cotizaciones" className="btn btn-primary">
              Ver Cotizaciones
            </Link>
          </div>

          <div className="card">
            <h3>Catálogo de Servicios</h3>
            <p>Explora detalles de Motor, Pintura, Latonería y Electricidad.</p>
            <Link to="/cliente/servicios" className="btn btn-primary">
              Explorar
            </Link>
          </div>

          <div className="card">
            <h3>Contáctenos y Nosotros</h3>
            <p>Comunícate directamente con nuestros asesores técnicos.</p>
            <Link to="/cliente/contacto" className="btn btn-primary">
              Contactar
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
