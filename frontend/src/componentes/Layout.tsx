import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Logo } from "./logo";
import { useSesion } from "../sesion";

const enlaces = [
  { a: "/panel", texto: "Inicio", fin: true },
  { a: "/movimientos", texto: "Movimientos", fin: false },
  { a: "/estadisticas", texto: "Estadísticas", fin: false },
];

export default function Layout() {
  const { usuario, salir } = useSesion();
  const navegar = useNavigate();

  const cerrarSesion = async () => {
    await salir();
    navegar("/");
  };

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-6 md:flex">
        <Link to="/panel" aria-label="Finora, inicio">
          <Logo />
        </Link>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {enlaces.map((e) => (
            <NavLink
              key={e.a}
              to={e.a}
              end={e.fin}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2 text-sm font-medium ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              {e.texto}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 pt-4">
          <p className="truncate text-sm font-medium">{usuario?.nombre}</p>
          <p className="truncate text-xs text-slate-500">{usuario?.correo}</p>
          <button
            onClick={cerrarSesion}
            className="mt-3 text-sm text-rose-600 hover:underline"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex-1 pb-20 md:pb-0">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3 md:hidden">
          <Link to="/panel" aria-label="Finora, inicio">
            <Logo tamano={30} />
          </Link>
          <button onClick={cerrarSesion} className="text-sm text-rose-600">
            Salir
          </button>
        </header>
        <main className="mx-auto max-w-5xl p-5 md:p-8">
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 flex border-t border-slate-200 bg-white md:hidden">
        {enlaces.map((e) => (
          <NavLink
            key={e.a}
            to={e.a}
            end={e.fin}
            className={({ isActive }) =>
              `flex-1 py-3 text-center text-xs font-medium ${
                isActive ? "text-emerald-700" : "text-slate-500"
              }`
            }
          >
            {e.texto}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
