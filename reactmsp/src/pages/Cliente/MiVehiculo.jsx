import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { useAuth } from '../../context/useAuth';

const INITIAL_VEHICULO = {
  placa: '',
  marca: '',
  modelo: '',
  anio: '',
  color: '',
  kilometraje: '',
};

export default function MiVehiculo() {
  const { user } = useAuth();
  const [vehiculos, setVehiculos] = useState([]);
  const [form, setForm] = useState(INITIAL_VEHICULO);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const cargarVehiculos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/Vehiculo');

      const lista = res.data || [];
      const filtrados = user?.id
        ? lista.filter((v) => String(v.clienteId) === String(user.id))
        : lista;

      setVehiculos(filtrados);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const cargar = async () => {
      await cargarVehiculos();
    };
    void cargar();
  }, [cargarVehiculos]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'placa' ? value.toUpperCase() : value,
    }));
  };

  const handleAgregarVehiculo = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    const payload = {
      placa: form.placa.trim(),
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      anio: form.anio,
      color: form.color.trim(),
      kilometraje: Number(form.kilometraje || 0),
      clienteId: user?.id || 1,
    };

    try {
      await api.post('/Vehiculo', payload);
    } catch (requestError) {
      setError(requestError.message || 'No se pudo registrar el vehículo.');
      return;
    }

    setForm(INITIAL_VEHICULO);
    setMensaje('Vehículo registrado correctamente en tu perfil.');
    cargarVehiculos();
  };

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Mis Vehículos — Taller MSP</h3>
          <small className="text-muted">
            Consulta y registra los vehículos asociados a tu cuenta
          </small>
        </div>
        <Link to="/cliente/dashboard" className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-arrow-left me-1"></i> Volver al Portal
        </Link>
      </div>

      {mensaje && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {mensaje}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMensaje('')}
          ></button>
        </div>
      )}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">
              Registrar Nuevo Vehículo
            </div>
            <div className="card-body">
              <form onSubmit={handleAgregarVehiculo}>
                <div className="mb-3">
                  <label className="form-label">Placa</label>
                  <input
                    type="text"
                    name="placa"
                    className="form-control"
                    placeholder="ABC123"
                    value={form.placa}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Marca</label>
                    <input
                      type="text"
                      name="marca"
                      className="form-control"
                      placeholder="Ej. Mazda"
                      value={form.marca}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Modelo</label>
                    <input
                      type="text"
                      name="modelo"
                      className="form-control"
                      placeholder="Ej. CX-5"
                      value={form.modelo}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Año</label>
                    <input
                      type="number"
                      name="anio"
                      className="form-control"
                      placeholder="2022"
                      value={form.anio}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Color</label>
                    <input
                      type="text"
                      name="color"
                      className="form-control"
                      placeholder="Gris"
                      value={form.color}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Kilometraje actual</label>
                  <input
                    type="number"
                    name="kilometraje"
                    className="form-control"
                    min="0"
                    placeholder="45000"
                    value={form.kilometraje}
                    onChange={handleChange}
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100">
                  Guardar Vehículo
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          {loading ? (
            <div className="card border-0 shadow-sm p-4 text-center text-muted">
              Cargando tus vehículos...
            </div>
          ) : vehiculos.length === 0 ? (
            <div className="card border-0 shadow-sm p-4 text-center text-muted">
              Aún no tienes vehículos registrados. Agrega el primero desde el formulario.
            </div>
          ) : (
            <div className="row g-3">
              {vehiculos.map((veh) => (
                <div className="col-md-6" key={veh.id}>
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-dark fs-6">{veh.placa}</span>
                        <span className="text-muted small">{veh.anio || '—'}</span>
                      </div>
                      <h5 className="fw-bold mb-1">
                        {veh.marca} {veh.modelo}
                      </h5>
                      <p className="text-muted small mb-3">
                        Color: {veh.color || 'No especificado'} · Kilometraje:{' '}
                        {Number(veh.kilometraje || 0).toLocaleString('es-CO')} km
                      </p>
                      <Link
                        to="/cliente/seguimiento"
                        className="btn btn-sm btn-outline-primary"
                      >
                        Ver estado de reparación
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
