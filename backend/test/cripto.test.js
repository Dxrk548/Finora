import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

process.env.AWS_REGION = 'us-east-1';
process.env.AES_KEY = randomBytes(32).toString('hex');
process.env.HMAC_KEY = randomBytes(32).toString('hex');
process.env.JWT_SECRET = randomBytes(32).toString('hex');

const { cifrar, descifrar } = await import('../src/cripto.js');
const { construirItem, leerItem } = await import('../src/transacciones.js');

const datos = {
  tipo: 'gasto',
  categoria: 'alimentacion',
  monto: 62000,
  descripcion: 'Supermercado',
  fecha: '2026-11-30',
  metodo_pago: 'tarjeta'
};

test('AES-256-GCM cifra y descifra', () => {
  const c = cifrar('62000', 'usuario-1');
  assert.notEqual(c, '62000');
  assert.equal(descifrar(c, 'usuario-1'), '62000');
});

test('el nonce es distinto en cada cifrado', () => {
  assert.notEqual(cifrar('1', 'u'), cifrar('1', 'u'));
});

test('AES-GCM falla con otro usuario asociado', () => {
  const c = cifrar('62000', 'usuario-1');
  assert.throws(() => descifrar(c, 'usuario-2'));
});

test('un registro íntegro se lee correctamente', () => {
  const item = construirItem('usuario-1', '2026-11-30#abc', datos);
  const r = leerItem(item);
  assert.equal(r.integro, true);
  assert.equal(r.monto, 62000);
  assert.equal(r.descripcion, 'Supermercado');
});

test('alterar un campo en claro rompe el HMAC', () => {
  const item = construirItem('usuario-1', '2026-11-30#abc', datos);
  item.categoria = 'salud';
  assert.equal(leerItem(item).integro, false);
});

test('alterar un campo cifrado rompe el HMAC', () => {
  const item = construirItem('usuario-1', '2026-11-30#abc', datos);
  item.monto_cifrado = cifrar('1', 'usuario-1');
  assert.equal(leerItem(item).integro, false);
});
