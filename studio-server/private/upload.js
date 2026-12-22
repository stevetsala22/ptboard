'use strict';
// Envoi d'une vidéo au studio en morceaux de 8 Mio, avec reprise (le serveur dit où il en est)
// et nouvel essai automatique en cas de coupure réseau. Utilisé par le téléprompteur et l'onglet Prises.
(function () {
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function send(blob, opts) {
    opts = opts || {};
    var onProgress = opts.onProgress || function () {};
    var type = String(blob.type || 'video/mp4').split(';')[0];
    var res = await fetch('/api/prises', {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ nom: opts.nom, type: type, taille: blob.size, scriptId: opts.scriptId || null, source: opts.source || 'enregistrement' })
    });
    if (res.status === 401) throw new Error('session');
    if (!res.ok) { var e = {}; try { e = await res.json(); } catch (x) {} throw new Error(e.error || ('http_' + res.status)); }
    var info = await res.json();
    await resume(info.id, blob, info.recu || 0, info.morceau, onProgress);
    return info.id;
  }

  async function resume(id, blob, from, size, onProgress) {
    size = size || 8 * 1024 * 1024;
    var off = from, fails = 0;
    onProgress(off / blob.size);
    while (off < blob.size) {
      var chunk = blob.slice(off, Math.min(blob.size, off + size));
      try {
        var r = await fetch('/api/prises/' + encodeURIComponent(id) + '/morceau?offset=' + off, {
          method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream', Accept: 'application/json' }, body: chunk
        });
        var d = {}; try { d = await r.json(); } catch (x) {}
        if (r.status === 409 && typeof d.recu === 'number') { off = d.recu; if (d.error === 'deja_recue') break; continue; }
        if (r.status === 401) throw Object.assign(new Error('session'), { fatal: true });
        if (!r.ok) throw Object.assign(new Error(d.error || ('http_' + r.status)), { fatal: r.status >= 400 && r.status < 500 });
        off = d.recu; fails = 0;
        onProgress(off / blob.size);
      } catch (e) {
        if (e.fatal || ++fails > 5) throw e;
        await wait(1000 * Math.pow(2, fails)); // 2, 4, 8, 16, 32 s
      }
    }
    onProgress(1);
  }

  window.StudioUpload = { send: send, resume: resume };
})();
