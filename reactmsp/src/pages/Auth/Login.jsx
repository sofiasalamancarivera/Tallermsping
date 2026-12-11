import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { ROLE_HOME } from '../../utils/roleConfig';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await login(email.trim(), password);
      if (result.success) {
        const rol = (result.role || '').toLowerCase();
        navigate(ROLE_HOME[rol] || '/dashboard', { replace: true });
      } else {
        setError(result.message || 'Credenciales inválidas');
      }
    } catch (requestError) {
      if (requestError.response?.status === 400) {
        setError('Correo o contraseña incorrectos.');
      } else if (requestError.request && !requestError.response) {
        setError('No se pudo conectar con la API. Comprueba que el backend esté iniciado.');
      } else {
        setError(requestError.message || 'No fue posible iniciar sesión.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card shadow-sm p-4" style={{ maxWidth: '420px', width: '100%' }}>
        <h3 className="text-center mb-1">Iniciar Sesión</h3>
        <p className="text-center text-muted small mb-4">Taller MSP Ingeniería Automotriz</p>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="loginEmail" className="form-label">Correo electrónico</label>
            <input
              id="loginEmail"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="loginPassword" className="form-label">Contraseña</label>
            <input
              id="loginPassword"
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
            {submitting ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <div className="text-center mt-3 small">
          <Link to="/recuperar-contrasena">¿Olvidaste tu contraseña?</Link>
        </div>
        <div className="text-center mt-2 small">
          ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </div>
      </div>
    </div>
  );
}
