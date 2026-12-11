import { Link } from 'react-router-dom';

export default function RecoverPassword() {
  return (
    <main className="container d-flex justify-content-center align-items-center min-vh-100">
      <section className="card shadow-sm p-4" style={{ maxWidth: '440px', width: '100%' }}>
        <h3 className="text-center mb-3">Recuperar contraseña</h3>
        <p className="text-muted">
          La recuperación automática no está habilitada en este servidor. Contacta
          al administrador del taller para restablecer tu acceso.
        </p>
        <Link to="/login" className="btn btn-primary w-100">
          Volver al inicio de sesión
        </Link>
      </section>
    </main>
  );
}
