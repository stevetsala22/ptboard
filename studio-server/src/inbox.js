'use strict';
// Boîte à scripts : Claude dépose des scripts dans un fichier JSON du dépôt GitHub
// (branche studio-scripts, fichier studio-inbox/scripts.json). Le studio le lit (lecture seule,
// rien n'est envoyé) et ajoute les nouveaux scripts comme brouillons.
// Un script déjà importé (même id) n'est jamais réimporté, même s'il a été supprimé ensuite.
// Le texte passe par cleanScript (longueurs limitées) et la page l'affiche en textContent.
const S = require('./scripts');
const { COL } = require('./db');

const DEFAULT_URL = 'https://raw.githubusercontent.com/stevetsala22/ptboard/studio-scripts/studio-inbox/scripts.json';
const ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const MAX_BYTES = 2e6;

async function syncInbox({ db, url = process.env.STUDIO_INBOX_URL || DEFAULT_URL, fetchImpl = fetch }) {
  const res = await fetchImpl(url, { headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(8000) });
  if (res.status === 404) return { ajoutes: 0, total: 0, titres: [] }; // boîte pas encore créée
  if (!res.ok) throw new Error('boite_' + res.status);
  const txt = await res.text();
  if (txt.length > MAX_BYTES) throw new Error('boite_trop_grosse');
  let list;
  try { list = JSON.parse(txt); } catch { throw new Error('boite_illisible'); }
  if (!Array.isArray(list)) list = Array.isArray(list && list.scripts) ? list.scripts : [];

  const etat = (await db.get(COL.settings, 'boite')) || {};
  const deja = new Set(Array.isArray(etat.importes) ? etat.importes : []);
  const titres = [];
  for (const it of list.slice(0, 300)) {
    const id = String((it && it.id) || '').trim().toLowerCase();
    if (!ID_RE.test(id) || deja.has(id)) continue;
    const docId = 'claude-' + id;
    if (await db.get(COL.scripts, docId)) { deja.add(id); continue; }
    let script;
    try { script = S.cleanScript(it.script || it); } catch { continue; }
    const now = Date.now();
    await db.set(COL.scripts, docId, { createdAt: now, updatedAt: now, statut: 'brouillon', source: 'claude', brief: S.cleanBrief(it.brief), script });
    deja.add(id); titres.push(script.titre || script.accroche);
  }
  if (titres.length || deja.size !== (etat.importes || []).length) {
    await db.set(COL.settings, 'boite', { importes: [...deja].slice(-3000), updatedAt: Date.now() });
  }
  return { ajoutes: titres.length, total: list.length, titres };
}

module.exports = { syncInbox, DEFAULT_URL };
