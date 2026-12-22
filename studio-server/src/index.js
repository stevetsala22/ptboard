'use strict';
// Avvio su Cloud Run: credenziali dell'account di servizio (nessuna chiave nel codice).
const path = require('path');
const admin = require('firebase-admin');
const { createApp } = require('./app');
const { firestoreDb } = require('./db');
const { gcsStore } = require('./store');
const { createWorker } = require('./worker');
const { transcribe } = require('./media/transcribe');

const projectId = process.env.FIREBASE_PROJECT_ID || 'ptboard-1';
const bucketName = process.env.STUDIO_BUCKET;
if (!bucketName) console.warn('STUDIO_BUCKET manquant : prises et montages indisponibles');
admin.initializeApp({ projectId });

const db = firestoreDb(admin.firestore());
const store = bucketName ? gcsStore(admin.storage().bucket(bucketName)) : null;
const app = createApp({ auth: admin.auth(), db, store });
const port = Number(process.env.PORT) || 8080;
app.listen(port, () => console.log(`Studio PT Board sur le port ${port}`));

if (store) {
  createWorker({ db, store, transcribe, fontsDir: path.join(__dirname, '..', 'fonts'), logo: path.join(__dirname, '..', 'public', 'logo.png') }).start();
}
