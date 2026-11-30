import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../api';
import FilaMovimiento from '../componentes/FilaMovimiento';
import type { Estadisticas, Movimiento } from '../tipos';
import { Aviso, Cargando, Tarjeta } from '../ui';
import { claveMes, etiquetaMes, finMes, formatoMXN, inicioMes } from '../utils';

export default function Dashboard() {
  const [stats, setStats] = useState<Estadisticas | null>(null);
  const [ultimos, setUltimos] = useState<Movimiento[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.estadisticas({ desde: inicioMes(-4), hasta: finMes(0) }),
      api.movimientos({ limite: 5 })
    ])
      .then(([e, m]) => {
        setStats(e);
        setUltimos(m.items);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'No se pudo cargar'));
  }, []);

  if (error) return <Aviso mensaje={error} />;
  if (!stats) return <Cargando />;

  const actual = stats.porMes[claveMes(0)] ?? { ingresos: 0, gastos: 0 };
  const datos = [-4, -3, -2, -1, 0].map((d) => {
    const clave = claveMes(d);
    const mes = stats.porMes[clave] ?? { ingresos: 0, gastos: 0 };
    return { mes: etiquetaMes(clave), Ingresos: mes.ingresos / 100, Gastos: mes.gastos / 100 };
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Resumen financiero</h1>

      {stats.alterados > 0 && (
        <Aviso tipo="alerta" mensaje={`${stats.alterados} registro(s) no pasaron la verificación de integridad y se excluyeron de los cálculos.`} />
      )}

      <Tarjeta>
        <p className="text-sm text-slate-500">Balance del mes</p>
        <p className="mt-1 text-4xl font-semibold tracking-tight">{formatoMXN(actual.ingresos - actual.gastos)}</p>
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-xs text-emerald-700">Ingresos</p>
            <p className="text-lg font-semibold text-emerald-700">{formatoMXN(actual.ingresos)}</p>
          </div>
          <div className="rounded-xl bg-rose-50 p-4">
            <p className="text-xs text-rose-700">Gastos</p>
            <p className="text-lg font-semibold text-rose-700">{formatoMXN(actual.gastos)}</p>
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-400">
          El balance es ingresos menos gastos del periodo; no representa necesariamente tu saldo bancario.
        </p>
      </Tarjeta>

      <div className="grid gap-6 lg:grid-cols-2">
        <Tarjeta titulo="Ingresos y gastos (últimos 5 meses)">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={datos}>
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
        </Tarjeta>

        <Tarjeta titulo="Últimos movimientos">
          {ultimos.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Aún no tienes movimientos.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {ultimos.map((m) => (
                <FilaMovimiento key={m.id} movimiento={m} />
              ))}
            </ul>
          )}
          <Link to="/movimientos" className="mt-4 inline-block text-sm text-emerald-700 hover:underline">
            Ver todos
          </Link>
        </Tarjeta>
      </div>
    </div>
  );
}
