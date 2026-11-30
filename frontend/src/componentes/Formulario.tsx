import { useState, type FormEvent } from 'react';
import type { DatosMovimiento, Movimiento, Tipo } from '../tipos';
import { Aviso, claseBoton, claseBotonSecundario, claseCampo } from '../ui';
import { CATEGORIAS, METODOS, centavosAPesos, hoyISO, pesosACentavos } from '../utils';

interface Props {
  inicial: Movimiento | null;
  onGuardar: (datos: DatosMovimiento) => Promise<void>;
  onCancelar: () => void;
}

export default function Formulario({ inicial, onGuardar, onCancelar }: Props) {
  const [tipo, setTipo] = useState<Tipo>(inicial?.tipo ?? 'gasto');
  const [monto, setMonto] = useState(inicial?.monto ? centavosAPesos(inicial.monto) : '');
  const [categoria, setCategoria] = useState(inicial?.categoria ?? 'alimentacion');
  const [metodo, setMetodo] = useState(inicial?.metodo_pago ?? 'tarjeta');
  const [fecha, setFecha] = useState(inicial?.fecha ?? hoyISO());
  const [descripcion, setDescripcion] = useState(inicial?.descripcion ?? '');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const centavos = pesosACentavos(monto);
    if (!Number.isFinite(centavos) || centavos <= 0) {
      setError('Ingresa un monto mayor a cero');
      return;
    }
    setError('');
    setGuardando(true);
    try {
      await onGuardar({
        tipo,
        monto: centavos,
        categoria,
        metodo_pago: metodo,
        fecha,
        descripcion: descripcion.trim()
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-slate-900/40 p-0 md:items-center md:p-6">
      <form
        onSubmit={enviar}
        className="w-full max-w-md space-y-4 rounded-t-2xl bg-white p-6 shadow-xl md:rounded-2xl"
      >
        <h2 className="text-lg font-semibold">{inicial ? 'Editar movimiento' : 'Nuevo movimiento'}</h2>

        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          {(['gasto', 'ingreso'] as Tipo[]).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setTipo(t)}
              className={`rounded-lg py-2 text-sm font-medium capitalize ${
                tipo === t ? 'bg-white shadow-sm' : 'text-slate-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">Monto (MXN)</span>
          <input
            className={claseCampo}
            inputMode="decimal"
            placeholder="0.00"
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Categoría</span>
            <select className={claseCampo} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              {Object.entries(CATEGORIAS).map(([clave, texto]) => (
                <option key={clave} value={clave}>
                  {texto}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-600">Método de pago</span>
            <select className={claseCampo} value={metodo} onChange={(e) => setMetodo(e.target.value)}>
              {Object.entries(METODOS).map(([clave, texto]) => (
                <option key={clave} value={clave}>
                  {texto}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">Fecha</span>
          <input type="date" className={claseCampo} value={fecha} onChange={(e) => setFecha(e.target.value)} required />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-slate-600">Descripción</span>
          <input
            className={claseCampo}
            maxLength={200}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
          />
        </label>

        {error && <Aviso mensaje={error} />}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={claseBotonSecundario} onClick={onCancelar}>
            Cancelar
          </button>
          <button className={claseBoton} disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
