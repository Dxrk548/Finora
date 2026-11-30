import { randomBytes } from 'node:crypto';

console.log(`AES_KEY=${randomBytes(32).toString('hex')}`);
console.log(`HMAC_KEY=${randomBytes(32).toString('hex')}`);
console.log(`JWT_SECRET=${randomBytes(48).toString('hex')}`);
