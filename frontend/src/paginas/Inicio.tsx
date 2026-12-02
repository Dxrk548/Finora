import type { ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { Logo } from "../componentes/logo";
import { useSesion } from "../sesion";
import { Cargando } from "../ui";

const boton =
  "inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium transition";
const botonPrimario = `${boton} bg-emerald-600 text-white shadow-sm hover:bg-emerald-700`;
const botonSecundario = `${boton} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;

function Icono({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const caracteristicas = [
  {
    titulo: "Registra cada movimiento",
    texto:
      "Anota tus ingresos y gastos en segundos, con categoría, método de pago y fecha. Puedes corregirlos o eliminarlos cuando quieras.",
    icono: (
      <Icono>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </Icono>
    ),
  },
  {
    titulo: "Entiende a dónde se va tu dinero",
    texto:
      "Un resumen claro de tu balance del mes y gráficas por categoría y por mes, para que veas el panorama completo de un vistazo.",
    icono: (
      <Icono>
        <path d="M4 20V11M10 20V4M16 20v-6M22 20H2" />
      </Icono>
    ),
  },
  {
    titulo: "Tus datos, protegidos",
    texto:
      "Los montos y las descripciones se cifran antes de guardarse en la nube, y cada registro lleva una firma que delata cualquier alteración.",
    icono: (
      <Icono>
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </Icono>
    ),
  },
];

const pasos = [
  {
    n: "1",
    titulo: "Crea tu cuenta",
    texto:
      "Solo necesitas tu nombre, un correo y una contraseña de al menos 10 caracteres.",
  },
  {
    n: "2",
    titulo: "Registra tus ingresos y gastos",
    texto:
      "Agrega cada movimiento cuando ocurra. Es rápido y puedes editarlo después.",
  },
  {
    n: "3",
    titulo: "Consulta tu balance",
    texto:
      "Revisa cuánto te queda y en qué categorías gastas más, con filtros por fechas.",
  },
];

const seguridad = [
  {
    titulo: "Contraseñas con bcrypt",
    texto:
      "Nunca se guardan tal cual: solo queda un hash lento de descifrar, aun si alguien viera la base de datos.",
  },
  {
    titulo: "Cifrado AES-256-GCM",
    texto:
      "Los montos y las descripciones se cifran en el servidor antes de llegar a la base de datos.",
  },
  {
    titulo: "Firma de integridad HMAC",
    texto:
      "Si alguien modificara un registro por fuera de la aplicación, Finora lo detecta y lo marca como alterado.",
  },
  {
    titulo: "Sesión segura",
    texto:
      "La sesión viaja en una cookie HttpOnly, y cada persona solo puede ver y modificar sus propios movimientos.",
  },
];

const meses = [
  { m: "Jul", i: 62, g: 40 },
  { m: "Ago", i: 70, g: 48 },
  { m: "Sep", i: 58, g: 52 },
  { m: "Oct", i: 80, g: 44 },
  { m: "Nov", i: 92, g: 36 },
];

const movimientos = [
  { n: "Depósito", v: "+$4,500", c: "text-emerald-600" },
  { n: "Supermercado", v: "-$620", c: "text-rose-600" },
  { n: "Gasolina", v: "-$850", c: "text-rose-600" },
  { n: "Spotify", v: "-$129", c: "text-rose-600" },
];

function VistaPrevia() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-emerald-200/60 via-teal-100/40 to-transparent blur-2xl" />
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl">
        <p className="text-xs text-slate-500">Balance del periodo</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight">$12,450.00</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="text-xs text-emerald-700">Ingresos</p>
            <p className="font-semibold text-emerald-700">$18,500</p>
          </div>
          <div className="rounded-xl bg-rose-50 p-3">
            <p className="text-xs text-rose-700">Gastos</p>
            <p className="font-semibold text-rose-700">$6,050</p>
          </div>
        </div>
        <div className="mt-5 flex h-24 items-end justify-between gap-3">
          {meses.map((x) => (
            <div key={x.m} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-20 w-full items-end justify-center gap-1">
                <div
                  className="w-3 rounded-t bg-emerald-500"
                  style={{ height: `${x.i}%` }}
                />
                <div
                  className="w-3 rounded-t bg-rose-400"
                  style={{ height: `${x.g}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-400">{x.m}</span>
            </div>
          ))}
        </div>
        <ul className="mt-4 divide-y divide-slate-100 text-sm">
          {movimientos.map((x) => (
            <li key={x.n} className="flex justify-between py-2">
              <span>{x.n}</span>
              <span className={`font-medium ${x.c}`}>{x.v}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">
        Vista de ejemplo con datos ficticios
      </p>
    </div>
  );
}

export default function Inicio() {
  const { usuario, cargando } = useSesion();

  if (cargando) return <Cargando />;
  if (usuario) return <Navigate to="/panel" replace />;

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 border-b border-slate-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link to="/" aria-label="Finora, inicio">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
            <a href="#que-es" className="hover:text-slate-900">
              Qué es
            </a>
            <a href="#como-funciona" className="hover:text-slate-900">
              Cómo funciona
            </a>
            <a href="#seguridad" className="hover:text-slate-900">
              Seguridad
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/acceso" className={botonSecundario}>
              Iniciar sesión
            </Link>
            <Link
              to="/registro"
              className={`${botonPrimario} hidden sm:inline-flex`}
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
        <div>
          <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Control de gastos personales
          </span>
          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-slate-900 md:text-5xl">
            Tus finanzas, claras y bajo tu control
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
            Finora te ayuda a registrar tus ingresos y gastos, ver cuánto te
            queda cada mes y entender en qué se va tu dinero. Todo se guarda
            cifrado en la nube.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/registro" className={botonPrimario}>
              Crear mi cuenta
            </Link>
            <Link to="/acceso" className={botonSecundario}>
              Ya tengo cuenta
            </Link>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            No se conecta con tus cuentas bancarias: tú decides qué registrar.
          </p>
        </div>
        <VistaPrevia />
      </section>

      <section id="que-es" className="scroll-mt-20 bg-slate-50 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight">
            Qué es Finora
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Una aplicación web sencilla para llevar el control de tu dinero sin
            hojas de cálculo ni complicaciones. Funciona desde el navegador de
            tu computadora o de tu celular.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {caracteristicas.map((c) => (
              <div
                key={c.titulo}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  {c.icono}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{c.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {c.texto}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight">
            Cómo funciona
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {pasos.map((p) => (
              <div key={p.n}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
                  {p.n}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{p.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {p.texto}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="seguridad"
        className="scroll-mt-20 bg-slate-900 py-20 text-white"
      >
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl font-semibold tracking-tight">
            Pensada para cuidar tu información
          </h2>
          <p className="mt-3 max-w-2xl text-slate-300">
            Tus datos financieros son tuyos. Por eso Finora los protege en
            varias capas, desde que escribes tu contraseña hasta que se guardan
            en la base de datos.
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {seguridad.map((s) => (
              <div
                key={s.titulo}
                className="rounded-2xl border border-white/10 bg-white/5 p-6"
              >
                <h3 className="font-semibold text-emerald-300">{s.titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {s.texto}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Empieza hoy, toma unos minutos
          </h2>
          <p className="mt-3 text-slate-600">
            Crea tu cuenta y registra tu primer movimiento.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/registro" className={botonPrimario}>
              Crear mi cuenta
            </Link>
            <Link to="/acceso" className={botonSecundario}>
              Iniciar sesión
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-slate-500 sm:flex-row">
          <Logo tamano={26} />
          <p>Proyecto académico de Bases de datos en la nube</p>
        </div>
      </footer>
    </div>
  );
}
