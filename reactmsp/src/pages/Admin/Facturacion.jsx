import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const INITIAL_FACTURA = {
  ordenId: '',
  clienteNombre: '',
  concepto: '',
  manoObra: '',
  repuestosTotal: '',
  metodoPago: 'Transferencia',
  estado: 'Pendiente',
};

export default function Facturacion() {
  const [facturas, setFacturas] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [form, setForm] = useState(INITIAL_FACTURA);
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [mensaje, setMensaje] = useState('');

  const obtenerFacturacion = () => Promise.all([
      api.get('/Orden_PAGO').catch(() => ({ data: [] })),
      api.get('/Orden_de_trabajo').catch(() => ({ data: [] })),
  ]);

  const cargarFacturacion = async () => {
    const [resFac, resOrd] = await obtenerFacturacion();
    setFacturas(resFac.data);
    setOrdenes(resOrd.data);
  };

  useEffect(() => {
    let active = true;
    obtenerFacturacion().then(([resFac, resOrd]) => {
      if (active) {
        setFacturas(resFac.data);
        setOrdenes(resOrd.data);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const calcularTotal = (manoObra, repuestos) =>
    Number(manoObra || 0) + Number(repuestos || 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCrearFactura = async (e) => {
    e.preventDefault();
    const total = calcularTotal(form.manoObra, form.repuestosTotal);

    const payload = {
      ordenId: form.ordenId,
      clienteNombre: form.clienteNombre.trim(),
      concepto: form.concepto.trim(),
      manoObra: Number(form.manoObra || 0),
      repuestosTotal: Number(form.repuestosTotal || 0),
      total,
      metodoPago: form.metodoPago,
      estado: form.estado,
      fecha: new Date().toISOString().split('T')[0],
    };

    await api.post('/Orden_PAGO', payload);
    setForm(INITIAL_FACTURA);
    setMensaje('Factura / orden de pago registrada correctamente.');
    cargarFacturacion();
  };

  const handleCambiarEstado = async (factura, nuevoEstado) => {
    await api.patch(`/Orden_PAGO/${factura.id}`, { estado: nuevoEstado });
    setMensaje(`Factura #${factura.id} marcada como ${nuevoEstado}.`);
    cargarFacturacion();
  };

  const facturasFiltradas =
    filtroEstado === 'Todos'
      ? facturas
      : facturas.filter((f) => f.estado === filtroEstado);

  const totalRecaudado = facturas
    .filter((f) => f.estado === 'Pagada')
    .reduce((acc, item) => acc + Number(item.total || 0), 0);

  const totalPendiente = facturas
    .filter((f) => f.estado === 'Pendiente')
    .reduce((acc, item) => acc + Number(item.total || 0), 0);

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Cotizaciones y Facturación — Taller MSP</h3>
          <small className="text-muted">Control de cobros, órdenes de pago y estados de factura</small>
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

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <div className="small text-muted">Total Facturas Emitidas</div>
            <div className="fs-3 fw-bold text-primary">{facturas.length}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <div className="small text-muted">Recaudado (Pagadas)</div>
            <div className="fs-3 fw-bold text-success">${totalRecaudado.toLocaleString('es-CO')}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card border-0 shadow-sm p-3">
            <div className="small text-muted">Por Cobrar (Pendientes)</div>
            <div className="fs-3 fw-bold text-warning">${totalPendiente.toLocaleString('es-CO')}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">Nueva Factura / Orden de Pago</div>
            <div className="card-body">
              <form onSubmit={handleCrearFactura}>
                <div className="mb-3">
                  <label className="form-label">Orden de Trabajo (opcional)</label>
                  <select
                    name="ordenId"
                    className="form-select"
                    value={form.ordenId}
                    onChange={handleChange}
                  >
                    <option value="">Seleccionar orden...</option>
                    {ordenes.map((ord) => (
                      <option key={ord.id} value={ord.id}>
                        Orden #{ord.id} {ord.placa ? `- ${ord.placa}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Cliente</label>
                  <input
                    type="text"
                    name="clienteNombre"
                    className="form-control"
                    value={form.clienteNombre}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Concepto / Servicio</label>
                  <input
                    type="text"
                    name="concepto"
                    className="form-control"
                    placeholder="Ej. Mantenimiento motor y cambio de aceite"
                    value={form.concepto}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Mano de obra</label>
                    <input
                      type="number"
                      name="manoObra"
                      className="form-control"
                      min="0"
                      value={form.manoObra}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Repuestos</label>
                    <input
                      type="number"
                      name="repuestosTotal"
                      className="form-control"
                      min="0"
                      value={form.repuestosTotal}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Método de pago</label>
                  <select
                    name="metodoPago"
                    className="form-select"
                    value={form.metodoPago}
                    onChange={handleChange}
                  >
                    <option value="Transferencia">Transferencia</option>
                    <option value="Efectivo">Efectivo</option>
                    <option value="Tarjeta">Tarjeta</option>
                  </select>
                </div>

                <div className="alert alert-light border py-2 mb-3">
                  <strong>Total estimado: </strong>$
                  {calcularTotal(form.manoObra, form.repuestosTotal).toLocaleString('es-CO')}
                </div>

                <button type="submit" className="btn btn-primary w-100">
                  Generar Factura
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
              <span className="fw-semibold">Historial de Facturación</span>
              <select
                className="form-select form-select-sm"
                style={{ width: '160px' }}
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="Todos">Todos los estados</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Pagada">Pagada</option>
                <option value="Anulada">Anulada</option>
              </select>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Cliente</th>
                    <th>Concepto</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th className="text-end">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {facturasFiltradas.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">
                        No hay facturas para mostrar.
                      </td>
                    </tr>
                  ) : (
                    facturasFiltradas.map((fac) => (
                      <tr key={fac.id}>
                        <td>#{fac.id}</td>
                        <td>
                          <div className="fw-semibold">{fac.clienteNombre}</div>
                          <small className="text-muted">{fac.fecha || '—'}</small>
                        </td>
                        <td>{fac.concepto}</td>
                        <td className="fw-bold">
                          ${Number(fac.total || 0).toLocaleString('es-CO')}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              fac.estado === 'Pagada'
                                ? 'bg-success'
                                : fac.estado === 'Anulada'
                                ? 'bg-danger'
                                : 'bg-warning text-dark'
                            }`}
                          >
                            {fac.estado}
                          </span>
                        </td>
                        <td className="text-end">
                          {fac.estado !== 'Pagada' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success"
                              onClick={() => handleCambiarEstado(fac, 'Pagada')}
                            >
                              Marcar Pagada
                            </button>
                          )}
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
