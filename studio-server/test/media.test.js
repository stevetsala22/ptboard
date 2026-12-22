'use strict';
// Analisi e montaggio VERI con FFmpeg su una prise sintetica (saltati se ffmpeg/espeak-ng mancano).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { makeTake, hasEspeak } = require('./fixtures');
const { probe, extractAudio, integratedLoudness } = require('../src/media/ffmpeg');
const cuts = require('../src/media/cuts');
const subs = require('../src/media/subtitles');
const { renderMontage } = require('../src/media/render');

const skip = !hasEspeak() && 'espeak-ng absent';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-media-'));
const FONTS = path.join(__dirname, '..', 'fonts');
const LOGO = path.join(__dirname, '..', 'public', 'logo.png');

test('analyse + montage complet sur une vraie vidéo', { skip, timeout: 300000 }, async () => {
  const take = makeTake(path.join(dir, 'src'));
  const info = await probe(take.file);
  assert.equal(info.width, 1920); assert.ok(info.hasAudio);

  const a = await extractAudio(take.file, path.join(dir, 'a.wav'));
  assert.ok(Math.abs(a.duration - take.duration) < 0.3, 'durée audio');
  const proposed = cuts.proposeCuts({ duration: info.duration, envelope: a.envelope, stepMs: a.stepMs, words: take.words }, { thresholdDb: -40, minSilence: 0.45 });
  assert.ok(proposed.some(c => c.raison === 'silence'), 'silences trouvés');
  assert.ok(proposed.some(c => c.raison === 'hesitation' && /euh/i.test(c.mot)), '"euh" trouvé');
  const segs = cuts.keepSegments(info.duration, proposed);
  const kept = cuts.totalDuration(segs);
  assert.ok(kept < info.duration - 2, `coupé : ${kept.toFixed(1)} s sur ${info.duration.toFixed(1)} s`);

  const words = cuts.remapWords(take.words, segs);
  assert.ok(!words.some(w => /^euh$/i.test(w.w)), 'pas de "euh" dans les sous-titres');
  const groups = subs.groupWords(words);
  let last = 0;
  const steps = [];
  const out = await renderMontage({
    src: take.file, info, segments: segs, groups, style: { couleur: '#FFD600', position: 'bas' },
    intro: { texte: "S'ÉTIRER AVANT LE SPORT ?", duree: 1.5 },
    outro: { texte: 'PT BOARD', sousTexte: 'Crée tes programmes en 2 minutes', mention: 'Lien en bio', duree: 2.5 },
    overlays: [{ texte: 'MYTHE', start: 2, end: 4 }],
    music: { file: take.music, volume: 0.35 }, logo: LOGO, fontsDir: FONTS, workDir: dir,
    onProgress: p => { assert.ok(p >= last - 1e-9, 'progression croissante'); last = p; steps.push(p); },
  });
  const o = await probe(out.mp4);
  assert.equal(o.width, 1080); assert.equal(o.height, 1920);
  assert.ok(Math.abs(o.fps - 30) < 0.01, 'fps ' + o.fps);
  assert.ok(Math.abs(o.duration - (kept + 2.5)) < 0.25, `durée ${o.duration} vs ${kept + 2.5}`);
  const lufs = await integratedLoudness(out.mp4);
  assert.ok(Math.abs(lufs + 14) <= 1, 'volume ' + lufs + ' LUFS');
  assert.ok(fs.readFileSync(out.srt, 'utf8').includes('-->'));
  assert.equal(last, 1);
  fs.copyFileSync(out.mp4, path.join(os.tmpdir(), 'studio-test-montage.mp4'));
});
