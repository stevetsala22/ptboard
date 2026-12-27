'use strict';
// Les 5 styles de montage : sous-titres et habillage propres à chaque style, "classique" inchangé.
const test = require('node:test');
const assert = require('node:assert');
const subs = require('../src/media/subtitles');
const { cleanMontage } = require('../src/api');

const words = [{ w: 'Première', start: 0, end: 0.5 }, { w: 'chose,', start: 0.5, end: 0.9 }, { w: 'mange', start: 1.0, end: 1.3 }, { w: 'moins.', start: 1.3, end: 1.8 }];
const groups = subs.groupWords(words);
const base = { groups, overlays: [{ texte: 'DÉFICIT CALORIQUE', start: 0, end: 2 }, { texte: 'PROTÉINES', start: 3, end: 5 }], duration: 8, outro: { duree: 2 }, illus: [{ start: 1, end: 4 }], cutsAt: [1] };
const ev = (look) => subs.buildAss({ ...base, style: { modele: look } }).split('\n').filter(l => l.startsWith('Dialogue'));

test('classique : rendu d\'origine', () => {
  const a = subs.buildAss({ ...base, style: {} }), b = subs.buildAss({ ...base, style: { modele: 'classique' } });
  assert.strictEqual(a, b);
  assert.ok(ev('classique').some(l => l.includes(',Chip,') && l.includes('DÉFICIT CALORIQUE')));
  assert.strictEqual(subs.lookOf({ modele: 'nimporte' }), 'classique');
});

test('chaque style a son habillage', () => {
  assert.ok(ev('impact').some(l => l.includes(',Box,') && l.includes('\\alpha&H90&')), 'flash à la coupe');
  assert.ok(ev('impact').some(l => l.includes('PREMIÈRE')), 'majuscules');
  assert.ok(ev('propre').some(l => l.includes(',Pill,') && l.includes('Conseil 1 · Déficit calorique')));
  assert.ok(ev('science').some(l => l.includes(',Mid,') && l.includes('mange')), 'légende au milieu pendant le schéma');
  const c = ev('cinema');
  assert.ok(c.some(l => l.includes(',Num,') && l.endsWith('01')) && c.some(l => l.includes(',Num,') && l.endsWith('02')));
  const t = ev('tiktok');
  assert.ok(t.some(l => l.includes(',Kara,') && l.includes('\\k')), 'karaoké');
  assert.ok(t.some(l => l.includes('1/2  DÉFICIT CALORIQUE')) && t.some(l => l.includes('2/2  PROTÉINES') && l.includes('0:00:06.00')), 'compteur, arrêté avant l\'outro');
  for (const k of Object.keys(subs.LOOKS)) assert.ok(subs.LOOKS[k].nom && subs.LOOKS[k].desc);
});

test('montage : style et schémas vérifiés', () => {
  const m = cleanMontage({ segments: [{ start: 0, end: 5 }], style: { modele: 'tiktok' }, illustrations: [
    { chemin: 'illustrations/perte-poids/0.mp4', start: 1, end: 5 },
    { chemin: '../../etc/passwd', start: 1, end: 3 }, { chemin: 'illustrations/x/1.mp4', start: 1, end: 30 }] }, 60);
  assert.strictEqual(m.style.modele, 'tiktok');
  assert.deepStrictEqual(m.illustrations, [{ chemin: 'illustrations/perte-poids/0.mp4', start: 1, end: 5 }]);
  assert.strictEqual(cleanMontage({ segments: [{ start: 0, end: 5 }], style: { modele: '<script>' } }, 60).style.modele, 'classique');
});

test('style cartes : carte avec étiquette, titre, points un à un, barre violette', () => {
  const ov = [{ texte: 'MANGE UN PEU MOINS', start: 0, end: 2, points: ['Pas besoin de te priver', 'Un peu moins que tu dépenses'] }, { texte: 'PROTÉINES', start: 3, end: 5 }];
  const l = subs.buildAss({ ...base, overlays: ov, style: { modele: 'cartes' } }).split('\n').filter(x => x.startsWith('Dialogue'));
  assert.ok(l.some(x => x.includes(',CPill,') && x.endsWith('Conseil 1')) && l.some(x => x.includes(',CPill,') && x.endsWith('Conseil 2')));
  assert.ok(l.some(x => x.includes(',CTitle,') && x.includes('Mange un peu {\\c&H15CCFA&}moins')), 'mot clé en jaune');
  const p1 = l.filter(x => x.includes(',CBul,') && x.includes('Pas besoin de te priver'));
  assert.ok(p1.some(x => x.includes('0:00:01.00')) && p1.some(x => x.includes('&HAAA1A1&')), 'point qui apparaît puis passe en gris');
  assert.ok(l.some(x => x.includes(',CSub,') && x.includes('{\\c&HFA8BA7&}mange')), 'mot dit en violet');
  assert.ok(l.some(x => x.includes('\\c&HF65C8B&\\fscx0')), 'barre de progression');
  assert.strictEqual(subs.LOOKS.cartes.nom, 'Cartes');
});

test('style objets : deux lignes en haut, mot dit en orange, fin foncée sur crème', () => {
  const l = subs.buildAss({ ...base, style: { modele: 'objets' }, outro: { duree: 2, texte: 'PT Board' }, duration: 12 }).split('\n').filter(x => x.startsWith('Dialogue'));
  assert.ok(l.some(x => x.includes(',OL2,') && x.includes('{\\c&H0074E8&\\alpha&H00&}')), 'mot dit en orange');
  assert.ok(l.some(x => x.includes(',OL2,') && x.includes('\\alpha&HA0&')), 'mots à venir transparents');
  assert.ok(l.some(x => x.includes(',Big,') && x.includes('\\c&H222222&')), 'fin en foncé');
  assert.strictEqual(subs.LOOKS.objets.nom, 'Objets');
});
