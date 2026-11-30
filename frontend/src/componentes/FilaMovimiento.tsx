import type { Movimiento } from '../tipos';
import { fechaLegible, formatoMXN, nombreCategoria } from '../utils';

interface Props {
  movimiento: Movimiento;
  onEditar?: (m: Movimiento) => void;
  onEliminar?: (m: Movimiento) => void;
}

export default function FilaMovimiento({ movimiento: m, onEditar, onEliminar }: Props) {
  const esIngreso = m.tipo === 'ingreso';
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">
          {m.integro ? m.descripcion || nombreCategoria(m.categoria) : 'Registro alterado'}
        </p>
        <p className="text-xs text-slate-500">
          {nombreCategoria(m.categoria)} · {fechaLegible(m.fecha)}
        </p>
        {!m.integro && (
          <p className="text-xs text-amber-700">Falló la verificación de integridad (HMAC)</p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {m.integro && m.monto !== undefined && (
          <p className={`text-sm font-semibold ${esIngreso ? 'text-emerald-600' : 'text-rose-600'}`}>
            {esIngreso ? '+' : '-'}
            {formatoMXN(m.monto)}
          </p>
        )}
        {onEditar && m.integro && (
          <button onClick={() => onEditar(m)} className="text-xs text-slate-500 hover:text-slate-900">
            Editar
          </button>
        )}
        {onEliminar && (
          <button onClick={() => onEliminar(m)} className="text-xs text-rose-600 hover:underline">
            Eliminar
          </button>
        )}
      </div>
    </li>
  );
}
