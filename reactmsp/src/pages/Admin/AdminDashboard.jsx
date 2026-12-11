import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div data-rol="admin">
      <header className="navbar">
        <Link to="/admin/dashboard" className="brand">
          TALLER MSP
          <span>Módulo Administrativo</span>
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
              {user?.nombre || 'Administrador'}
            </span>
          </h2>
          <p style={{ color: 'var(--gris-acero)', fontSize: '0.9rem' }}>
            Gestión operativa, inventarios y control de procesos del taller.
          </p>
        </div>
        <span className="badge-rol">Rol: Administrador</span>
      </section>

      <main className="container">
        <h2 className="section-title">Gestión Operativa y Registros</h2>
        <div className="grid-cards">
          <div className="card">
            <h3>Órdenes de Trabajo</h3>
            <p>Crear, asignar y supervisar órdenes activas en el taller.</p>
            <Link to="/admin/ordenes" className="btn btn-primary">
              Gestionar
            </Link>
          </div>

          <div className="card">
            <h3>Registro de Clientes y Vehículos</h3>
            <p>Administrar base de datos de propietarios y fichas técnicas.</p>
            <Link to="/admin/clientes" className="btn btn-primary">
              Gestionar
            </Link>
          </div>

          <div className="card">
            <h3>Inventario de Repuestos y Herramientas</h3>
            <p>Control de stock, insumos y equipamiento técnico.</p>
            <Link to="/admin/inventarios" className="btn btn-primary">
              Ver Inventario
            </Link>
          </div>

          <div className="card">
            <h3>Cotizaciones y Facturación</h3>
            <p>Generar presupuestos y enviar facturas por correo o WhatsApp.</p>
            <Link to="/admin/facturacion" className="btn btn-primary">
              Facturar
            </Link>
          </div>

          <div className="card">
            <h3>Agendamiento de Citas</h3>
            <p>Control del calendario de ingresos al taller.</p>
            <Link to="/admin/citas" className="btn btn-primary">
              Ver Agenda
            </Link>
          </div>

          <div className="card">
            <h3>Áreas Técnicas</h3>
            <p>Acceso a paneles de Motor, Pintura, Latonería y Electricidad.</p>
            <Link to="/admin/areas-tecnicas" className="btn btn-primary">
              Ir a Áreas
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
