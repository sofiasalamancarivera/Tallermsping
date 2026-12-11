import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { useAuth } from '../../context/useAuth';
import { ROLE_BY_ID, ROLE_ID } from '../../utils/roleConfig';

const ROLES_DISPONIBLES = [
  'superadmin',
  'admin',
  'recepcionista',
  'tecnico',
  'cliente',
];

const INITIAL_EVENTO = {
  modulo: 'Usuarios y Roles',
  accion: 'Actualización de permisos',
  detalle: '',
  severidad: 'Media',
};

export default function Auditoria() {
  const { user } = useAuth();
  const [registros, setRegistros] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(INITIAL_EVENTO);
  const [filtroModulo, setFiltroModulo] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);

  const cargarAuditoria = useCallback(async () => {
    setLoading(true);
    try {
      const [resAud, resUsers] = await Promise.all([
        api.get('/auditoria').catch(() => ({ data: [] })),
        api
          .get('/users')
          .catch(() => api.get('/msp_usuarios').catch(() => ({ data: [] }))),
      ]);
      setRegistros(resAud.data || []);
      setUsuarios(
        (resUsers.data || []).map((account) => ({
          ...account,
          nombre: account.nombre || account.username || '',
          rol:
            ROLE_BY_ID[Number(account.ID_Rol ?? account.ID_rol)] ||
            account.rol ||
            'cliente',
        }))
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cargar = async () => {
      await cargarAuditoria();
    };
    void cargar();
  }, [cargarAuditoria]);

  const registrarEventoAuditoria = async ({ modulo, accion, detalle, severidad = 'Baja' }) => {
    const evento = {
      modulo,
      accion,
      detalle,
      severidad,
      usuario: user?.nombre || user?.email || 'Superadmin',
      rolActor: user?.rol || 'superadmin',
      fechaHora: new Date().toLocaleString('es-CO'),
    };
    await api.post('/auditoria', evento).catch(() => null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCrearRegistro = async (e) => {
    e.preventDefault();
    setMensaje('');

    await registrarEventoAuditoria({
      modulo: form.modulo,
      accion: form.accion.trim(),
      detalle: form.detalle.trim(),
      severidad: form.severidad,
    });

    setForm(INITIAL_EVENTO);
    setMensaje('Evento de auditoría registrado correctamente.');
    cargarAuditoria();
  };

  const handleCambiarRolUsuario = async (usuarioItem, nuevoRol) => {
    setMensaje('');
    await api.patch(`/users/${usuarioItem.id}`, {
      ID_Rol: ROLE_ID[nuevoRol],
    });

    await registrarEventoAuditoria({
      modulo: 'Usuarios y Roles',
      accion: 'Cambio de rol',
      detalle: `Usuario "${usuarioItem.email || usuarioItem.nombre}" cambió a rol "${nuevoRol}".`,
      severidad: 'Alta',
    });

    setMensaje(`Rol de ${usuarioItem.email || usuarioItem.nombre} actualizado a ${nuevoRol}.`);
    cargarAuditoria();
  };

  const registrosFiltrados = registros.filter((reg) => {
    const coincideModulo =
      filtroModulo === 'Todos' ||
      (reg.modulo || '').toLowerCase() === filtroModulo.toLowerCase();
    const q = busqueda.toLowerCase().trim();
    const coincideTexto =
      !q ||
      (reg.accion || '').toLowerCase().includes(q) ||
      (reg.detalle || '').toLowerCase().includes(q) ||
      (reg.usuario || '').toLowerCase().includes(q);
    return coincideModulo && coincideTexto;
  });

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <span className="badge bg-dark mb-1">SUPERADMIN</span>
          <h3 className="fw-bold mb-0">Auditoría y Trazabilidad — Taller MSP</h3>
          <small className="text-muted">
            Historial de movimientos críticos, cambios de rol y control de seguridad
          </small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/dashboard" className="btn btn-outline-primary btn-sm">
            Ir a Panel Admin
          </Link>
          <Link to="/superadmin/dashboard" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1"></i> Volver al Panel Superadmin
          </Link>
        </div>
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

      <div className="row g-4 mb-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white fw-semibold">
              Registrar Nota / Evento de Auditoría
            </div>
            <div className="card-body">
              <form onSubmit={handleCrearRegistro}>
                <div className="mb-3">
                  <label className="form-label">Módulo</label>
                  <select
                    name="modulo"
                    className="form-select"
                    value={form.modulo}
                    onChange={handleChange}
                  >
                    <option value="Usuarios y Roles">Usuarios y Roles</option>
                    <option value="Órdenes de Trabajo">Órdenes de Trabajo</option>
                    <option value="Inventarios">Inventarios</option>
                    <option value="Facturación">Facturación</option>
                    <option value="Configuración">Configuración</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Acción realizada</label>
                  <input
                    type="text"
                    name="accion"
                    className="form-control"
                    placeholder="Ej. Ajuste de inventario o cambio de rol"
                    value={form.accion}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Severidad</label>
                  <select
                    name="severidad"
                    className="form-select"
                    value={form.severidad}
                    onChange={handleChange}
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Detalle del movimiento</label>
                  <textarea
                    name="detalle"
                    className="form-control"
                    rows="3"
                    placeholder="Describe el cambio o novedad registrada..."
                    value={form.detalle}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-primary w-100">
                  Guardar en Bitácora
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
              <span className="fw-semibold">
                Bitácora de Eventos ({registrosFiltrados.length})
              </span>
              <div className="d-flex flex-wrap gap-2">
                <select
                  className="form-select form-select-sm"
                  style={{ width: '170px' }}
                  value={filtroModulo}
                  onChange={(e) => setFiltroModulo(e.target.value)}
                >
                  <option value="Todos">Todos los módulos</option>
                  <option value="Usuarios y Roles">Usuarios y Roles</option>
                  <option value="Órdenes de Trabajo">Órdenes de Trabajo</option>
                  <option value="Inventarios">Inventarios</option>
                  <option value="Facturación">Facturación</option>
                  <option value="Configuración">Configuración</option>
                </select>
                <input
                  type="search"
                  className="form-control form-control-sm"
                  style={{ width: '190px' }}
                  placeholder="Buscar evento o usuario..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Fecha / Hora</th>
                    <th>Módulo</th>
                    <th>Acción y Detalle</th>
                    <th>Responsable</th>
                    <th>Severidad</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        Cargando bitácora...
                      </td>
                    </tr>
                  ) : registrosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No hay eventos que coincidan con la búsqueda.
                      </td>
                    </tr>
                  ) : (
                    registrosFiltrados.map((registro) => (
                      <tr key={registro.id}>
                        <td>{registro.fechaHora || '—'}</td>
                        <td>{registro.modulo || '—'}</td>
                        <td>
                          <strong>{registro.accion || '—'}</strong>
                          <div className="small text-muted">{registro.detalle}</div>
                        </td>
                        <td>
                          {registro.usuario || '—'}
                          {registro.rolActor && (
                            <div className="small text-muted">{registro.rolActor}</div>
                          )}
                        </td>
                        <td>{registro.severidad || 'Baja'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-semibold">
          Gestión de Roles ({usuarios.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Usuario</th>
                <th>Rol actual</th>
                <th>Cambiar rol</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center py-4 text-muted">
                    No hay usuarios registrados.
                  </td>
                </tr>
              ) : (
                usuarios.map((usuarioItem) => (
                  <tr key={usuarioItem.id}>
                    <td>{usuarioItem.nombre || usuarioItem.email}</td>
                    <td>{usuarioItem.rol || 'cliente'}</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={usuarioItem.rol || 'cliente'}
                        onChange={(e) => handleCambiarRolUsuario(usuarioItem, e.target.value)}
                        aria-label={`Cambiar rol de ${usuarioItem.email || usuarioItem.nombre}`}
                      >
                        {ROLES_DISPONIBLES.map((rol) => (
                          <option key={rol} value={rol}>{rol}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
