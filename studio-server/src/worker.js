'use strict';
// Coda dei lavori (analisi e montaggi) dentro il server, uno alla volta.
// I lavori sono documenti studioJobs: en_attente -> en_cours -> termine | erreur.
// Se il server si riavvia a meta' lavoro, il lavoro torna in attesa (max 2 tentativi).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { COL } = require('./db');
const { probe, extractAudio } = require('./media/ffmpeg');
const { renderMontage } = require('./media/render');
const { teleprompterText } = require('./scripts');
const { alignWords } = require('./media/cuts');

const MAX_TENTATIVES = 2;

function createWorker({ db, store, transcribe, fontsDir, logo, tmpRoot = os.tmpdir(), pollMs = 3000, log = console }) {
  let busy = false, timer = null, stopped = false;

  async function setProgress(job, p, extra = {}) {
    await db.update(COL.jobs, job.id, { progress: Math.round(p * 100), ...extra });
  }
  function throttled(job) {
    let lastP = -1, lastT = 0;
    return p => {
      const now = Date.now();
      if (p >= 1 || p - lastP >= 0.03 || now - lastT > 2500) { lastP = p; lastT = now; setProgress(job, p).catch(() => {}); }
    };
  }

  async function analyse(job, dir) {
    const t = await db.get(COL.takes, job.takeId); if (!t) throw new Error('prise_introuvable');
    await db.update(COL.takes, t.id, { analyse: 'en_cours' });
    const src = path.join(dir, 'source' + path.extname(t.path));
    await store.download(t.path, src); await setProgress(job, 0.1);
    const info = await probe(src);
    if (!info.hasVideo) throw new Error('pas_de_video');
    const wav = path.join(dir, 'audio.wav');
    const audio = info.hasAudio ? await extractAudio(src, wav) : { envelope: [], stepMs: 50 };
    await setProgress(job, 0.3);
    let words = [], erreurTranscription = null;
    if (info.hasAudio) {
      let prompt = '';
      if (t.scriptId) { const s = await db.get(COL.scripts, t.scriptId); if (s) prompt = teleprompterText(s.script); }
      const lang = t.scriptId ? ((await db.get(COL.scripts, t.scriptId)) || {}).brief?.langue : null;
      try { words = alignWords(await transcribe(wav, { lang: lang || 'fr', prompt }), audio.envelope, audio.stepMs); }
      catch (e) { erreurTranscription = String(e.message || e).slice(0, 200); log.warn('[worker] transcription', erreurTranscription); }
    }
    const doc = { createdAt: Date.now(), takeId: t.id, duration: info.duration, width: info.width, height: info.height, rotation: info.rotation,
      hasAudio: info.hasAudio, envelope: audio.envelope, stepMs: audio.stepMs, words, erreurTranscription };
    await db.set(COL.analyses, t.id, doc);
    await db.update(COL.takes, t.id, { analyse: 'termine', duree: info.duration, largeur: info.width, hauteur: info.height });
    return {};
  }

  async function montage(job, dir) {
    const t = await db.get(COL.takes, job.takeId); if (!t) throw new Error('prise_introuvable');
    const src = path.join(dir, 'source' + path.extname(t.path));
    await store.download(t.path, src); await setProgress(job, 0.03);
    const info = await probe(src);
    let music = null;
    if (job.musique) {
      const m = await db.get(COL.music, job.musique.id);
      if (m) { const f = path.join(dir, 'musique' + path.extname(m.path)); await store.download(m.path, f); music = { file: f, volume: job.musique.volume }; }
    }
    const illustrations = [];
    for (const [i, x] of (job.illustrations || []).entries()) {
      try { const f = path.join(dir, `schema-${i}.mp4`); await store.download(x.chemin, f); illustrations.push({ file: f, start: x.start, end: x.end }); }
      catch (e) { log.warn('[worker] schéma introuvable', x.chemin); }
    }
    const p = throttled(job);
    const out = await renderMontage({ src, info, segments: job.segments, groups: job.groups, style: job.style, intro: job.intro, outro: job.outro,
      overlays: job.overlays, illustrations, music, logo, fontsDir, workDir: dir, onProgress: x => p(0.05 + 0.9 * x) });
    const sortie = { mp4: `montages/${job.id}.mp4`, srt: `montages/${job.id}.srt`, duree: Math.round(out.duration * 10) / 10, taille: fs.statSync(out.mp4).size };
    await store.upload(out.mp4, sortie.mp4, 'video/mp4');
    await store.upload(out.srt, sortie.srt, 'application/x-subrip');
    return { sortie };
  }

  async function runJob(job) {
    const dir = fs.mkdtempSync(path.join(tmpRoot, `job-${job.id}-`));
    try {
      const fn = job.type === 'analyse' ? analyse : job.type === 'montage' ? montage : null;
      if (!fn) throw new Error('type_inconnu');
      const extra = await fn(job, dir);
      await db.update(COL.jobs, job.id, { statut: 'termine', progress: 100, finishedAt: Date.now(), ...extra });
    } catch (e) {
      const msg = String((e && e.message) || e).slice(0, 300);
      log.error('[worker]', job.type, job.id, msg);
      await db.update(COL.jobs, job.id, { statut: 'erreur', erreur: msg, finishedAt: Date.now() });
      if (job.type === 'analyse') await db.update(COL.takes, job.takeId, { analyse: 'erreur' }).catch(() => {});
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  // Un giro: prende un lavoro e lo esegue. Ritorna true se ne ha eseguito uno.
  async function tick() {
    if (busy || stopped) return false;
    busy = true;
    try {
      const job = await db.claimJob();
      if (!job) return false;
      await runJob(job);
      return true;
    } finally { busy = false; }
  }

  // All'avvio: i lavori rimasti "en_cours" (server riavviato) tornano in attesa, o in errore dopo 2 tentativi.
  async function recover() {
    for (const j of await db.list(COL.jobs, { field: 'statut', value: 'en_cours' })) {
      const n = (j.tentatives || 0) + 1;
      await db.update(COL.jobs, j.id, n >= MAX_TENTATIVES
        ? { statut: 'erreur', erreur: 'interrompu (serveur redémarré)', tentatives: n }
        : { statut: 'en_attente', tentatives: n, progress: 0 });
    }
  }

  function start() {
    stopped = false;
    const loop = async () => {
      if (stopped) return;
      let did = false;
      try { did = await tick(); } catch (e) { log.error('[worker] boucle', e && e.message); }
      timer = setTimeout(loop, did ? 50 : pollMs);
    };
    recover().catch(e => log.error('[worker] reprise', e && e.message)).finally(loop);
  }
  function stop() { stopped = true; clearTimeout(timer); }

  return { start, stop, tick, recover, runJob };
}

module.exports = { createWorker };
