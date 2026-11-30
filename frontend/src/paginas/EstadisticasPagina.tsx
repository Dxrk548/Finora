import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { api } from '../api';
import type { Estadisticas } from '../tipos';
import { Aviso, Cargando, Tarjeta, claseBotonSecundario, claseCampo } from '../ui';
import { etiquetaMes, finMes, formatoMXN, inicioMes, nombreCategoria } from '../utils';

const COLORES = ['#059669', '#0ea5e9', '#f59e0b', '#8b5cf6', '#e11d48', '#14b8a6', '#64748b', '#f97316', '#84cc16'];

export default function EstadisticasPagina() {
  const [desde, setDesde] = useState(inicioMes(0));
  const [hasta, setHasta] = useState(finMes(0));
  const [stats, setStats] = useState<Estadisticas | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setStats(null);
    setError('');
    api
      .estadisticas({ desde, hasta })
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'No se pudo cargar'));
  }, [desde, hasta]);

  const aplicar = (d: string, h: string) => {
    setDesde(d);
    setHasta(h);
  };

  const categorias = stats
    ? Object.entries(stats.porCategoria)
        .map(([clave, valor]) => ({ nombre: nombreCategoria(clave), valor: valor / 100, centavos: valor }))
        .sort((a, b) => b.valor - a.valor)
    : [];

  const meses = stats
    ? Object.keys(stats.porMes)
        .sort()
        .map((clave) => ({
          mes: etiquetaMes(clave),
          Ingresos: stats.porMes[clave].ingresos / 100,
          Gastos: stats.porMes[clave].gastos / 100
        }))
    : [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Estadísticas</h1>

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
          <button className={claseBotonSecundario} onClick={() => aplicar(inicioMes(0), finMes(0))}>
            Este mes
          </button>
          <button className={claseBotonSecundario} onClick={() => aplicar(inicioMes(-5), finMes(0))}>
            6 meses
          </button>
        </div>
      </Tarjeta>

      {error && <Aviso mensaje={error} />}
      {!stats && !error && <Cargando />}

      {stats && (
        <>
          {stats.alterados > 0 && (
            <Aviso tipo="alerta" mensaje={`${stats.alterados} registro(s) con integridad comprometida fueron excluidos.`} />
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <Tarjeta>
              <p className="text-xs text-slate-500">Ingresos</p>
              <p className="text-xl font-semibold text-emerald-600">{formatoMXN(stats.ingresos)}</p>
            </Tarjeta>
            <Tarjeta>
              <p className="text-xs text-slate-500">Gastos</p>
              <p className="text-xl font-semibold text-rose-600">{formatoMXN(stats.gastos)}</p>
            </Tarjeta>
            <Tarjeta>
              <p className="text-xs text-slate-500">Balance</p>
              <p className="text-xl font-semibold">{formatoMXN(stats.balance)}</p>
            </Tarjeta>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Tarjeta titulo="Gastos por categoría">
              {categorias.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">Sin gastos en este periodo.</p>
              ) : (
                <>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={categorias} dataKey="valor" nameKey="nombre" innerRadius={55} outerRadius={90}>
                          {categorias.map((c, i) => (
                            <Cell key={c.nombre} fill={COLORES[i % COLORES.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => formatoMXN(Number(v) * 100)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <ul className="mt-4 space-y-2">
                    {categorias.map((c, i) => (
                      <li key={c.nombre} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <span className="h-3 w-3 rounded-full" style={{ background: COLORES[i % COLORES.length] }} />
                          {c.nombre}
                        </span>
                        <span className="text-slate-500">
                          {formatoMXN(c.centavos)} · {Math.round((c.centavos / stats.gastos) * 100)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Tarjeta>

            <Tarjeta titulo="Ingresos y gastos por mes">
              {meses.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">Sin datos en este periodo.</p>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={meses}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="mes" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} width={50} />
                      <Tooltip formatter={(v) => formatoMXN(Number(v) * 100)} />
                      <Legend />
                      <Bar dataKey="Ingresos" fill="#059669" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Gastos" fill="#e11d48" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Tarjeta>
          </div>
        </>
      )}
    </div>
  );
}
