import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const INITIAL_CITA = {
  clienteId: '',
  vehiculoId: '',
  fecha: '',
  hora: '',
  servicio: 'Mantenimiento Preventivo',
  observaciones: '',
  estado: 'Programada',
};

export default function AgendarCita() {
  const [citas, setCitas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [form, setForm] = useState(INITIAL_CITA);
  const [editingId, setEditingId] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('Todas');
  const [mensaje, setMensaje] = useState('');

  const cargarDatos = useCallback(async () => {
    const [resCitas, resCli, resVeh] = await Promise.all([
      api.get('/citas').catch(() => ({ data: [] })),
      api.get('/Cliente').catch(() => ({ data: [] })),
      api.get('/Vehiculo').catch(() => ({ data: [] })),
    ]);
    setCitas(resCitas.data || []);
    setClientes(resCli.data || []);
    setVehiculos(resVeh.data || []);
  }, []);

  useEffect(() => {
    const cargar = async () => {
      await cargarDatos();
    };
    void cargar();
  }, [cargarDatos]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'clienteId' ? { vehiculoId: '' } : {}),
    }));
  };

  const vehiculosDelCliente = form.clienteId
    ? vehiculos.filter((v) => String(v.clienteId) === String(form.clienteId))
    : vehiculos;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');

    const clienteSel = clientes.find((c) => String(c.id) === String(form.clienteId));
    const vehiculoSel = vehiculos.find((v) => String(v.id) === String(form.vehiculoId));

    const payload = {
      ...form,
      clienteNombre: clienteSel?.nombre || '',
      placa: vehiculoSel?.placa || '',
    };

    if (editingId) {
      await api.put(`/citas/${editingId}`, payload);
      setMensaje('Cita actualizada correctamente.');
    } else {
      await api.post('/citas', payload);
      setMensaje('Cita agendada correctamente.');
    }

    setForm(INITIAL_CITA);
    setEditingId(null);
    cargarDatos();
  };

  const handleEditar = (cita) => {
    setEditingId(cita.id);
    setForm({
      clienteId: cita.clienteId || '',
      vehiculoId: cita.vehiculoId || '',
      fecha: cita.fecha || '',
      hora: cita.hora || '',
      servicio: cita.servicio || 'Mantenimiento Preventivo',
      observaciones: cita.observaciones || '',
      estado: cita.estado || 'Programada',
    });
  };

  const cambiarEstado = async (cita, nuevoEstado) => {
    await api.patch(`/citas/${cita.id}`, { estado: nuevoEstado });
    setMensaje(`Cita #${cita.id} actualizada a ${nuevoEstado}.`);
    cargarDatos();
  };

  const citasFiltradas =
    filtroEstado === 'Todas'
      ? citas
      : citas.filter((c) => c.estado === filtroEstado);

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Agendamiento de Citas — Taller MSP</h3>
          <small className="text-muted">Control de ingresos programados al taller</small>
        </div>
        <Link to="/recepcionista/dashboard" className="btn btn-outline-secondary btn-sm">
          <i className="bi bi-arrow-left me-1"></i> Volver a Recepción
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
              {editingId ? 'Reprogramar Cita' : 'Nueva Cita de Ingreso'}
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Cliente</label>
                  <select
                    name="clienteId"
                    className="form-select"
                    value={form.clienteId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar cliente...</option>
                    {clientes.map((cli) => (
                      <option key={cli.id} value={cli.id}>
                        {cli.nombre} {cli.documento ? `(${cli.documento})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Vehículo</label>
                  <select
                    name="vehiculoId"
                    className="form-select"
                    value={form.vehiculoId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar vehículo...</option>
                    {vehiculosDelCliente.map((veh) => (
                      <option key={veh.id} value={veh.id}>
                        {veh.placa} - {veh.marca} {veh.modelo}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Fecha</label>
                    <input
                      type="date"
                      name="fecha"
                      className="form-control"
                      value={form.fecha}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Hora</label>
                    <input
                      type="time"
                      name="hora"
                      className="form-control"
                      value={form.hora}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Área / Servicio</label>
                  <select
                    name="servicio"
                    className="form-select"
                    value={form.servicio}
                    onChange={handleChange}
                  >
                    <option value="Mantenimiento Preventivo">Mantenimiento Preventivo</option>
                    <option value="Mecánica de Motor">Mecánica de Motor</option>
                    <option value="Electricidad y Electrónica">Electricidad y Electrónica</option>
                    <option value="Diagnóstico General">Diagnóstico General</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Observaciones iniciales</label>
                  <textarea
                    name="observaciones"
                    className="form-control"
                    rows="2"
                    value={form.observaciones}
                    onChange={handleChange}
                  ></textarea>
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary w-100">
                    {editingId ? 'Guardar Cambios' : 'Agendar Cita'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setForm(INITIAL_CITA);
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
              <span className="fw-semibold">Agenda Programada ({citasFiltradas.length})</span>
              <select
                className="form-select form-select-sm"
                style={{ width: '170px' }}
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="Todas">Todas las citas</option>
                <option value="Programada">Programada</option>
                <option value="Confirmada">Confirmada</option>
                <option value="Ingresado">Ingresado</option>
                <option value="Cancelada">Cancelada</option>
              </select>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Fecha y Hora</th>
                    <th>Cliente / Vehículo</th>
                    <th>Servicio</th>
                    <th>Estado</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {citasFiltradas.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No hay citas registradas.
                      </td>
                    </tr>
                  ) : (
                    citasFiltradas.map((cita) => (
                      <tr key={cita.id}>
                        <td>
                          <div className="fw-semibold">{cita.fecha}</div>
                          <small className="text-muted">{cita.hora}</small>
                        </td>
                        <td>
                          <div>{cita.clienteNombre || `Cliente #${cita.clienteId}`}</div>
                          <span className="badge bg-dark">{cita.placa || 'Sin placa'}</span>
                        </td>
                        <td>{cita.servicio}</td>
                        <td>
                          <span
                            className={`badge ${
                              cita.estado === 'Confirmada'
                                ? 'bg-success'
                                : cita.estado === 'Cancelada'
                                ? 'bg-danger'
                                : cita.estado === 'Ingresado'
                                ? 'bg-primary'
                                : 'bg-warning text-dark'
                            }`}
                          >
                            {cita.estado}
                          </span>
                        </td>
                        <td className="text-end">
                          {cita.estado === 'Programada' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success me-1"
                              onClick={() => cambiarEstado(cita, 'Confirmada')}
                            >
                              Confirmar
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => handleEditar(cita)}
                          >
                            Editar
                          </button>
                          {cita.estado !== 'Cancelada' && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => cambiarEstado(cita, 'Cancelada')}
                            >
                              Cancelar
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
