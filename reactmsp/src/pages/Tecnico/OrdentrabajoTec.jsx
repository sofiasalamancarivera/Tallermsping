import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { useAuth } from '../../context/useAuth';

export default function OrdentrabajoTec() {
  const { user } = useAuth();
  const [ordenes, setOrdenes] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('Todas');
  const [soloMias, setSoloMias] = useState(false);
  const [notasPorOrden, setNotasPorOrden] = useState({});
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);

  const cargarOrdenes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/Orden_de_trabajo');
      setOrdenes(res.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cargar = async () => {
      await cargarOrdenes();
    };
    void cargar();
  }, [cargarOrdenes]);

  const handleCambiarEstado = async (orden, nuevoEstado) => {
    const nota = notasPorOrden[orden.id] ?? orden.diagnostico ?? '';
    await api.patch(`/Orden_de_trabajo/${orden.id}`, {
      estado: nuevoEstado,
      diagnostico: nota,
    });

    setMensaje(`Orden #${orden.id} actualizada a "${nuevoEstado}".`);
    cargarOrdenes();
  };

  const handleNotaChange = (ordenId, valor) => {
    setNotasPorOrden((prev) => ({ ...prev, [ordenId]: valor }));
  };

  const ordenesFiltradas = ordenes.filter((ord) => {
    const coincideEstado =
      filtroEstado === 'Todas' ||
      (ord.estado || '').toLowerCase() === filtroEstado.toLowerCase();

    const coincideTecnico =
      !soloMias ||
      !user?.id ||
      String(ord.tecnicoId) === String(user.id) ||
      String(ord.empleadoId) === String(user.id);

    return coincideEstado && coincideTecnico;
  });

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Órdenes de Trabajo — Técnico</h3>
          <small className="text-muted">
            Ejecución, actualización de estado y notas de taller
          </small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/tecnico/diagnostico" className="btn btn-primary btn-sm">
            <i className="bi bi-clipboard2-pulse me-1"></i> Ir a Diagnóstico
          </Link>
          <Link to="/tecnico/dashboard" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1"></i> Volver al Panel Técnico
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

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="fw-semibold">Filtrar por estado:</span>
            {['Todas', 'Pendiente', 'En diagnóstico', 'En reparación', 'Finalizada'].map(
              (estado) => (
                <button
                  key={estado}
                  type="button"
                  className={`btn btn-sm ${
                    filtroEstado === estado ? 'btn-dark' : 'btn-outline-secondary'
                  }`}
                  onClick={() => setFiltroEstado(estado)}
                >
                  {estado}
                </button>
              )
            )}
          </div>

          <div className="form-check">
            <input
              id="chkSoloMias"
              type="checkbox"
              className="form-check-input"
              checked={soloMias}
              onChange={(e) => setSoloMias(e.target.checked)}
            />
            <label htmlFor="chkSoloMias" className="form-check-label small">
              Solo asignadas a mí
            </label>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white fw-semibold">
          Órdenes en Taller ({ordenesFiltradas.length})
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Orden</th>
                <th>Vehículo</th>
                <th>Trabajo / Área</th>
                <th>Nota técnica</th>
                <th>Estado</th>
                <th className="text-end">Avance rápido</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    Cargando órdenes de trabajo...
                  </td>
                </tr>
              ) : ordenesFiltradas.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No hay órdenes de trabajo con este filtro.
                  </td>
                </tr>
              ) : (
                ordenesFiltradas.map((ord) => (
                  <tr key={ord.id}>
                    <td className="fw-semibold">#{ord.id}</td>
                    <td>
                      <span className="badge bg-dark">
                        {ord.placa || `Vehículo #${ord.vehiculoId || '—'}`}
                      </span>
                    </td>
                    <td>
                      <div>{ord.motivo || ord.descripcion || 'Servicio automotriz'}</div>
                      <small className="text-muted">
                        {ord.area || ord.especialidad || 'Taller general'}
                      </small>
                    </td>
                    <td style={{ minWidth: '200px' }}>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Nota de avance..."
                        value={notasPorOrden[ord.id] ?? ord.diagnostico ?? ''}
                        onChange={(e) => handleNotaChange(ord.id, e.target.value)}
                      />
                    </td>
                    <td>
                      <span className="badge bg-info text-dark">
                        {ord.estado || 'Pendiente'}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => handleCambiarEstado(ord, 'En reparación')}
                      >
                        Reparar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() => handleCambiarEstado(ord, 'Finalizada')}
                      >
                        Finalizar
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
  );
}
