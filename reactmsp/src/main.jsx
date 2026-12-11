import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './components/Styles/botonespaleta.css';
import './index.css';
import api from './api/axiosConfig';
import App from './App.jsx';

const schemas = {
  Cliente: { id: 'Cedula', idInput: 'documento', fields: { nombre: 'Nombre_Com', documento: 'Cedula', telefono: 'Telefono', email: 'Email', direccion: 'Direccion' } },
  Vehiculo: { id: 'Placa_Vehi', idInput: 'placa', fields: { placa: 'Placa_Vehi', marca: 'Marca', modelo: 'Modelo', anio: 'Anio', color: 'Color', kilometraje: 'Kilometraje_Act' } },
  Empleados: { id: 'Cedula', fields: { nombre: 'Nombre_Com', telefono: 'Telefono', email: 'Email', direccion: 'Direccion', estado: 'Estado', especialidadId: 'Especialidad', cargo: 'Cargo' } },
  Cargo_Empleado: { id: 'ID_Especialidad', fields: { nombre: 'Nombre_Especi', empleadoNombre: 'Nombre_Emple', descripcion: 'Descripcion' } },
  Orden_de_trabajo: { id: 'ID_Orden', prefix: 'OT', fields: { empleadoId: 'ID_Empleado', fechaIngreso: 'Fecha_Ing', diagnostico: 'Diagnostico', manoObra: 'Mano_Obra', pagoTotal: 'Pago_Total' } },
  Cotizacion: { id: 'Num_Coti', prefix: 'COT', fields: { fecha: 'Fecha', vigencia: 'Vigencia', placa: 'Placa_Vehi', clienteNombre: 'Propietario', estado: 'Estado_Coti', descripcionServicio: 'Descripcion_Servicio', manoObra: 'Mano_Obra', repuestos: 'Repuestos', total: 'Total_Cotizado' } },
  Hoja_Digital: { id: 'ID_HojaDigi', prefix: 'HD', fields: { placa: 'Placa_Vehi', area: 'Area_Tec', propietario: 'Propietario', diagnosticoTecnico: 'Diagnostico_Tecnico', estadoAvance: 'Estado_Avance', checklist: 'Checklist', observaciones: 'Observaciones', recomendaciones: 'Recomendaciones', nivelCombustible: 'Nivel_Combustible', kilometrajeIngreso: 'Kilometraje_Ing', estadoCarroceria: 'Estado_Carroceria', repuestosSugeridos: 'Repuestos_Sugeridos', responsable: 'Responsable', tecnicoNombre: 'Tecnico_Nombre', fechaRegistro: 'Fecha_Registro', fecha: 'Fecha', ordenId: 'Orden_Id' } },
  Orden_PAGO: { id: 'ID_Factura', prefix: 'FAC', fields: { ordenId: 'ID_Orden', placa: 'Placa_Vehi', clienteNombre: 'Propietario', concepto: 'Concepto', metodoPago: 'Metodo_Pago', manoObra: 'Mano_de_obra', repuestosTotal: 'Repuestos_Total', total: 'Total_Pago', fecha: 'Fecha_Emision', estado: 'Estado_Factura' } },
  Inventario_Repuestos: { id: 'ID_Repuesto', idInput: 'codigo', prefix: 'REP', fields: { codigo: 'ID_Repuesto', nombre: 'Nombre', cantidad: 'Stock_Actu', stockMinimo: 'Stock_Min', precioUnitario: 'Precio_Uni' } },
  Inventario_Herramientas: { id: 'ID_Herramienta', idInput: 'codigo', prefix: 'HER', fields: { codigo: 'ID_Herramienta', nombre: 'Nombre', cantidad: 'Stock_Actu', stockMinimo: 'Stock_Min' } },
  citas: { id: 'id', fields: { clienteId: 'clienteId', vehiculoId: 'vehiculoId', fecha: 'fecha', hora: 'hora', servicio: 'servicio', observaciones: 'observaciones', estado: 'estado', clienteNombre: 'clienteNombre', placa: 'placa' } },
};

const clients = [['Carlos Andrés Mendoza Ruiz', '6'], ['María Fernanda Gómez Vargas', '1001'], ['Andrés Felipe Torres Nieto', '1002']];
const clientIds = new Map(clients);
const clientNames = new Map(clients.map(([name, id]) => [id, name]));
const knownClientIds = { 'carlosmendoza@gmail.com': '6', 'maria.vargas@gmail.com': '1001', 'felipetorresn@gmail.com': '1002' };
const knownClientIdsByDocument = { '1010456789': '6', '1022987654': '1001', '1015432876': '1002' };
const clientRecordIds = new Map([['6', '1001'], ['1001', '1002'], ['1002', '1003']]);
const clientAliasesByRecordId = new Map([['1001', '6'], ['1002', '1001'], ['1003', '1002']]);
let nextClientId = 1003;

const databaseExtras = {
  id: (d, r) => { if (d.clienteId !== undefined) r.clienteId = clientRecordIds.get(String(d.clienteId)) || d.clienteId; },
  Placa_Vehi: (d, r) => d.clienteId !== undefined && Object.assign(r, { Propietario: clientNames.get(String(d.clienteId)) || '' }),
  ID_Orden: (d, r) => {
    if (d.placa !== undefined) r.Placa_Vehi = d.placa;
    if (d.clienteNombre !== undefined) r.Propietario = d.clienteNombre;
    if (d.area !== undefined) r.Area_Tec = d.area;
    if (d.descripcion !== undefined) r.Diagnostico = d.descripcion;
    if (d.estado) r.Estado = ({ 'En reparación': 'En proceso', Finalizada: 'Terminado' })[d.estado] || d.estado;
  },
  ID_Herramienta: (d, r) => d.cantidad !== undefined && (r.Disponibilidad = Number(d.cantidad) > 0 ? 'Disponible' : 'Ocupada'),
  ID_HojaDigi: (d, r) => Object.assign(r, { ID_ReportAnalitico: `REP-AN-${Date.now().toString().slice(-6)}`, Estado_Proceso: ['En diagnóstico', 'En reparación'].includes(d.estadoAvance), Estado_Espera: d.estadoAvance === 'En espera de repuestos', Estado_Terminado: ['Finalizado', 'Finalizada'].includes(d.estadoAvance) }),
};

const inventory = (row, data, schema) => {
  const quantity = Number(row.Stock_Actu ?? (row.Disponibilidad === 'Disponible' ? 1 : 0));
  data.cantidad = quantity;
  data.estado = quantity > 0 ? 'Disponible' : schema.id === 'ID_Repuesto' ? 'Agotado' : 'Ocupada';
};

const frontendExtras = {
  id: (r, d) => { d.clienteId = clientAliasesByRecordId.get(String(r.clienteId)) || String(r.clienteId); },
  Placa_Vehi: (r, d) => { d.clienteId = clientIds.get(r.Propietario) || r.Propietario || ''; if (r.Propietario) clientNames.set(String(d.clienteId), r.Propietario); d.kilometraje = Number(r.Kilometraje_Act || 0); },
  ID_Orden: (r, d) => Object.assign(d, { placa: r.Placa_Vehi || '', clienteNombre: r.Propietario || '', area: r.Area_Tec || 'Taller', descripcion: d.diagnostico || '', motivo: d.diagnostico || '', estado: ({ 'En proceso': 'En reparación', Terminado: 'Finalizada' })[r.Estado] || r.Estado || 'Pendiente' }),
  Num_Coti: (r, d) => Object.assign(d, { manoObra: Number(r.Mano_Obra || 0), repuestos: Number(r.Repuestos || 0), total: Number(r.Total_Cotizado || 0) }),
  ID_HojaDigi: (r, d) => Object.assign(d, { estadoAvance: r.Estado_Avance || (r.Estado_Terminado ? 'Finalizada' : r.Estado_Espera ? 'En espera de repuestos' : r.Estado_Proceso ? 'En reparación' : 'Registrada'), diagnostico: d.diagnosticoTecnico || '', fechaRegistro: r.Fecha_Registro || r.Fecha || '' }),
  ID_Factura: (r, d) => Object.assign(d, { estado: r.Estado_Factura || (r.Metodo_Pago ? 'Pagada' : 'Pendiente'), repuestosTotal: Number(r.Repuestos_Total ?? Math.max(Number(r.Subtotal || 0) - Number(r.Mano_de_obra || 0), 0)) }),
  ID_Repuesto: inventory,
  ID_Herramienta: inventory,
  ID_Especialidad: (r, d) => { d.id = r.ID_Especialidad; },
  Cedula: (r, d, s) => { if (!s.fields.documento) d.cargo = r.Cargo || (r.Especialidad === 3 ? 'recepcionista' : r.Nombre_Com === 'Alejandro Vargas Castillo' ? 'admin' : 'tecnico'); },
};

const requestTable = (url = '') => schemas[url.split('?')[0].split('/').filter(Boolean)[0]];
const clientUrl = (url = '') => url.replace(/^(\/Cliente\/)([^/?]+)/, (_, prefix, id) => `${prefix}${clientRecordIds.get(id) || id}`);
const mapFields = (data, fields, reverse = false) => Object.fromEntries(Object.entries(fields)
  .filter(([key]) => reverse || data[key] !== undefined)
  .map(([key, field]) => reverse ? [key, data[field] ?? ''] : [field, data[key]]));
const createId = (schema, data) => {
  if (schema.fields.documento) {
    const id = ++nextClientId;
    clientRecordIds.set(String(id), String(id));
    clientAliasesByRecordId.set(String(id), String(id));
    return id;
  }
  const field = schema.fields[schema.idInput] || schema.idInput;
  return field && data[field] ? String(data[field])
    : schema.prefix ? `${schema.prefix}-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`
      : String(Date.now());
};
const toDatabase = (schema, data = {}) => {
  const row = mapFields(data, schema.fields);
  databaseExtras[schema.id]?.(data, row);
  return row;
};
const toFrontend = (schema, row) => {
  const data = { id: row[schema.id], ...mapFields(row, schema.fields, true) };
  if (schema.fields.documento) {
    nextClientId = Math.max(nextClientId, Number(row.id) || 0);
    data.id = knownClientIds[(row.Email || '').toLowerCase()] || knownClientIdsByDocument[row.Cedula] ||
      clientAliasesByRecordId.get(String(row.id)) || String(row.id || row.Cedula);
    clientRecordIds.set(String(data.id), String(row.id));
    clientAliasesByRecordId.set(String(row.id), String(data.id));
    if (row.Nombre_Com && data.id) {
      clientIds.set(row.Nombre_Com, String(data.id));
      clientNames.set(String(data.id), row.Nombre_Com);
    }
  }
  frontendExtras[schema.id]?.(row, data, schema);
  return data;
};

api.interceptors.request.use((config) => {
  config.url = clientUrl(config.url);
  const schema = requestTable(config.url);
  if (!schema || !config.data || typeof config.data !== 'object') return config;
  config.data = toDatabase(schema, config.data);
  if (config.method === 'post') {
    const id = createId(schema, config.data);
    if (!schema.fields.documento) config.data[schema.id] = id;
    config.data.id = id;
  }
  if (config.method === 'put') {
    if (schema.id !== 'Cedula' && config.data[schema.id] !== undefined) {
      config.data.id = config.data[schema.id];
    }
    config.method = 'patch';
  }
  return config;
});

api.interceptors.response.use((response) => {
  const schema = requestTable(response.config?.url);
  if (!schema) return response;
  response.data = Array.isArray(response.data)
    ? response.data.map(toFrontend.bind(null, schema))
    : response.data && Object.keys(response.data).length
      ? toFrontend(schema, response.data)
      : response.data;
  return response;
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
