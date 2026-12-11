import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const INITIAL_FORM = {
  nombre: '',
  cargo: 'Técnico Especialista',
  especialidadId: '',
  telefono: '',
  email: '',
  estado: 'Activo',
};

export default function AdminPersonal() {
  const [empleados, setEmpleados] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);

  const cargarDatos = async () => {
    try {
      const [resEmp, resEsp] = await Promise.all([
        api.get('/Empleados').catch(() => ({ data: [] })),
        api.get('/Cargo_Empleado').catch(() => ({ data: [] })),
      ]);
      setEmpleados(resEmp.data);
      setEspecialidades(resEsp.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');

    const payload = {
      ...form,
      nombre: form.nombre.trim(),
      telefono: form.telefono.trim(),
      email: form.email.trim(),
    };

    if (editingId) {
      await api.put(`/Empleados/${editingId}`, payload);
      setMensaje('Datos del colaborador actualizados correctamente.');
    } else {
      await api.post('/Empleados', payload);
      setMensaje('Nuevo colaborador registrado en Taller MSP.');
    }

    setForm(INITIAL_FORM);
    setEditingId(null);
    cargarDatos();
  };

  const handleEditar = (emp) => {
    setEditingId(emp.id);
    setForm({
      nombre: emp.nombre || '',
      cargo: emp.cargo || 'Técnico Especialista',
      especialidadId: emp.especialidadId || '',
      telefono: emp.telefono || '',
      email: emp.email || '',
      estado: emp.estado || 'Activo',
    });
  };

  const handleEliminar = async (id) => {
    await api.delete(`/Empleados/${id}`);
    setMensaje('Registro de personal eliminado.');
    cargarDatos();
  };

  const obtenerEspecialidadNombre = (id) => {
    const esp = especialidades.find((item) => String(item.id) === String(id));
    return esp ? esp.nombre : 'General';
  };

  const filtrados = empleados.filter((emp) => {
    const q = busqueda.toLowerCase();
    return (
      (emp.nombre || '').toLowerCase().includes(q) ||
      (emp.cargo || '').toLowerCase().includes(q) ||
      (emp.email || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Gestión de Personal — Taller MSP</h3>
          <small className="text-muted">Administración de técnicos, cargos y especialidades</small>
        </div>
        <Link to="/admin/dashboard" className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-arrow-left me-1"></i> Volver al Panel Admin
        </Link>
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
              {editingId ? 'Editar Colaborador' : 'Registrar Colaborador'}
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
                  <label className="form-label">Cargo / Rol operativo</label>
                  <select
                    name="cargo"
                    className="form-select"
                    value={form.cargo}
                    onChange={handleChange}
                  >
                    <option value="Administrador">Administrador</option>
                    <option value="Recepcionista">Recepcionista</option>
                    <option value="Técnico Especialista">Técnico Especialista</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Especialidad técnica</label>
                  <select
                    name="especialidadId"
                    className="form-select"
                    value={form.especialidadId}
                    onChange={handleChange}
                  >
                    <option value="">Sin especialidad / General</option>
                    {especialidades.map((esp) => (
                      <option key={esp.id} value={esp.id}>
                        {esp.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Teléfono</label>
                  <input
                    type="text"
                    name="telefono"
                    className="form-control"
                    value={form.telefono}
                    onChange={handleChange}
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
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Estado</label>
                  <select
                    name="estado"
                    className="form-select"
                    value={form.estado}
                    onChange={handleChange}
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary w-100">
                    {editingId ? 'Guardar Cambios' : 'Agregar Personal'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setForm(INITIAL_FORM);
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
              <span className="fw-semibold">Equipo Registrado ({filtrados.length})</span>
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ maxWidth: '240px' }}
                placeholder="Buscar por nombre o cargo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Nombre</th>
                    <th>Cargo</th>
                    <th>Especialidad</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        Cargando personal...
                      </td>
                    </tr>
                  ) : filtrados.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No hay registros de personal.
                      </td>
                    </tr>
                  ) : (
                    filtrados.map((emp) => (
                      <tr key={emp.id}>
                        <td>
                          <div className="fw-semibold">{emp.nombre}</div>
                          <small className="text-muted">{emp.email}</small>
                        </td>
                        <td>{emp.cargo}</td>
                        <td>{obtenerEspecialidadNombre(emp.especialidadId)}</td>
                        <td>
                          <span
                            className={`badge ${
                              emp.estado === 'Activo' ? 'bg-success' : 'bg-secondary'
                            }`}
                          >
                            {emp.estado || 'Activo'}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => handleEditar(emp)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleEliminar(emp.id)}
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
