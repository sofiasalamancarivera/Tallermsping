import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const INITIAL_VEHICULO = {
  clienteId: '',
  placa: '',
  marca: '',
  modelo: '',
  anio: '',
  color: '',
  kilometraje: '',
};

export default function Vehiculo() {
  const [vehiculos, setVehiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(INITIAL_VEHICULO);
  const [editingId, setEditingId] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargarDatos = useCallback(async () => {
    const [resVeh, resCli] = await Promise.all([
      api.get('/Vehiculo'),
      api.get('/Cliente'),
    ]);
    setVehiculos(resVeh.data || []);
    setClientes(resCli.data || []);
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
      [name]: name === 'placa' ? value.toUpperCase() : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');

    const payload = {
      clienteId: form.clienteId,
      placa: form.placa.trim(),
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      anio: form.anio,
      color: form.color.trim(),
      kilometraje: Number(form.kilometraje || 0),
    };

    if (editingId) {
      await api.put(`/Vehiculo/${editingId}`, payload);
      setMensaje('Ficha técnica del vehículo actualizada.');
    } else {
      await api.post('/Vehiculo', payload);
      setMensaje('Vehículo registrado y asociado al cliente.');
    }

    setForm(INITIAL_VEHICULO);
    setEditingId(null);
    cargarDatos();
  };

  const handleEditar = (veh) => {
    setEditingId(veh.id);
    setForm({
      clienteId: veh.clienteId || '',
      placa: veh.placa || '',
      marca: veh.marca || '',
      modelo: veh.modelo || '',
      anio: veh.anio || '',
      color: veh.color || '',
      kilometraje: veh.kilometraje || '',
    });
  };

  const handleEliminar = async (id) => {
    await api.delete(`/Vehiculo/${id}`);
    setMensaje('Vehículo eliminado.');
    cargarDatos();
  };

  const obtenerNombreCliente = (clienteId) => {
    const cli = clientes.find((c) => String(c.id) === String(clienteId));
    return cli ? cli.nombre : `Cliente #${clienteId || '—'}`;
  };

  const filtrados = vehiculos.filter((v) => {
    const q = busqueda.toLowerCase();
    return (
      (v.placa || '').toLowerCase().includes(q) ||
      (v.marca || '').toLowerCase().includes(q) ||
      (v.modelo || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Registro de Vehículos — Taller MSP</h3>
          <small className="text-muted">Asociación de placa, ficha técnica y propietario</small>
        </div>
        <div className="d-flex gap-2">
          <Link to="/recepcionista/clientes" className="btn btn-outline-primary btn-sm">
            Ir a Clientes
          </Link>
          <Link to="/recepcionista/dashboard" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1"></i> Volver a Recepción
          </Link>
        </div>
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
              {editingId ? 'Editar Vehículo' : 'Registrar Vehículo'}
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Propietario (Cliente)</label>
                  <select
                    name="clienteId"
                    className="form-select"
                    value={form.clienteId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar propietario...</option>
                    {clientes.map((cli) => (
                      <option key={cli.id} value={cli.id}>
                        {cli.nombre} {cli.documento ? `- ${cli.documento}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Placa</label>
                  <input
                    type="text"
                    name="placa"
                    className="form-control"
                    placeholder="ABC123"
                    value={form.placa}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Marca</label>
                    <input
                      type="text"
                      name="marca"
                      className="form-control"
                      placeholder="Chevrolet"
                      value={form.marca}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Modelo</label>
                    <input
                      type="text"
                      name="modelo"
                      className="form-control"
                      placeholder="Onix"
                      value={form.modelo}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Año</label>
                    <input
                      type="number"
                      name="anio"
                      className="form-control"
                      placeholder="2023"
                      value={form.anio}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Color</label>
                    <input
                      type="text"
                      name="color"
                      className="form-control"
                      placeholder="Blanco"
                      value={form.color}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Kilometraje de ingreso</label>
                  <input
                    type="number"
                    name="kilometraje"
                    className="form-control"
                    min="0"
                    value={form.kilometraje}
                    onChange={handleChange}
                  />
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary w-100">
                    {editingId ? 'Guardar Cambios' : 'Registrar Vehículo'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setForm(INITIAL_VEHICULO);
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
              <span className="fw-semibold">Vehículos Registrados ({filtrados.length})</span>
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ maxWidth: '240px' }}
                placeholder="Buscar por placa, marca o modelo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Placa</th>
                    <th>Vehículo</th>
                    <th>Propietario</th>
                    <th>Kilometraje</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No hay vehículos registrados.
                      </td>
                    </tr>
                  ) : (
                    filtrados.map((veh) => (
                      <tr key={veh.id}>
                        <td>
                          <span className="badge bg-dark">{veh.placa}</span>
                        </td>
                        <td>
                          <div className="fw-semibold">
                            {veh.marca} {veh.modelo}
                          </div>
                          <small className="text-muted">
                            {veh.anio || '—'} · {veh.color || 'Color N/E'}
                          </small>
                        </td>
                        <td>{obtenerNombreCliente(veh.clienteId)}</td>
                        <td>{Number(veh.kilometraje || 0).toLocaleString('es-CO')} km</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => handleEditar(veh)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleEliminar(veh.id)}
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
