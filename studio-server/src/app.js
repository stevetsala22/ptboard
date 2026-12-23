'use strict';
const path = require('path');
const express = require('express');
const { SESSION_COOKIE, SESSION_DAYS, LOGIN_MAX_AGE_S, isAdmin, requireAdmin } = require('./auth');
const { createApi } = require('./api');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');   // solo la pagina di login
const PRIVATE_DIR = path.join(__dirname, '..', 'private'); // studio: servito solo all'admin
const MEDIA_DIR = path.join(__dirname, 'media');             // cuts.js / subtitles.js anche per la pagina

// Intestazioni di sicurezza comuni. Gli script sono file separati (niente inline) per una CSP stretta.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.gstatic.com https://apis.google.com",
  "style-src 'self'",
  "img-src 'self' data: blob: https://*.googleusercontent.com https://storage.googleapis.com",
  "media-src 'self' blob: https://storage.googleapis.com",
  "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com",
  "frame-src https://ptboard-1.firebaseapp.com https://accounts.google.com https://apis.google.com",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

function securityHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy': CSP,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
    'Strict-Transport-Security': 'max-age=31536000',
    'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=()',
  });
  next();
}

// Le richieste che modificano qualcosa devono venire da questa stessa origine (anti-CSRF, oltre a SameSite=Strict).
function sameOrigin(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  const origin = req.headers.origin;
  if (!origin) return next(); // i form same-origin di Safari possono non mandarlo; il cookie e' SameSite=Strict
  let host;
  try { host = new URL(origin).host; } catch { return res.status(403).json({ error: 'origine' }); }
  // Derrière Tailscale (mode PC) le nom public peut arriver dans X-Forwarded-Host.
  const ok = [req.headers.host, req.headers['x-forwarded-host']].filter(Boolean).some(h => String(h).split(',')[0].trim() === host)
    // Mode PC : adresse Tailscale (*.ts.net), joignable seulement par vos appareils (STUDIO_ORIGINES=.ts.net).
    || String(process.env.STUDIO_ORIGINES || '').split(',').filter(Boolean).some(suf => host.endsWith(suf.trim()));
  if (!ok) return res.status(403).json({ error: 'origine' });
  next();
}

function sessionCookie(value, maxAgeS) {
  return `${SESSION_COOKIE}=${encodeURIComponent(value)}; Max-Age=${maxAgeS}; Path=/; HttpOnly; Secure; SameSite=Strict`;
}

function createApp({ auth, db, store, syncScripts }) {
  if (!auth) throw new Error('auth mancante');
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(securityHeaders);
  app.use(sameOrigin);

  const adminPage = requireAdmin(auth, 'page');
  const adminApi = requireAdmin(auth, 'api');

  app.get('/healthz', (req, res) => res.type('text').send('ok'));

  // Mode PC : vidéos servies par lien signé (15 min), vérifié par le stockage lui-même.
  if (store && store.handler) app.use('/fichiers', (req, res) => store.handler(req, res));

  // ---- Pubblico: solo la pagina di login e i suoi file ----
  app.use('/static', express.static(PUBLIC_DIR, { index: false, maxAge: 0 }));
  app.get('/login', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'login.html')));

  // Login: il browser manda l'ID token Firebase, il server crea un cookie di sessione SOLO per l'admin.
  app.post('/api/session', express.json({ limit: '20kb' }), async (req, res) => {
    const idToken = req.body && req.body.idToken;
    if (typeof idToken !== 'string' || idToken.length > 8000) return res.status(400).json({ error: 'token_manquant' });
    let decoded;
    try { decoded = await auth.verifyIdToken(idToken, true); }
    catch { return res.status(401).json({ error: 'token_invalide' }); }
    if (!decoded.auth_time || Date.now() / 1000 - decoded.auth_time > LOGIN_MAX_AGE_S) {
      return res.status(401).json({ error: 'connexion_trop_ancienne' });
    }
    if (!isAdmin(decoded)) return res.status(403).json({ error: 'reserve_admin' });
    const expiresIn = SESSION_DAYS * 24 * 3600 * 1000;
    let cookie;
    try { cookie = await auth.createSessionCookie(idToken, { expiresIn }); }
    catch { return res.status(500).json({ error: 'session_impossible' }); }
    res.set('Set-Cookie', sessionCookie(cookie, expiresIn / 1000));
    res.json({ ok: true });
  });

  app.post('/api/logout', (req, res) => {
    res.set('Set-Cookie', sessionCookie('', 0));
    if ((req.headers.accept || '').includes('application/json')) return res.json({ ok: true });
    res.redirect(303, '/login');
  });

  // ---- Studio: pagina e file serviti solo dopo il controllo admin ----
  app.get('/', (req, res) => res.redirect(302, '/admin/studio'));
  app.get('/admin/studio', adminPage, (req, res) => res.sendFile(path.join(PRIVATE_DIR, 'studio.html')));
  app.get('/admin/studio/prompteur', adminPage, (req, res) => res.sendFile(path.join(PRIVATE_DIR, 'prompteur.html')));
  app.use('/admin/studio/assets', adminPage, express.static(PRIVATE_DIR, { index: false, maxAge: 0 }));
  for (const f of ['cuts.js', 'subtitles.js']) app.get('/admin/studio/lib/' + f, adminPage, (req, res) => res.type('js').sendFile(path.join(MEDIA_DIR, f)));

  // ---- API: tutte protette ----
  const api = express.Router();
  api.use(adminApi);
  api.get('/me', (req, res) => res.json({ email: req.user.email, admin: true }));
  if (db) api.use(createApi({ db, store, syncScripts })); // scripts, prises, musiques, montages: tutto protetto
  app.use('/api', api);

  app.use((req, res) => res.status(404).type('text').send('Introuvable'));
  return app;
}

module.exports = { createApp };
