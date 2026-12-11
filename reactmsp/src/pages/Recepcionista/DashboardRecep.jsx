import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function RecepcionDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div data-rol="recepcionista">
      <header className="navbar">
        <Link to="/recepcionista/dashboard" className="brand">
          TALLER MSP
          <span>Recepción y Atención</span>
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
              {user?.nombre || 'Recepcionista'}
            </span>
          </h2>
          <p style={{ color: 'var(--gris-acero)', fontSize: '0.9rem' }}>
            Gestión de citas, ingreso de vehículos, clientes y cotizaciones iniciales.
          </p>
        </div>
        <span className="badge-rol">Rol: Recepcionista</span>
      </section>

      <main className="container">
        <h2 className="section-title">Operación de Recepción</h2>
        <div className="grid-cards">
          <div className="card">
            <h3>Agendamiento de Citas</h3>
            <p>Programar, reprogramar y confirmar citas de ingreso de clientes.</p>
            <Link to="/recepcionista/citas" className="btn btn-primary">
              Gestionar Citas
            </Link>
          </div>

          <div className="card">
            <h3>Registro de Cliente</h3>
            <p>Dar de alta nuevos clientes y actualizar datos de contacto.</p>
            <Link to="/recepcionista/clientes" className="btn btn-primary">
              Registrar Cliente
            </Link>
          </div>

          <div className="card">
            <h3>Registro de Vehículo</h3>
            <p>Asociar placa, marca, modelo, kilometraje y ficha técnica al cliente.</p>
            <Link to="/recepcionista/vehiculos" className="btn btn-primary">
              Registrar Vehículo
            </Link>
          </div>

          <div className="card">
            <h3>Cotizaciones</h3>
            <p>Elaborar cotizaciones preliminares según diagnóstico y servicios solicitados.</p>
            <Link to="/recepcionista/cotizaciones" className="btn btn-primary">
              Nueva Cotización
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
