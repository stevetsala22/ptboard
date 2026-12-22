'use strict';
// Dati del studio in Firestore, collezioni studio*. Le scrive e legge SOLO il server (firebase-admin):
// dal browser restano bloccate dalla regola "blocca tutto il resto" di firestore.rules.
// memoryDb: stessa interfaccia, per i test.

const COL = { scripts: 'studioScripts', takes: 'studioTakes', analyses: 'studioAnalyses', jobs: 'studioJobs', music: 'studioMusic', settings: 'studioSettings' };

function byCreatedDesc(a, b) { return (b.createdAt || 0) - (a.createdAt || 0); }

function firestoreDb(fs) {
  return {
    async get(col, id) { const d = await fs.collection(col).doc(id).get(); return d.exists ? { id: d.id, ...d.data() } : null; },
    async set(col, id, data) { await fs.collection(col).doc(id).set(data); return { id, ...data }; },
    async update(col, id, patch) { await fs.collection(col).doc(id).set(patch, { merge: true }); },
    async del(col, id) { await fs.collection(col).doc(id).delete(); },
    // Pochi documenti (uso admin): niente indici composti, filtro e ordine in memoria.
    async list(col, { field, value, limit = 200 } = {}) {
      let q = fs.collection(col);
      if (field) q = q.where(field, '==', value);
      const s = await q.limit(500).get();
      return s.docs.map(d => ({ id: d.id, ...d.data() })).sort(byCreatedDesc).slice(0, limit);
    },
    // Prende il lavoro in attesa piu' vecchio e lo passa "en_cours" in una transazione.
    async claimJob() {
      const s = await fs.collection(COL.jobs).where('statut', '==', 'en_attente').limit(50).get();
      const docs = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.createdAt - b.createdAt);
      for (const j of docs) {
        const ref = fs.collection(COL.jobs).doc(j.id);
        const ok = await fs.runTransaction(async tx => {
          const cur = await tx.get(ref);
          if (!cur.exists || cur.data().statut !== 'en_attente') return false;
          tx.update(ref, { statut: 'en_cours', startedAt: Date.now(), progress: 0 });
          return true;
        });
        if (ok) return { ...j, statut: 'en_cours' };
      }
      return null;
    },
  };
}

function memoryDb() {
  const data = {};
  const c = col => (data[col] = data[col] || new Map());
  const clone = x => (x == null ? x : JSON.parse(JSON.stringify(x)));
  return {
    _data: data,
    async get(col, id) { const v = c(col).get(id); return v ? { id, ...clone(v) } : null; },
    async set(col, id, d) { c(col).set(id, clone(d)); return { id, ...clone(d) }; },
    async update(col, id, patch) { c(col).set(id, { ...(c(col).get(id) || {}), ...clone(patch) }); },
    async del(col, id) { c(col).delete(id); },
    async list(col, { field, value, limit = 200 } = {}) {
      return [...c(col).entries()].map(([id, v]) => ({ id, ...clone(v) }))
        .filter(x => !field || x[field] === value).sort(byCreatedDesc).slice(0, limit);
    },
    async claimJob() {
      const j = [...c(COL.jobs).entries()].map(([id, v]) => ({ id, ...v })).filter(x => x.statut === 'en_attente').sort((a, b) => a.createdAt - b.createdAt)[0];
      if (!j) return null;
      c(COL.jobs).set(j.id, { ...c(COL.jobs).get(j.id), statut: 'en_cours', startedAt: Date.now(), progress: 0 });
      return { ...clone(j), statut: 'en_cours' };
    },
  };
}

module.exports = { COL, firestoreDb, memoryDb };
