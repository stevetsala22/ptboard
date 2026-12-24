'use strict';
// Boîte à scripts : Claude dépose des scripts dans un fichier JSON du dépôt GitHub
// (branche studio-scripts, fichier studio-inbox/scripts.json). Le studio le lit (lecture seule,
// rien n'est envoyé) et ajoute les nouveaux scripts comme brouillons.
// Un script déjà importé (même id) n'est jamais réimporté, même s'il a été supprimé ensuite.
// Le texte passe par cleanScript (longueurs limitées) et la page l'affiche en textContent.
const fs = require('fs');
const os = require('os');
const path = require('path');
const S = require('./scripts');
const { COL } = require('./db');

const DEFAULT_URL = 'https://raw.githubusercontent.com/stevetsala22/ptboard/studio-scripts/studio-inbox/scripts.json';
const ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const MAX_BYTES = 2e6;
const MAX_SCHEMA = 25e6;

// Schémas animés (MP4 1080x1920) déposés à côté du fichier : studio-inbox/illustrations/<fichier>.
// Copiés dans le stockage du studio ; un schéma illisible est simplement ignoré.
async function importSchemas({ script, docId, url, store, fetchImpl }) {
  if (!store || !Array.isArray(script.schemas)) return;
  const base = url.replace(/[^/]*$/, '') + 'illustrations/';
  const out = [];
  for (const [i, sc] of script.schemas.entries()) {
    if (!sc.fichier) continue;
    try {
      const r = await fetchImpl(base + sc.fichier, { signal: AbortSignal.timeout(60000) });
      if (!r.ok) continue;
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > MAX_SCHEMA || buf.toString('ascii', 4, 8) !== 'ftyp') continue; // pas une vidéo MP4
      const tmp = path.join(os.tmpdir(), `schema-${docId}-${i}.mp4`);
      fs.writeFileSync(tmp, buf);
      const chemin = `illustrations/${docId}/${i}.mp4`;
      try { await store.upload(tmp, chemin, 'video/mp4'); } finally { fs.rmSync(tmp, { force: true }); }
      out.push({ titre: sc.titre, mot: sc.mot, duree: sc.duree, chemin });
    } catch { /* schéma ignoré */ }
  }
  script.schemas = out;
  if (!out.length) delete script.schemas;
}

// Une seule relève à la fois (démarrage, minuterie et onglet Scripts peuvent se croiser).
let enCours = null;
function syncInbox(o) {
  if (!enCours) enCours = relever(o).finally(() => { enCours = null; });
  return enCours;
}

async function relever({ db, store, url = process.env.STUDIO_INBOX_URL || DEFAULT_URL, fetchImpl = fetch }) {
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
    if (!ID_RE.test(id)) continue;
    const docId = 'claude-' + id;
    const existant = await db.get(COL.scripts, docId);
    if (deja.has(id) || existant) {
      deja.add(id);
      // Script importé sans ses schémas (ancienne version du studio) : on les ajoute maintenant.
      const src = (it && (it.script || it)) || {};
      if (store && existant && existant.script && !(existant.script.schemas || []).some(x => x.chemin) && Array.isArray(src.schemas) && src.schemas.length) {
        let tmp; try { tmp = S.cleanScript({ accroche: 'x', schemas: src.schemas }); } catch { continue; }
        await importSchemas({ script: tmp, docId: id, url, store, fetchImpl });
        if (tmp.schemas) { await db.update(COL.scripts, docId, { script: { ...existant.script, schemas: tmp.schemas } }); titres.push((existant.script.titre || existant.script.accroche) + ' (schémas ajoutés)'); }
      }
      continue;
    }
    let script;
    try { script = S.cleanScript(it.script || it); } catch { continue; }
    await importSchemas({ script, docId: id, url, store, fetchImpl });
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
