import { Link } from 'react-router-dom';

export default function Footer({ onNavigate }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-dark text-light border-top border-secondary mt-auto py-4">
      <div className="container-fluid px-4">
        <div className="row gy-3 align-items-center">
          <div className="col-md-5">
            <div className="d-flex align-items-center gap-2 mb-1">
              <i className="bi bi-wrench-adjustable-circle fs-5 text-primary"></i>
              <span className="fw-bold">Taller MSP Ingeniería Automotriz</span>
            </div>
          </div>

          <div className="col-md-4">
            <div className="d-flex flex-wrap gap-3 small">
              {onNavigate ? (
                <>
                  <button
                    type="button"
                    className="btn btn-link p-0 text-secondary text-decoration-none small"
                    onClick={() => onNavigate('inicio')}
                  >
                    Inicio
                  </button>
                  
                  <button
                    type="button"
                    className="btn btn-link p-0 text-secondary text-decoration-none small"
                    onClick={() => onNavigate('contacto')}
                  >
                    Contacto
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-secondary text-decoration-none">
                    Acceso
                  </Link>
                  <Link to="/registro" className="text-secondary text-decoration-none">
                    Registro
                  </Link>
                  <Link to="/recuperar-contrasena" className="text-secondary text-decoration-none">
                    Recuperar contraseña
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="col-md-3 text-md-end small text-secondary">
            <div>Bogotá, Colombia</div>
            <div>&copy; {currentYear} Taller MSP Ingeniería Automotriz</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
