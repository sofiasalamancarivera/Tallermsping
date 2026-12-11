import { useState, useEffect, useCallback } from 'react';
import api from '../api/axiosConfig';
import './Styles/modulos.css';

const INITIAL_ORDEN = {
  placa: '',
  clienteNombre: '',
  area: 'Mecánica de Motor',
  descripcion: '',
  estado: 'Pendiente',
};

export default function OrdenTrabajo({ canCreate = true }) {
  const [ordenes, setOrdenes] = useState([]);
  const [form, setForm] = useState(INITIAL_ORDEN);
  const [filtro, setFiltro] = useState('Todas');
  const [mensaje, setMensaje] = useState('');

  const cargarOrdenes = useCallback(async () => {
    const res = await api.get('/Orden_de_trabajo');
    setOrdenes(res.data || []);
  }, []);

  useEffect(() => {
    const cargar = async () => {
      await cargarOrdenes();
    };
    void cargar();
  }, [cargarOrdenes]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'placa' ? value.toUpperCase() : value,
    }));
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setMensaje('');

    const payload = {
      placa: form.placa.trim(),
      clienteNombre: form.clienteNombre.trim(),
      area: form.area,
      descripcion: form.descripcion.trim(),
      estado: form.estado,
      fechaIngreso: new Date().toISOString().split('T')[0],
    };

    await api.post('/Orden_de_trabajo', payload);

    setForm(INITIAL_ORDEN);
    setMensaje('Orden de trabajo creada correctamente.');
    cargarOrdenes();
  };

  const cambiarEstado = async (orden, estado) => {
    await api.patch(`/Orden_de_trabajo/${orden.id}`, { estado });
    setMensaje(`Orden #${orden.id} actualizada a ${estado}.`);
    cargarOrdenes();
  };

  const ordenesVisibles =
    filtro === 'Todas'
      ? ordenes
      : ordenes.filter(
          (o) => (o.estado || '').toLowerCase() === filtro.toLowerCase()
        );

  return (
    <div className="msp-modulo">
      <div className="msp-modulo-header">
        <div>
          <h3>Órdenes de Trabajo</h3>
          <p>Control de ingresos, asignación técnica y estado de reparación</p>
        </div>
      </div>

      {mensaje && <div className="msp-alert-ok">{mensaje}</div>}

      <div className={canCreate ? 'msp-modulo-grid' : ''}>
        {canCreate && (
          <div className="msp-panel">
            <h4>Nueva Orden de Trabajo</h4>
            <form onSubmit={handleCrear}>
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
                <label>Área técnica</label>
                <select name="area" value={form.area} onChange={handleChange}>
                  <option value="Mecánica de Motor">Mecánica de Motor</option>
                  <option value="Electricidad y Electrónica">Electricidad y Electrónica</option>
                  <option value="Latonería">Latonería</option>
                  <option value="Pintura">Pintura</option>
                </select>
              </div>

              <div className="msp-field">
                <label>Motivo / Trabajo a realizar</label>
                <textarea
                  name="descripcion"
                  rows="3"
                  value={form.descripcion}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <button type="submit" className="msp-btn-primary w-100">
                Crear Orden
              </button>
            </form>
          </div>
        )}

        <div className="msp-panel">
          <div className="msp-panel-bar">
            <h4>Listado de Órdenes ({ordenesVisibles.length})</h4>
            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="msp-select-sm"
            >
              <option value="Todas">Todas</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En diagnóstico">En diagnóstico</option>
              <option value="En reparación">En reparación</option>
              <option value="Finalizada">Finalizada</option>
            </select>
          </div>

          <div className="msp-table-wrap">
            <table className="msp-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Placa</th>
                  <th>Área y Trabajo</th>
                  <th>Estado</th>
                  <th>Cambiar Estado</th>
                </tr>
              </thead>
              <tbody>
                {ordenesVisibles.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="msp-empty">
                      No hay órdenes registradas.
                    </td>
                  </tr>
                ) : (
                  ordenesVisibles.map((ord) => (
                    <tr key={ord.id}>
                      <td>#{ord.id}</td>
                      <td>
                        <span className="msp-placa">{ord.placa || '—'}</span>
                      </td>
                      <td>
                        <strong>{ord.area || 'Taller'}</strong>
                        <div className="msp-sub">{ord.descripcion || ord.motivo}</div>
                      </td>
                      <td>
                        <span className="msp-pill">{ord.estado || 'Pendiente'}</span>
                      </td>
                      <td>
                        <select
                          className="msp-select-sm"
                          value={ord.estado || 'Pendiente'}
                          onChange={(e) => cambiarEstado(ord, e.target.value)}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="En diagnóstico">En diagnóstico</option>
                          <option value="En reparación">En reparación</option>
                          <option value="Finalizada">Finalizada</option>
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
    </div>
  );
}
