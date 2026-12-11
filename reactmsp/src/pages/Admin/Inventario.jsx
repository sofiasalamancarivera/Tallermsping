import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axiosConfig';

const INITIAL_ITEM = {
  nombre: '',
  codigo: '',
  cantidad: 1,
  stockMinimo: 2,
  precioUnitario: 0,
  estado: 'Disponible',
};

export default function Inventario() {
  const [tab, setTab] = useState('repuestos'); // 'repuestos' | 'herramientas'
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(INITIAL_ITEM);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const endpoint = tab === 'repuestos' ? '/Inventario_Repuestos' : '/Inventario_Herramientas';

  const cargarInventario = async () => {
    const res = await api.get(endpoint).catch(() => ({ data: [] }));
    setItems(res.data);
  };

  useEffect(() => {
    const controller = new AbortController();
    api.get(endpoint, { signal: controller.signal })
      .then((res) => {
        if (!Array.isArray(res.data)) {
          throw new Error('La respuesta del inventario no tiene un formato válido.');
        }
        setItems(res.data);
        setError('');
      })
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError') {
          setError('No fue posible cargar el inventario. Inténtalo de nuevo.');
        }
      });

    return () => controller.abort();
  }, [endpoint]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAgregar = async (e) => {
    e.preventDefault();
    const payload = {
      nombre: form.nombre.trim(),
      codigo: form.codigo.trim(),
      cantidad: Number(form.cantidad || 0),
      stockMinimo: Number(form.stockMinimo || 0),
      precioUnitario: Number(form.precioUnitario || 0),
      estado: Number(form.cantidad) > 0 ? 'Disponible' : 'Agotado',
    };

    await api.post(endpoint, payload);
    setForm(INITIAL_ITEM);
    setMensaje(
      `${tab === 'repuestos' ? 'Repuesto' : 'Herramienta'} agregado al inventario.`
    );
    cargarInventario();
  };

  const ajustarCantidad = async (item, delta) => {
    const nuevaCantidad = Math.max(0, Number(item.cantidad || 0) + delta);
    await api.patch(`${endpoint}/${item.id}`, {
      cantidad: nuevaCantidad,
      estado: nuevaCantidad > 0 ? 'Disponible' : 'Agotado',
    });
    cargarInventario();
  };

  const handleEliminar = async (id) => {
    await api.delete(`${endpoint}/${id}`);
    setMensaje('Ítem eliminado del inventario.');
    cargarInventario();
  };

  return (
    <div className="container-fluid p-4 bg-light min-vh-100">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold mb-0">Inventario de Repuestos y Herramientas</h3>
          <small className="text-muted">Control de existencias y equipamiento — Taller MSP</small>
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
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'repuestos' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('repuestos')}
          >
            <i className="bi bi-gear-wide-connected me-1"></i> Repuestos
          </button>
        </li>
        <li className="nav-item">
          <button
            type="button"
            className={`nav-link ${tab === 'herramientas' ? 'active fw-semibold' : ''}`}
            onClick={() => setTab('herramientas')}
          >
            <i className="bi bi-tools me-1"></i> Herramientas
          </button>
        </li>
      </ul>

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">
              Nuevo {tab === 'repuestos' ? 'Repuesto' : 'Herramienta'}
            </div>
            <div className="card-body">
              <form onSubmit={handleAgregar}>
                <div className="mb-3">
                  <label className="form-label">Nombre</label>
                  <input
                    type="text"
                    name="nombre"
                    className="form-control"
                    value={form.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Código / Referencia</label>
                  <input
                    type="text"
                    name="codigo"
                    className="form-control"
                    value={form.codigo}
                    onChange={handleChange}
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <label className="form-label">Cantidad</label>
                    <input
                      type="number"
                      name="cantidad"
                      className="form-control"
                      min="0"
                      value={form.cantidad}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">Stock mínimo</label>
                    <input
                      type="number"
                      name="stockMinimo"
                      className="form-control"
                      min="0"
                      value={form.stockMinimo}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {tab === 'repuestos' && (
                  <div className="mb-3">
                    <label className="form-label">Precio unitario (COP)</label>
                    <input
                      type="number"
                      name="precioUnitario"
                      className="form-control"
                      min="0"
                      value={form.precioUnitario}
                      onChange={handleChange}
                    />
                  </div>
                )}

                <button type="submit" className="btn btn-primary w-100">
                  Guardar en Inventario
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white fw-semibold">
              Listado de {tab === 'repuestos' ? 'Repuestos' : 'Herramientas'} ({items.length})
            </div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Stock</th>
                    {tab === 'repuestos' && <th>Precio</th>}
                    <th>Estado</th>
                    <th className="text-end">Ajuste</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={tab === 'repuestos' ? 6 : 5} className="text-center py-4 text-muted">
                        No hay ítems registrados en esta categoría.
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => {
                      const stockBajo =
                        Number(item.cantidad || 0) <= Number(item.stockMinimo || 0);
                      return (
                        <tr key={item.id}>
                          <td>{item.codigo || '—'}</td>
                          <td className="fw-semibold">{item.nombre}</td>
                          <td>
                            <span className={stockBajo ? 'text-danger fw-bold' : 'fw-semibold'}>
                              {item.cantidad}
                            </span>
                            {stockBajo && (
                              <span className="badge bg-warning text-dark ms-2">Stock bajo</span>
                            )}
                          </td>
                          {tab === 'repuestos' && (
                            <td>${Number(item.precioUnitario || 0).toLocaleString('es-CO')}</td>
                          )}
                          <td>
                            <span
                              className={`badge ${
                                Number(item.cantidad) > 0 ? 'bg-success' : 'bg-danger'
                              }`}
                            >
                              {Number(item.cantidad) > 0 ? 'Disponible' : 'Agotado'}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary me-1"
                              onClick={() => ajustarCantidad(item, -1)}
                            >
                              -
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary me-2"
                              onClick={() => ajustarCantidad(item, 1)}
                            >
                              +
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleEliminar(item.id)}
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      );
                    })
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
