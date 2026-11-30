import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
  timingSafeEqual
} from 'node:crypto';
import { config } from './config.js';

export function cifrar(texto, aad) {
  const nonce = randomBytes(12);
  const cifrador = createCipheriv('aes-256-gcm', config.aesKey, nonce);
  cifrador.setAAD(Buffer.from(aad));
  const datos = Buffer.concat([cifrador.update(texto, 'utf8'), cifrador.final()]);
  const tag = cifrador.getAuthTag();
  return [nonce, datos, tag].map((b) => b.toString('base64url')).join('.');
}

export function descifrar(valor, aad) {
  const [nonce, datos, tag] = valor.split('.').map((p) => Buffer.from(p, 'base64url'));
  const descifrador = createDecipheriv('aes-256-gcm', config.aesKey, nonce);
  descifrador.setAAD(Buffer.from(aad));
  descifrador.setAuthTag(tag);
  return Buffer.concat([descifrador.update(datos), descifrador.final()]).toString('utf8');
}

const CAMPOS_FIRMADOS = [
  'id_usuario',
  'id_transaccion',
  'tipo',
  'categoria',
  'monto_cifrado',
  'descripcion_cifrada',
  'fecha',
  'metodo_pago'
];

export function firmar(item) {
  const canonico = JSON.stringify(CAMPOS_FIRMADOS.map((campo) => item[campo]));
  return createHmac('sha256', config.hmacKey).update(canonico).digest('hex');
}

export function verificar(item) {
  if (typeof item.firma_hmac !== 'string') return false;
  const esperado = Buffer.from(firmar(item), 'hex');
  const recibido = Buffer.from(item.firma_hmac, 'hex');
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
}
