const assert = require('node:assert/strict');
const { test } = require('node:test');
const { randomBytes } = require('node:crypto');
const { hashPassword, verifyPassword } = require('../passwords');
test('password hashing uses distinct salts and handles legacy fixture accounts', async () => {
  const a = await hashPassword('fixture-only'), b = await hashPassword('fixture-only');
  assert.notEqual(a, b);
  assert.equal((await verifyPassword('fixture-only', a)).ok, true);
  assert.equal((await verifyPassword('not the password', a)).ok, false);
  assert.deepEqual(await verifyPassword('fixture-only', 'fixture-only'), { ok: true, legacy: true });
});

const uri = process.env.SECURITY_FIXTURE_MONGO;
test('register, sign in, profile and image routes on a disposable local database', { skip: !uri }, async () => {
  assert.match(uri, /^mongodb:\/\/127\.0\.0\.1:\d+\/security_fixture_[a-f0-9]+$/);
  const fs = require('node:fs/promises'), os = require('node:os'), path = require('node:path');
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'shop-auth-'));
  const original = process.cwd();
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  const express = require('express'), mongoose = require('mongoose'), User = require('../models/user');
  const app = express();
  app.use(express.json());
  app.use('/users', require('../routers/users'));
  app.use('/images', require('../routers/images'));
  let server;
  try {
    await fs.mkdir(path.join(dir, 'public', 'images'), { recursive: true });
    process.chdir(dir);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
    const base = 'http://127.0.0.1:' + server.address().port;
    const request = (route, method, content, token) => fetch(base + route, { method,
      headers: { ...(content instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
                 ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: content instanceof FormData ? content : JSON.stringify(content) });
    assert.equal((await request('/users', 'GET')).status, 401);
    const email = 'sample@example.test', password = 'fixture-only';
    const signUp = await (await request('/users', 'POST', { type: 'signup', email, password, username: 'Sample' })).json();
    assert.equal(signUp.status, 'success'); assert.ok(!Object.hasOwn(signUp.data, 'password'));
    assert.match((await User.findOne({ email }).select('+password')).password, /^scrypt\$/);
    const login = await (await request('/users', 'POST', { type: 'signin', email, password })).json();
    assert.equal(login.status, 'success'); assert.ok(!Object.hasOwn(login.user, 'password'));
    const edited = await (await request('/users', 'PUT', { username: 'Updated', role: login.user.role }, login.user.token)).json();
    assert.equal(edited.user.username, 'Updated'); assert.equal(edited.user.role, login.user.role);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jw8sAAAAASUVORK5CYII=', 'base64');
    const upload = new FormData(); upload.append('Image', new Blob([png], { type: 'image/png' }), 'fixture.png');
    const image = await (await request('/images', 'POST', upload, login.user.token)).json();
    assert.match(image.path, /\/images\/[\da-f-]+\.png$/);
    assert.equal((await User.findOne({ email })).iconUrl, image.path);
    await User.collection.insertOne({ email: 'legacy@example.test', username: 'Legacy', password });
    const legacy = await request('/users', 'POST', { type: 'signin', email: 'legacy@example.test', password });
    assert.equal(legacy.status, 200);
    assert.match((await User.findOne({ email: 'legacy@example.test' }).select('+password')).password, /^scrypt\$/);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect(); process.chdir(original);
    // The fixture is OS-created; only the known test image and empty dirs are removed.
    for (const f of await fs.readdir(path.join(dir, 'public', 'images')).catch(() => []))
      if (/^[\da-f-]+\.png$/.test(f)) await fs.unlink(path.join(dir, 'public', 'images', f));
    await fs.rmdir(path.join(dir, 'public', 'images')).catch(() => {});
    await fs.rmdir(path.join(dir, 'public')).catch(() => {}); await fs.rmdir(dir).catch(() => {});
  }
});
