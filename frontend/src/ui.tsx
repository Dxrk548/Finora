import type { ReactNode } from 'react';

export function Tarjeta({ titulo, children, className = '' }: { titulo?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      {titulo && <h2 className="mb-4 text-sm font-medium text-slate-500">{titulo}</h2>}
      {children}
    </section>
  );
}

export function Aviso({ mensaje, tipo = 'error' }: { mensaje: string; tipo?: 'error' | 'alerta' }) {
  const estilo =
    tipo === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-700'
      : 'border-amber-200 bg-amber-50 text-amber-800';
  return <p className={`rounded-xl border px-4 py-3 text-sm ${estilo}`}>{mensaje}</p>;
}

export function Cargando() {
  return <p className="py-10 text-center text-sm text-slate-400">Cargando…</p>;
}

export const claseCampo =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';

export const claseBoton =
  'rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50';

export const claseBotonSecundario =
  'rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50';
