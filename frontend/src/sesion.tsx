import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';
import type { Usuario } from './tipos';

interface Sesion {
  usuario: Usuario | null;
  cargando: boolean;
  entrar: (usuario: Usuario) => void;
  salir: () => Promise<void>;
}

const Contexto = createContext<Sesion | null>(null);

export function ProveedorSesion({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api
      .yo()
      .then((u) => setUsuario({ id: u.id, nombre: u.nombre, correo: u.correo }))
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, []);

  const salir = async () => {
    await api.logout().catch(() => undefined);
    setUsuario(null);
  };

  return (
    <Contexto.Provider value={{ usuario, cargando, entrar: setUsuario, salir }}>
      {children}
    </Contexto.Provider>
  );
}

export function useSesion() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useSesion requiere ProveedorSesion');
  return contexto;
}
