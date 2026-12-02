import { useId } from "react";

interface Props {
  tamano?: number;
  texto?: boolean;
  claro?: boolean;
}

export function Marca({ tamano = 36 }: { tamano?: number }) {
  const id = useId();
  return (
    <svg
      width={tamano}
      height={tamano}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Finora"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#10b981" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill={`url(#${id})`} />
      <rect
        x="11"
        y="26"
        width="6"
        height="11"
        rx="2"
        fill="#fff"
        opacity=".7"
      />
      <rect
        x="21"
        y="19"
        width="6"
        height="18"
        rx="2"
        fill="#fff"
        opacity=".85"
      />
      <rect x="31" y="11" width="6" height="26" rx="2" fill="#fff" />
    </svg>
  );
}

export function Logo({ tamano = 36, texto = true, claro = false }: Props) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Marca tamano={tamano} />
      {texto && (
        <span
          className={`text-xl font-semibold tracking-tight ${claro ? "text-white" : "text-slate-900"}`}
        >
          Finora
        </span>
      )}
    </span>
  );
}
