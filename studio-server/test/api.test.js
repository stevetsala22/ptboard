'use strict';
// API complete con base in memoria, archivio su disco e FFmpeg vero (trascrizione finta).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createApp } = require('../src/app');
const { memoryDb, COL } = require('../src/db');
const { localStore } = require('../src/store');
const { createWorker } = require('../src/worker');
const cuts = require('../src/media/cuts');
const subs = require('../src/media/subtitles');
const { makeTake, hasEspeak } = require('./fixtures');

const now = () => Math.floor(Date.now() / 1000);
const TOKENS = {
  admin: { uid: 'a', email: 'stevetsala22@gmail.com', email_verified: true, auth_time: now() },
  user: { uid: 'u', email: 'coach@example.com', email_verified: true, auth_time: now() },
};
const auth = {
  async verifyIdToken(t) { if (TOKENS[t]) return TOKENS[t]; throw new Error('x'); },
  async createSessionCookie(t) { return 's-' + t; },
  async verifySessionCookie(c) { const t = c.slice(2); if (TOKENS[t]) return TOKENS[t]; throw new Error('x'); },
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-api-'));
const db = memoryDb();
const store = localStore(path.join(tmp, 'bucket'));
let take = null;
const worker = createWorker({ db, store, transcribe: async () => take.words, fontsDir: path.join(__dirname, '..', 'fonts'),
  logo: path.join(__dirname, '..', 'public', 'logo.png'), tmpRoot: tmp, log: { warn() {}, error() {} } });

let server, base;
test.before(async () => { server = createApp({ auth, db, store }).listen(0); await new Promise(r => server.once('listening', r)); base = 'http://127.0.0.1:' + server.address().port; });
test.after(() => server.close());

const H = who => (who ? { Cookie: '__session=s-' + who } : {});
async function call(method, p, { who = 'admin', body, raw, headers = {} } = {}) {
  const h = { ...H(who), ...headers };
  let b;
  if (raw !== undefined) { b = raw; } else if (body !== undefined && method !== 'GET') { b = JSON.stringify(body); h['Content-Type'] = 'application/json'; }
  const r = await fetch(base + '/api' + p, { method, headers: h, body: b });
  let data = null; try { data = await r.json(); } catch {}
  return { status: r.status, data };
}

test('chaque route API refuse sans session (401) et hors admin (403)', async () => {
  const routes = [['GET', '/reglages'], ['PUT', '/reglages'], ['GET', '/scripts'], ['POST', '/scripts'], ['POST', '/scripts/consigne'], ['PUT', '/scripts/x'], ['DELETE', '/scripts/x'],
    ['POST', '/prises'], ['PUT', '/prises/x/morceau?offset=0'], ['GET', '/prises'], ['GET', '/prises/x/lien'], ['DELETE', '/prises/x'], ['POST', '/prises/x/analyser'], ['GET', '/prises/x/analyse'],
    ['GET', '/musiques'], ['POST', '/musiques'], ['GET', '/musiques/x/lien'], ['POST', '/montages'], ['GET', '/travaux'], ['GET', '/travaux/x/lien'], ['DELETE', '/travaux/x']];
  for (const [m, p] of routes) {
    assert.equal((await call(m, p, { who: null, body: {} })).status, 401, `${m} ${p} sans session`);
    assert.equal((await call(m, p, { who: 'user', body: {} })).status, 403, `${m} ${p} non admin`);
  }
});

test('réglages : valeurs par défaut puis modification', async () => {
  const r = await call('GET', '/reglages'); assert.equal(r.data.saasNom, 'PT Board');
  const u = await call('PUT', '/reglages', { body: { saasNom: 'PT Board', cta: 'Essaie PT Board', mention: 'Lien en bio', sousTitres: { couleur: '#00FF00', position: 'milieu' } } });
  assert.equal(u.data.cta, 'Essaie PT Board'); assert.equal(u.data.sousTitres.position, 'milieu');
});

test('scripts : consigne, réponse collée, modification, statut', async () => {
  const c = await call('POST', '/scripts/consigne', { body: { brief: { theme: 'nutrition', sujet: 'Les protéines', ton: 'mythe', duree: 30, langue: 'fr', public: 'debutant' } } });
  assert.match(c.data.consigne, /75 mots/); assert.match(c.data.consigne, /Essaie PT Board/); assert.match(c.data.consigne, /professionnel de santé/);
  const reponse = 'Voici :\n```json\n' + JSON.stringify({ accroche: 'Trop de protéines abîme les reins ?', phrases: ['Chez une personne en bonne santé, non.', 'Les études ne montrent pas de danger.'], cta: 'Essaie PT Board', titre: 'Protéines : mythe ?', hashtags: ['proteines', '#nutrition'], textesEcran: [{ texte: 'MYTHE', phrase: 1 }] }) + '\n```';
  const s = await call('POST', '/scripts', { body: { brief: { theme: 'nutrition', duree: 30 }, reponse } });
  assert.equal(s.status, 201); assert.equal(s.data.statut, 'brouillon'); assert.deepEqual(s.data.script.hashtags, ['#proteines', '#nutrition']);
  const g = await call('GET', '/scripts/' + s.data.id); assert.match(g.data.texte, /^Trop de protéines/); assert.ok(g.data.secondes > 0);
  const k = await call('POST', '/scripts/consigne', { body: { scriptId: s.data.id, action: 'court' } }); assert.match(k.data.consigne, /Raccourcis/); assert.match(k.data.consigne, /Trop de protéines/);
  const u = await call('PUT', '/scripts/' + s.data.id, { body: { statut: 'filme', script: { ...s.data.script, accroche: 'Nouvelle accroche' } } });
  assert.equal(u.data.statut, 'filme'); assert.equal(u.data.script.accroche, 'Nouvelle accroche'); assert.equal(u.data.versionPrecedente.accroche, 'Trop de protéines abîme les reins ?');
  assert.equal((await call('PUT', '/scripts/' + s.data.id, { body: { statut: 'nimporte' } })).status, 400);
  assert.equal((await call('POST', '/scripts', { body: { reponse: '   ' } })).status, 400);
  const plain = await call('POST', '/scripts', { body: { reponse: 'Accroche simple. Deuxième phrase. Troisième !' } });
  assert.equal(plain.data.script.accroche, 'Accroche simple.'); assert.equal(plain.data.script.phrases.length, 2);
});

test('prise envoyée en morceaux, reprise après décalage, analyse puis montage', { skip: !hasEspeak() && 'espeak-ng absent', timeout: 300000 }, async () => {
  take = makeTake(path.join(tmp, 'src'));
  const buf = fs.readFileSync(take.file); const KB = 256 * 1024;
  assert.equal((await call('POST', '/prises', { body: { nom: 'x.avi', type: 'video/avi', taille: 10 } })).status, 400);
  const c = await call('POST', '/prises', { body: { nom: 'prise-1.mp4', type: 'video/mp4', taille: buf.length, source: 'enregistrement' } });
  assert.equal(c.status, 201); assert.ok(!('uploadUri' in c.data));
  const id = c.data.id; let off = 0;
  const put = (o, chunk) => call('PUT', `/prises/${id}/morceau?offset=${o}`, { raw: chunk, headers: { 'Content-Type': 'application/octet-stream' } });
  assert.equal((await put(0, buf.subarray(0, 1000))).status, buf.length > 1000 ? 400 : 200, 'morceau non multiple de 256 Kio refusé');
  while (off < buf.length) {
    const chunk = buf.subarray(off, Math.min(buf.length, off + KB));
    if (off === KB) { const bad = await put(0, chunk); assert.equal(bad.status, 409); assert.equal(bad.data.recu, KB); } // reprise
    const r = await put(off, chunk); assert.equal(r.status, 200, JSON.stringify(r.data)); off = r.data.recu;
  }
  const list = await call('GET', '/prises'); assert.ok(list.data.every(t => !('uploadUri' in t)));
  assert.equal(fs.readFileSync(path.join(store.root, list.data[0].path)).length, buf.length);
  const lien = await call('GET', `/prises/${id}/lien?telecharger=1`); assert.match(lien.data.url, /signed=1.*dl=1/); assert.equal(lien.data.minutes, 15);

  assert.equal(await worker.tick(), true, 'analyse exécutée');
  const a = await call('GET', `/prises/${id}/analyse`); assert.equal(a.status, 200);
  assert.ok(a.data.envelope.length > 50); assert.equal(a.data.words.length, take.words.length);
  assert.equal((await call('GET', `/prises/${id}`)).data.analyse, 'termine');

  // musique de fond
  const mus = await call('POST', '/musiques', { raw: fs.readFileSync(take.music), headers: { 'Content-Type': 'audio/wav', 'X-Nom': encodeURIComponent('Boucle test') } });
  assert.equal(mus.status, 201);
  const prop = cuts.proposeCuts(a.data, { thresholdDb: -40, minSilence: 0.45 });
  const segments = cuts.keepSegments(a.data.duration, prop);
  const groups = subs.groupWords(cuts.remapWords(a.data.words, segments));
  const m = await call('POST', '/montages', { body: { takeId: id, segments, groups, intro: { texte: 'TEST', duree: 1.5 }, outro: { texte: 'PT BOARD', duree: 2 }, musique: { id: mus.data.id, volume: 0.3 } } });
  assert.equal(m.status, 201); assert.equal(m.data.statut, 'en_attente');
  assert.equal((await call('POST', '/montages', { body: { takeId: id, segments: [] } })).status, 400);
  assert.equal(await worker.tick(), true, 'montage exécuté');
  const j = await call('GET', '/travaux/' + m.data.id);
  assert.equal(j.data.statut, 'termine', j.data.erreur); assert.equal(j.data.progress, 100); assert.ok(j.data.sortie.taille > 10000);
  const dl = await call('GET', `/travaux/${m.data.id}/lien?telecharger=1`); assert.match(dl.data.url, /montages\/.*\.mp4/);
  const srt = await call('GET', `/travaux/${m.data.id}/lien?type=srt`); assert.match(srt.data.url, /\.srt/);
  assert.equal(await worker.tick(), false, 'file vide');
});

test('reprise après redémarrage : un travail interrompu revient en attente puis en erreur', async () => {
  await db.set(COL.jobs, 'j1', { createdAt: 1, statut: 'en_cours', type: 'analyse', takeId: 'zz' });
  await worker.recover(); assert.equal((await db.get(COL.jobs, 'j1')).statut, 'en_attente');
  await db.update(COL.jobs, 'j1', { statut: 'en_cours' }); await worker.recover();
  assert.equal((await db.get(COL.jobs, 'j1')).statut, 'erreur');
});

test('un travail en erreur affiche son message', async () => {
  await db.set(COL.jobs, 'j2', { createdAt: 2, statut: 'en_attente', type: 'montage', takeId: 'inexistant' });
  await worker.tick(); const j = await db.get(COL.jobs, 'j2');
  assert.equal(j.statut, 'erreur'); assert.match(j.erreur, /prise_introuvable/);
});
