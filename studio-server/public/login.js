'use strict';
// Login Google (stesso progetto Firebase di PT Board). Il token va al server, che crea
// il cookie di sessione solo per l'admin. Firebase non tiene la sessione nel browser.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var msg = function (t) { $('msg').textContent = t || ''; };
  firebase.initializeApp({
    apiKey: 'AIzaSyC2cyMakGET5yBCCVgrnn6H_3Skn7g39hc',
    authDomain: 'ptboard-1.firebaseapp.com',
    projectId: 'ptboard-1',
    appId: '1:223801010947:web:9c3f887243609bcdad9736'
  });
  var auth = firebase.auth();
  auth.setPersistence(firebase.auth.Auth.Persistence.NONE).catch(function () {});

  $('googleBtn').addEventListener('click', async function () {
    var btn = this;
    btn.disabled = true; msg('Connexion…');
    try {
      var provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      var r = await auth.signInWithPopup(provider);
      var idToken = await r.user.getIdToken();
      var res = await fetch('/api/session', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: idToken })
      });
      await auth.signOut();
      if (res.ok) { location.replace('/admin/studio'); return; }
      msg(res.status === 403 ? "Ce compte n'est pas administrateur. Choisissez le compte admin de PT Board."
        : 'Connexion refusée par le serveur. Réessayez.');
    } catch (e) {
      var c = e && e.code;
      msg(c === 'auth/popup-blocked' ? 'La fenêtre Google a été bloquée. Autorisez les fenêtres pour ce site, puis réessayez.'
        : c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request' ? ''
        : c === 'auth/unauthorized-domain' ? "Ce domaine n'est pas autorisé dans Firebase (Authentication › Paramètres › Domaines autorisés)."
        : 'Connexion impossible. Vérifiez votre réseau et réessayez.');
    } finally { btn.disabled = false; }
  });
})();
