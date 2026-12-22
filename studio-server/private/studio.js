'use strict';
(function () {
  var $ = function (id) { return document.getElementById(id); };

  // Appel API: le cookie de session part tout seul. 401 = session expirée -> retour au login.
  async function api(path, opts) {
    var res = await fetch('/api' + path, Object.assign({ credentials: 'same-origin', headers: { Accept: 'application/json' } }, opts || {}));
    if (res.status === 401) { location.replace('/login'); throw new Error('session'); }
    if (!res.ok) throw new Error('http_' + res.status);
    return res.json();
  }

  // Onglets (le dernier ouvert est mémorisé sur cet appareil)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  function openTab(name) {
    tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === name)); });
    document.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== name; });
    try { localStorage.setItem('studio_tab', name); } catch (e) {}
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { openTab(b.dataset.tab); }); });
  try { var t = localStorage.getItem('studio_tab'); if (t && tabs.some(function (b) { return b.dataset.tab === t; })) openTab(t); } catch (e) {}

  $('logoutBtn').addEventListener('click', async function () {
    try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json' } }); } catch (e) {}
    location.replace('/login');
  });

  api('/me').then(function (me) {
    $('who').textContent = me.email || '';
    $('accessOk').hidden = false;
  }).catch(function () {});
})();
