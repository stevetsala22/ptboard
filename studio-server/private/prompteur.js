'use strict';
// Téléprompteur du studio : repris du prototype teleprompteur.html (défilement, réglages, toucher,
// clavier, caméra et micro), avec en plus : script chargé depuis le studio, enregistrement vertical
// 1080×1920 à ~10 Mbit/s, envoi automatique de chaque prise, reprise quand iOS coupe la caméra.
(function () {
const $ = id => document.getElementById(id);
const stage = $('stage'), text = $('text'), scroller = $('scroller'), viewport = $('viewport'), marker = $('marker');
const cam = $('cam'), toastEl = $('toast');
const isPhone = matchMedia('(max-width: 600px)').matches || /iPhone|Android/i.test(navigator.userAgent);
const params = new URLSearchParams(location.search);
let scriptId = params.get('script') || '';

/* ---------- Stockage local (réglages de cet appareil) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('stp_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('stp_' + k, JSON.stringify(v)); } catch {} }
};
if (isPhone) { $('size').value = 34; $('markerPos').value = 12; $('width').value = 94; }
const ranges = ['speed', 'size', 'width', 'markerPos', 'dim'];
ranges.forEach(k => { $(k).value = store.get(k, $(k).value); });
$('mirror').checked = store.get('mirror', false);
$('cd').checked = store.get('cd', true);
$('frameChk').checked = store.get('frame', true);
$('script').value = store.get('freeText', "Choisissez un script dans la liste, ou tapez votre texte ici.");

function toast(msg, ms = 5000) {
  toastEl.textContent = msg; toastEl.style.display = 'block';
  clearTimeout(toast.t); toast.t = setTimeout(() => { toastEl.style.display = 'none'; }, ms);
}
async function api(path, opts) {
  const r = await fetch('/api' + path, Object.assign({ credentials: 'same-origin', headers: { Accept: 'application/json' } }, opts || {}));
  if (r.status === 401) { location.replace('/login'); throw new Error('session'); }
  if (!r.ok) throw new Error('http_' + r.status);
  return r.json();
}

/* ---------- Scripts du studio ---------- */
async function loadScripts() {
  try {
    const list = await api('/scripts');
    const sel = $('scriptSel');
    list.forEach(s => {
      const o = document.createElement('option'); o.value = s.id;
      o.textContent = (s.script.titre || s.script.accroche || 'Script').slice(0, 60) + (s.statut === 'publie' ? ' (publié)' : s.statut === 'filme' ? ' (filmé)' : '');
      sel.append(o);
    });
    if (scriptId && list.some(s => s.id === scriptId)) { sel.value = scriptId; await useScript(scriptId); }
  } catch (e) { if (e.message !== 'session') toast('Liste des scripts indisponible : texte libre seulement.'); }
}
async function useScript(id) {
  scriptId = id;
  if (!id) { $('script').readOnly = false; $('script').value = store.get('freeText', ''); $('scriptHint').textContent = ''; apply(); return; }
  const s = await api('/scripts/' + encodeURIComponent(id));
  $('script').value = s.texte; $('script').readOnly = true;
  $('scriptHint').textContent = `${s.mots} mots · environ ${s.secondes} s à 2,5 mots/s. Pour modifier le texte, ouvrez le script dans le studio.`;
  history.replaceState(null, '', '?script=' + encodeURIComponent(id));
  pos = 0; apply();
}
$('scriptSel').addEventListener('change', e => { useScript(e.target.value).catch(() => toast('Script introuvable.')); });

/* ---------- Défilement ---------- */
let pos = 0, playing = false, last = 0, busy = false;
const markerY = () => stage.clientHeight * $('markerPos').value / 100;
const endPos = () => Math.max(0, text.offsetHeight - stage.clientHeight);
function render() {
  pos = Math.min(Math.max(pos, 0), endPos());
  scroller.style.transform = `translateY(${markerY() - pos}px)`;
  const e = endPos(); $('progress').style.width = (e ? pos / e * 100 : 0) + '%';
}
function tick(t) {
  if (!playing) return;
  const dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t;
  pos += $('speed').value * ($('size').value / 48) * dt;
  render();
  if (pos >= endPos()) { setPlaying(false); return; }
  requestAnimationFrame(tick);
}
let wake = null;
async function keepAwake(on) {
  try {
    if (on && !wake && navigator.wakeLock) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); }
    else if (!on && wake) { await wake.release(); wake = null; }
  } catch {}
}
function setPlaying(on) {
  playing = on; last = 0;
  $('playIcon').setAttribute('d', on ? 'M6 5h4v14H6zm8 0h4v14h-4z' : 'M8 5v14l11-7z');
  $('playBtn').setAttribute('aria-label', on ? 'Pause' : 'Lecture');
  keepAwake(on || recording());
  if (on) requestAnimationFrame(tick);
}
function countdown() {
  if (!$('cd').checked) return Promise.resolve();
  const el = $('countdown');
  return new Promise(res => {
    let n = 3; el.style.display = 'grid'; el.textContent = n;
    const iv = setInterval(() => { if (--n <= 0) { clearInterval(iv); el.style.display = 'none'; res(); } else el.textContent = n; }, 1000);
  });
}
async function togglePlay() {
  if (busy) return;
  if (playing) return setPlaying(false);
  closeSheets();
  if (pos === 0) { busy = true; await countdown(); busy = false; }
  if (pos >= endPos()) pos = 0;
  setPlaying(true);
}

/* ---------- Réglages ---------- */
function apply() {
  text.textContent = $('script').value;
  text.style.fontSize = $('size').value + 'px';
  text.style.width = $('width').value + '%';
  marker.style.top = markerY() + 'px';
  $('shade').style.opacity = $('dim').value / 100;
  viewport.classList.toggle('mirror', $('mirror').checked);
  $('speedOut').textContent = $('speed').value;
  $('sizeOut').textContent = $('size').value;
  $('widthOut').textContent = $('width').value + '%';
  $('markerOut').textContent = $('markerPos').value + '%';
  $('dimOut').textContent = $('dim').value + '%';
  frame916();
  render();
}
$('script').addEventListener('input', () => { if (!scriptId) store.set('freeText', $('script').value); pos = Math.min(pos, endPos()); apply(); });
ranges.forEach(k => $(k).addEventListener('input', () => { store.set(k, $(k).value); apply(); }));
$('mirror').addEventListener('change', () => { store.set('mirror', $('mirror').checked); apply(); });
$('cd').addEventListener('change', () => store.set('cd', $('cd').checked));
$('frameChk').addEventListener('change', () => { store.set('frame', $('frameChk').checked); frame916(); });
addEventListener('resize', apply);

// Cadre 9:16 : ce qui restera dans la vidéo TikTok quand la caméra filme à l'horizontale (webcam).
function frame916() {
  const f = $('frame916'); const vw = cam.videoWidth, vh = cam.videoHeight;
  if (!stream || !vw || !vh || vw / vh <= 9 / 16 + 0.02 || !$('frameChk').checked) { f.style.display = 'none'; return; }
  const W = stage.clientWidth, H = stage.clientHeight;
  const scale = Math.max(W / vw, H / vh); // object-fit: cover
  f.style.width = Math.round(vh * 9 / 16 * scale) + 'px'; f.style.display = 'block';
}
cam.addEventListener('loadedmetadata', frame916);

/* ---------- Panneaux ---------- */
const sheets = { editBtn: 'editSheet', setBtn: 'setSheet', takesBtn: 'takesSheet' };
function closeSheets() { document.querySelectorAll('.sheet').forEach(s => s.classList.remove('open')); }
Object.entries(sheets).forEach(([b, s]) => $(b).addEventListener('click', () => {
  const open = $(s).classList.contains('open'); closeSheets();
  if (!open) { setPlaying(false); $(s).classList.add('open'); }
}));
document.querySelectorAll('.sheet .close').forEach(b => b.addEventListener('click', closeSheets));

/* ---------- Toucher : tap = lecture/pause, glisser = défiler ---------- */
let drag = null;
stage.addEventListener('pointerdown', e => { drag = { y: e.clientY, p: pos, moved: false }; });
addEventListener('pointermove', e => {
  if (!drag) return;
  if (Math.abs(e.clientY - drag.y) > 8) drag.moved = true;
  if (drag.moved) { pos = drag.p - (e.clientY - drag.y); render(); }
});
addEventListener('pointerup', () => {
  if (drag && !drag.moved) {
    if (document.querySelector('.sheet.open')) closeSheets();
    else if (document.body.classList.contains('hideui') && !playing) document.body.classList.remove('hideui');
    else togglePlay();
  }
  drag = null;
});
stage.addEventListener('wheel', e => { e.preventDefault(); pos += e.deltaY; render(); }, { passive: false });

/* ---------- Mode lecture (plein écran si possible) ---------- */
function toggleFocus() {
  const on = !document.body.classList.contains('hideui');
  document.body.classList.toggle('hideui', on);
  closeSheets();
  const de = document.documentElement;
  try {
    if (on && de.requestFullscreen) de.requestFullscreen().catch(() => {});
    else if (!on && document.fullscreenElement) document.exitFullscreen();
  } catch {}
  if (on) toast('Mode lecture : touchez pour lancer ou mettre en pause. Mettez en pause puis touchez à nouveau pour revoir les boutons.', 4000);
}
$('focusBtn').addEventListener('click', toggleFocus);

/* ---------- Caméra et micro ---------- */
let stream = null, cams = [], mics = [], facing = 'user';
let camId = store.get('camId', ''), micId = store.get('micId', '');
const selfie = () => $('camMirror').checked;
$('camMirror').checked = store.get('camMirror', true);
$('camMirror').addEventListener('change', () => { store.set('camMirror', selfie()); cam.classList.toggle('selfie', selfie()); });

function fillSelect(sel, list, cur, word) {
  sel.replaceChildren(...list.map((d, i) => {
    const o = document.createElement('option');
    o.value = d.deviceId; o.textContent = d.label || `${word} ${i + 1}`; o.selected = d.deviceId === cur;
    return o;
  }));
  sel.disabled = !list.length;
  if (!list.length) { const o = document.createElement('option'); o.textContent = 'Activez la caméra pour voir la liste'; sel.append(o); }
}
async function listDevices() {
  try {
    const all = await navigator.mediaDevices.enumerateDevices();
    cams = all.filter(d => d.kind === 'videoinput' && d.deviceId);
    mics = all.filter(d => d.kind === 'audioinput' && d.deviceId);
  } catch { cams = []; mics = []; }
  fillSelect($('camSel'), cams, camId, 'Caméra');
  fillSelect($('micSel'), mics, micId, 'Micro');
  $('flipBtn').hidden = !stream || (cams.length < 2 && !isPhone);
}
navigator.mediaDevices?.addEventListener?.('devicechange', async () => {
  const before = cams.length; await listDevices();
  if (cams.length > before) toast('Nouvelle caméra détectée. Choisissez-la dans Réglages.');
});

// Vertical 1080×1920 sur téléphone, meilleure qualité possible ailleurs (recadrée en 9:16 au montage).
function videoConstraints() {
  const v = isPhone ? { width: { ideal: 1080 }, height: { ideal: 1920 }, aspectRatio: { ideal: 9 / 16 } } : { width: { ideal: 1920 }, height: { ideal: 1080 } };
  v.frameRate = { ideal: 30 };
  if (camId && (cams.some(c => c.deviceId === camId) || !cams.length)) v.deviceId = { ideal: camId }; else v.facingMode = facing;
  return v;
}
async function startCam() {
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'NoSupport' });
    stream?.getTracks().forEach(t => t.stop());
    const audio = { echoCancellation: true, noiseSuppression: true };
    if (micId) audio.deviceId = { ideal: micId };
    stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints(), audio });
    cam.srcObject = stream; cam.style.display = 'block';
    cam.classList.toggle('selfie', selfie());
    const st = stream.getVideoTracks()[0]?.getSettings() || {};
    camId = st.deviceId || camId;
    micId = stream.getAudioTracks()[0]?.getSettings().deviceId || micId;
    $('camInfo').textContent = st.width ? `Image de la caméra : ${st.width}×${st.height}${st.frameRate ? ', ' + Math.round(st.frameRate) + ' i/s' : ''}.` : '';
    $('camLbl').textContent = 'Couper';
    $('camBtn').setAttribute('aria-label', 'Couper la caméra');
    await listDevices();
  } catch (err) {
    stream = null;
    const n = err && err.name;
    if (n === 'OverconstrainedError' && camId) { camId = ''; store.set('camId', ''); return startCam(); }
    toast(n === 'NotFoundError' ? 'Aucune caméra trouvée.'
      : n === 'NotReadableError' ? 'Cette caméra est déjà utilisée par une autre application. Fermez-la puis réessayez.'
      : n === 'NoSupport' ? "Ce navigateur ne donne pas accès à la caméra."
      : "Caméra indisponible. Autorisez la caméra et le micro (sur iPhone : Réglages › Safari › Caméra et Micro).", 8000);
  }
}
function stopCam() {
  if (recording()) stopRec();
  stream?.getTracks().forEach(t => t.stop()); stream = null;
  cam.style.display = 'none'; $('frame916').style.display = 'none'; $('camLbl').textContent = 'Caméra'; $('flipBtn').hidden = true;
  $('camBtn').setAttribute('aria-label', 'Activer la caméra');
}
function switchTo(kind, id) {
  if (recording()) { listDevices(); return toast("Arrêtez l'enregistrement avant de changer de source."); }
  if (kind === 'cam') { camId = id; store.set('camId', id); } else { micId = id; store.set('micId', id); }
  startCam();
}
$('camBtn').addEventListener('click', () => (stream ? stopCam() : startCam()));
$('camSel').addEventListener('change', e => switchTo('cam', e.target.value));
$('micSel').addEventListener('change', e => switchTo('mic', e.target.value));
$('refreshBtn').addEventListener('click', async () => { if (!stream) await startCam(); else await listDevices(); toast(`${cams.length} caméra(s) trouvée(s).`, 2500); });
$('flipBtn').addEventListener('click', () => {
  if (recording()) return toast("Arrêtez l'enregistrement avant de changer de caméra.");
  if (isPhone || cams.length < 2) { facing = facing === 'user' ? 'environment' : 'user'; camId = ''; $('camMirror').checked = facing === 'user'; cam.classList.toggle('selfie', selfie()); startCam(); return; }
  const i = cams.findIndex(c => c.deviceId === camId);
  switchTo('cam', cams[(i + 1) % cams.length].deviceId);
});
listDevices();

/* ---------- Reprise automatique : iOS coupe la caméra quand Safari passe en arrière-plan ---------- */
let wasRecording = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    wasRecording = recording();
    if (playing && !recording()) setPlaying(false);
    return;
  }
  if (!stream) return;
  const dead = stream.getVideoTracks().some(t => t.readyState === 'ended' || t.muted) || !stream.active;
  if (dead) {
    if (recording()) stopRec(true);
    startCam().then(() => toast(wasRecording
      ? "iOS a coupé la caméra pendant la prise : la partie filmée est gardée et envoyée. La caméra est relancée."
      : 'Caméra relancée automatiquement.', 6000));
  }
  wasRecording = false;
});

/* ---------- Enregistrement ---------- */
let recorder = null, chunks = [], recStart = 0, recTimer = null, takeNo = 0, interrupted = false;
const recording = () => recorder?.state === 'recording';
function pickMime() {
  if (!window.MediaRecorder) return null;
  return ['video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    .find(t => MediaRecorder.isTypeSupported(t)) || '';
}
async function startRec() {
  if (busy) return;
  if (!stream) { await startCam(); if (!stream) return; }
  const mime = pickMime();
  if (mime === null) return toast("L'enregistrement vidéo n'est pas pris en charge par ce navigateur.");
  closeSheets(); setPlaying(false); pos = 0; render();
  busy = true; await countdown(); busy = false;
  const opts = { videoBitsPerSecond: 10e6, audioBitsPerSecond: 192e3 };
  try { recorder = new MediaRecorder(stream, mime ? { mimeType: mime, ...opts } : opts); }
  catch { recorder = new MediaRecorder(stream); }
  chunks = []; interrupted = false;
  recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  recorder.onstop = saveTake;
  recorder.onerror = () => { interrupted = true; };
  recorder.start(1000);
  recStart = Date.now();
  $('badge').style.display = 'flex';
  recTimer = setInterval(() => {
    const s = Math.floor((Date.now() - recStart) / 1000);
    $('recTime').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }, 250);
  $('recBtn').classList.add('on'); $('recBtn').setAttribute('aria-label', "Arrêter l'enregistrement");
  setPlaying(true);
}
function stopRec(cut) {
  if (cut) interrupted = true;
  try { recorder?.stop(); } catch {}
  setPlaying(false); keepAwake(false);
  clearInterval(recTimer); $('badge').style.display = 'none'; $('recTime').textContent = '00:00';
  $('recBtn').classList.remove('on'); $('recBtn').setAttribute('aria-label', 'Enregistrer');
}
$('recBtn').addEventListener('click', () => (recording() ? stopRec() : startRec()));

/* ---------- Prises : envoi automatique au studio ---------- */
const takes = [];
function saveTake() {
  const type = (recorder && recorder.mimeType) || (chunks[0] && chunks[0].type) || 'video/mp4';
  const blob = new Blob(chunks, { type: type.split(';')[0] });
  chunks = [];
  if (!blob.size) return toast("La prise est vide : rien n'a été enregistré.");
  takeNo++;
  const ext = blob.type.includes('webm') ? 'webm' : 'mp4';
  const d = new Date(), p = n => String(n).padStart(2, '0');
  const name = `prise-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.${ext}`;
  const t = { n: takeNo, name, blob, id: null, state: 'envoi', progress: 0, interrupted, scriptId };
  takes.unshift(t);
  $('takesBtn').hidden = false; $('takesLbl').textContent = `Prises (${takes.length})`;
  renderTakes();
  upload(t);
}
async function upload(t) {
  t.state = 'envoi'; t.error = null; renderTakes(); showUpl(t);
  const onProgress = p => { t.progress = p; renderTakes(); showUpl(t); };
  try {
    if (t.id) {
      const info = await api('/prises/' + encodeURIComponent(t.id));
      await StudioUpload.resume(t.id, t.blob, info.recu || 0, 8 * 1024 * 1024, onProgress);
    } else {
      t.id = await StudioUpload.send(t.blob, { nom: t.name, scriptId: t.scriptId, source: 'enregistrement', onProgress });
    }
    t.state = 'ok'; renderTakes(); showUpl(t);
    if (t.scriptId) api('/scripts/' + encodeURIComponent(t.scriptId)).then(s => {
      if (s.statut === 'brouillon') return fetch('/api/scripts/' + encodeURIComponent(t.scriptId), { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut: 'filme' }) });
    }).catch(() => {});
  } catch (e) {
    t.state = 'erreur'; t.error = e.message === 'session' ? 'Session expirée : reconnectez-vous puis réessayez.' : "Envoi interrompu (réseau ?). Touchez « Réessayer »."; renderTakes(); showUpl(t);
  }
}
function showUpl(t) {
  const box = $('upl');
  box.style.display = 'block';
  $('uplBar').style.width = Math.round(t.progress * 100) + '%';
  $('uplTxt').textContent = t.state === 'ok' ? `Prise ${t.n} envoyée au studio ✓` : t.state === 'erreur' ? `Prise ${t.n} : ${t.error}` : `Envoi de la prise ${t.n}… ${Math.round(t.progress * 100)} %`;
  clearTimeout(showUpl.t);
  if (t.state === 'ok') showUpl.t = setTimeout(() => { box.style.display = 'none'; }, 4000);
}
function saveLocal(t) {
  const url = URL.createObjectURL(t.blob);
  const a = document.createElement('a'); a.href = url; a.download = t.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function renderTakes() {
  const box = $('takes'); box.replaceChildren();
  for (const t of takes) {
    const row = document.createElement('div'); row.className = 'take';
    const top = document.createElement('div'); top.className = 'top';
    const info = document.createElement('span');
    info.textContent = `Prise ${t.n} · ${(t.blob.size / 1e6).toFixed(1)} Mo${t.interrupted ? ' · interrompue' : ''}`;
    const st = document.createElement('span');
    st.textContent = t.state === 'ok' ? 'Envoyée ✓' : t.state === 'erreur' ? 'Échec' : Math.round(t.progress * 100) + ' %';
    st.className = t.state === 'ok' ? 'ok' : t.state === 'erreur' ? 'err' : '';
    top.append(info, st); row.append(top);
    if (t.state === 'envoi') { const bar = document.createElement('div'); bar.className = 'bar'; const i = document.createElement('i'); i.style.width = Math.round(t.progress * 100) + '%'; bar.append(i); row.append(bar); }
    if (t.error) { const e = document.createElement('div'); e.className = 'err'; e.textContent = t.error; row.append(e); }
    const acts = document.createElement('div'); acts.className = 'acts';
    if (t.state === 'erreur') { const b = document.createElement('button'); b.textContent = 'Réessayer'; b.addEventListener('click', () => upload(t)); acts.append(b); }
    if (t.state === 'ok') { const a = document.createElement('a'); a.className = 'btn'; a.textContent = 'Monter cette prise'; a.href = '/admin/studio#monter=' + encodeURIComponent(t.id); acts.append(a); }
    const s = document.createElement('button'); s.textContent = "Enregistrer sur l'appareil"; s.addEventListener('click', () => saveLocal(t)); acts.append(s);
    row.append(acts); box.append(row);
  }
}
addEventListener('beforeunload', e => { if (takes.some(t => t.state === 'envoi') || recording()) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Clavier ---------- */
document.addEventListener('keydown', e => {
  if (e.target.matches('textarea, input, select')) return;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  else if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
    e.preventDefault(); const s = $('speed'); s.value = +s.value + (e.code === 'ArrowUp' ? 5 : -5); s.dispatchEvent(new Event('input'));
    toast('Vitesse : ' + s.value, 1000);
  }
  else if (e.key === 'r' || e.key === 'R') { setPlaying(false); pos = 0; render(); }
  else if (e.key === 'f' || e.key === 'F') toggleFocus();
  else if (e.code === 'Enter') $('recBtn').click();
  else if (e.code === 'Escape') { closeSheets(); document.body.classList.remove('hideui'); }
});
$('resetBtn').addEventListener('click', () => { setPlaying(false); pos = 0; render(); });
$('playBtn').addEventListener('click', togglePlay);

apply();
loadScripts();
if (isPhone) startCam(); // caméra frontale par défaut sur téléphone
})();
