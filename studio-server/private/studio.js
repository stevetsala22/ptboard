'use strict';
// Studio vidéo (admin) : scripts, prises, éditeur de montage, file des montages, réglages.
// JavaScript simple, sans framework (comme share.html et atleta.html). Aucun HTML injecté :
// tout est construit avec h(), et la CSP du studio interdit les scripts et styles en ligne.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var view = $('view');

  // ---------- Outils ----------
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'selected' || k === 'disabled' || k === 'readOnly' || k === 'hidden') el[k] = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) c.forEach(function (x) { add(el, x); });
    else el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  function toast(msg, ms) {
    var t = $('toast'); t.textContent = msg; t.style.display = 'block';
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.style.display = 'none'; }, ms || 3500);
  }
  async function api(path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', credentials: 'same-origin', headers: { Accept: 'application/json' } };
    if (opts.body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    var r = await fetch('/api' + path, init);
    if (r.status === 401) { location.replace('/login'); throw new Error('session'); }
    var d = null; try { d = await r.json(); } catch (e) {}
    if (!r.ok) throw Object.assign(new Error((d && d.error) || ('http_' + r.status)), { status: r.status });
    return d;
  }
  function copy(text, what) {
    var done = function () { toast((what || 'Texte') + ' copié.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    else fallback();
    function fallback() { var ta = h('textarea', { value: text }); document.body.append(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Copie impossible : sélectionnez le texte à la main.'); } ta.remove(); }
  }
  function fmtDate(ts) { try { return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function fmtS(s) { s = Math.max(0, s || 0); return s < 60 ? s.toFixed(1).replace('.', ',') + ' s' : Math.floor(s / 60) + ' min ' + String(Math.round(s % 60)).padStart(2, '0'); }
  function fmtMo(b) { return (b / 1e6).toFixed(1).replace('.', ',') + ' Mo'; }
  var STATUT = { brouillon: 'Brouillon', filme: 'Filmé', publie: 'Publié' };
  var JOB = { en_attente: 'En attente', en_cours: 'En cours', termine: 'Terminé', erreur: 'Erreur' };
  var ERR = {
    reponse_illisible: "Réponse illisible : collez la réponse complète de Claude (l'objet JSON).", format_video: 'Format vidéo non pris en charge (MP4, MOV ou WebM).',
    taille: 'Fichier trop gros (3 Go maximum).', stockage_non_configure: "Le stockage n'est pas encore configuré sur le serveur (STUDIO_BUCKET).",
    format_audio: 'Format audio non pris en charge (MP3, WAV, M4A, AAC, OGG).', trop_gros: 'Fichier trop gros.', aucun_segment: 'Tout est coupé : gardez au moins un passage.',
  };
  function errMsg(e) { return ERR[e && e.message] || 'Une erreur est survenue. Réessayez.'; }
  function modal(content) {
    $('modalBody').replaceChildren(content); $('modal').hidden = false;
  }
  function closeModal() { $('modal').hidden = true; $('modalBody').querySelectorAll('video,audio').forEach(function (v) { v.pause(); }); $('modalBody').replaceChildren(); }
  $('modalX').addEventListener('click', closeModal);
  $('modal').addEventListener('click', function (e) { if (e.target === $('modal')) closeModal(); });
  function field(label, input, hint) { return h('label', { class: 'f' }, h('span', { text: label }), input, hint ? h('span', { class: 'hint', text: hint }) : null); }
  function options(map, cur) { return Object.keys(map).map(function (k) { return h('option', { value: k, selected: k === cur, text: map[k] }); }); }

  // ---------- Navigation (dans l'adresse : #scripts, #script=ID, #nouveau, #prises, #monter=ID, #montages, #reglages) ----------
  var timers = [];
  function clearTimers() { timers.forEach(clearInterval); timers = []; }
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  tabs.forEach(function (b) { b.addEventListener('click', function () { location.hash = b.dataset.tab; }); });
  function setTab(name) { tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === name)); }); }
  async function route() {
    clearTimers(); closeModal();
    var hsh = decodeURIComponent(location.hash.slice(1)) || 'scripts';
    var key = hsh.split('=')[0], arg = hsh.split('=')[1];
    var tab = { script: 'scripts', nouveau: 'scripts', monter: 'prises' }[key] || key;
    setTab(tab);
    view.replaceChildren(h('p', { class: 'empty', text: 'Chargement…' }));
    try {
      if (key === 'scripts') await viewScripts();
      else if (key === 'nouveau') await viewNouveau();
      else if (key === 'script') await viewScript(arg);
      else if (key === 'prises') await viewPrises();
      else if (key === 'monter') await viewMonter(arg);
      else if (key === 'montages') await viewMontages();
      else if (key === 'reglages') await viewReglages();
      else location.hash = 'scripts';
    } catch (e) {
      if (e.message === 'session') return;
      view.replaceChildren(h('div', { class: 'panel' }, h('p', { text: e.status === 404 ? 'Élément introuvable.' : errMsg(e) }), h('a', { class: 'btn', href: '#scripts', text: 'Retour' })));
    }
  }
  addEventListener('hashchange', route);

  var cache = {};
  async function settings() { if (!cache.settings) cache.settings = await api('/reglages'); return cache.settings; }

  // ======================= SCRIPTS =======================
  async function viewScripts() {
    // Scripts déposés par Claude dans la boîte (GitHub) : ajoutés ici comme brouillons.
    var boite = await api('/scripts/boite', { method: 'POST' }).catch(function () { return null; });
    if (boite && boite.ajoutes) toast(boite.ajoutes === 1 ? 'Nouveau script de Claude : « ' + boite.titres[0] + ' »' : boite.ajoutes + ' nouveaux scripts de Claude ajoutés.', 5000);
    var list = await api('/scripts');
    var box = h('div', { class: 'list' });
    if (!list.length) box.append(h('p', { class: 'empty', text: 'Aucun script pour le moment. Commencez par « Nouveau script ».' }));
    list.forEach(function (s) {
      var sc = s.script || {};
      box.append(h('div', { class: 'item click', tabindex: '0', role: 'button', onclick: function () { location.hash = 'script=' + s.id; }, onkeydown: function (e) { if (e.key === 'Enter') location.hash = 'script=' + s.id; } },
        h('div', { class: 't', text: sc.titre || sc.accroche || 'Script' }),
        h('div', { class: 'meta' }, h('span', { class: 'chip ' + s.statut, text: STATUT[s.statut] || s.statut }),
          s.source === 'claude' ? h('span', { class: 'chip claude', text: 'De Claude' }) : null,
          h('span', { text: (s.brief && s.brief.theme) || '' }), h('span', { text: ((s.brief && s.brief.duree) || '?') + ' s visées' }), h('span', { text: fmtDate(s.updatedAt) }))));
    });
    view.replaceChildren(h('section', { class: 'panel' },
      h('div', { class: 'head' }, h('h2', { text: 'Scripts' }), h('a', { class: 'btn primary', href: '#nouveau', text: '＋ Nouveau script' })), box));
  }

  // Étapes communes : consigne à copier dans claude.ai, puis réponse à coller.
  function consigneBox(consigne, onSave, saveLabel) {
    var rep = h('textarea', { class: 'code', placeholder: 'Collez ici la réponse complète de Claude…' });
    var btn = h('button', { class: 'primary', type: 'button', text: saveLabel, onclick: async function () {
      if (!rep.value.trim()) return toast('Collez d\'abord la réponse de Claude.');
      btn.disabled = true;
      try { await onSave(rep.value); } catch (e) { toast(errMsg(e), 5000); } finally { btn.disabled = false; }
    } });
    return h('div', { class: 'steps' },
      h('div', { class: 'stack' }, h('b', { text: '1. Copiez la consigne et collez-la dans claude.ai' }),
        h('textarea', { class: 'code', readOnly: true, value: consigne }),
        h('div', { class: 'row-btns' }, h('button', { type: 'button', text: 'Copier la consigne', onclick: function () { copy(consigne, 'Consigne'); } }),
          h('a', { class: 'btn', href: 'https://claude.ai/new', target: '_blank', rel: 'noopener', text: 'Ouvrir claude.ai ↗' }))),
      h('div', { class: 'stack' }, h('b', { text: '2. Collez la réponse de Claude' }), rep, h('div', { class: 'row-btns' }, btn)));
  }

  async function viewNouveau() {
    var f = {
      theme: h('input', { list: 'themes', value: 'musculation' }),
      sujet: h('input', { placeholder: 'Ex. : faut-il s\'étirer avant le sport ?' }),
      ton: h('select', null, options({ educatif: 'Éducatif', ludique: 'Ludique', motivant: 'Motivant', mythe: 'Mythe ou réalité', quiz: 'Quiz' }, 'educatif')),
      duree: h('select', null, options({ 15: '15 s', 30: '30 s', 60: '60 s', 90: '90 s' }, '30')),
      langue: h('select', null, options({ fr: 'Français', it: 'Italien', en: 'Anglais' }, 'fr')),
      public: h('select', null, options({ debutant: 'Débutants', confirme: 'Confirmés', coachs: 'Coachs' }, 'debutant')),
    };
    var themes = h('datalist', { id: 'themes' }, ['sport', 'anatomie', 'musculation', 'course à pied', 'nutrition sportive', 'récupération', 'blessures', 'préparation physique', 'mobilité'].map(function (t) { return h('option', { value: t }); }));
    var out = h('div');
    var brief = function () { return { theme: f.theme.value, sujet: f.sujet.value, ton: f.ton.value, duree: Number(f.duree.value), langue: f.langue.value, public: f.public.value }; };
    var go = h('button', { class: 'primary', type: 'button', text: 'Préparer la consigne', onclick: async function () {
      if (!f.sujet.value.trim()) { f.sujet.focus(); return toast('Indiquez le sujet précis.'); }
      var c = await api('/scripts/consigne', { method: 'POST', body: { brief: brief() } });
      out.replaceChildren(h('div', { class: 'panel' }, consigneBox(c.consigne, async function (rep) {
        var s = await api('/scripts', { method: 'POST', body: { brief: brief(), reponse: rep } });
        toast('Script enregistré.'); location.hash = 'script=' + s.id;
      }, 'Enregistrer le script')));
      out.scrollIntoView({ behavior: 'smooth' });
    } });
    view.replaceChildren(h('section', { class: 'panel' },
      h('div', { class: 'head' }, h('h2', { text: 'Nouveau script' }), h('a', { class: 'btn', href: '#scripts', text: 'Retour' })),
      h('p', { class: 'hint', text: "Option gratuite : le studio prépare une consigne complète (avec la description de PT Board et votre appel à l'action), vous la collez dans claude.ai, puis vous collez sa réponse ici." }),
      themes,
      h('div', { class: 'grid2' }, field('Thème', f.theme), field('Sujet précis', f.sujet), field('Ton', f.ton), field('Durée visée', f.duree), field('Langue', f.langue), field('Public', f.public)),
      h('div', { class: 'row-btns' }, go)), out);
  }

  async function viewScript(id) {
    var s = await api('/scripts/' + encodeURIComponent(id));
    var sc = s.script;
    var f = {
      accroche: h('input', { value: sc.accroche }),
      phrases: h('textarea', { value: (sc.phrases || []).join('\n') }),
      cta: h('input', { value: sc.cta }),
      titre: h('input', { value: sc.titre }),
      description: h('textarea', { value: sc.description }),
      hashtags: h('input', { value: (sc.hashtags || []).join(' ') }),
      ecran: h('textarea', { value: (sc.textesEcran || []).map(function (t) { return t.texte + ' | ' + t.phrase; }).join('\n') }),
      statut: h('select', null, options(STATUT, s.statut)),
    };
    f.phrases.rows = 8; f.ecran.rows = 3;
    var stat = h('p', { class: 'stat' });
    function current() {
      return { accroche: f.accroche.value, phrases: f.phrases.value.split('\n'), cta: f.cta.value, titre: f.titre.value, description: f.description.value,
        hashtags: f.hashtags.value.split(/[\s,]+/), illustrations: sc.illustrations || [],
        textesEcran: f.ecran.value.split('\n').map(function (l) { var p = l.split('|'); return { texte: p[0], phrase: parseInt(p[1], 10) || 0 }; }) };
    }
    function updStat() {
      var c = current(); var mots = [c.accroche].concat(c.phrases, [c.cta]).join(' ').split(/\s+/).filter(Boolean).length;
      var sec = Math.round(mots / 2.5); var vise = (s.brief && s.brief.duree) || 30;
      stat.replaceChildren(h('b', { text: mots + ' mots' }), ' · environ ', h('b', { text: sec + ' s' }), ' à l\'oral (visé : ' + vise + ' s) ',
        Math.abs(sec - vise) > vise * 0.2 ? h('span', { class: 'warn', text: sec > vise ? '· trop long' : '· un peu court' }) : h('span', { class: 'good', text: '· ✓' }));
    }
    ['accroche', 'phrases', 'cta'].forEach(function (k) { f[k].addEventListener('input', updStat); }); updStat();
    async function save(silent) {
      var r = await api('/scripts/' + id, { method: 'PUT', body: { script: current(), statut: f.statut.value } });
      if (!silent) toast('Script enregistré.'); return r;
    }
    var variantOut = h('div');
    function variant(action, label) {
      return h('button', { type: 'button', text: label, onclick: async function () {
        await save(true);
        var c = await api('/scripts/consigne', { method: 'POST', body: { scriptId: id, action: action } });
        variantOut.replaceChildren(h('div', { class: 'panel' }, h('h2', { text: label }), consigneBox(c.consigne, async function (rep) {
          await api('/scripts/' + id, { method: 'PUT', body: { reponse: rep } }); toast('Nouvelle version enregistrée.'); route();
        }, 'Remplacer le script')));
        variantOut.scrollIntoView({ behavior: 'smooth' });
      } });
    }
    view.replaceChildren(
      h('section', { class: 'panel stack' },
        h('div', { class: 'head' }, h('h2', { text: sc.titre || 'Script' }), h('a', { class: 'btn', href: '#scripts', text: 'Retour' })),
        h('div', { class: 'row-btns' }, field('Statut', f.statut), h('a', { class: 'btn primary', href: '/admin/studio/prompteur?script=' + encodeURIComponent(id), text: '🎬 Filmer avec le téléprompteur' })),
        field('Accroche (3 premières secondes)', f.accroche),
        field('Phrases (une par ligne, comme au téléprompteur)', f.phrases),
        field("Appel à l'action final", f.cta), stat,
        h('div', { class: 'row-btns' }, h('button', { class: 'primary', type: 'button', text: 'Enregistrer', onclick: function () { save().catch(function (e) { toast(errMsg(e)); }); } }),
          s.versionPrecedente ? h('button', { type: 'button', text: '↶ Version précédente', onclick: async function () {
            if (!confirm('Revenir à la version précédente du script ?')) return;
            await api('/scripts/' + id, { method: 'PUT', body: { script: s.versionPrecedente } }); toast('Version précédente rétablie.'); route();
          } }) : null)),
      h('section', { class: 'panel stack' }, h('h2', { text: 'Variantes avec Claude' }),
        h('p', { class: 'hint', text: 'Chaque bouton prépare une consigne avec le script actuel. Collez-la dans claude.ai, puis collez la réponse.' }),
        h('div', { class: 'row-btns' }, variant('regenerer', 'Régénérer'), variant('court', 'Plus court'), variant('drole', 'Plus drôle'), variant('simple', 'Plus simple'))),
      variantOut,
      h('section', { class: 'panel stack' }, h('h2', { text: 'Publication TikTok' }),
        field('Titre', f.titre), field('Description', f.description), field('Hashtags', f.hashtags),
        h('div', { class: 'row-btns' },
          h('button', { type: 'button', class: 'small', text: 'Copier le titre', onclick: function () { copy(f.titre.value, 'Titre'); } }),
          h('button', { type: 'button', class: 'small', text: 'Copier description + hashtags', onclick: function () { copy(f.description.value + '\n\n' + f.hashtags.value, 'Description'); } })),
        field("Textes à l'écran (texte | numéro de phrase)", f.ecran, 'Repris automatiquement dans le montage.'),
        (sc.illustrations || []).length ? h('details', { class: 'box' }, h('summary', { text: "Idées d'illustrations" }), h('ul', null, sc.illustrations.map(function (x) { return h('li', { text: x }); }))) : null,
        h('div', { class: 'row-btns' }, h('button', { class: 'primary', type: 'button', text: 'Enregistrer', onclick: function () { save().catch(function (e) { toast(errMsg(e)); }); } }),
          h('button', { class: 'danger', type: 'button', text: 'Supprimer le script', onclick: async function () {
            if (!confirm('Supprimer définitivement ce script ?')) return;
            await api('/scripts/' + id, { method: 'DELETE' }); toast('Script supprimé.'); location.hash = 'scripts';
          } }))));
  }

  // ======================= PRISES =======================
  async function viewPrises() {
    var list = await api('/prises');
    var scripts = await api('/scripts').catch(function () { return []; });
    var names = {}; scripts.forEach(function (s) { names[s.id] = (s.script && (s.script.titre || s.script.accroche)) || 'Script'; });
    var uploads = h('div', { class: 'list' });
    var file = h('input', { type: 'file', accept: 'video/mp4,video/quicktime,video/webm,video/*', hidden: true, onchange: function () { Array.prototype.forEach.call(file.files, importFile); file.value = ''; } });
    function importFile(fl) {
      var bar = h('i'); var label = h('span', { text: fl.name + ' · 0 %' });
      var row = h('div', { class: 'item' }, label, h('div', { class: 'pbar' }, bar));
      uploads.prepend(row);
      StudioUpload.send(fl, { nom: fl.name, source: 'import', onProgress: function (p) { bar.style.width = Math.round(p * 100) + '%'; label.textContent = fl.name + ' · ' + Math.round(p * 100) + ' %'; } })
        .then(function () { toast('Vidéo importée. Analyse en cours…'); route(); })
        .catch(function (e) { label.textContent = fl.name + ' · échec : ' + errMsg(e); });
    }
    var box = h('div', { class: 'list' });
    if (!list.length) box.append(h('p', { class: 'empty', text: 'Aucune prise. Filmez avec le téléprompteur ou importez une vidéo.' }));
    list.forEach(function (t) {
      var an = t.statut === 'envoi' ? h('span', { class: 'chip en_cours', text: 'Envoi ' + Math.round((t.recu / t.taille) * 100) + ' % (interrompu ?)' })
        : t.analyse === 'termine' ? h('span', { class: 'chip termine', text: 'Analysée' })
        : t.analyse === 'erreur' ? h('span', { class: 'chip erreur', text: "Échec de l'analyse" })
        : h('span', { class: 'chip en_cours', text: 'Analyse ' + (t.analyse === 'en_cours' ? 'en cours' : 'en attente') + '…' });
      var ready = t.statut === 'prete';
      box.append(h('div', { class: 'item' },
        h('div', { class: 't', text: t.nom }),
        h('div', { class: 'meta' }, an, h('span', { text: fmtDate(t.createdAt) }), h('span', { text: fmtMo(t.taille) }),
          t.duree ? h('span', { text: fmtS(t.duree) }) : null, t.largeur ? h('span', { text: t.largeur + '×' + t.hauteur }) : null,
          t.scriptId && names[t.scriptId] ? h('span', { text: '📝 ' + names[t.scriptId] }) : null, h('span', { text: t.source === 'import' ? 'Importée' : 'Téléprompteur' })),
        h('div', { class: 'row-btns' },
          ready && t.analyse === 'termine' ? h('a', { class: 'btn small primary', href: '#monter=' + t.id, text: '✂️ Monter' }) : null,
          ready ? h('button', { class: 'small', type: 'button', text: '▶ Voir', onclick: function () { voir('/prises/' + t.id + '/lien', t.nom); } }) : null,
          ready ? h('button', { class: 'small', type: 'button', text: '⬇ Télécharger', onclick: function () { telecharger('/prises/' + t.id + '/lien?telecharger=1'); } }) : null,
          ready && t.analyse === 'erreur' ? h('button', { class: 'small', type: 'button', text: "Relancer l'analyse", onclick: async function () { await api('/prises/' + t.id + '/analyser', { method: 'POST' }); route(); } }) : null,
          h('button', { class: 'small danger', type: 'button', text: '🗑', 'aria-label': 'Supprimer', onclick: async function () {
            if (!confirm('Supprimer définitivement cette prise ?')) return;
            await api('/prises/' + t.id, { method: 'DELETE' }); route();
          } }))));
    });
    view.replaceChildren(h('section', { class: 'panel' },
      h('div', { class: 'head' }, h('h2', { text: 'Prises' }), h('div', { class: 'row-btns' },
        h('a', { class: 'btn', href: '/admin/studio/prompteur', text: '🎬 Filmer' }),
        h('button', { class: 'primary', type: 'button', text: '⬆ Importer une vidéo', onclick: function () { file.click(); } }), file)),
      uploads, box));
    if (list.some(function (t) { return t.statut === 'prete' && (t.analyse === 'en_attente' || t.analyse === 'en_cours'); })) {
      timers.push(setInterval(async function () {
        var l = await api('/prises').catch(function () { return null; });
        if (l && !l.some(function (t) { return t.statut === 'prete' && (t.analyse === 'en_attente' || t.analyse === 'en_cours'); })) route();
      }, 3000));
    }
  }
  async function voir(path, titre) {
    var r = await api(path);
    modal(h('div', { class: 'stack' }, h('b', { text: titre || 'Vidéo' }), h('video', { src: r.url, controls: true, playsinline: true, autoplay: true }),
      h('p', { class: 'hint', text: 'Lien privé, valable ' + r.minutes + ' minutes.' })));
  }
  async function telecharger(path) {
    var r = await api(path); var a = h('a', { href: r.url, download: '' }); document.body.append(a); a.click(); a.remove();
  }

  // ======================= ÉDITEUR DE MONTAGE =======================
  async function viewMonter(takeId) {
    var take = await api('/prises/' + encodeURIComponent(takeId));
    var an = await api('/prises/' + encodeURIComponent(takeId) + '/analyse');
    var st = await settings();
    var scripts = await api('/scripts').catch(function () { return []; });
    var musiques = await api('/musiques').catch(function () { return []; });
    var lien = await api('/prises/' + encodeURIComponent(takeId) + '/lien');
    var script = null;
    async function loadScript(id) { script = id ? await api('/scripts/' + encodeURIComponent(id)).catch(function () { return null; }) : null; }
    await loadScript(take.scriptId);

    var words = an.words || [];
    var opts = { thresholdDb: -40, minSilence: 0.45, padding: 0.12, hesitations: true };
    var off = {}; // coupes désactivées (clé = début)
    var edits = {}; // textes de sous-titres modifiés (clé = instant dans la prise)
    var M = { segments: [], groups: [], cuts: [] };
    var stDef = st.sousTitres || {};
    var style = { couleur: stDef.couleur || '#FFD600', position: stDef.position || 'bas', taille: stDef.taille || 92, majuscules: true, cadrageX: 0.5, modele: 'classique' };

    // --- Vidéo et cadrage 9:16 ---
    var video = h('video', { src: lien.url, controls: true, playsinline: true, preload: 'metadata' });
    var crop = h('div', { class: 'crop' });
    var preview = h('div', { class: 'preview' }, video, crop);
    var landscape = an.width / an.height > 9 / 16 + 0.02;
    function placeCrop() {
      if (!landscape || !video.videoWidth) { crop.style.display = 'none'; return; }
      var W = preview.clientWidth, H = preview.clientHeight, s = Math.min(W / video.videoWidth, H / video.videoHeight);
      var vw = video.videoWidth * s, vh = video.videoHeight * s, cw = Math.min(vw, vh * 9 / 16);
      var left = (W - vw) / 2 + (vw - cw) * style.cadrageX;
      crop.style.display = 'block'; crop.style.left = left + 'px'; crop.style.width = cw + 'px';
      crop.style.top = ((H - vh) / 2) + 'px'; crop.style.bottom = ((H - vh) / 2) + 'px';
    }
    video.addEventListener('loadedmetadata', placeCrop); addEventListener('resize', placeCrop);
    var cadrage = h('input', { type: 'range', min: '0', max: '1', step: '0.01', value: '0.5', oninput: function () { style.cadrageX = Number(cadrage.value); placeCrop(); } });

    // --- Coupes ---
    var canvas = h('canvas', { class: 'timeline', 'aria-label': 'Volume de la prise et coupes (cliquez pour vous déplacer)' });
    var cutsBox = h('div', { class: 'cuts' });
    var summary = h('div', { class: 'sumbar' });
    function key(c) { return c.raison + ':' + c.start.toFixed(2); }
    function recomputeCuts() {
      M.cuts = StudioCuts.proposeCuts(an, opts);
      var enabled = M.cuts.filter(function (c) { return !off[key(c)]; });
      M.segments = StudioCuts.keepSegments(an.duration, enabled, { padding: opts.padding });
      recomputeGroups(); drawTimeline(); renderCuts(); renderSummary();
      if (typeof placeSchemas === 'function' && !schemasEdited) { placeSchemas(); renderSchemas(); }
    }
    function renderSummary() {
      var kept = StudioCuts.totalDuration(M.segments);
      var tot = kept + Number(outro.duree.value || 0);
      summary.replaceChildren(h('span', { class: 'stat' }, 'Prise : ', h('b', { text: fmtS(an.duration) })), h('span', { class: 'stat' }, 'Après coupes : ', h('b', { text: fmtS(kept) })),
        h('span', { class: 'stat' }, 'Vidéo finale : ', h('b', { text: fmtS(tot) })), h('span', { class: 'stat', text: M.cuts.filter(function (c) { return !off[key(c)]; }).length + ' coupe(s)' }));
    }
    function drawTimeline() {
      var dpr = window.devicePixelRatio || 1, W = canvas.clientWidth || 600, H = 90;
      canvas.width = W * dpr; canvas.height = H * dpr;
      var g = canvas.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, W, H);
      var D = an.duration || 1, env = an.envelope || [], step = (an.stepMs || 50) / 1000;
      M.cuts.forEach(function (c) {
        g.fillStyle = off[key(c)] ? 'rgba(148,163,184,.25)' : (c.raison === 'hesitation' ? 'rgba(245,158,11,.45)' : 'rgba(220,38,38,.28)');
        g.fillRect(c.start / D * W, 0, Math.max(1, (c.end - c.start) / D * W), H);
      });
      g.fillStyle = '#2563eb';
      for (var i = 0; i < env.length; i++) {
        var v = Math.max(0, (env[i] + 70) / 70); var bh = v * (H - 10);
        g.fillRect(i * step / D * W, (H - bh) / 2, Math.max(1, step / D * W), bh);
      }
      g.strokeStyle = '#f59e0b'; g.setLineDash([4, 3]); var ty = H / 2 - (opts.thresholdDb + 70) / 70 * (H - 10) / 2;
      g.beginPath(); g.moveTo(0, ty); g.lineTo(W, ty); g.stroke(); g.setLineDash([]);
      var x = (video.currentTime || 0) / D * W; g.fillStyle = '#0f172a'; g.fillRect(x - 1, 0, 2, H);
    }
    canvas.addEventListener('click', function (e) { var r = canvas.getBoundingClientRect(); video.currentTime = (e.clientX - r.left) / r.width * an.duration; drawTimeline(); });
    video.addEventListener('timeupdate', drawTimeline);
    var stopAt = null;
    video.addEventListener('timeupdate', function () { if (stopAt != null && video.currentTime >= stopAt) { video.pause(); stopAt = null; } });
    function ecouter(a, b) { video.currentTime = Math.max(0, a); stopAt = b; video.play().catch(function () {}); }
    function renderCuts() {
      cutsBox.replaceChildren();
      if (!M.cuts.length) cutsBox.append(h('p', { class: 'hint', text: 'Aucune coupe proposée avec ces réglages.' }));
      M.cuts.slice(0, 300).forEach(function (c) {
        var k = key(c), on = !off[k];
        cutsBox.append(h('div', { class: 'cut' + (on ? '' : ' off') },
          h('input', { type: 'checkbox', checked: on, 'aria-label': 'Couper ce passage', onchange: function (e) { if (e.target.checked) delete off[k]; else off[k] = true; recomputeCuts(); } }),
          h('span', { text: (c.raison === 'hesitation' ? '« ' + c.mot + ' » ' : 'Silence ') + fmtS(c.start) + ' → ' + fmtS(c.end) + ' (' + fmtS(c.end - c.start) + ')' }),
          h('button', { class: 'small', type: 'button', text: '▶', 'aria-label': 'Écouter autour', onclick: function () { ecouter(c.start - 1, c.end + 0.8); } })));
      });
    }
    function slider(label, min, max, stepv, val, fmt, onv) {
      var out = h('b', { text: fmt(val) });
      var inp = h('input', { type: 'range', min: String(min), max: String(max), step: String(stepv), value: String(val), oninput: function () { out.textContent = fmt(Number(inp.value)); onv(Number(inp.value)); } });
      return h('label', { class: 'f' }, h('span', null, label + ' : ', out), inp);
    }
    var deb; function later(fn) { clearTimeout(deb); deb = setTimeout(fn, 120); }

    // --- Sous-titres ---
    var groupsBox = h('div', { class: 'groups' });
    function recomputeGroups() {
      var w = StudioCuts.remapWords(words, M.segments);
      M.groups = StudioSubs.groupWords(w).map(function (g) {
        var k = g.words[0].s; return edits[k] != null ? Object.assign(StudioSubs.retextGroup(g, edits[k]), { k: k }) : Object.assign(g, { k: k });
      });
      renderGroups();
    }
    function renderGroups() {
      groupsBox.replaceChildren();
      if (!words.length) {
        groupsBox.append(h('p', { class: 'hint', text: an.erreurTranscription ? 'La transcription a échoué (' + an.erreurTranscription + ').' : "Aucune parole reconnue dans cette prise." }));
        if (script) groupsBox.append(h('button', { type: 'button', text: 'Utiliser le texte du script (horaires approximatifs)', onclick: function () { words = wordsFromScript(); recomputeGroups(); } }));
        return;
      }
      M.groups.forEach(function (g) {
        var inp = h('input', { value: g.words.map(function (x) { return x.w; }).join(' '), onchange: function () { edits[g.k] = inp.value; recomputeGroups(); } });
        groupsBox.append(h('div', { class: 'grp' }, h('span', { text: fmtS(g.start) }), inp,
          h('button', { class: 'small', type: 'button', text: '▶', 'aria-label': 'Écouter', onclick: function () { var a = srcTime(g.start); ecouter(a - 0.2, a + (g.end - g.start) + 0.3); } })));
      });
    }
    function srcTime(t) { var acc = 0; for (var i = 0; i < M.segments.length; i++) { var s = M.segments[i], d = s.end - s.start; if (t <= acc + d) return s.start + (t - acc); acc += d; } return an.duration; }
    function wordsFromScript() {
      var txt = [script.script.accroche].concat(script.script.phrases || [], [script.script.cta]).join(' ').split(/\s+/).filter(Boolean);
      var kept = StudioCuts.totalDuration(M.segments), d = kept / Math.max(1, txt.length);
      return txt.map(function (w, i) { var a = srcTime(i * d), b = srcTime((i + 1) * d - 0.01); return { w: w, start: a, end: Math.max(a + 0.05, b) }; });
    }

    // --- Habillage ---
    var intro = { texte: h('input', { value: ((script && (script.script.titre || script.script.accroche)) || '').toUpperCase().slice(0, 60) }), duree: h('input', { type: 'number', min: '0', max: '4', step: '0.5', value: '1.5' }) };
    var outro = { texte: h('input', { value: (st.saasNom || 'PT Board').toUpperCase() }), sousTexte: h('input', { value: st.cta || '' }), mention: h('input', { value: st.mention || '' }), duree: h('input', { type: 'number', min: '0', max: '5', step: '0.5', value: '2.5', oninput: function () { renderSummary(); } }) };
    var ovBox = h('div', { class: 'stack' });
    var overlays = [];
    function defaultOverlays() {
      overlays = [];
      if (!script) return;
      var sc = script.script, phrases = [sc.accroche].concat(sc.phrases || []);
      var counts = phrases.map(function (p) { return p.split(/\s+/).filter(Boolean).length; });
      var total = counts.reduce(function (a, b) { return a + b; }, 0) + (sc.cta || '').split(/\s+/).filter(Boolean).length;
      var kept = StudioCuts.totalDuration(M.segments);
      var after = 0;
      (sc.textesEcran || []).forEach(function (t) {
        var p = Math.max(0, Math.min(phrases.length - 1, t.phrase || 0)), before = counts.slice(0, p).reduce(function (a, b) { return a + b; }, 0);
        var start = Math.round(before / Math.max(1, total) * kept * 10) / 10;
        var at = t.mot ? findWord(t.mot, after) : null;
        if (at != null) { start = Math.round(at * 10) / 10; after = at + 0.5; }
        overlays.push({ texte: t.texte, start: start, end: Math.round((start + 2.2) * 10) / 10, points: t.points || [] });
      });
    }
    function renderOverlays() {
      ovBox.replaceChildren();
      overlays.forEach(function (o, i) {
        ovBox.append(h('div', { class: 'ov' },
          h('input', { value: o.texte, 'aria-label': 'Texte', oninput: function (e) { o.texte = e.target.value; } }),
          h('input', { type: 'number', step: '0.1', min: '0', value: String(o.start), 'aria-label': 'Début (s)', oninput: function (e) { o.start = Number(e.target.value); } }),
          h('input', { type: 'number', step: '0.1', min: '0', value: String(o.end), 'aria-label': 'Fin (s)', oninput: function (e) { o.end = Number(e.target.value); } }),
          h('button', { class: 'small danger', type: 'button', text: '✕', 'aria-label': 'Retirer', onclick: function () { overlays.splice(i, 1); renderOverlays(); } })));
      });
      ovBox.append(h('div', { class: 'row-btns' }, h('button', { class: 'small', type: 'button', text: '＋ Ajouter un texte', onclick: function () { overlays.push({ texte: 'TEXTE', start: 1, end: 3 }); renderOverlays(); } }),
        h('span', { class: 'hint', text: 'Texte · début · fin (en secondes, dans la vidéo montée)' })));
    }

    // --- Schémas animés (fournis avec le script) ---
    var schemaBox = h('div', { class: 'stack' });
    var schemas = [], schemasEdited = false;
    function norm(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%]+/g, ''); }
    // Instant (vidéo montée) du premier mot qui commence par `mot`, après `after` secondes.
    function findWord(mot, after) {
      var k = norm(String(mot).split(/\s+/)[0]); if (!k) return null;
      for (var i = 0; i < M.groups.length; i++) for (var j = 0; j < M.groups[i].words.length; j++) {
        var w = M.groups[i].words[j]; if (w.start >= (after || 0) && norm(w.w).indexOf(k) === 0) return w.start;
      }
      return null;
    }
    function placeSchemas() {
      schemas = [];
      var list = ((script && script.script.schemas) || []).filter(function (x) { return x.chemin; });
      var kept = StudioCuts.totalDuration(M.segments), after = 0;
      list.forEach(function (x, i) {
        var at = findWord(x.mot, after);
        if (at == null) at = Math.min(kept - x.duree, (i + 1) * kept / (list.length + 1));
        var start = Math.max(after, Math.round(at * 10) / 10);
        schemas.push({ chemin: x.chemin, titre: x.titre || x.mot || 'Schéma', start: start, end: Math.round((start + x.duree) * 10) / 10 });
        after = start + x.duree + 0.3;
      });
    }
    function renderSchemas() {
      schemaBox.replaceChildren();
      if (!schemas.length) { schemaBox.append(h('p', { class: 'hint', text: script ? 'Ce script n\'a pas de schéma animé. Demandez-en à Claude : il les dépose avec le script.' : 'Liez un script pour retrouver ses schémas animés.' })); return; }
      schemas.forEach(function (o, i) {
        schemaBox.append(h('div', { class: 'ov' },
          h('span', { text: o.titre }),
          h('input', { type: 'number', step: '0.1', min: '0', value: String(o.start), 'aria-label': 'Début (s)', oninput: function (e) { var d = o.end - o.start; o.start = Number(e.target.value); o.end = Math.round((o.start + d) * 10) / 10; schemasEdited = true; } }),
          h('input', { type: 'number', step: '0.1', min: '0', value: String(o.end), 'aria-label': 'Fin (s)', oninput: function (e) { o.end = Number(e.target.value); schemasEdited = true; } }),
          h('button', { class: 'small', type: 'button', text: '👁', 'aria-label': 'Voir le schéma', onclick: async function () { var r = await api('/schemas/lien?chemin=' + encodeURIComponent(o.chemin)); window.open(r.url, '_blank', 'noopener'); } }),
          h('button', { class: 'small danger', type: 'button', text: '✕', 'aria-label': 'Retirer', onclick: function () { schemas.splice(i, 1); schemasEdited = true; renderSchemas(); } })));
      });
      schemaBox.append(h('div', { class: 'row-btns' }, h('button', { class: 'small', type: 'button', text: '↺ Replacer automatiquement', onclick: function () { schemasEdited = false; placeSchemas(); renderSchemas(); } }),
        h('span', { class: 'hint', text: 'Placés sur le mot clé que vous dites. Début · fin en secondes dans la vidéo montée.' })));
    }

    // --- Style de montage ---
    var LOOKS = StudioSubs.LOOKS;
    var lookDesc = h('p', { class: 'hint', text: LOOKS.classique.desc });
    var lookSel = h('select', { onchange: function (e) { style.modele = e.target.value; lookDesc.textContent = LOOKS[style.modele].desc; } },
      Object.keys(LOOKS).map(function (k) { return h('option', { value: k, text: LOOKS[k].nom }); }));

    // --- Musique ---
    var musSel = h('select', null, h('option', { value: '', text: 'Sans musique' }), musiques.map(function (m) { return h('option', { value: m.id, text: m.nom }); }));
    var musVol = 0.35;
    var musAudio = h('audio', { controls: true, preload: 'none', hidden: true });
    musSel.addEventListener('change', async function () {
      if (!musSel.value) { musAudio.hidden = true; musAudio.pause(); return; }
      var r = await api('/musiques/' + musSel.value + '/lien'); musAudio.src = r.url; musAudio.hidden = false;
    });

    // --- Script lié ---
    var scriptSel = h('select', null, h('option', { value: '', text: 'Aucun' }), scripts.map(function (s) { return h('option', { value: s.id, selected: s.id === take.scriptId, text: (s.script.titre || s.script.accroche || 'Script').slice(0, 60) }); }));
    scriptSel.addEventListener('change', async function () {
      await api('/prises/' + takeId, { method: 'PATCH', body: { scriptId: scriptSel.value || null } });
      await loadScript(scriptSel.value);
      intro.texte.value = ((script && (script.script.titre || script.script.accroche)) || '').toUpperCase().slice(0, 60);
      defaultOverlays(); renderOverlays(); renderGroups(); schemasEdited = false; placeSchemas(); renderSchemas();
    });

    // --- Lancer ---
    function montageBody(modele) {
        return {
          takeId: takeId, scriptId: scriptSel.value || null, segments: M.segments,
          groups: M.groups.map(function (g) { return { start: g.start, end: g.end, words: g.words.map(function (w) { return { w: w.w, start: w.start, end: w.end }; }) }; }),
          style: Object.assign({}, style, { modele: modele }), intro: { texte: intro.texte.value, duree: Number(intro.duree.value) },
          outro: { texte: outro.texte.value, sousTexte: outro.sousTexte.value, mention: outro.mention.value, duree: Number(outro.duree.value) },
          overlays: overlays, illustrations: schemas.map(function (x) { return { chemin: x.chemin, start: x.start, end: x.end }; }),
          musique: musSel.value ? { id: musSel.value, volume: musVol } : null,
        };
    }
    async function lancer(modeles, btn) {
      btn.disabled = true;
      try {
        for (var i = 0; i < modeles.length; i++) await api('/montages', { method: 'POST', body: montageBody(modeles[i]) });
        toast(modeles.length > 1 ? modeles.length + ' montages ajoutés à la file d\'attente : comparez-les puis gardez le meilleur.' : 'Montage ajouté à la file d\'attente.', 5000);
        location.hash = 'montages';
      } catch (e) { toast(errMsg(e), 5000); } finally { btn.disabled = false; }
    }
    var launch = h('button', { class: 'primary', type: 'button', text: '🎬 Lancer le montage', onclick: function () { lancer([style.modele], launch); } });
    var launch5 = h('button', { type: 'button', text: '🎞 Créer les 7 styles', onclick: function () { lancer(['impact', 'propre', 'science', 'cinema', 'tiktok', 'cartes', 'objets'], launch5); } });

    var colorInp = h('input', { type: 'color', value: style.couleur, oninput: function (e) { style.couleur = e.target.value; } });
    view.replaceChildren(h('div', { class: 'editor' },
      h('div', { class: 'side stack' }, h('section', { class: 'panel stack' },
        h('div', { class: 'head' }, h('h2', { text: 'Montage' }), h('a', { class: 'btn small', href: '#prises', text: 'Retour' })),
        h('p', { class: 'hint', text: take.nom }), preview,
        landscape ? h('label', { class: 'f' }, h('span', { text: 'Cadrage 9:16 (gauche ↔ droite)' }), cadrage) : null,
        field('Script lié', scriptSel))),
      h('div', { class: 'stack' },
        h('section', { class: 'panel stack' }, h('h2', { text: '1. Coupes (silences et hésitations)' }),
          slider('Seuil du silence', -60, -20, 1, opts.thresholdDb, function (v) { return v + ' dB'; }, function (v) { opts.thresholdDb = v; later(recomputeCuts); }),
          slider('Silence minimum', 0.2, 2, 0.05, opts.minSilence, function (v) { return fmtS(v); }, function (v) { opts.minSilence = v; later(recomputeCuts); }),
          slider('Respiration gardée', 0, 0.4, 0.02, opts.padding, function (v) { return fmtS(v); }, function (v) { opts.padding = v; later(recomputeCuts); }),
          h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: true, onchange: function (e) { opts.hesitations = e.target.checked; recomputeCuts(); } }), 'Couper les hésitations (« euh », « hum »…)'),
          canvas, summary, h('p', { class: 'hint', text: 'Rouge : silence coupé. Orange : hésitation coupée. Décochez une coupe pour la garder. ▶ écoute le passage.' }), cutsBox),
        h('section', { class: 'panel stack' }, h('h2', { text: '2. Sous-titres' }),
          h('div', { class: 'grid2' },
            h('label', { class: 'f' }, h('span', { text: 'Couleur du mot en cours' }), colorInp),
            field('Position', h('select', { onchange: function (e) { style.position = e.target.value; } }, options({ bas: 'Bas', milieu: 'Milieu', haut: 'Haut' }, style.position))),
            slider('Taille', 60, 120, 2, style.taille, function (v) { return v; }, function (v) { style.taille = v; })),
          h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: true, onchange: function (e) { style.majuscules = e.target.checked; } }), 'En majuscules'),
          h('p', { class: 'hint', text: 'Corrigez le texte de chaque groupe : les horaires sont gardés. Un fichier .srt est fourni avec la vidéo.' }), groupsBox),
        h('section', { class: 'panel stack' }, h('h2', { text: '3. Habillage' }),
          h('div', { class: 'grid2' }, field("Intro (texte sur les premières secondes)", intro.texte), field('Durée intro (s)', intro.duree)),
          h('div', { class: 'grid2' }, field('Outro : titre', outro.texte), field('Outro : phrase', outro.sousTexte), field('Outro : mention', outro.mention), field('Durée outro (s)', outro.duree)),
          h('b', { text: "Textes à l'écran" }), ovBox,
          h('p', { class: 'hint', text: 'Selon le style, ces textes deviennent les titres des conseils (carton « 01 » en Cinéma, compteur « 1/5 » en TikTok).' }),
          h('b', { text: 'Schémas animés' }), schemaBox),
        h('section', { class: 'panel stack' }, h('h2', { text: 'Style de montage' }), field('Style', lookSel), lookDesc,
          h('p', { class: 'hint', text: '« Créer les 7 styles » prépare 7 versions de la même vidéo (Impact, Propre, Science, Cinéma, TikTok, Cartes, Objets) : regardez-les et gardez la meilleure.' })),
        h('section', { class: 'panel stack' }, h('h2', { text: '4. Musique de fond' }),
          field('Musique', musSel, musiques.length ? 'Le volume baisse automatiquement quand vous parlez.' : 'Ajoutez des musiques libres de droits dans Réglages.'), musAudio,
          slider('Volume de la musique', 0.05, 1, 0.05, musVol, function (v) { return Math.round(v * 100) + ' %'; }, function (v) { musVol = v; })),
        h('section', { class: 'panel row-btns' }, launch, launch5, h('span', { class: 'hint', text: 'Rendu : 1080×1920, 30 i/s, H.264, son à -14 LUFS.' })))));
    recomputeCuts(); defaultOverlays(); renderOverlays(); placeSchemas(); renderSchemas();
    if (an.erreurTranscription) toast('Transcription indisponible pour cette prise : sous-titres à partir du script possibles.', 6000);
  }

  // ======================= MONTAGES =======================
  async function viewMontages() {
    var box = h('div', { class: 'list' });
    var scripts = await api('/scripts').catch(function () { return []; });
    var byId = {}; scripts.forEach(function (s) { byId[s.id] = s; });
    async function refresh() {
      var list = (await api('/travaux')).filter(function (j) { return j.type === 'montage'; });
      box.replaceChildren();
      if (!list.length) box.append(h('p', { class: 'empty', text: 'Aucun montage. Ouvrez une prise analysée puis « Monter ».' }));
      list.forEach(function (j) {
        var s = j.scriptId && byId[j.scriptId];
        var bar = h('i'); bar.style.width = (j.progress || 0) + '%';
        box.append(h('div', { class: 'item' },
          h('div', { class: 't', text: ((s && s.script.titre) || j.nom || 'Montage') }),
          j.modele && j.modele !== 'classique' ? h('span', { class: 'chip claude', text: 'Style ' + ((StudioSubs.LOOKS[j.modele] || {}).nom || j.modele) }) : null,
          h('div', { class: 'meta' }, h('span', { class: 'chip ' + j.statut, text: JOB[j.statut] + (j.statut === 'en_cours' ? ' · ' + (j.progress || 0) + ' %' : '') }),
            h('span', { text: fmtDate(j.createdAt) }), j.sortie ? h('span', { text: fmtS(j.sortie.duree) + ' · ' + fmtMo(j.sortie.taille) }) : null),
          j.statut === 'en_cours' || j.statut === 'en_attente' ? h('div', { class: 'pbar' }, bar) : null,
          j.erreur ? h('p', { class: 'hint warn', text: 'Erreur : ' + j.erreur }) : null,
          h('div', { class: 'row-btns' },
            j.statut === 'termine' ? [
              h('button', { class: 'small primary', type: 'button', text: '▶ Voir', onclick: function () { voir('/travaux/' + j.id + '/lien', 'Montage'); } }),
              h('button', { class: 'small', type: 'button', text: '⬇ MP4', onclick: function () { telecharger('/travaux/' + j.id + '/lien?telecharger=1'); } }),
              h('button', { class: 'small', type: 'button', text: '⬇ Sous-titres .srt', onclick: function () { telecharger('/travaux/' + j.id + '/lien?type=srt&telecharger=1'); } }),
              s ? h('button', { class: 'small', type: 'button', text: 'Copier titre', onclick: function () { copy(s.script.titre || '', 'Titre'); } }) : null,
              s ? h('button', { class: 'small', type: 'button', text: 'Copier description + hashtags', onclick: function () { copy((s.script.description || '') + '\n\n' + (s.script.hashtags || []).join(' '), 'Description'); } }) : null,
              s && s.statut !== 'publie' ? h('button', { class: 'small', type: 'button', text: 'Marquer publié', onclick: async function () { await api('/scripts/' + s.id, { method: 'PUT', body: { statut: 'publie' } }); s.statut = 'publie'; toast('Script marqué « publié ».'); refresh(); } }) : null,
            ] : null,
            j.statut !== 'en_cours' ? h('button', { class: 'small danger', type: 'button', text: '🗑', 'aria-label': 'Supprimer', onclick: async function () {
              if (!confirm('Supprimer ce montage ?')) return; await api('/travaux/' + j.id, { method: 'DELETE' }); refresh();
            } }) : null)));
      });
      return list.some(function (j) { return j.statut === 'en_cours' || j.statut === 'en_attente'; });
    }
    view.replaceChildren(h('section', { class: 'panel' }, h('div', { class: 'head' }, h('h2', { text: 'Montages' }), h('a', { class: 'btn', href: '#prises', text: 'Prises' })),
      h('p', { class: 'hint', text: "Les montages se font sur le serveur, l'un après l'autre. Le statut se met à jour tout seul." }), box));
    var active = await refresh();
    timers.push(setInterval(async function () {
      if (document.hidden) return;
      if (active || Date.now() % 15000 < 2000) active = await refresh().catch(function () { return active; });
    }, 2000));
  }

  // ======================= RÉGLAGES =======================
  async function viewReglages() {
    var st = await settings(); cache.settings = null;
    var f = {
      saasNom: h('input', { value: st.saasNom }), saasDescription: h('textarea', { value: st.saasDescription }),
      cta: h('input', { value: st.cta }), mention: h('input', { value: st.mention }), lien: h('input', { value: st.lien }),
      couleur: h('input', { type: 'color', value: (st.sousTitres || {}).couleur || '#FFD600' }),
      position: h('select', null, options({ bas: 'Bas', milieu: 'Milieu', haut: 'Haut' }, (st.sousTitres || {}).position || 'bas')),
    };
    var musBox = h('div', { class: 'list' });
    async function renderMus() {
      var l = await api('/musiques').catch(function (e) { musBox.replaceChildren(h('p', { class: 'hint', text: errMsg(e) })); return null; });
      if (!l) return;
      musBox.replaceChildren();
      if (!l.length) musBox.append(h('p', { class: 'hint', text: 'Aucune musique. Ajoutez des fichiers libres de droits (MP3, WAV, M4A).' }));
      l.forEach(function (m) {
        var au = h('audio', { controls: true, preload: 'none', hidden: true });
        musBox.append(h('div', { class: 'item' }, h('div', { class: 'meta' }, h('b', { text: m.nom }), h('span', { text: fmtMo(m.taille) })), au,
          h('div', { class: 'row-btns' },
            h('button', { class: 'small', type: 'button', text: '▶ Écouter', onclick: async function () { var r = await api('/musiques/' + m.id + '/lien'); au.src = r.url; au.hidden = false; au.play().catch(function () {}); } }),
            h('button', { class: 'small danger', type: 'button', text: '🗑', 'aria-label': 'Supprimer', onclick: async function () { if (!confirm('Supprimer cette musique ?')) return; await api('/musiques/' + m.id, { method: 'DELETE' }); renderMus(); } }))));
      });
    }
    var musFile = h('input', { type: 'file', accept: 'audio/*', hidden: true, onchange: async function () {
      var fl = musFile.files[0]; musFile.value = ''; if (!fl) return;
      if (fl.size > 30e6) return toast('Fichier trop gros (30 Mo maximum).');
      toast('Envoi de la musique…', 10000);
      var r = await fetch('/api/musiques', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': fl.type || 'audio/mpeg', 'X-Nom': encodeURIComponent(fl.name.replace(/\.[^.]+$/, '')), Accept: 'application/json' }, body: fl });
      if (r.ok) { toast('Musique ajoutée.'); renderMus(); } else { var d = {}; try { d = await r.json(); } catch (e) {} toast(errMsg(new Error(d.error)), 5000); }
    } });
    view.replaceChildren(
      h('section', { class: 'panel stack' }, h('h2', { text: 'Votre application et son appel à l\'action' }),
        h('p', { class: 'hint', text: 'Repris dans chaque consigne de script et dans l\'outro des montages.' }),
        field("Nom", f.saasNom), field('Description (bénéfices, à qui elle s\'adresse)', f.saasDescription),
        field("Appel à l'action", f.cta), h('div', { class: 'grid2' }, field('Mention (ex. « Lien en bio »)', f.mention), field('Lien', f.lien)),
        h('h2', { text: 'Sous-titres par défaut' }),
        h('div', { class: 'grid2' }, h('label', { class: 'f' }, h('span', { text: 'Couleur du mot en cours' }), f.couleur), field('Position', f.position)),
        h('div', { class: 'row-btns' }, h('button', { class: 'primary', type: 'button', text: 'Enregistrer', onclick: async function () {
          await api('/reglages', { method: 'PUT', body: { saasNom: f.saasNom.value, saasDescription: f.saasDescription.value, cta: f.cta.value, mention: f.mention.value, lien: f.lien.value, sousTitres: { couleur: f.couleur.value, position: f.position.value, taille: (st.sousTitres || {}).taille || 92 } } });
          cache.settings = null; toast('Réglages enregistrés.');
        } }))),
      h('section', { class: 'panel stack' }, h('div', { class: 'head' }, h('h2', { text: 'Bibliothèque musicale' }),
        h('button', { type: 'button', text: '⬆ Ajouter une musique', onclick: function () { musFile.click(); } }), musFile),
        h('p', { class: 'hint', text: "Uniquement des musiques libres de droits (ou dont vous avez la licence), y compris pour un usage commercial sur TikTok." }), musBox),
      h('section', { class: 'panel row-btns' }, h('span', { class: 'stat', text: 'Connecté : ' + ($('who').textContent || 'admin') }), h('button', { type: 'button', text: 'Se déconnecter', onclick: logout })));
    renderMus();
  }

  // ---------- Démarrage ----------
  async function logout() {
    try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json' } }); } catch (e) {}
    location.replace('/login');
  }
  api('/me').then(function (me) { $('who').textContent = me.email || ''; }).catch(function () {});
  route();
})();
