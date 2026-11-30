import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export const NOMBRE_COOKIE = 'finora_token';

export function requerirAuth(req, res, next) {
  const token = req.cookies?.[NOMBRE_COOKIE];
  if (!token) return res.status(401).json({ error: 'No autenticado' });
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.usuario = { id: payload.sub, correo: payload.correo, nombre: payload.nombre };
    next();
  } catch {
    res.status(401).json({ error: 'Sesión inválida o expirada' });
  }
}
