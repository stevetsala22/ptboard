'use strict';
// Montaggio finale con FFmpeg.
// 1) voce: tratti tenuti, filtro passa-alto, riduzione del rumore
// 2) musica (facoltativa): in loop, abbassata automaticamente quando si parla (sidechain)
// 3) volume normalizzato a -14 LUFS in due passaggi (misura, poi correzione lineare)
// 4) video: tratti tenuti, inquadratura 9:16 1080x1920 30 i/s, intro, outro con logo, sottotitoli ASS
// Uscita: H.264 High CRF 18 +faststart, AAC 48 kHz 192 kbit/s.
const fs = require('fs');
const path = require('path');
const { ffmpeg, measureLoudness } = require('./ffmpeg');
const { buildAss, buildSrt } = require('./subtitles');

const PRESET = process.env.X264_PRESET || 'medium';

function n(x) { return Number(x).toFixed(3); }

async function renderMontage(o) {
  const { src, info, segments, groups = [], style = {}, intro = {}, outro = {}, overlays = [], music, logo, fontsDir, workDir, onProgress = () => {} } = o;
  if (!segments || !segments.length) throw new Error('aucun_segment');
  const speech = segments.reduce((s, x) => s + (x.end - x.start), 0);
  const outroDur = Math.max(0, Math.min(5, Number(outro.duree) || 0));
  const introDur = Math.max(0, Math.min(4, Number(intro.duree) || 0));
  const total = speech + outroDur;
  const f = name => path.join(workDir, name);
  const N = segments.length;

  // ---- 1. Voce ----
  let voiceGraph;
  if (info.hasAudio) {
    const parts = segments.map((s, i) => `[0:a]atrim=start=${n(s.start)}:end=${n(s.end)},asetpts=PTS-STARTPTS[a${i}]`);
    voiceGraph = parts.join(';') + ';' + segments.map((_, i) => `[a${i}]`).join('') +
      `concat=n=${N}:v=0:a=1,highpass=f=80,afftdn=nf=-25,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${n(total)}[voice]`;
  } else {
    voiceGraph = `anullsrc=r=48000:cl=stereo,atrim=duration=${n(total)}[voice]`;
  }
  await ffmpeg(['-i', src, '-filter_complex', voiceGraph, '-map', '[voice]', '-t', n(total), '-c:a', 'pcm_s16le', f('voice.wav')]);
  onProgress(0.08);

  // ---- 2. Musica con abbassamento automatico sotto la voce ----
  let mix = f('voice.wav');
  if (music && music.file) {
    const vol = Math.max(0.02, Math.min(1, Number(music.volume) || 0.35));
    const fadeOut = Math.max(0, total - 1.5);
    const g = `[1:a]aloop=loop=-1:size=2000000000,atrim=duration=${n(total)},aresample=48000,aformat=channel_layouts=stereo,volume=${vol},afade=t=in:d=0.4,afade=t=out:st=${n(fadeOut)}:d=1.5[m];` +
      `[0:a]asplit=2[v1][v2];[m][v2]sidechaincompress=threshold=0.015:ratio=12:attack=15:release=400:makeup=1[duck];` +
      `[v1][duck]amix=inputs=2:normalize=0:duration=first[mix]`;
    await ffmpeg(['-i', f('voice.wav'), '-i', music.file, '-filter_complex', g, '-map', '[mix]', '-t', n(total), '-c:a', 'pcm_s16le', f('mix.wav')]);
    mix = f('mix.wav');
  }
  onProgress(0.14);

  // ---- 3. Volume a -14 LUFS (due passaggi) ----
  const m = await measureLoudness(mix);
  const ln = `loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=${m.I}:measured_TP=${m.TP}:measured_LRA=${m.LRA}:measured_thresh=${m.thresh}:offset=${m.offset}:linear=true,aresample=48000`;
  await ffmpeg(['-i', mix, '-af', ln, '-ar', '48000', '-c:a', 'pcm_s16le', f('final.wav')]);
  onProgress(0.2);

  // ---- 4. Video ----
  const ass = buildAss({ groups, style, intro: { texte: intro.texte, duree: introDur }, outro: { ...outro, duree: outroDur }, overlays, duration: total });
  fs.writeFileSync(f('subs.ass'), ass);
  fs.writeFileSync(f('subs.srt'), buildSrt(groups));

  const cx = Math.max(0, Math.min(1, style.cadrageX == null ? 0.5 : Number(style.cadrageX)));
  const vparts = segments.map((s, i) => `[0:v]trim=start=${n(s.start)}:end=${n(s.end)},setpts=PTS-STARTPTS[v${i}]`);
  let g = vparts.join(';') + ';' + segments.map((_, i) => `[v${i}]`).join('') + `concat=n=${N}:v=1:a=0,` +
    `crop=w='min(iw,ih*9/16)':h='min(ih,iw*16/9)':x='(iw-ow)*${cx}':y='(ih-oh)/2',scale=1080:1920:flags=lanczos,fps=30,setsar=1`;
  if (outroDur > 0) g += `,tpad=stop_mode=clone:stop_duration=${n(outroDur)}`;
  if (introDur > 0) g += `,drawbox=x=0:y=0:w=iw:h=ih:color=black@0.45:t=fill:enable='lt(t,${n(introDur)})'`;
  if (outroDur > 0) g += `,boxblur=18:2:enable='gte(t,${n(speech)})',drawbox=x=0:y=0:w=iw:h=ih:color=black@0.6:t=fill:enable='gte(t,${n(speech)})'`;
  g += '[base]';
  let last = '[base]';
  const inputs = ['-i', src, '-i', f('final.wav')];
  if (outroDur > 0 && logo && fs.existsSync(logo)) {
    inputs.push('-loop', '1', '-i', logo);
    g += `;[2:v]scale=260:-1,format=rgba[logo];${last}[logo]overlay=x=(W-w)/2:y=760:shortest=1:enable='gte(t,${n(speech)})'[lg]`;
    last = '[lg]';
  }
  // Chemins relatifs au dossier de travail (ffmpeg y est lancé) : pas de "C:" Windows à échapper dans le filtre.
  if (fontsDir && fs.existsSync(fontsDir)) {
    fs.mkdirSync(f('fonts'), { recursive: true });
    for (const x of fs.readdirSync(fontsDir)) if (/\.(otf|ttf)$/i.test(x)) fs.copyFileSync(path.join(fontsDir, x), path.join(f('fonts'), x));
  }
  g += `;${last}ass=filename=subs.ass${fontsDir ? ':fontsdir=fonts' : ''},format=yuv420p[vout]`;

  await ffmpeg([...inputs, '-filter_complex', g, '-map', '[vout]', '-map', '1:a',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', PRESET, '-crf', '18', '-r', '30', '-g', '60',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
    '-movflags', '+faststart', '-t', n(total), '-progress', 'pipe:1', '-nostats', f('montage.mp4')],
  { cwd: workDir, onProgress: t => onProgress(0.2 + 0.78 * Math.min(1, t / total)) });
  onProgress(1);
  return { mp4: f('montage.mp4'), srt: f('subs.srt'), duration: total };
}

module.exports = { renderMontage };
