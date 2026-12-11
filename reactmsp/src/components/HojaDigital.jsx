import { useState, useEffect, useCallback } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../context/useAuth';
import './Styles/modulos.css';

const INITIAL_HOJA = {
  placa: '',
  ordenId: '',
  nivelCombustible: '1/2',
  kilometrajeIngreso: '',
  estadoCarroceria: 'Sin novedades aparentes',
  diagnosticoTecnico: '',
  recomendaciones: '',
};

export default function HojaDigital({ soloLectura = false }) {
  const { user } = useAuth();
  const [hojas, setHojas] = useState([]);
  const [form, setForm] = useState(INITIAL_HOJA);
  const [mensaje, setMensaje] = useState('');

  const cargarHojas = useCallback(async () => {
    const res = await api.get('/Hoja_Digital');
    setHojas(res.data || []);
  }, []);

  useEffect(() => {
    const cargar = async () => {
      await cargarHojas();
    };
    void cargar();
  }, [cargarHojas]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'placa' ? value.toUpperCase() : value,
    }));
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setMensaje('');

    const payload = {
      ...form,
      placa: form.placa.trim(),
      kilometrajeIngreso: Number(form.kilometrajeIngreso || 0),
      responsable: user?.nombre || user?.email || 'Taller MSP',
      fecha: new Date().toISOString().split('T')[0],
    };

    await api.post('/Hoja_Digital', payload);

    setForm(INITIAL_HOJA);
    setMensaje('Hoja digital del vehículo guardada.');
    cargarHojas();
  };

  return (
    <div className="msp-modulo">
      <div className="msp-modulo-header">
        <div>
          <h3>Hoja Digital Vehicular</h3>
          <p>Registro técnico de recepción, estado físico y diagnóstico</p>
        </div>
      </div>

      {mensaje && <div className="msp-alert-ok">{mensaje}</div>}

      <div className={soloLectura ? '' : 'msp-modulo-grid'}>
        {!soloLectura && (
          <div className="msp-panel">
            <h4>Registrar Ficha Técnica</h4>
            <form onSubmit={handleGuardar}>
              <div className="msp-row-2">
                <div className="msp-field">
                  <label>Placa</label>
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
                  <label>Orden # (opcional)</label>
                  <input
                    type="text"
                    name="ordenId"
                    value={form.ordenId}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="msp-row-2">
                <div className="msp-field">
                  <label>Nivel combustible</label>
                  <select
                    name="nivelCombustible"
                    value={form.nivelCombustible}
                    onChange={handleChange}
                  >
                    <option value="Reserva">Reserva</option>
                    <option value="1/4">1/4</option>
                    <option value="1/2">1/2</option>
                    <option value="3/4">3/4</option>
                    <option value="Lleno">Lleno</option>
                  </select>
                </div>
                <div className="msp-field">
                  <label>Kilometraje</label>
                  <input
                    type="number"
                    name="kilometrajeIngreso"
                    min="0"
                    value={form.kilometrajeIngreso}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="msp-field">
                <label>Estado exterior / carrocería</label>
                <input
                  type="text"
                  name="estadoCarroceria"
                  value={form.estadoCarroceria}
                  onChange={handleChange}
                />
              </div>

              <div className="msp-field">
                <label>Diagnóstico técnico</label>
                <textarea
                  name="diagnosticoTecnico"
                  rows="3"
                  value={form.diagnosticoTecnico}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <div className="msp-field">
                <label>Recomendaciones</label>
                <input
                  type="text"
                  name="recomendaciones"
                  value={form.recomendaciones}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="msp-btn-primary w-100">
                Guardar Hoja Digital
              </button>
            </form>
          </div>
        )}

        <div className="msp-panel">
          <h4>Historial de Hojas Digitales ({hojas.length})</h4>
          <div className="msp-cards-stack">
            {hojas.length === 0 ? (
              <p className="msp-empty">No hay hojas digitales registradas.</p>
            ) : (
              hojas.map((h) => (
                <div className="msp-item-card" key={h.id}>
                  <div className="msp-item-top">
                    <span className="msp-placa">{h.placa}</span>
                    <span className="msp-sub">
                      Combustible: {h.nivelCombustible || '—'} ·{' '}
                      {Number(h.kilometrajeIngreso || 0).toLocaleString('es-CO')} km
                    </span>
                  </div>
                  <p>
                    <strong>Diagnóstico:</strong>{' '}
                    {h.diagnosticoTecnico || h.diagnostico || 'Sin detalle'}
                  </p>
                  {h.estadoCarroceria && (
                    <p className="msp-sub">
                      <strong>Carrocería:</strong> {h.estadoCarroceria}
                    </p>
                  )}
                  <small className="msp-sub">
                    Registrado por {h.responsable || 'Técnico'} · {h.fecha || ''}
                  </small>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
