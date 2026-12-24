'use strict';
// Boîte à scripts de Claude : import des nouveaux, jamais deux fois, entrées invalides ignorées.
const test = require('node:test');
const assert = require('node:assert');
const { memoryDb, COL } = require('../src/db');
const { syncInbox } = require('../src/inbox');

const reply = (status, body) => async () => ({ ok: status >= 200 && status < 300, status, text: async () => body });
const boite = [
  { id: 'perte-poids-5-conseils', brief: { theme: 'nutrition', duree: 60 },
    script: { accroche: 'Tu veux perdre du poids ?', phrases: ['Un.', 'Deux.'], cta: 'Abonne-toi.', titre: 'Perdre du poids',
      hashtags: ['pertedepoids'], textesEcran: [{ texte: 'PROTÉINES', phrase: 2 }] } },
  { id: 'Mauvais ID !', script: { accroche: 'x' } },
  { id: 'vide', script: {} },
];

test('importe les nouveaux scripts comme brouillons, une seule fois', async () => {
  const db = memoryDb();
  const r1 = await syncInbox({ db, fetchImpl: reply(200, JSON.stringify(boite)) });
  assert.strictEqual(r1.ajoutes, 1);
  const s = await db.get(COL.scripts, 'claude-perte-poids-5-conseils');
  assert.strictEqual(s.statut, 'brouillon'); assert.strictEqual(s.source, 'claude');
  assert.strictEqual(s.script.titre, 'Perdre du poids'); assert.deepStrictEqual(s.script.hashtags, ['#pertedepoids']);
  assert.strictEqual(s.brief.duree, 60);
  const r2 = await syncInbox({ db, fetchImpl: reply(200, JSON.stringify(boite)) });
  assert.strictEqual(r2.ajoutes, 0);
  await db.del(COL.scripts, 'claude-perte-poids-5-conseils'); // supprimé par Steve : ne revient pas
  const r3 = await syncInbox({ db, fetchImpl: reply(200, JSON.stringify(boite)) });
  assert.strictEqual(r3.ajoutes, 0);
  assert.strictEqual(await db.get(COL.scripts, 'claude-perte-poids-5-conseils'), null);
});

test('boîte absente ou illisible', async () => {
  const db = memoryDb();
  assert.strictEqual((await syncInbox({ db, fetchImpl: reply(404, '') })).ajoutes, 0);
  await assert.rejects(syncInbox({ db, fetchImpl: reply(200, 'pas du json') }), /boite_illisible/);
  await assert.rejects(syncInbox({ db, fetchImpl: reply(500, '') }), /boite_500/);
});

test('schémas animés : copiés dans le stockage, fichier non vidéo ignoré', async () => {
  const db = memoryDb(); const saved = {};
  const store = { upload: async (local, p) => { saved[p] = require('fs').readFileSync(local).length; } };
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.alloc(100)]);
  const list = [{ id: 'avec-schemas', script: { accroche: 'Salut', schemas: [
    { fichier: 'avec/def.mp4', mot: 'dépenses', titre: 'Déficit', duree: 4 },
    { fichier: 'avec/faux.mp4', mot: 'x' }, { fichier: '../secret.mp4' }] } }];
  const fetchImpl = async (u) => {
    if (u.endsWith('scripts.json')) return { ok: true, status: 200, text: async () => JSON.stringify(list) };
    if (u.endsWith('/studio-inbox/illustrations/avec/def.mp4')) return { ok: true, status: 200, arrayBuffer: async () => mp4 };
    return { ok: true, status: 200, arrayBuffer: async () => Buffer.from('<html>pas une video</html>') };
  };
  await syncInbox({ db, store, fetchImpl, url: 'https://raw.example/x/studio-inbox/scripts.json' });
  const s = await db.get(COL.scripts, 'claude-avec-schemas');
  assert.deepStrictEqual(s.script.schemas, [{ titre: 'Déficit', mot: 'dépenses', duree: 4, chemin: 'illustrations/avec-schemas/0.mp4' }]);
  assert.deepStrictEqual(Object.keys(saved), ['illustrations/avec-schemas/0.mp4']);
});

test('script déjà importé sans ses schémas : schémas ajoutés ensuite', async () => {
  const db = memoryDb(); const saved = {};
  const store = { upload: async (l, p) => { saved[p] = 1; } };
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.alloc(50)]);
  const list = [{ id: 'tardif', script: { accroche: 'Salut', titre: 'T', schemas: [{ fichier: 'a/b.mp4', mot: 'x' }] } }];
  const fetchImpl = async u => u.endsWith('scripts.json') ? { ok: true, status: 200, text: async () => JSON.stringify(list) } : { ok: true, status: 200, arrayBuffer: async () => mp4 };
  await syncInbox({ db, fetchImpl, url: 'https://r/x/scripts.json' }); // sans stockage : pas de schéma
  assert.ok(!((await db.get(COL.scripts, 'claude-tardif')).script.schemas || []).some(x => x.chemin));
  await syncInbox({ db, store, fetchImpl, url: 'https://r/x/scripts.json' });
  const s = await db.get(COL.scripts, 'claude-tardif');
  assert.strictEqual(s.script.schemas[0].chemin, 'illustrations/tardif/0.mp4'); assert.strictEqual(s.script.titre, 'T');
});
