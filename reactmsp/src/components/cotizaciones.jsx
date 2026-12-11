import { useState, useEffect, useCallback } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../context/useAuth';
import './Styles/modulos.css';

const INITIAL_COTIZACION = {
  clienteNombre: '',
  placa: '',
  descripcionServicio: '',
  manoObra: '',
  repuestos: '',
  estado: 'Pendiente',
};

export default function Cotizaciones({ soloLecturaCliente = false }) {
  const { user } = useAuth();
  const [cotizaciones, setCotizaciones] = useState([]);
  const [form, setForm] = useState(INITIAL_COTIZACION);
  const [mensaje, setMensaje] = useState('');

  const cargarCotizaciones = useCallback(async () => {
    const res = await api.get('/Cotizacion').catch(() => ({ data: [] }));
    const lista = res.data || [];

    if (soloLecturaCliente && user?.id) {
      const propias = lista.filter(
        (c) =>
          String(c.clienteId) === String(user.id) ||
          (c.clienteNombre || '').toLowerCase() === (user.nombre || '').toLowerCase()
      );
      setCotizaciones(propias);
    } else {
      setCotizaciones(lista);
    }
  }, [soloLecturaCliente, user]);

  useEffect(() => {
    const cargar = async () => {
      await cargarCotizaciones();
    };
    void cargar();
  }, [cargarCotizaciones]);

  const totalCalculado =
    Number(form.manoObra || 0) + Number(form.repuestos || 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'placa' ? value.toUpperCase() : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');

    const payload = {
      clienteNombre: form.clienteNombre.trim(),
      placa: form.placa.trim(),
      descripcionServicio: form.descripcionServicio.trim(),
      manoObra: Number(form.manoObra || 0),
      repuestos: Number(form.repuestos || 0),
      total: totalCalculado,
      estado: 'Pendiente',
      fecha: new Date().toISOString().split('T')[0],
    };

    await api.post('/Cotizacion', payload);
    setForm(INITIAL_COTIZACION);
    setMensaje('Cotización generada correctamente.');
    cargarCotizaciones();
  };

  const actualizarEstado = async (cotizacion, nuevoEstado) => {
    await api.patch(`/Cotizacion/${cotizacion.id}`, { estado: nuevoEstado });
    setMensaje(`Cotización #${cotizacion.id} marcada como ${nuevoEstado}.`);
    cargarCotizaciones();
  };

  return (
    <div className="msp-modulo">
      <div className="msp-modulo-header">
        <div>
          <h3>Gestión de Cotizaciones</h3>
          <p>Presupuestos de mano de obra y repuestos — Taller MSP</p>
        </div>
      </div>

      {mensaje && <div className="msp-alert-ok">{mensaje}</div>}

      <div className={soloLecturaCliente ? '' : 'msp-modulo-grid'}>
        {!soloLecturaCliente && (
          <div className="msp-panel">
            <h4>Nueva Cotización</h4>
            <form onSubmit={handleSubmit}>
              <div className="msp-field">
                <label>Cliente</label>
                <input
                  type="text"
                  name="clienteNombre"
                  value={form.clienteNombre}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="msp-field">
                <label>Placa del vehículo</label>
                <input
                  type="text"
                  name="placa"
                  placeholder="ABC123"
                  value={form.placa}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="msp-field">
                <label>Descripción de trabajos</label>
                <textarea
                  name="descripcionServicio"
                  rows="3"
                  value={form.descripcionServicio}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="msp-row-2">
                <div className="msp-field">
                  <label>Mano de obra ($)</label>
                  <input
                    type="number"
                    name="manoObra"
                    min="0"
                    value={form.manoObra}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="msp-field">
                  <label>Repuestos ($)</label>
                  <input
                    type="number"
                    name="repuestos"
                    min="0"
                    value={form.repuestos}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="msp-total-box">
                Total cotizado: <strong>${totalCalculado.toLocaleString('es-CO')}</strong>
              </div>

              <button type="submit" className="msp-btn-primary w-100">
                Guardar Cotización
              </button>
            </form>
          </div>
        )}

        <div className="msp-panel">
          <h4>Cotizaciones Registradas ({cotizaciones.length})</h4>
          <div className="msp-table-wrap">
            <table className="msp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Cliente / Placa</th>
                  <th>Detalle</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cotizaciones.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="msp-empty">
                      No hay cotizaciones registradas.
                    </td>
                  </tr>
                ) : (
                  cotizaciones.map((cot) => (
                    <tr key={cot.id}>
                      <td>#{cot.id}</td>
                      <td>
                        <strong>{cot.clienteNombre}</strong>
                        <div className="msp-sub">{cot.placa}</div>
                      </td>
                      <td>{cot.descripcionServicio}</td>
                      <td>${Number(cot.total || 0).toLocaleString('es-CO')}</td>
                      <td>
                        <span className={`msp-pill msp-pill-${(cot.estado || 'pendiente').toLowerCase()}`}>
                          {cot.estado || 'Pendiente'}
                        </span>
                      </td>
                      <td>
                        {cot.estado === 'Pendiente' && (
                          <div className="msp-actions">
                            <button
                              type="button"
                              className="msp-btn-sm msp-btn-ok"
                              onClick={() => actualizarEstado(cot, 'Aprobada')}
                            >
                              Aprobar
                            </button>
                            <button
                              type="button"
                              className="msp-btn-sm msp-btn-danger"
                              onClick={() => actualizarEstado(cot, 'Rechazada')}
                            >
                              Rechazar
                            </button>
                          </div>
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
  );
}
