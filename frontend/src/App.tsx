import { Navigate, Route, Routes } from 'react-router-dom';
import { useSesion } from './sesion';
import Layout from './componentes/Layout';
import Acceso from './paginas/Acceso';
import Dashboard from './paginas/Dashboard';
import Movimientos from './paginas/Movimientos';
import EstadisticasPagina from './paginas/EstadisticasPagina';
import { Cargando } from './ui';

function Protegida() {
  const { usuario, cargando } = useSesion();
  if (cargando) return <Cargando />;
  if (!usuario) return <Navigate to="/acceso" replace />;
  return <Layout />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/acceso" element={<Acceso />} />
      <Route element={<Protegida />}>
        <Route index element={<Dashboard />} />
        <Route path="movimientos" element={<Movimientos />} />
        <Route path="estadisticas" element={<EstadisticasPagina />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
