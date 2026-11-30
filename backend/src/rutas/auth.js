import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { db } from '../db.js';
import { config } from '../config.js';
import { esquemaRegistro, esquemaLogin } from '../esquemas.js';
import { requerirAuth, NOMBRE_COOKIE } from '../middleware/auth.js';

const router = Router();

const HASH_FICTICIO = bcrypt.hashSync('contrasena-ficticia', config.bcryptCosto);

function emitirSesion(res, usuario) {
  const token = jwt.sign(
    { correo: usuario.correo, nombre: usuario.nombre },
    config.jwtSecret,
    { algorithm: 'HS256', subject: usuario.id_usuario, expiresIn: config.jwtExpiraSeg }
  );
  res.cookie(NOMBRE_COOKIE, token, {
    httpOnly: true,
    secure: config.produccion,
    sameSite: 'strict',
    maxAge: config.jwtExpiraSeg * 1000,
    path: '/'
  });
}

router.post('/registro', async (req, res, next) => {
  try {
    const datos = esquemaRegistro.safeParse(req.body);
    if (!datos.success) return res.status(400).json({ error: 'Datos inválidos', detalle: datos.error.flatten() });
    const { nombre, correo, password } = datos.data;
    const usuario = {
      correo,
      id_usuario: randomUUID(),
      nombre,
      password_hash: await bcrypt.hash(password, config.bcryptCosto),
      fecha_registro: new Date().toISOString()
    };
    try {
      await db.send(
        new PutCommand({
          TableName: config.tablaUsuarios,
          Item: usuario,
          ConditionExpression: 'attribute_not_exists(correo)'
        })
      );
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return res.status(409).json({ error: 'El correo ya está registrado' });
      }
      throw error;
    }
    emitirSesion(res, usuario);
    res.status(201).json({ id: usuario.id_usuario, nombre, correo });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const datos = esquemaLogin.safeParse(req.body);
    if (!datos.success) return res.status(400).json({ error: 'Datos inválidos' });
    const { correo, password } = datos.data;
    const r = await db.send(new GetCommand({ TableName: config.tablaUsuarios, Key: { correo } }));
    const usuario = r.Item;
    const valido = await bcrypt.compare(password, usuario ? usuario.password_hash : HASH_FICTICIO);
    if (!usuario || !valido) return res.status(401).json({ error: 'Credenciales incorrectas' });
    emitirSesion(res, usuario);
    res.json({ id: usuario.id_usuario, nombre: usuario.nombre, correo: usuario.correo });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie(NOMBRE_COOKIE, {
    httpOnly: true,
    secure: config.produccion,
    sameSite: 'strict',
    path: '/'
  });
  res.status(204).end();
});

router.get('/yo', requerirAuth, (req, res) => {
  res.json(req.usuario);
});

export default router;
