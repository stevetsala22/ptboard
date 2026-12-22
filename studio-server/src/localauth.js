'use strict';
// Mode PC : connexion sans clé Google.
// 1) L'ID token Google/Firebase est vérifié avec les clés publiques de Google (firebase-admin, sans
//    compte de service). 2) Le serveur crée lui-même un cookie de session signé (HMAC, secret local).
// Le contrôle admin (email vérifié ou rôle admin) reste celui de auth.js, identique au mode Cloud.
const crypto = require('crypto');

function createLocalAuth({ verifyIdToken, secret }) {
  if (!secret || secret.length < 32) throw new Error('secret trop court');
  const sign = s => crypto.createHmac('sha256', secret).update(s).digest('base64url');
  return {
    // Sans compte de service, impossible de vérifier la révocation : le second argument est ignoré.
    verifyIdToken: token => verifyIdToken(token),
    async createSessionCookie(idToken, { expiresIn }) {
      const d = await verifyIdToken(idToken);
      const payload = Buffer.from(JSON.stringify({
        uid: d.uid, email: d.email, email_verified: d.email_verified === true, admin: d.admin === true, exp: Date.now() + expiresIn,
      })).toString('base64url');
      return payload + '.' + sign(payload);
    },
    async verifySessionCookie(cookie) {
      const [payload, sig] = String(cookie || '').split('.');
      if (!payload || !sig) throw new Error('cookie');
      const want = Buffer.from(sign(payload)), got = Buffer.from(sig);
      if (want.length !== got.length || !crypto.timingSafeEqual(want, got)) throw new Error('signature');
      const d = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (!(d.exp > Date.now())) throw new Error('expire');
      return d;
    },
  };
}

module.exports = { createLocalAuth };
