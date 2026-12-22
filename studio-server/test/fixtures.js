'use strict';
// Crea una "prise" di prova: voce sintetica francese (espeak-ng) con silenzi e un "euh",
// video orizzontale 1920x1080 (come una webcam), per provare analisi e montaggio veri.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PHRASES = [
  { t: "Faut-il s'étirer avant le sport ?", pauseAfter: 1.4 },
  { t: 'euh', pauseAfter: 0.9, hesitation: true },
  { t: "Les étirements statiques ne réduisent pas le risque de blessure.", pauseAfter: 1.2 },
  { t: "Fais plutôt un échauffement dynamique.", pauseAfter: 0.3 },
];

function hasEspeak() { try { execFileSync('espeak-ng', ['--version'], { stdio: 'ignore' }); return true; } catch { return false; } }

// Ritorna { file, words } con orari approssimati delle parole (distribuiti sulla frase).
function makeTake(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const parts = []; const words = []; let t = 0.8; // 0,8 s di silenzio all'inizio
  const sil = (d, name) => { execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `anullsrc=r=22050:cl=mono`, '-t', String(d), path.join(dir, name)]); return path.join(dir, name); };
  parts.push(sil(0.8, 's0.wav'));
  PHRASES.forEach((p, i) => {
    const w = path.join(dir, `p${i}.wav`);
    execFileSync('espeak-ng', ['-v', 'fr', '-s', '165', '-w', w, p.t]);
    const d = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]).toString());
    const ws = p.t.split(/\s+/); const per = d / ws.length;
    ws.forEach((x, k) => words.push({ w: x, start: +(t + k * per).toFixed(3), end: +(t + (k + 1) * per).toFixed(3) }));
    t += d; parts.push(w);
    parts.push(sil(p.pauseAfter, `s${i + 1}.wav`)); t += p.pauseAfter;
  });
  const list = path.join(dir, 'list.txt');
  fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-ar', '48000', path.join(dir, 'voice.wav')]);
  // bruit de fond léger pour tester la réduction de bruit
  const file = path.join(dir, 'prise.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=s=1920x1080:r=30:d=${t.toFixed(2)}`,
    '-i', path.join(dir, 'voice.wav'), '-f', 'lavfi', '-i', `anoisesrc=a=0.003:c=pink:d=${t.toFixed(2)}`,
    '-filter_complex', '[1:a][2:a]amix=inputs=2:normalize=0[a]', '-map', '0:v', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', '-shortest', file]);
  const music = path.join(dir, 'musique.wav');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    "aevalsrc='0.2*sin(2*PI*220*t)*(0.6+0.4*sin(2*PI*2*t))+0.15*sin(2*PI*329.6*t)':s=44100:d=8", music]);
  return { file, words, duration: t, music };
}

module.exports = { makeTake, hasEspeak, PHRASES };
