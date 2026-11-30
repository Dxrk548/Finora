import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import {
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
  DeleteCommand,
  TransactWriteCommand
} from '@aws-sdk/lib-dynamodb';
import { db } from '../db.js';
import { config } from '../config.js';
import { verificar } from '../cripto.js';
import { requerirAuth } from '../middleware/auth.js';
import { esquemaTransaccion, esquemaConsulta, esquemaId } from '../esquemas.js';
import { construirItem, leerItem, condicionRango } from '../transacciones.js';

const router = Router();
router.use(requerirAuth);

const codificarCursor = (clave) => Buffer.from(JSON.stringify(clave)).toString('base64url');

function decodificarCursor(cursor, idUsuario) {
  try {
    const clave = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (clave.id_usuario !== idUsuario || typeof clave.id_transaccion !== 'string') return null;
    return { id_usuario: clave.id_usuario, id_transaccion: clave.id_transaccion };
  } catch {
    return null;
  }
}

router.post('/', async (req, res, next) => {
  try {
    const datos = esquemaTransaccion.safeParse(req.body);
    if (!datos.success) return res.status(400).json({ error: 'Datos inválidos', detalle: datos.error.flatten() });
    const idUsuario = req.usuario.id;
    const idTransaccion = `${datos.data.fecha}#${randomUUID()}`;
    const item = construirItem(idUsuario, idTransaccion, datos.data);
    await db.send(
      new PutCommand({
        TableName: config.tablaTransacciones,
        Item: item,
        ConditionExpression: 'attribute_not_exists(id_transaccion)'
      })
    );
    res.status(201).json(leerItem(item));
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const consulta = esquemaConsulta.safeParse(req.query);
    if (!consulta.success) return res.status(400).json({ error: 'Parámetros inválidos' });
    const { desde, hasta, limite, cursor } = consulta.data;
    const idUsuario = req.usuario.id;
    let inicio;
    if (cursor) {
      inicio = decodificarCursor(cursor, idUsuario);
      if (!inicio) return res.status(400).json({ error: 'Cursor inválido' });
    }
    const r = await db.send(
      new QueryCommand({
        TableName: config.tablaTransacciones,
        ...condicionRango(idUsuario, desde, hasta),
        ScanIndexForward: false,
        Limit: limite,
        ExclusiveStartKey: inicio
      })
    );
    res.json({
      items: r.Items.map(leerItem),
      siguiente: r.LastEvaluatedKey ? codificarCursor(r.LastEvaluatedKey) : null
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = esquemaId.safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: 'Identificador inválido' });
    const datos = esquemaTransaccion.safeParse(req.body);
    if (!datos.success) return res.status(400).json({ error: 'Datos inválidos', detalle: datos.error.flatten() });

    const idUsuario = req.usuario.id;
    const idActual = id.data;
    const existente = await db.send(
      new GetCommand({
        TableName: config.tablaTransacciones,
        Key: { id_usuario: idUsuario, id_transaccion: idActual }
      })
    );
    if (!existente.Item) return res.status(404).json({ error: 'Movimiento no encontrado' });
    if (!verificar(existente.Item)) {
      return res.status(409).json({ error: 'La integridad del registro no pudo verificarse' });
    }

    const uuid = idActual.split('#')[1];
    const idNuevo = `${datos.data.fecha}#${uuid}`;
    const item = construirItem(idUsuario, idNuevo, datos.data);

    try {
      if (idNuevo === idActual) {
        await db.send(
          new UpdateCommand({
            TableName: config.tablaTransacciones,
            Key: { id_usuario: idUsuario, id_transaccion: idActual },
            UpdateExpression:
              'SET tipo = :t, categoria = :c, monto_cifrado = :m, descripcion_cifrada = :d, metodo_pago = :p, firma_hmac = :f',
            ConditionExpression: 'attribute_exists(id_transaccion)',
            ExpressionAttributeValues: {
              ':t': item.tipo,
              ':c': item.categoria,
              ':m': item.monto_cifrado,
              ':d': item.descripcion_cifrada,
              ':p': item.metodo_pago,
              ':f': item.firma_hmac
            }
          })
        );
      } else {
        await db.send(
          new TransactWriteCommand({
            TransactItems: [
              {
                Delete: {
                  TableName: config.tablaTransacciones,
                  Key: { id_usuario: idUsuario, id_transaccion: idActual },
                  ConditionExpression: 'attribute_exists(id_transaccion)'
                }
              },
              {
                Put: {
                  TableName: config.tablaTransacciones,
                  Item: item,
                  ConditionExpression: 'attribute_not_exists(id_transaccion)'
                }
              }
            ]
          })
        );
      }
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException' || error.name === 'TransactionCanceledException') {
        return res.status(404).json({ error: 'Movimiento no encontrado' });
      }
      throw error;
    }
    res.json(leerItem(item));
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = esquemaId.safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: 'Identificador inválido' });
    try {
      await db.send(
        new DeleteCommand({
          TableName: config.tablaTransacciones,
          Key: { id_usuario: req.usuario.id, id_transaccion: id.data },
          ConditionExpression: 'attribute_exists(id_transaccion)'
        })
      );
    } catch (error) {
      if (error.name === 'ConditionalCheckFailedException') {
        return res.status(404).json({ error: 'Movimiento no encontrado' });
      }
      throw error;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
