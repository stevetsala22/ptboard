'use strict';
// Test del controllo admin lato server, con un finto firebase-admin (nessuna rete).
const test = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');

const ADMIN = { uid: 'a1', email: 'stevetsala22@gmail.com', email_verified: true };
const now = () => Math.floor(Date.now() / 1000);
const TOKENS = {
  'id-admin': { ...ADMIN, auth_time: now() },
  'id-admin-vieux': { ...ADMIN, auth_time: now() - 3600 },
  'id-user': { uid: 'u1', email: 'coach@example.com', email_verified: true, auth_time: now() },
  'id-admin-non-verifie': { uid: 'x', email: 'stevetsala22@gmail.com', email_verified: false, auth_time: now() },
  'id-claim': { uid: 'c1', email: 'autre@example.com', email_verified: true, admin: true, auth_time: now() },
};
const fakeAuth = {
  async verifyIdToken(t) { if (TOKENS[t]) return TOKENS[t]; throw new Error('bad'); },
  async createSessionCookie(t) { return 'sess-' + t; },
  async verifySessionCookie(c) { const t = c.replace(/^sess-/, ''); if (c.startsWith('sess-') && TOKENS[t]) return TOKENS[t]; throw new Error('bad'); },
};

let server, base;
test.before(async () => {
  server = createApp({ auth: fakeAuth }).listen(0);
  await new Promise(r => server.once('listening', r));
  base = 'http://127.0.0.1:' + server.address().port;
});
test.after(() => server.close());

const get = (p, headers = {}) => fetch(base + p, { headers, redirect: 'manual' });
const cookie = t => ({ Cookie: '__session=' + encodeURIComponent('sess-' + t) });
const login = (idToken, headers = {}) => fetch(base + '/api/session', {
  method: 'POST', redirect: 'manual',
  headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify({ idToken }),
});

test('page studio : sans session -> redirection vers /login', async () => {
  const r = await get('/admin/studio');
  assert.equal(r.status, 302); assert.equal(r.headers.get('location'), '/login');
});
test('page studio : compte non admin -> 403', async () => {
  assert.equal((await get('/admin/studio', cookie('id-user'))).status, 403);
});
test('page studio : email admin non vérifié -> 403', async () => {
  assert.equal((await get('/admin/studio', cookie('id-admin-non-verifie'))).status, 403);
});
test('page studio : admin -> 200 et page servie', async () => {
  const r = await get('/admin/studio', cookie('id-admin'));
  assert.equal(r.status, 200); assert.match(await r.text(), /Studio vidéo/);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
});
test('custom claim admin:true -> accepté', async () => {
  assert.equal((await get('/admin/studio', cookie('id-claim'))).status, 200);
});
test('script du studio protégé aussi', async () => {
  assert.equal((await get('/admin/studio/assets/studio.js')).status, 302);
  assert.equal((await get('/admin/studio/assets/studio.js', cookie('id-user'))).status, 403);
  assert.equal((await get('/admin/studio/assets/studio.js', cookie('id-admin'))).status, 200);
});
test('faux cookie -> refusé', async () => {
  assert.equal((await get('/admin/studio', { Cookie: '__session=nimportequoi' })).status, 302);
  assert.equal((await get('/api/me', { Cookie: '__session=nimportequoi' })).status, 401);
});
test('API /me : 401 sans session, 403 non admin, 200 admin', async () => {
  assert.equal((await get('/api/me')).status, 401);
  assert.equal((await get('/api/me', cookie('id-user'))).status, 403);
  const r = await get('/api/me', cookie('id-admin'));
  assert.equal(r.status, 200); assert.equal((await r.json()).email, ADMIN.email);
});
test('API avec Authorization: Bearer (ID token)', async () => {
  assert.equal((await get('/api/me', { Authorization: 'Bearer id-user' })).status, 403);
  assert.equal((await get('/api/me', { Authorization: 'Bearer id-admin' })).status, 200);
});
test('toute route /api inconnue reste protégée', async () => {
  assert.equal((await get('/api/scripts')).status, 401);
  assert.equal((await get('/api/jobs/123/download', cookie('id-user'))).status, 403);
});
test('login : admin -> cookie HttpOnly Secure SameSite=Strict', async () => {
  const r = await login('id-admin');
  assert.equal(r.status, 200);
  const c = r.headers.get('set-cookie');
  assert.match(c, /__session=sess-id-admin/); assert.match(c, /HttpOnly/); assert.match(c, /Secure/); assert.match(c, /SameSite=Strict/);
});
test('login : non admin -> 403 et AUCUN cookie', async () => {
  const r = await login('id-user');
  assert.equal(r.status, 403); assert.equal(r.headers.get('set-cookie'), null);
});
test('login : connexion trop ancienne -> 401', async () => {
  assert.equal((await login('id-admin-vieux')).status, 401);
});
test('login : token invalide ou absent', async () => {
  assert.equal((await login('faux')).status, 401);
  assert.equal((await login(undefined)).status, 400);
});
test('login depuis un autre site (CSRF) -> 403', async () => {
  assert.equal((await login('id-admin', { Origin: 'https://evil.example' })).status, 403);
});
test('déconnexion efface le cookie', async () => {
  const r = await fetch(base + '/api/logout', { method: 'POST', headers: { Accept: 'application/json' } });
  assert.match(r.headers.get('set-cookie'), /Max-Age=0/);
});
test('page de login publique, health ok', async () => {
  assert.equal((await get('/login')).status, 200);
  assert.equal(await (await get('/healthz')).text(), 'ok');
});
