import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      <header className="navbar">
        <Link to="/" className="brand">
          TALLER MSP
          <span>Ingeniería Automotriz</span>
        </Link>
        <nav className="nav-links">
          <Link to="/login" className="btn btn-outline">
            Iniciar Sesión
          </Link>
          <Link to="/register" className="btn btn-primary">
            Registrarse
          </Link>
        </nav>
      </header>

      <section className="hero">
        <h1>Precisión y Confianza Técnica para tu Vehículo</h1>
        <p>
          Ecosistema centralizado en la gestión automotriz. Agenda citas, consulta
          cotizaciones y realiza seguimiento en tiempo real al estado de
          reparación de tu vehículo.
        </p>
        <div className="hero-actions">
          <Link to="/login" className="btn btn-primary">
            Ingresar al Sistema
          </Link>
          <Link to="/register" className="btn btn-outline">
            Crear Cuenta de Cliente
          </Link>
        </div>
      </section>

      <main className="container">
        <h2 className="section-title">Nuestras Especialidades Técnicas</h2>
        <div className="grid-cards">
          <article className="card">
            <h3>Mecánica de Motor</h3>
            <p>
              Diagnóstico computarizado, mantenimiento preventivo y reparación
              integral de motores.
            </p>
          </article>

          <article className="card">
            <h3>Electricidad y Electrónica</h3>
            <p>
              Revisión de sistemas eléctricos, sensores, baterías y módulos
              electrónicos.
            </p>
          </article>
        </div>
      </main>

      <footer>
        &copy; 2026 Taller MSP Ingeniería Automotriz. Todos los derechos
        reservados.
      </footer>
    </div>
  );
}
