import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

export default function StockInventario({ tabInicial = 'repuestos' }) {
  const [tab, setTab] = useState(tabInicial);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const endpoint = tab === 'repuestos' ? '/Inventario_Repuestos' : '/Inventario_Herramientas';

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

  return (
    <section>
      <div role="tablist" aria-label="Tipo de inventario">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'repuestos'}
          onClick={() => setTab('repuestos')}
        >
          Repuestos
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'herramientas'}
          onClick={() => setTab('herramientas')}
        >
          Herramientas
        </button>
      </div>

      {error ? (
        <p role="alert">{error}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Código</th>
              <th>Cantidad</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan="4">No hay ítems registrados.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>{item.nombre}</td>
                  <td>{item.codigo || '—'}</td>
                  <td>{item.cantidad}</td>
                  <td>{item.estado}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </section>
  );
}
