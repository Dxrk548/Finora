import { Router } from 'express';
import { requerirAuth } from '../middleware/auth.js';
import { esquemaRango } from '../esquemas.js';
import { consultarTodo, leerItem } from '../transacciones.js';

const router = Router();
router.use(requerirAuth);

router.get('/', async (req, res, next) => {
  try {
    const rango = esquemaRango.safeParse(req.query);
    if (!rango.success) return res.status(400).json({ error: 'Parámetros inválidos' });
    const { desde, hasta } = rango.data;

    const items = await consultarTodo(req.usuario.id, desde, hasta);
    const registros = items.map(leerItem);
    const validos = registros.filter((r) => r.integro);

    let ingresos = 0;
    let gastos = 0;
    const porCategoria = {};
    const porMes = {};

    for (const r of validos) {
      const mes = r.fecha.slice(0, 7);
      porMes[mes] ??= { ingresos: 0, gastos: 0 };
      if (r.tipo === 'ingreso') {
        ingresos += r.monto;
        porMes[mes].ingresos += r.monto;
      } else {
        gastos += r.monto;
        porMes[mes].gastos += r.monto;
        porCategoria[r.categoria] = (porCategoria[r.categoria] ?? 0) + r.monto;
      }
    }

    res.json({
      ingresos,
      gastos,
      balance: ingresos - gastos,
      porCategoria,
      porMes,
      registros: validos.length,
      alterados: registros.length - validos.length
    });
  } catch (error) {
    next(error);
  }
});

export default router;
