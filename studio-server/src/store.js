'use strict';
// File privati (prise, montaggi, musica) in un bucket Cloud Storage NON pubblico.
// Nessun link pubblico: solo link firmati V4 validi 15 minuti, creati dal server dopo il controllo admin.
// localStore: stessa interfaccia su disco, per i test.
const fs = require('fs');
const path = require('path');

const LINK_MINUTES = 15;

function safeName(name) { return String(name || 'video').replace(/[^\w.\-]+/g, '_').slice(0, 80); }

function gcsStore(bucket) {
  return {
    // Sessione di caricamento a pezzi (resumable). L'URI resta sul server, mai mandato al browser.
    async startUpload(p, contentType) {
      const [uri] = await bucket.file(p).createResumableUpload({ metadata: { contentType } });
      return uri;
    },
    // Pezzi da multipli di 256 KiB (tranne l'ultimo). total = dimensione finale (solo con l'ultimo pezzo).
    async putChunk(uri, buf, start, total) {
      const end = start + buf.length - 1;
      const res = await fetch(uri, { method: 'PUT', headers: { 'Content-Range': `bytes ${start}-${end}/${total == null ? '*' : total}` }, body: buf });
      if (res.status === 308) {
        const r = res.headers.get('range'); return { done: false, offset: r ? Number(r.split('-')[1]) + 1 : 0 };
      }
      if (res.ok) return { done: true, offset: total };
      throw new Error('stockage_' + res.status);
    },
    async upload(local, p, contentType) { await bucket.upload(local, { destination: p, metadata: { contentType }, resumable: fs.statSync(local).size > 5e6 }); },
    async download(p, local) { await bucket.file(p).download({ destination: local }); },
    async del(p) { await bucket.file(p).delete({ ignoreNotFound: true }); },
    async signedUrl(p, { filename, download } = {}) {
      const opts = { version: 'v4', action: 'read', expires: Date.now() + LINK_MINUTES * 60 * 1000 };
      if (download) opts.responseDisposition = `attachment; filename="${safeName(filename)}"`;
      const [url] = await bucket.file(p).getSignedUrl(opts);
      return url;
    },
  };
}

function localStore(root) {
  const full = p => { const f = path.join(root, p); fs.mkdirSync(path.dirname(f), { recursive: true }); return f; };
  return {
    root,
    async startUpload(p) { fs.writeFileSync(full(p), Buffer.alloc(0)); return 'local:' + p; },
    async putChunk(uri, buf, start, total) {
      const f = full(uri.slice(6));
      if (fs.statSync(f).size !== start) throw new Error('decalage');
      fs.appendFileSync(f, buf);
      const size = fs.statSync(f).size;
      return total != null && size === total ? { done: true, offset: size } : { done: false, offset: size };
    },
    async upload(local, p) { fs.copyFileSync(local, full(p)); },
    async download(p, local) { fs.copyFileSync(full(p), local); },
    async del(p) { try { fs.unlinkSync(path.join(root, p)); } catch {} },
    async signedUrl(p, { download } = {}) { return `https://storage.example/${p}?signed=1&exp=${LINK_MINUTES}m${download ? '&dl=1' : ''}`; },
  };
}

// Mode PC : fichiers sur le disque. Liens signés par le serveur (HMAC, 15 minutes), servis par
// handler() sur /fichiers : sans signature valide et non expirée, rien n'est lisible.
function diskStore(root, secret) {
  const crypto = require('crypto');
  fs.mkdirSync(root, { recursive: true });
  const ROOT = path.resolve(root);
  const full = p => {
    const f = path.resolve(ROOT, p);
    if (f !== ROOT && !f.startsWith(ROOT + path.sep)) throw new Error('chemin_interdit');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    return f;
  };
  const sign = s => crypto.createHmac('sha256', secret).update(s).digest('base64url');
  return {
    root: ROOT,
    async startUpload(p) { fs.writeFileSync(full(p) + '.part', Buffer.alloc(0)); return 'disk:' + p; },
    async putChunk(uri, buf, start, total) {
      const p = uri.slice(5), part = full(p) + '.part';
      if (fs.statSync(part).size !== start) throw new Error('decalage');
      fs.appendFileSync(part, buf);
      const size = fs.statSync(part).size;
      if (total != null && size === total) { fs.renameSync(part, full(p)); return { done: true, offset: size }; }
      return { done: false, offset: size };
    },
    async upload(local, p) { fs.copyFileSync(local, full(p)); },
    async download(p, local) { fs.copyFileSync(full(p), local); },
    async del(p) { for (const f of [full(p), full(p) + '.part']) { try { fs.unlinkSync(f); } catch {} } },
    async signedUrl(p, { filename, download } = {}) {
      const e = Date.now() + LINK_MINUTES * 60 * 1000, d = download ? '1' : '0', n = safeName(filename || path.basename(p));
      const s = sign(`${p}|${e}|${d}|${n}`);
      return `/fichiers/${p.split('/').map(encodeURIComponent).join('/')}?e=${e}&d=${d}&n=${encodeURIComponent(n)}&s=${s}`;
    },
    // Route Express (montée sur /fichiers). Lecture par plages (Range) gérée par sendFile : la vidéo se lit et se déplace.
    handler(req, res) {
      let p; try { p = decodeURIComponent(req.path.replace(/^\/+/, '')); } catch { return res.status(400).end(); }
      const { e, d, n, s } = req.query;
      const ok = typeof s === 'string' && typeof e === 'string' && Number(e) > Date.now();
      let good = false;
      if (ok) {
        const want = Buffer.from(sign(`${p}|${e}|${d}|${n}`)), got = Buffer.from(s);
        good = want.length === got.length && crypto.timingSafeEqual(want, got);
      }
      if (!good) return res.status(403).type('text').send('Lien expiré ou invalide');
      let f; try { f = full(p); } catch { return res.status(403).end(); }
      if (!fs.existsSync(f)) return res.status(404).end();
      if (d === '1') res.attachment(safeName(n));
      res.set('Cache-Control', 'private, no-store');
      res.sendFile(f);
    },
  };
}

module.exports = { gcsStore, localStore, diskStore, LINK_MINUTES, safeName };
