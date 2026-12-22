'use strict';
// Controllo admin lato server: OGNI pagina e OGNI rotta /api del studio passano da qui.
// Admin = custom claim admin:true, oppure email verificata presente in ADMIN_EMAILS.
// Stesso admin di PT Board (ADMIN_EMAIL in index.html e nelle regole Firestore).

const SESSION_COOKIE = '__session';
const SESSION_DAYS = 14;
const LOGIN_MAX_AGE_S = 5 * 60; // il login deve essere recente per creare la sessione

function adminEmails() {
  return (process.env.ADMIN_EMAILS || 'stevetsala22@gmail.com')
    .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
}

function isAdmin(token) {
  if (!token || typeof token !== 'object') return false;
  if (token.admin === true) return true;
  return token.email_verified === true && typeof token.email === 'string'
    && adminEmails().includes(token.email.toLowerCase());
}

function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) {
      try { return decodeURIComponent(part.slice(i + 1).trim()); } catch { return ''; }
    }
  }
  return '';
}

// Verifica il cookie di sessione (pagine e API) o un ID token "Authorization: Bearer" (API).
// checkRevoked=true: una sessione revocata o un account disattivato non passano.
async function identify(auth, req) {
  const cookie = readCookie(req, SESSION_COOKIE);
  if (cookie) {
    try { return await auth.verifySessionCookie(cookie, true); } catch { /* sessione non valida */ }
  }
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) {
    try { return await auth.verifyIdToken(h.slice(7), true); } catch { /* token non valido */ }
  }
  return null;
}

// kind: 'page' (redirect al login / pagina 403) oppure 'api' (JSON 401 / 403).
function requireAdmin(auth, kind) {
  return async (req, res, next) => {
    const user = await identify(auth, req);
    if (!user) {
      if (kind === 'page') return res.redirect(302, '/login');
      return res.status(401).json({ error: 'non_connecte' });
    }
    if (!isAdmin(user)) {
      if (kind === 'page') return res.status(403).type('html').send(PAGE_403);
      return res.status(403).json({ error: 'reserve_admin' });
    }
    req.user = { uid: user.uid, email: user.email };
    next();
  };
}

const PAGE_403 = `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Accès refusé</title>
<link rel="stylesheet" href="/static/studio.css"></head>
<body class="center"><main class="card"><h1>Accès refusé</h1>
<p>Le studio vidéo est réservé à l'administrateur de PT Board.</p>
<form method="post" action="/api/logout"><button type="submit">Changer de compte</button></form>
</main></body></html>`;

module.exports = { SESSION_COOKIE, SESSION_DAYS, LOGIN_MAX_AGE_S, isAdmin, readCookie, identify, requireAdmin };
