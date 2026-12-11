import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const INITIAL_CLIENTE = {
  nombre: '',
  documento: '',
  telefono: '',
  email: '',
  direccion: '',
};

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(INITIAL_CLIENTE);
  const [editingId, setEditingId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarClientes = useCallback(async () => {
    const res = await api.get('/Cliente');
    setClientes(res.data || []);
  }, []);

  useEffect(() => {
    const cargar = async () => {
      await cargarClientes();
    };
    void cargar();
  }, [cargarClientes]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');

    const payload = {
      nombre: form.nombre.trim(),
      documento: form.documento.trim(),
      telefono: form.telefono.trim(),
      email: form.email.trim(),
      direccion: form.direccion.trim(),
    };

    if (editingId) {
      await api.put(`/Cliente/${editingId}`, payload);
      setMensaje('Datos del cliente actualizados.');
    } else {
      await api.post('/Cliente', payload);
      setMensaje('Cliente registrado exitosamente.');
    }

    setForm(INITIAL_CLIENTE);
    setEditingId(null);
    cargarClientes();
  };

  const handleEditar = (cli) => {
    setEditingId(cli.id);
    setForm({
      nombre: cli.nombre || '',
      documento: cli.documento || '',
      telefono: cli.telefono || '',
      email: cli.email || '',
      direccion: cli.direccion || '',
    });
  };

  const handleEliminar = async (id) => {
    await api.delete(`/Cliente/${id}`);
    setMensaje('Cliente eliminado.');
    cargarClientes();
  };

  const filtrados = clientes.filter((c) => {
    const q = busqueda.toLowerCase();
    return (
      (c.nombre || '').toLowerCase().includes(q) ||
      (c.documento || '').toLowerCase().includes(q) ||
      (c.telefono || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Registro de Clientes — Taller MSP</h3>
          <small className="text-muted">Alta y actualización de propietarios de vehículos</small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/recepcionista/vehiculos" className="btn btn-outline-primary btn-sm">
            Ir a Vehículos
          </Link>
          <Link to="/recepcionista/dashboard" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1"></i> Volver a Recepción
          </Link>
        </div>
      </div>

      {mensaje && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          {mensaje}
          <button type="button" className="btn-close" onClick={() => setMensaje('')}></button>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">
              {editingId ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Nombre completo</label>
                  <input
                    type="text"
                    name="nombre"
                    className="form-control"
                    value={form.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Documento / Cédula</label>
                  <input
                    type="text"
                    name="documento"
                    className="form-control"
                    value={form.documento}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Teléfono / WhatsApp</label>
                  <input
                    type="text"
                    name="telefono"
                    className="form-control"
                    value={form.telefono}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Correo electrónico</label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Dirección</label>
                  <input
                    type="text"
                    name="direccion"
                    className="form-control"
                    value={form.direccion}
                    onChange={handleChange}
                  />
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary w-100">
                    {editingId ? 'Guardar Cambios' : 'Guardar Cliente'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setForm(INITIAL_CLIENTE);
                      }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
              <span className="fw-semibold">Clientes Registrados ({filtrados.length})</span>
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ maxWidth: '240px' }}
                placeholder="Buscar por nombre o cédula..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Cliente</th>
                    <th>Documento</th>
                    <th>Contacto</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-muted">
                        No se encontraron clientes.
                      </td>
                    </tr>
                  ) : (
                    filtrados.map((cli) => (
                      <tr key={cli.id}>
                        <td>
                          <div className="fw-semibold">{cli.nombre}</div>
                          <small className="text-muted">{cli.direccion || 'Bogotá'}</small>
                        </td>
                        <td>{cli.documento || '—'}</td>
                        <td>
                          <div>{cli.telefono}</div>
                          <small className="text-muted">{cli.email || '—'}</small>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => handleEditar(cli)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleEliminar(cli.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
