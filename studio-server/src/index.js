'use strict';
// Avvio su Cloud Run: credenziali dell'account di servizio (nessuna chiave nel codice).
const admin = require('firebase-admin');
const { createApp } = require('./app');

admin.initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID || 'ptboard-1' });
const app = createApp({ auth: admin.auth() });
const port = Number(process.env.PORT) || 8080;
app.listen(port, () => console.log(`Studio PT Board sur le port ${port}`));
