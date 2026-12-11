import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { useAuth } from '../../context/useAuth';

const CHECKLIST_INICIAL = {
  motor: true,
  frenos: true,
  electricidad: true,
  fluidos: true,
  suspension: true,
};

const INITIAL_FORM = {
  ordenId: '',
  placa: '',
  diagnostico: '',
  repuestosSugeridos: '',
  observaciones: '',
  estadoAvance: 'En diagnóstico',
  checklist: CHECKLIST_INICIAL,
};

export default function DiagnosticoVeh() {
  const { user } = useAuth();
  const [ordenes, setOrdenes] = useState([]);
  const [diagnosticos, setDiagnosticos] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [loading, setLoading] = useState(true);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      const [resOrd, resDiag] = await Promise.all([
        api.get('/Orden_de_trabajo').catch(() => ({ data: [] })),
        api.get('/Hoja_Digital').catch(() => ({ data: [] })),
      ]);
      setOrdenes(resOrd.data || []);
      setDiagnosticos(resDiag.data || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cargar = async () => {
      await cargarDatos();
    };
    void cargar();
  }, [cargarDatos]);

  const handleOrdenChange = (e) => {
    const ordenId = e.target.value;
    const ordenSel = ordenes.find((o) => String(o.id) === String(ordenId));
    setForm((prev) => ({
      ...prev,
      ordenId,
      placa: ordenSel?.placa || prev.placa,
    }));
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleChecklistToggle = (campo) => {
    setForm((prev) => ({
      ...prev,
      checklist: {
        ...prev.checklist,
        [campo]: !prev.checklist[campo],
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');

    const payload = {
      ordenId: form.ordenId,
      placa: form.placa.trim().toUpperCase(),
      diagnostico: form.diagnostico.trim(),
      repuestosSugeridos: form.repuestosSugeridos.trim(),
      observaciones: form.observaciones.trim(),
      estadoAvance: form.estadoAvance,
      checklist: form.checklist,
      tecnicoNombre: user?.nombre || user?.email || 'Técnico Especialista',
      fechaRegistro: new Date().toISOString().split('T')[0],
    };

    if (editingId) {
      await api.put(`/Hoja_Digital/${editingId}`, payload);
      setMensaje('Diagnóstico y hoja digital actualizados.');
    } else {
      await api.post('/Hoja_Digital', payload);
      setMensaje('Diagnóstico guardado en la hoja digital.');
    }

    if (form.ordenId) {
      await api.patch(`/Orden_de_trabajo/${form.ordenId}`, {
        estado: form.estadoAvance,
        diagnostico: form.diagnostico.trim(),
      });
    }

    setForm(INITIAL_FORM);
    setEditingId(null);
    cargarDatos();
  };

  const handleEditar = (item) => {
    setEditingId(item.id);
    setForm({
      ordenId: item.ordenId || '',
      placa: item.placa || '',
      diagnostico: item.diagnostico || '',
      repuestosSugeridos: item.repuestosSugeridos || '',
      observaciones: item.observaciones || '',
      estadoAvance: item.estadoAvance || 'En diagnóstico',
      checklist: {
        ...CHECKLIST_INICIAL,
        ...(item.checklist || {}),
      },
    });
  };

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Diagnóstico Vehicular y Hoja Digital</h3>
          <small className="text-muted">
            Registro de hallazgos técnicos, checklist y estado del vehículo — Taller MSP
          </small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/tecnico/ordenes" className="btn btn-outline-primary btn-sm">
            Mis Órdenes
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

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">
              {editingId ? 'Editar Diagnóstico' : 'Nuevo Diagnóstico Técnico'}
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Orden de Trabajo</label>
                  <select
                    name="ordenId"
                    className="form-select"
                    value={form.ordenId}
                    onChange={handleOrdenChange}
                  >
                    <option value="">Seleccionar orden...</option>
                    {ordenes.map((ord) => (
                      <option key={ord.id} value={ord.id}>
                        Orden #{ord.id} {ord.placa ? `- ${ord.placa}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Placa</label>
                    <input
                      type="text"
                      name="placa"
                      className="form-control"
                      placeholder="ABC123"
                      value={form.placa}
                      onChange={handleFieldChange}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Estado de avance</label>
                    <select
                      name="estadoAvance"
                      className="form-select"
                      value={form.estadoAvance}
                      onChange={handleFieldChange}
                    >
                      <option value="En diagnóstico">En diagnóstico</option>
                      <option value="En reparación">En reparación</option>
                      <option value="En espera de repuestos">En espera de repuestos</option>
                      <option value="Finalizado">Finalizado</option>
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label d-block">Checklist de inspección</label>
                  <div className="d-flex flex-wrap gap-3">
                    {Object.entries({
                      motor: 'Motor',
                      frenos: 'Frenos',
                      electricidad: 'Electricidad',
                      fluidos: 'Fluidos',
                      suspension: 'Suspensión',
                    }).map(([key, label]) => (
                      <div className="form-check" key={key}>
                        <input
                          id={`chk-${key}`}
                          type="checkbox"
                          className="form-check-input"
                          checked={Boolean(form.checklist[key])}
                          onChange={() => handleChecklistToggle(key)}
                        />
                        <label htmlFor={`chk-${key}`} className="form-check-label small">
                          {label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Hallazgos / Diagnóstico técnico</label>
                  <textarea
                    name="diagnostico"
                    className="form-control"
                    rows="3"
                    placeholder="Describe fallas detectadas, códigos de escáner o revisiones..."
                    value={form.diagnostico}
                    onChange={handleFieldChange}
                    required
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label className="form-label">Repuestos o insumos sugeridos</label>
                  <input
                    type="text"
                    name="repuestosSugeridos"
                    className="form-control"
                    placeholder="Ej. Filtro de aceite, pastillas delanteras..."
                    value={form.repuestosSugeridos}
                    onChange={handleFieldChange}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Observaciones adicionales</label>
                  <input
                    type="text"
                    name="observaciones"
                    className="form-control"
                    value={form.observaciones}
                    onChange={handleFieldChange}
                  />
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary w-100">
                    {editingId ? 'Actualizar Hoja Digital' : 'Guardar Diagnóstico'}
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

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">
              Registros en Hoja Digital ({diagnosticos.length})
            </div>
            <div className="card-body">
              {loading ? (
                <p className="text-muted text-center py-4 mb-0">
                  Cargando diagnósticos...
                </p>
              ) : diagnosticos.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">
                  Aún no hay diagnósticos registrados.
                </p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {diagnosticos.map((item) => (
                    <div className="border rounded p-3 bg-white" key={item.id}>
                      <div className="d-flex flex-wrap justify-content-between align-items-center mb-2">
                        <div>
                          <span className="badge bg-dark me-2">
                            {item.placa || 'Vehículo'}
                          </span>
                          {item.ordenId && (
                            <span className="text-muted small">
                              Orden #{item.ordenId} · {item.fechaRegistro || ''}
                            </span>
                          )}
                        </div>
                        <span className="badge bg-primary">
                          {item.estadoAvance || 'Registrado'}
                        </span>
                      </div>

                      <p className="mb-1 small">
                        <strong>Diagnóstico:</strong> {item.diagnostico}
                      </p>
                      {item.repuestosSugeridos && (
                        <p className="mb-1 small text-muted">
                          <strong>Repuestos sugeridos:</strong> {item.repuestosSugeridos}
                        </p>
                      )}
                      {item.observaciones && (
                        <p className="mb-2 small text-muted">
                          <strong>Observaciones:</strong> {item.observaciones}
                        </p>
                      )}

                      <div className="d-flex justify-content-between align-items-center mt-2">
                        <small className="text-muted">
                          Por: {item.tecnicoNombre || 'Técnico'}
                        </small>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => handleEditar(item)}
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
