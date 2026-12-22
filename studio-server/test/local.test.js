'use strict';
// Mode PC : session signée localement, liens de fichiers signés et temporaires, base JSON persistante.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const express = require('express');
const { createLocalAuth } = require('../src/localauth');
const { diskStore } = require('../src/store');
const { fileDb, COL } = require('../src/db');
const { createApp } = require('../src/app');

const SECRET = 'x'.repeat(48);
const now = () => Math.floor(Date.now() / 1000);
const ID = { admin: { uid: 'a', email: 'stevetsala22@gmail.com', email_verified: true, auth_time: now() }, user: { uid: 'u', email: 'x@y.z', email_verified: true, auth_time: now() } };
const verifyIdToken = async t => { if (ID[t]) return ID[t]; throw new Error('bad'); };

test('session locale : créée, vérifiée, falsification et expiration refusées', async () => {
  const a = createLocalAuth({ verifyIdToken, secret: SECRET });
  const c = await a.createSessionCookie('admin', { expiresIn: 60000 });
  assert.equal((await a.verifySessionCookie(c)).email, 'stevetsala22@gmail.com');
  const [p, s] = c.split('.');
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, 'base64url')), email: 'pirate@x.y' })).toString('base64url') + '.' + s;
  await assert.rejects(a.verifySessionCookie(forged));
  await assert.rejects(createLocalAuth({ verifyIdToken, secret: 'y'.repeat(48) }).verifySessionCookie(c), 'autre secret');
  const old = await a.createSessionCookie('admin', { expiresIn: -1 });
  await assert.rejects(a.verifySessionCookie(old));
  await assert.rejects(a.createSessionCookie('faux', { expiresIn: 1000 }));
});

test('base JSON : les données restent après un redémarrage', async () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'db-')), 'd.json');
  const db = fileDb(f);
  await db.set(COL.scripts, 's1', { createdAt: 1, statut: 'brouillon' });
  await db.update(COL.scripts, 's1', { statut: 'filme' }); db.flush();
  const db2 = fileDb(f);
  assert.equal((await db2.get(COL.scripts, 's1')).statut, 'filme');
});

test('fichiers : envoi par morceaux, lien signé 15 min, lecture par plages, liens falsifiés refusés', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'store-'));
  const store = diskStore(root, SECRET);
  const auth = createLocalAuth({ verifyIdToken, secret: SECRET });
  const db = fileDb(path.join(root, 'd.json'));
  const app = createApp({ auth, db, store });
  const server = app.listen(0); await new Promise(r => server.once('listening', r));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const uri = await store.startUpload('prises/a.mp4');
    const data = Buffer.alloc(300000, 7);
    await store.putChunk(uri, data.subarray(0, 262144), 0, null);
    await assert.rejects(store.putChunk(uri, data.subarray(262144), 0, data.length), 'décalage refusé');
    const r = await store.putChunk(uri, data.subarray(262144), 262144, data.length);
    assert.equal(r.done, true); assert.equal(fs.statSync(path.join(root, 'prises/a.mp4')).size, data.length);
    const url = await store.signedUrl('prises/a.mp4', { filename: 'ma prise.mp4', download: true });
    const ok = await fetch(base + url, { headers: { Range: 'bytes=0-99' } });
    assert.equal(ok.status, 206); assert.equal((await ok.arrayBuffer()).byteLength, 100);
    assert.match(ok.headers.get('content-disposition'), /attachment/);
    assert.equal((await fetch(base + url.replace('prises/a.mp4', 'prises/b.mp4'))).status, 403, 'autre fichier');
    assert.equal((await fetch(base + url.replace(/s=[^&]+/, 's=abc'))).status, 403, 'signature fausse');
    assert.equal((await fetch(base + url.replace(/e=\d+/, 'e=' + (Date.now() + 99e6)))).status, 403, 'durée allongée');
    assert.equal((await fetch(base + '/fichiers/prises/a.mp4')).status, 403, 'sans signature');
    assert.equal((await fetch(base + '/fichiers/..%2F..%2Fetc%2Fpasswd?e=1&s=x')).status, 403, 'sortie du dossier');
    // connexion complète en mode PC
    const login = await fetch(base + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: 'admin' }) });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie').split(';')[0];
    assert.equal((await fetch(base + '/api/me', { headers: { Cookie: cookie } })).status, 200);
    const refus = await fetch(base + '/api/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: 'user' }) });
    assert.equal(refus.status, 403);
    // derrière Tailscale : origine publique transmise par X-Forwarded-Host
    const viaTs = await fetch(base + '/api/logout', { method: 'POST', headers: { Origin: 'https://pc.tail1234.ts.net', 'X-Forwarded-Host': 'pc.tail1234.ts.net', Accept: 'application/json' } });
    assert.equal(viaTs.status, 200);
    const autre = await fetch(base + '/api/logout', { method: 'POST', headers: { Origin: 'https://evil.example', Accept: 'application/json' } });
    assert.equal(autre.status, 403);
  } finally { server.close(); }
});
