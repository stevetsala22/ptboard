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

module.exports = { gcsStore, localStore, LINK_MINUTES, safeName };
