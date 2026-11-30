import type {
  DatosMovimiento,
  Estadisticas,
  Movimiento,
  PaginaMovimientos,
  Usuario
} from './tipos';

export class ApiError extends Error {
  status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.status = status;
  }
}

async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(`/api${ruta}`, {
    credentials: 'include',
    ...opciones,
    headers: opciones.body ? { 'Content-Type': 'application/json' } : undefined
  });
  if (respuesta.status === 204) return undefined as T;
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new ApiError(respuesta.status, datos.error ?? 'Error inesperado');
  return datos as T;
}

function consulta(parametros: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== '') q.set(clave, String(valor));
  }
  return q.toString();
}

export const api = {
  yo: () => pedir<Usuario>('/auth/yo'),
  login: (correo: string, password: string) =>
    pedir<Usuario>('/auth/login', { method: 'POST', body: JSON.stringify({ correo, password }) }),
  registro: (nombre: string, correo: string, password: string) =>
    pedir<Usuario>('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ nombre, correo, password })
    }),
  logout: () => pedir<void>('/auth/logout', { method: 'POST' }),
  movimientos: (p: { desde?: string; hasta?: string; limite?: number; cursor?: string }) =>
    pedir<PaginaMovimientos>(`/transacciones?${consulta(p)}`),
  crear: (datos: DatosMovimiento) =>
    pedir<Movimiento>('/transacciones', { method: 'POST', body: JSON.stringify(datos) }),
  editar: (id: string, datos: DatosMovimiento) =>
    pedir<Movimiento>(`/transacciones/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(datos)
    }),
  eliminar: (id: string) =>
    pedir<void>(`/transacciones/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  estadisticas: (p: { desde?: string; hasta?: string }) =>
    pedir<Estadisticas>(`/estadisticas?${consulta(p)}`)
};
