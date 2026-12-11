import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './Styles/Navbar.css';

const ROLE_DASHBOARD = {
  superadmin: '/superadmin/dashboard',
  admin: '/admin/dashboard',
  recepcionista: '/recepcionista/dashboard',
  tecnico: '/tecnico/dashboard',
  cliente: '/cliente/dashboard',
};

export default function Navbar({ subtitulo = 'Ingeniería Automotriz' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const rolActual = (user?.rol || '').toLowerCase();
  const homePath = user ? ROLE_DASHBOARD[rolActual] || '/' : '/';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="msp-navbar">
      <Link to={homePath} className="msp-brand">
        <i className="bi bi-wrench-adjustable-circle"></i>
        <div>
          <span className="msp-brand-title">TALLER MSP</span>
          <small className="msp-brand-sub">{subtitulo}</small>
        </div>
      </Link>

      <nav className="msp-nav-links">
        {user ? (
          <>
            <span className="msp-nav-user">
              {user.nombre || user.email}{' '}
              <span className="msp-badge-rol">{user.rol}</span>
            </span>
            <Link to={homePath} className="msp-btn-outline">
              Panel Principal
            </Link>
            <button
              type="button"
              className="msp-btn-primary"
              onClick={handleLogout}
            >
              Cerrar Sesión
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="msp-btn-outline">
              Iniciar Sesión
            </Link>
            <Link to="/register" className="msp-btn-primary">
              Registrarse
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
