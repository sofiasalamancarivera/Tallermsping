import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { useAuth } from '../../context/useAuth';

const ESTADOS_PROGRESO = {
  pendiente: { label: 'Recibido en taller', porcentaje: 20, color: 'bg-secondary' },
  diagnostico: { label: 'En diagnóstico técnico', porcentaje: 40, color: 'bg-info' },
  'en diagnostico': { label: 'En diagnóstico técnico', porcentaje: 40, color: 'bg-info' },
  'en proceso': { label: 'En reparación', porcentaje: 70, color: 'bg-primary' },
  'en reparacion': { label: 'En reparación', porcentaje: 70, color: 'bg-primary' },
  finalizado: { label: 'Listo para entrega', porcentaje: 100, color: 'bg-success' },
  completada: { label: 'Listo para entrega', porcentaje: 100, color: 'bg-success' },
};

export default function SeguimientoVeh() {
  const { user } = useAuth();
  const [ordenes, setOrdenes] = useState([]);
  const [hojasDigitales, setHojasDigitales] = useState([]);
  const [filtroPlaca, setFiltroPlaca] = useState('');
  const [loading, setLoading] = useState(true);

  const cargarSeguimiento = useCallback(async () => {
    setLoading(true);
    try {
      const [resOrd, resHojas] = await Promise.all([
        api.get('/Orden_de_trabajo').catch(() => ({ data: [] })),
        api.get('/Hoja_Digital').catch(() => ({ data: [] })),
      ]);

      const listaOrdenes = resOrd.data || [];
      const filtradas = user?.id
        ? listaOrdenes.filter((o) => String(o.clienteId) === String(user.id))
        : listaOrdenes;

      setOrdenes(filtradas);
      setHojasDigitales(resHojas.data || []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const cargar = async () => {
      await cargarSeguimiento();
    };
    void cargar();
  }, [cargarSeguimiento]);

  const obtenerProgreso = (estadoRaw) => {
    const clave = (estadoRaw || 'pendiente').toLowerCase().trim();
    return (
      ESTADOS_PROGRESO[clave] || {
        label: estadoRaw || 'En proceso',
        porcentaje: 50,
        color: 'bg-primary',
      }
    );
  };

  const buscarHojaPorOrden = (ordenId) =>
    hojasDigitales.find((h) => String(h.ordenId) === String(ordenId));

  const ordenesVisibles = ordenes.filter((o) =>
    (o.placa || '').toLowerCase().includes(filtroPlaca.toLowerCase().trim())
  );

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Seguimiento de mi Vehículo</h3>
          <small className="text-muted">
            Estado en tiempo real de tus órdenes de servicio y diagnóstico técnico
          </small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/cliente/vehiculos" className="btn btn-outline-primary btn-sm">
            Mis Vehículos
          </Link>
          <Link to="/cliente/dashboard" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1"></i> Volver al Portal
          </Link>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="fw-semibold">
            Órdenes registradas ({ordenesVisibles.length})
          </span>
          <input
            type="search"
            className="form-control form-control-sm"
            style={{ maxWidth: '240px' }}
            placeholder="Filtrar por placa..."
            value={filtroPlaca}
            onChange={(e) => setFiltroPlaca(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="card border-0 shadow-sm p-4 text-center text-muted">
          Consultando estado de tus vehículos...
        </div>
      ) : ordenesVisibles.length === 0 ? (
        <div className="card border-0 shadow-sm p-4 text-center text-muted">
          No tienes órdenes de servicio activas o registradas para esa placa.
        </div>
      ) : (
        <div className="row g-3">
          {ordenesVisibles.map((orden) => {
            const progreso = obtenerProgreso(orden.estado);
            const hoja = buscarHojaPorOrden(orden.id);

            return (
              <div className="col-12" key={orden.id}>
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-2">
                      <div>
                        <span className="badge bg-dark me-2">Orden #{orden.id}</span>
                        <span className="fw-bold fs-5">
                          {orden.placa || `Vehículo #${orden.vehiculoId || '—'}`}
                        </span>
                      </div>
                      <span className={`badge ${progreso.color}`}>
                        {progreso.label}
                      </span>
                    </div>

                    <p className="text-muted mb-3">
                      <strong>Servicio solicitado:</strong>{' '}
                      {orden.motivo || orden.descripcion || 'Mantenimiento general'}
                    </p>

                    <div className="mb-3">
                      <div className="d-flex justify-content-between small text-muted mb-1">
                        <span>Avance de reparación</span>
                        <span>{progreso.porcentaje}%</span>
                      </div>
                      <div className="progress" style={{ height: '10px' }}>
                        <div
                          className={`progress-bar ${progreso.color}`}
                          role="progressbar"
                          style={{ width: `${progreso.porcentaje}%` }}
                          aria-valuenow={progreso.porcentaje}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        ></div>
                      </div>
                    </div>

                    {hoja && (
                      <div className="alert alert-light border mb-0 small">
                        <strong>Hallazgos de Hoja Digital:</strong>{' '}
                        {hoja.diagnostico || hoja.observaciones || 'Diagnóstico registrado por el técnico.'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

