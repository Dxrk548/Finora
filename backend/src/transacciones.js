import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { db } from './db.js';
import { config } from './config.js';
import { cifrar, descifrar, firmar, verificar } from './cripto.js';

export function construirItem(idUsuario, idTransaccion, datos) {
  const item = {
    id_usuario: idUsuario,
    id_transaccion: idTransaccion,
    tipo: datos.tipo,
    categoria: datos.categoria,
    monto_cifrado: cifrar(String(datos.monto), idUsuario),
    descripcion_cifrada: cifrar(datos.descripcion, idUsuario),
    fecha: datos.fecha,
    metodo_pago: datos.metodo_pago
  };
  item.firma_hmac = firmar(item);
  return item;
}

export function leerItem(item) {
  const base = {
    id: item.id_transaccion,
    tipo: item.tipo,
    categoria: item.categoria,
    fecha: item.fecha,
    metodo_pago: item.metodo_pago
  };
  if (!verificar(item)) return { ...base, integro: false };
  try {
    return {
      ...base,
      monto: Number(descifrar(item.monto_cifrado, item.id_usuario)),
      descripcion: descifrar(item.descripcion_cifrada, item.id_usuario),
      integro: true
    };
  } catch {
    return { ...base, integro: false };
  }
}

export function condicionRango(idUsuario, desde, hasta) {
  const valores = { ':u': idUsuario };
  let expresion = 'id_usuario = :u';
  if (desde && hasta) {
    expresion += ' AND id_transaccion BETWEEN :d AND :h';
    valores[':d'] = desde;
    valores[':h'] = `${hasta}#~`;
  } else if (desde) {
    expresion += ' AND id_transaccion >= :d';
    valores[':d'] = desde;
  } else if (hasta) {
    expresion += ' AND id_transaccion <= :h';
    valores[':h'] = `${hasta}#~`;
  }
  return { KeyConditionExpression: expresion, ExpressionAttributeValues: valores };
}

export async function consultarTodo(idUsuario, desde, hasta) {
  const items = [];
  let siguiente;
  do {
    const r = await db.send(
      new QueryCommand({
        TableName: config.tablaTransacciones,
        ...condicionRango(idUsuario, desde, hasta),
        ExclusiveStartKey: siguiente
      })
    );
    items.push(...r.Items);
    siguiente = r.LastEvaluatedKey;
  } while (siguiente);
  return items;
}
