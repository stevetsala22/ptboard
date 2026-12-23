'use strict';
// Démarrage du studio.
// - Mode PC (par défaut, 0 €) : données dans STUDIO_DATA (par défaut ~/StudioPTBoard), vidéos sur le disque,
//   session signée par le serveur, écoute seulement sur 127.0.0.1 (accès depuis l'iPhone par Tailscale).
// - Mode Google Cloud (si STUDIO_BUCKET est défini) : Firestore + bucket privé, compte de service.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const admin = require('firebase-admin');
const { createApp } = require('./app');
const { firestoreDb, fileDb } = require('./db');
const { gcsStore, diskStore } = require('./store');
const { createWorker } = require('./worker');
const { createLocalAuth } = require('./localauth');
const { transcribe } = require('./media/transcribe');
const { syncInbox } = require('./inbox');

const projectId = process.env.FIREBASE_PROJECT_ID || 'ptboard-1';
const bucketName = process.env.STUDIO_BUCKET;
const port = Number(process.env.PORT) || 8080;
admin.initializeApp({ projectId });

let auth, db, store, host;
if (bucketName) {
  auth = admin.auth();
  db = firestoreDb(admin.firestore());
  store = gcsStore(admin.storage().bucket(bucketName));
  host = '0.0.0.0';
} else {
  const dataDir = process.env.STUDIO_DATA || path.join(os.homedir(), 'StudioPTBoard');
  fs.mkdirSync(dataDir, { recursive: true });
  const secretFile = path.join(dataDir, 'secret.key'); // créé une fois, reste sur ce PC (jamais dans Git)
  if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(48).toString('base64'), { mode: 0o600 });
  const secret = fs.readFileSync(secretFile, 'utf8').trim();
  auth = createLocalAuth({ verifyIdToken: t => admin.auth().verifyIdToken(t), secret });
  db = fileDb(path.join(dataDir, 'studio-donnees.json'));
  store = diskStore(path.join(dataDir, 'fichiers'), secret);
  host = process.env.HOST || '127.0.0.1';
  process.env.STUDIO_ORIGINES = process.env.STUDIO_ORIGINES || '.ts.net';
  process.env.WHISPER_MODEL_DIR = process.env.WHISPER_MODEL_DIR || path.join(dataDir, 'modeles');
  const bye = () => { try { db.flush(); } catch (e) { /* rien */ } process.exit(0); };
  process.on('SIGINT', bye); process.on('SIGTERM', bye);
  console.log(`Données du studio : ${dataDir}`);
}

const app = createApp({ auth, db, store });
app.listen(port, host, () => {
  console.log(`Studio PT Board démarré (port ${port}).`);
  if (!bucketName) adresseTailscale();
});
// Boîte à scripts de Claude : au démarrage puis toutes les 15 minutes (et à chaque ouverture de l'onglet Scripts).
function relever() {
  syncInbox({ db, store }).then(r => { if (r.ajoutes) console.log(`Scripts de Claude ajoutés (${r.ajoutes}) : ${r.titres.join(' · ')}`); })
    .catch(e => console.log(`Boîte à scripts indisponible pour l'instant (${e.message}).`));
}
if (!process.env.STUDIO_BOITE_OFF) { setTimeout(relever, 3000); setInterval(relever, 15 * 60 * 1000).unref(); }
createWorker({ db, store, transcribe, fontsDir: path.join(__dirname, '..', 'fonts'), logo: path.join(__dirname, '..', 'public', 'logo.png') }).start();

// Affiche l'adresse à ouvrir sur l'iPhone (nom Tailscale de ce PC).
function adresseTailscale() {
  const bin = process.env.TAILSCALE_BIN || (process.platform === 'win32' ? 'C:\\Program Files\\Tailscale\\tailscale.exe' : 'tailscale');
  execFile(bin, ['status', '--json'], { windowsHide: true, timeout: 8000 }, (err, out) => {
    if (err) { console.log(`Sur ce PC : http://localhost:${port}/admin/studio  (Tailscale introuvable pour l'iPhone)`); return; }
    try {
      const name = String(JSON.parse(out).Self.DNSName || '').replace(/\.$/, '');
      console.log(`\n  Adresse du studio (PC et iPhone) : https://${name}/admin/studio\n  Laissez cette fenêtre ouverte. Fermez-la pour arrêter le studio.\n`);
    } catch (e) { console.log(`Sur ce PC : http://localhost:${port}/admin/studio`); }
  });
}
