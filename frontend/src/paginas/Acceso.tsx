import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useSesion } from '../sesion';
import { Aviso, claseBoton, claseCampo } from '../ui';

export default function Acceso() {
  const { usuario, entrar } = useSesion();
  const navegar = useNavigate();
  const [modoRegistro, setModoRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const u = modoRegistro
        ? await api.registro(nombre, correo, password)
        : await api.login(correo, password);
      entrar(u);
      navegar('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo continuar');
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-5">
      <form onSubmit={enviar} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div>
          <p className="text-3xl font-semibold tracking-tight text-emerald-700">Finora</p>
          <p className="mt-1 text-sm text-slate-500">
            {modoRegistro ? 'Crea tu cuenta' : 'Inicia sesión para ver tus finanzas'}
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
          placeholder={modoRegistro ? 'Contraseña (mínimo 10 caracteres)' : 'Contraseña'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={modoRegistro ? 10 : 1}
          maxLength={72}
          autoComplete={modoRegistro ? 'new-password' : 'current-password'}
        />

        {error && <Aviso mensaje={error} />}

        <button className={`${claseBoton} w-full`} disabled={enviando}>
          {enviando ? 'Un momento…' : modoRegistro ? 'Registrarme' : 'Entrar'}
        </button>

        <button
          type="button"
          onClick={() => {
            setModoRegistro(!modoRegistro);
            setError('');
          }}
          className="w-full text-center text-sm text-slate-500 hover:text-slate-900"
        >
          {modoRegistro ? 'Ya tengo cuenta' : 'Crear una cuenta'}
        </button>
      </form>
    </div>
  );
}
