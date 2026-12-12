const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const derive = promisify(scrypt);
const digest = /^scrypt\$([\da-f]{32})\$([\da-f]{128})$/;
const hasPassword = value => typeof value === 'string' && value.length > 0 && Buffer.byteLength(value) <= 256;
async function hashPassword(value) {
  const salt = randomBytes(16).toString('hex');
  return ['scrypt', salt, (await derive(value, salt, 64)).toString('hex')].join('$');
}
async function verifyPassword(value, stored) {
  if (!hasPassword(value) || typeof stored !== 'string') return { ok: false };
  const parsed = digest.exec(stored);
  if (parsed) {
    const key = await derive(value, parsed[1], 64);
    return { ok: timingSafeEqual(key, Buffer.from(parsed[2], 'hex')) };
  }
  const lhs = Buffer.from(value), rhs = Buffer.from(stored);
  const ok = lhs.length === rhs.length && timingSafeEqual(lhs, rhs);
  return { ok, legacy: ok };
}
module.exports = { hasPassword, hashPassword, verifyPassword };
