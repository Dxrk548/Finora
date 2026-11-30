import 'dotenv/config';

function requerida(nombre) {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre}`);
  return valor;
}

const aesKey = Buffer.from(requerida('AES_KEY'), 'hex');
if (aesKey.length !== 32) throw new Error('AES_KEY debe tener 32 bytes en hexadecimal');

const hmacKey = Buffer.from(requerida('HMAC_KEY'), 'hex');
if (hmacKey.length < 32) throw new Error('HMAC_KEY debe tener al menos 32 bytes en hexadecimal');

const jwtSecret = requerida('JWT_SECRET');
if (jwtSecret.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres');

export const config = {
  puerto: Number(process.env.PORT || 3000),
  region: requerida('AWS_REGION'),
  tablaUsuarios: process.env.TABLA_USUARIOS || 'Usuarios',
  tablaTransacciones: process.env.TABLA_TRANSACCIONES || 'Transacciones',
  aesKey,
  hmacKey,
  jwtSecret,
  jwtExpiraSeg: Number(process.env.JWT_EXPIRA_SEG || 7200),
  bcryptCosto: Number(process.env.BCRYPT_COSTO || 12),
  produccion: process.env.NODE_ENV === 'production',
  origenCors: process.env.CORS_ORIGEN || 'http://localhost:5173'
};
