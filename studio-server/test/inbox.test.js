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
