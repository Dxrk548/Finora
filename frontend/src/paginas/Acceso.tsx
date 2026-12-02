import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api } from "../api";
import { Logo } from "../componentes/logo";
import { useSesion } from "../sesion";
import { Aviso, claseBoton, claseCampo } from "../ui";

interface Props {
  modo: "login" | "registro";
}

export default function Acceso({ modo }: Props) {
  const modoRegistro = modo === "registro";
  const { usuario, entrar } = useSesion();
  const navegar = useNavigate();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/panel" replace />;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setEnviando(true);
    try {
      const u = modoRegistro
        ? await api.registro(nombre, correo, password)
        : await api.login(correo, password);
      entrar(u);
      navegar("/panel");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo continuar");
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-emerald-50 via-white to-white p-5">
      <Link to="/" className="mb-6" aria-label="Volver al inicio">
        <Logo tamano={40} />
      </Link>

      <form
        onSubmit={enviar}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {modoRegistro ? "Crea tu cuenta" : "Bienvenido de nuevo"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {modoRegistro
              ? "Empieza a llevar el control de tus finanzas."
              : "Inicia sesión para ver tus finanzas."}
          </p>
        </div>

        {modoRegistro && (
          <input
            className={claseCampo}
            placeholder="Nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            maxLength={80}
            autoComplete="name"
          />
        )}
        <input
          className={claseCampo}
          type="email"
          placeholder="Correo"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          required
          autoComplete="email"
        />
        <input
          className={claseCampo}
          type="password"
          placeholder={
            modoRegistro ? "Contraseña (mínimo 10 caracteres)" : "Contraseña"
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={modoRegistro ? 10 : 1}
          maxLength={72}
          autoComplete={modoRegistro ? "new-password" : "current-password"}
        />

        {error && <Aviso mensaje={error} />}

        <button className={`${claseBoton} w-full`} disabled={enviando}>
          {enviando ? "Un momento…" : modoRegistro ? "Registrarme" : "Entrar"}
        </button>

        <p className="text-center text-sm text-slate-500">
          {modoRegistro ? "¿Ya tienes cuenta? " : "¿Aún no tienes cuenta? "}
          <Link
            to={modoRegistro ? "/acceso" : "/registro"}
            className="font-medium text-emerald-700 hover:underline"
          >
            {modoRegistro ? "Inicia sesión" : "Crea una"}
          </Link>
        </p>
      </form>

      <Link to="/" className="mt-6 text-sm text-slate-500 hover:text-slate-900">
        ← Volver al inicio
      </Link>
    </div>
  );
}
