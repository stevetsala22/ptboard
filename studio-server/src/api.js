'use strict';
// Rotte /api del studio. Montate nel router GIA' protetto da requireAdmin (app.js):
// nessuna di queste e' raggiungibile senza la sessione admin verificata dal server.
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const express = require('express');
const { COL } = require('./db');
const S = require('./scripts');
const { syncInbox } = require('./inbox');
const { LOOKS } = require('./media/subtitles');

const CHUNK = 8 * 1024 * 1024; // 8 Mio (multiplo di 256 KiB, come vuole Cloud Storage)
const VIDEO_TYPES = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/x-m4v': 'm4v' };
const AUDIO_TYPES = { 'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/wave': 'wav', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg' };
const MAX_VIDEO = 3 * 1024 * 1024 * 1024;

const newId = () => Date.now().toString(36) + crypto.randomBytes(5).toString('hex');
const num = (x, min, max, d) => { const v = Number(x); return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d; };
const str = (x, max) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, max);
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
function publicTake(t) { if (!t) return t; const { uploadUri, ...rest } = t; return rest; }

// ---- Validazione del montaggio mandato dalla pagina ----
function cleanMontage(b, duration) {
  const D = duration || 3600;
  const segments = (Array.isArray(b.segments) ? b.segments : []).slice(0, 500)
    .map(s => ({ start: num(s && s.start, 0, D, 0), end: num(s && s.end, 0, D, 0) }))
    .filter(s => s.end - s.start >= 0.05).sort((a, c) => a.start - c.start);
  for (let i = 1; i < segments.length; i++) if (segments[i].start < segments[i - 1].end) segments[i].start = segments[i - 1].end;
  const keep = segments.filter(s => s.end - s.start >= 0.05);
  const groups = (Array.isArray(b.groups) ? b.groups : []).slice(0, 1500).map(g => ({
    start: num(g && g.start, 0, D + 10, 0), end: num(g && g.end, 0, D + 10, 0),
    words: (Array.isArray(g && g.words) ? g.words : []).slice(0, 12)
      .map(w => ({ w: str(w && w.w, 40), start: num(w && w.start, 0, D + 10, 0), end: num(w && w.end, 0, D + 10, 0) })).filter(w => w.w),
  })).filter(g => g.words.length && g.end > g.start);
  const st = b.style || {};
  const style = {
    couleur: /^#[0-9a-f]{6}$/i.test(st.couleur) ? st.couleur : '#FFD600',
    position: ['bas', 'milieu', 'haut'].includes(st.position) ? st.position : 'bas',
    taille: num(st.taille, 50, 130, 92), majuscules: st.majuscules !== false, cadrageX: num(st.cadrageX, 0, 1, 0.5),
    modele: Object.keys(LOOKS).includes(st.modele) ? st.modele : 'classique',
  };
  const intro = { texte: str(b.intro && b.intro.texte, 90), duree: num(b.intro && b.intro.duree, 0, 4, 1.5) };
  const outro = {
    texte: str(b.outro && b.outro.texte, 60), sousTexte: str(b.outro && b.outro.sousTexte, 120),
    mention: str(b.outro && b.outro.mention, 60), duree: num(b.outro && b.outro.duree, 0, 5, 2.5),
  };
  const overlays = (Array.isArray(b.overlays) ? b.overlays : []).slice(0, 10)
    .map(o => ({ texte: str(o && o.texte, 40), start: num(o && o.start, 0, D + 10, 0), end: num(o && o.end, 0, D + 10, 0),
      ...(o && Array.isArray(o.points) && o.points.length ? { points: o.points.slice(0, 3).map(x => str(x, 60)).filter(Boolean) } : {}) }))
    .filter(o => o.texte && o.end > o.start);
  const illustrations = (Array.isArray(b.illustrations) ? b.illustrations : []).slice(0, 12)
    .map(x => ({ chemin: String((x && x.chemin) || ''), start: num(x && x.start, 0, D + 10, 0), end: num(x && x.end, 0, D + 10, 0) }))
    .filter(x => S.SCHEMA_PATH.test(x.chemin) && x.end - x.start >= 0.5 && x.end - x.start <= 10);
  const musique = b.musique && b.musique.id ? { id: str(b.musique.id, 40), volume: num(b.musique.volume, 0.02, 1, 0.35) } : null;
  return { segments: keep, groups, style, intro, outro, overlays, illustrations, musique };
}

function createApi({ db, store, syncScripts }) {
  const boite = syncScripts || (() => syncInbox({ db, store }));
  const r = express.Router();
  const json = express.json({ limit: '2mb' });
  // Senza bucket configurato (STUDIO_BUCKET) le parti con file rispondono 503, il resto funziona.
  r.use(['/prises', '/musiques', '/montages', '/travaux', '/schemas'], (req, res, next) => (store ? next() : res.status(503).json({ error: 'stockage_non_configure' })));

  // ---------- Réglages ----------
  async function settings() { const s = await db.get(COL.settings, 'main'); return { ...S.DEFAULT_SETTINGS, ...(s || {}), id: undefined }; }
  r.get('/reglages', wrap(async (req, res) => res.json(await settings())));
  r.put('/reglages', json, wrap(async (req, res) => {
    const b = req.body || {}; const st = b.sousTitres || {};
    const clean = {
      saasNom: str(b.saasNom, 60) || S.DEFAULT_SETTINGS.saasNom, saasDescription: str(b.saasDescription, 600),
      cta: str(b.cta, 200), mention: str(b.mention, 60), lien: str(b.lien, 120),
      sousTitres: { couleur: /^#[0-9a-f]{6}$/i.test(st.couleur) ? st.couleur : '#FFD600', position: ['bas', 'milieu', 'haut'].includes(st.position) ? st.position : 'bas', taille: num(st.taille, 50, 130, 92) },
      updatedAt: Date.now(),
    };
    await db.set(COL.settings, 'main', clean); res.json(clean);
  }));

  // ---------- Scripts ----------
  r.get('/scripts', wrap(async (req, res) => res.json(await db.list(COL.scripts))));
  r.get('/scripts/:id', wrap(async (req, res) => {
    const s = await db.get(COL.scripts, req.params.id); if (!s) return res.status(404).json({ error: 'introuvable' });
    res.json({ ...s, texte: S.teleprompterText(s.script), mots: S.wordCount(s.script), secondes: S.estimatedSeconds(s.script) });
  }));
  r.post('/scripts/consigne', json, wrap(async (req, res) => {
    const b = req.body || {}; let current = null, brief = b.brief;
    if (b.scriptId) { const s = await db.get(COL.scripts, str(b.scriptId, 40)); if (s) { current = s.script; brief = brief || s.brief; } }
    res.json({ consigne: S.buildPrompt({ brief, settings: await settings(), action: b.action, current }) });
  }));
  // Boîte à scripts de Claude (GitHub) : ajoute les nouveaux comme brouillons.
  r.post('/scripts/boite', wrap(async (req, res) => {
    try { res.json(await boite()); } catch (e) { res.status(502).json({ error: 'boite_indisponible' }); }
  }));
  r.post('/scripts', json, wrap(async (req, res) => {
    let script; try { script = S.parseScript(req.body && req.body.reponse); } catch { return res.status(400).json({ error: 'reponse_illisible' }); }
    const id = newId(); const now = Date.now();
    const doc = { createdAt: now, updatedAt: now, statut: 'brouillon', brief: S.cleanBrief(req.body.brief), script };
    await db.set(COL.scripts, id, doc); res.status(201).json({ id, ...doc });
  }));
  r.put('/scripts/:id', json, wrap(async (req, res) => {
    const cur = await db.get(COL.scripts, req.params.id); if (!cur) return res.status(404).json({ error: 'introuvable' });
    const b = req.body || {}; const patch = { updatedAt: Date.now() };
    try {
      if (b.reponse) patch.script = S.parseScript(b.reponse);
      else if (b.script) patch.script = S.cleanScript(b.script);
    } catch { return res.status(400).json({ error: 'reponse_illisible' }); }
    // Les schémas animés importés restent liés au script quand on le modifie.
    if (patch.script && !patch.script.schemas && cur.script && cur.script.schemas) patch.script.schemas = cur.script.schemas.filter(x => x.chemin);
    if (b.brief) patch.brief = S.cleanBrief(b.brief);
    if (b.statut) { if (!S.STATUTS.includes(b.statut)) return res.status(400).json({ error: 'statut' }); patch.statut = b.statut; }
    if (patch.script && cur.script) patch.versionPrecedente = cur.script; // un livello di "annulla"
    await db.update(COL.scripts, req.params.id, patch);
    res.json(await db.get(COL.scripts, req.params.id));
  }));
  r.delete('/scripts/:id', wrap(async (req, res) => { await db.del(COL.scripts, req.params.id); res.json({ ok: true }); }));

  // ---------- Prises (caricamento a pezzi) ----------
  r.post('/prises', json, wrap(async (req, res) => {
    const b = req.body || {}; const type = String(b.type || '').split(';')[0].trim().toLowerCase();
    const ext = VIDEO_TYPES[type]; const taille = Number(b.taille);
    if (!ext) return res.status(400).json({ error: 'format_video' });
    if (!(taille > 0 && taille <= MAX_VIDEO)) return res.status(400).json({ error: 'taille' });
    const id = newId(); const p = `prises/${id}.${ext}`;
    const uploadUri = await store.startUpload(p, type);
    const doc = { createdAt: Date.now(), nom: str(b.nom, 100) || `prise-${id}.${ext}`, type, taille, path: p, recu: 0, statut: 'envoi',
      scriptId: b.scriptId ? str(b.scriptId, 40) : null, source: b.source === 'import' ? 'import' : 'enregistrement', analyse: null, uploadUri };
    await db.set(COL.takes, id, doc);
    res.status(201).json({ id, morceau: CHUNK, recu: 0 });
  }));
  r.put('/prises/:id/morceau', express.raw({ type: () => true, limit: CHUNK + 1024 }), wrap(async (req, res) => {
    const t = await db.get(COL.takes, req.params.id);
    if (!t) return res.status(404).json({ error: 'introuvable' });
    if (t.statut !== 'envoi') return res.status(409).json({ error: 'deja_recue', recu: t.recu });
    const offset = Number(req.query.offset); const buf = req.body;
    if (!Buffer.isBuffer(buf) || !buf.length) return res.status(400).json({ error: 'morceau_vide' });
    if (offset !== t.recu) return res.status(409).json({ error: 'decalage', recu: t.recu });
    const fin = offset + buf.length;
    if (fin > t.taille) return res.status(400).json({ error: 'trop_long' });
    const last = fin === t.taille;
    if (!last && buf.length % (256 * 1024) !== 0) return res.status(400).json({ error: 'taille_morceau' });
    await store.putChunk(t.uploadUri, buf, offset, last ? t.taille : null);
    if (last) {
      await db.update(COL.takes, t.id, { recu: fin, statut: 'prete', uploadUri: null, analyse: 'en_attente' });
      await enqueue({ type: 'analyse', takeId: t.id });
    } else await db.update(COL.takes, t.id, { recu: fin });
    res.json({ recu: fin, termine: last });
  }));
  r.get('/prises', wrap(async (req, res) => res.json((await db.list(COL.takes)).map(publicTake))));
  r.get('/prises/:id', wrap(async (req, res) => {
    const t = await db.get(COL.takes, req.params.id); if (!t) return res.status(404).json({ error: 'introuvable' });
    res.json(publicTake(t));
  }));
  r.patch('/prises/:id', json, wrap(async (req, res) => {
    const t = await db.get(COL.takes, req.params.id); if (!t) return res.status(404).json({ error: 'introuvable' });
    const patch = {}; if (req.body.nom != null) patch.nom = str(req.body.nom, 100); if (req.body.scriptId !== undefined) patch.scriptId = req.body.scriptId ? str(req.body.scriptId, 40) : null;
    await db.update(COL.takes, t.id, patch); res.json(publicTake(await db.get(COL.takes, t.id)));
  }));
  r.get('/prises/:id/lien', wrap(async (req, res) => {
    const t = await db.get(COL.takes, req.params.id); if (!t || t.statut !== 'prete') return res.status(404).json({ error: 'introuvable' });
    res.json({ url: await store.signedUrl(t.path, { filename: t.nom, download: req.query.telecharger === '1' }), minutes: 15 });
  }));
  r.delete('/prises/:id', wrap(async (req, res) => {
    const t = await db.get(COL.takes, req.params.id); if (!t) return res.json({ ok: true });
    await store.del(t.path); await db.del(COL.analyses, t.id); await db.del(COL.takes, t.id); res.json({ ok: true });
  }));
  r.post('/prises/:id/analyser', wrap(async (req, res) => {
    const t = await db.get(COL.takes, req.params.id); if (!t || t.statut !== 'prete') return res.status(404).json({ error: 'introuvable' });
    await db.update(COL.takes, t.id, { analyse: 'en_attente' });
    res.status(201).json(await enqueue({ type: 'analyse', takeId: t.id }));
  }));
  r.get('/prises/:id/analyse', wrap(async (req, res) => {
    const a = await db.get(COL.analyses, req.params.id); if (!a) return res.status(404).json({ error: 'pas_encore' });
    res.json(a);
  }));

  // ---------- Musique ----------
  r.get('/musiques', wrap(async (req, res) => res.json(await db.list(COL.music))));
  r.post('/musiques', express.raw({ type: () => true, limit: '30mb' }), wrap(async (req, res) => {
    const type = String(req.headers['content-type'] || '').split(';')[0].toLowerCase(); const ext = AUDIO_TYPES[type];
    if (!ext) return res.status(400).json({ error: 'format_audio' });
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'vide' });
    let nom = ''; try { nom = decodeURIComponent(String(req.headers['x-nom'] || '')); } catch {}
    const id = newId(); const p = `musiques/${id}.${ext}`;
    const tmp = path.join(os.tmpdir(), `musique-${id}.${ext}`); fs.writeFileSync(tmp, req.body);
    try { await store.upload(tmp, p, type); } finally { fs.rmSync(tmp, { force: true }); }
    const doc = { createdAt: Date.now(), nom: str(nom, 80) || `musique-${id}`, path: p, type, taille: req.body.length };
    await db.set(COL.music, id, doc); res.status(201).json({ id, ...doc });
  }));
  // Aperçu d'un schéma animé lié à un script.
  r.get('/schemas/lien', wrap(async (req, res) => {
    const p = String(req.query.chemin || ''); if (!S.SCHEMA_PATH.test(p)) return res.status(400).json({ error: 'chemin' });
    res.json({ url: await store.signedUrl(p, {}), minutes: 15 });
  }));
  r.get('/musiques/:id/lien', wrap(async (req, res) => {
    const m = await db.get(COL.music, req.params.id); if (!m) return res.status(404).json({ error: 'introuvable' });
    res.json({ url: await store.signedUrl(m.path, {}), minutes: 15 });
  }));
  r.delete('/musiques/:id', wrap(async (req, res) => {
    const m = await db.get(COL.music, req.params.id); if (m) { await store.del(m.path); await db.del(COL.music, m.id); }
    res.json({ ok: true });
  }));

  // ---------- Montages (file d'attente) ----------
  async function enqueue(data) {
    const id = newId(); const doc = { createdAt: Date.now(), statut: 'en_attente', progress: 0, tentatives: 0, ...data };
    await db.set(COL.jobs, id, doc); return { id, ...doc };
  }
  r.post('/montages', json, wrap(async (req, res) => {
    const b = req.body || {}; const t = await db.get(COL.takes, str(b.takeId, 40));
    if (!t || t.statut !== 'prete') return res.status(404).json({ error: 'prise_introuvable' });
    const a = await db.get(COL.analyses, t.id);
    const m = cleanMontage(b, a && a.duration);
    if (!m.segments.length) return res.status(400).json({ error: 'aucun_segment' });
    if (m.musique && !(await db.get(COL.music, m.musique.id))) return res.status(400).json({ error: 'musique_introuvable' });
    res.status(201).json(await enqueue({ type: 'montage', takeId: t.id, scriptId: b.scriptId ? str(b.scriptId, 40) : (t.scriptId || null), nom: t.nom, ...m }));
  }));
  r.get('/travaux', wrap(async (req, res) => {
    const list = await db.list(COL.jobs, req.query.takeId ? { field: 'takeId', value: String(req.query.takeId) } : {});
    res.json(list.map(j => ({ id: j.id, type: j.type, modele: (j.style && j.style.modele) || 'classique', statut: j.statut, progress: j.progress, takeId: j.takeId, scriptId: j.scriptId, nom: j.nom, erreur: j.erreur || null, createdAt: j.createdAt, finishedAt: j.finishedAt || null, sortie: j.sortie || null })));
  }));
  r.get('/travaux/:id', wrap(async (req, res) => {
    const j = await db.get(COL.jobs, req.params.id); if (!j) return res.status(404).json({ error: 'introuvable' }); res.json(j);
  }));
  r.get('/travaux/:id/lien', wrap(async (req, res) => {
    const j = await db.get(COL.jobs, req.params.id);
    if (!j || j.statut !== 'termine' || !j.sortie) return res.status(404).json({ error: 'pas_pret' });
    const srt = req.query.type === 'srt'; const p = srt ? j.sortie.srt : j.sortie.mp4;
    const base = String(j.nom || 'montage').replace(/\.[^.]+$/, '');
    res.json({ url: await store.signedUrl(p, { filename: `${base}-tiktok.${srt ? 'srt' : 'mp4'}`, download: req.query.telecharger === '1' }), minutes: 15 });
  }));
  r.delete('/travaux/:id', wrap(async (req, res) => {
    const j = await db.get(COL.jobs, req.params.id); if (!j) return res.json({ ok: true });
    if (j.statut === 'en_cours') return res.status(409).json({ error: 'en_cours' });
    if (j.sortie) { await store.del(j.sortie.mp4); await store.del(j.sortie.srt); }
    await db.del(COL.jobs, j.id); res.json({ ok: true });
  }));

  r.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    if (err && err.type === 'entity.too.large') return res.status(413).json({ error: 'trop_gros' });
    console.error('[api]', err && err.message);
    res.status(500).json({ error: 'erreur_serveur' });
  });
  return r;
}

module.exports = { createApi, cleanMontage, CHUNK };
