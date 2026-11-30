import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';
import FilaMovimiento from '../componentes/FilaMovimiento';
import Formulario from '../componentes/Formulario';
import type { DatosMovimiento, Movimiento } from '../tipos';
import { Aviso, Cargando, Tarjeta, claseBoton, claseBotonSecundario, claseCampo } from '../ui';

export default function Movimientos() {
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [items, setItems] = useState<Movimiento[]>([]);
  const [siguiente, setSiguiente] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [editando, setEditando] = useState<Movimiento | 'nuevo' | null>(null);

  const cargar = useCallback(
    async (cursor?: string) => {
      setCargando(true);
      setError('');
      try {
        const pagina = await api.movimientos({ desde, hasta, limite: 20, cursor });
        setItems((previos) => (cursor ? [...previos, ...pagina.items] : pagina.items));
        setSiguiente(pagina.siguiente);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo cargar');
      } finally {
        setCargando(false);
      }
    },
    [desde, hasta]
  );

  useEffect(() => {
    cargar();
  }, [cargar]);

  const guardar = async (datos: DatosMovimiento) => {
    if (editando && editando !== 'nuevo') await api.editar(editando.id, datos);
    else await api.crear(datos);
    setEditando(null);
    await cargar();
  };

  const eliminar = async (m: Movimiento) => {
    if (!window.confirm('¿Eliminar este movimiento?')) return;
    try {
      await api.eliminar(m.id);
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Movimientos</h1>
        <button className={claseBoton} onClick={() => setEditando('nuevo')}>
          Nuevo
        </button>
      </div>

      <Tarjeta>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Desde</span>
            <input type="date" className={claseCampo} value={desde} onChange={(e) => setDesde(e.target.value)} />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600">Hasta</span>
            <input type="date" className={claseCampo} value={hasta} onChange={(e) => setHasta(e.target.value)} />
          </label>
          {(desde || hasta) && (
            <button
              className={claseBotonSecundario}
              onClick={() => {
                setDesde('');
                setHasta('');
              }}
            >
              Limpiar
            </button>
          )}
        </div>
      </Tarjeta>

      {error && <Aviso mensaje={error} />}

      <Tarjeta>
        {items.length === 0 && !cargando ? (
          <p className="py-8 text-center text-sm text-slate-400">No hay movimientos en este periodo.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((m) => (
              <FilaMovimiento key={m.id} movimiento={m} onEditar={setEditando} onEliminar={eliminar} />
            ))}
          </ul>
        )}
        {cargando && <Cargando />}
        {siguiente && !cargando && (
          <button className={`${claseBotonSecundario} mt-4`} onClick={() => cargar(siguiente)}>
            Cargar más
          </button>
        )}
      </Tarjeta>

      {editando && (
        <Formulario
          inicial={editando === 'nuevo' ? null : editando}
          onGuardar={guardar}
          onCancelar={() => setEditando(null)}
        />
      )}
    </div>
  );
}
