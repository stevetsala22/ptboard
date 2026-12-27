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
const { buildAss, buildSrt, lookOf } = require('./subtitles');

const PRESET = process.env.X264_PRESET || 'medium';

function n(x) { return Number(x).toFixed(3); }

async function renderMontage(o) {
  const { src, info, segments, groups = [], style = {}, intro = {}, outro = {}, overlays = [], illustrations = [], music, logo, fontsDir, workDir, onProgress = () => {} } = o;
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
  const look = lookOf(style);
  // Schémas animés : fenêtres dans la vidéo montée, avant l'outro, sans chevauchement.
  const illus = [];
  for (const x of [...illustrations].sort((a, b) => a.start - b.start)) {
    const a = Math.max(0, Number(x.start) || 0, illus.length ? illus[illus.length - 1].end : 0), b = Math.min(speech, Number(x.end) || 0, a + 10);
    if (x.file && fs.existsSync(x.file) && b - a >= 0.5) illus.push({ file: x.file, start: a, end: b });
  }
  // Débuts des tratti dans la vidéo montée (pour les zooms et le flash du style Impact).
  const segOut = []; let acc = 0;
  for (const s of segments) { segOut.push({ a: acc, b: acc + (s.end - s.start) }); acc += s.end - s.start; }
  const ass = buildAss({ groups, style, intro: { texte: intro.texte, duree: introDur }, outro: { ...outro, duree: outroDur }, overlays, duration: total,
    illus, cutsAt: segOut.slice(1).map(x => x.a).filter(t => !illus.some(w => t >= w.start && t < w.end)) });
  fs.writeFileSync(f('subs.ass'), ass);
  fs.writeFileSync(f('subs.srt'), buildSrt(groups));

  const cx = Math.max(0, Math.min(1, style.cadrageX == null ? 0.5 : Number(style.cadrageX)));
  const vparts = segments.map((s, i) => `[0:v]trim=start=${n(s.start)}:end=${n(s.end)},setpts=PTS-STARTPTS[v${i}]`);
  let g = vparts.join(';') + ';' + segments.map((_, i) => `[v${i}]`).join('') + `concat=n=${N}:v=1:a=0,` +
    (look === 'cartes' || look === 'objets'
      // Style Cartes : toi plus bas (image 3:4 en bas), le haut prolongé par le haut du mur flouté, raccord en fondu.
      ? `crop=w='min(iw,ih*3/4)':h='min(ih,iw*4/3)':x='(iw-ow)*${cx}':y='(ih-oh)/2',fps=30,setsar=1,split[cta][ctb];` +
        `[cta]crop=iw:ih*0.185:0:0,scale=1080:640,boxblur=30:3,pad=1080:1920:0:0[ctbg];[ctb]scale=1080:1440:flags=lanczos,format=rgba[ctfg0];` +
        `[{MASK}:v]format=gray,scale=1080:1440[ctm];[ctfg0][ctm]alphamerge[ctfg];[ctbg][ctfg]overlay=0:480:shortest=1,setsar=1`
      : `crop=w='min(iw,ih*9/16)':h='min(ih,iw*16/9)':x='(iw-ow)*${cx}':y='(ih-oh)/2',scale=1080:1920:flags=lanczos,fps=30,setsar=1`);
  const zoom = fn => {
    let e = '1';
    segOut.forEach((x, i) => { const fa = Math.round(x.a * 30), fb = Math.max(fa + 1, Math.round(x.b * 30)); e = `if(between(in,${fa},${fb}),${fn(i, fa, fb)},${e})`; });
    return `,zoompan=z='${e}':x='iw/2-iw/zoom/2':y='(ih-ih/zoom)*0.38':d=1:s=1080x1920:fps=30`;
  };
  if (look === 'impact') g += zoom(i => (i % 2 ? '1.14' : '1.0'));
  if (look === 'cinema') g += zoom((i, a, b) => `1.0+0.06*(in-${a})/${b - a}`) + ',eq=contrast=1.08:saturation=0.85:gamma=0.97,colorbalance=rs=-0.04:bs=0.05:rh=0.05:bh=-0.04,vignette=PI/5';
  if (look === 'tiktok') g += zoom((i, a) => `if(lt(in-${a},4),1.08-0.02*(in-${a}),1.0)`);
  if (outroDur > 0) g += `,tpad=stop_mode=clone:stop_duration=${n(outroDur)}`;
  if (introDur > 0) g += `,drawbox=x=0:y=0:w=iw:h=ih:color=black@0.45:t=fill:enable='lt(t,${n(introDur)})'`;
  if (outroDur > 0) g += look === 'objets'
    ? `,drawbox=x=0:y=0:w=iw:h=ih:color=0xECE7DE:t=fill:enable='gte(t,${n(speech)})'`
    : `,boxblur=18:2:enable='gte(t,${n(speech)})',drawbox=x=0:y=0:w=iw:h=ih:color=black@0.6:t=fill:enable='gte(t,${n(speech)})'`;
  g += '[base]';
  let last = '[base]';
  const inputs = ['-i', src, '-i', f('final.wav')];
  if (look === 'cartes' || look === 'objets') {
    // Masque de fondu (une image) pour raccorder ton image au haut flouté.
    await ffmpeg(['-f', 'lavfi', '-i', 'color=c=white:s=1080x1440', '-vf', "format=gray,geq=lum='255*min(1,pow(Y/160,1.5))'", '-frames:v', '1', f('masque.png')]);
    inputs.push('-loop', '1', '-i', f('masque.png'));
    g = g.replace('{MASK}', '2');
  }
  if (outroDur > 0 && logo && fs.existsSync(logo)) {
    inputs.push('-loop', '1', '-i', logo);
    g += `;[${inputs.filter(x => x === '-i').length - 1}:v]scale=260:-1,format=rgba[logo];${last}[logo]overlay=x=(W-w)/2:y=760:shortest=1:enable='gte(t,${n(speech)})'[lg]`;
    last = '[lg]';
  }
  // Schémas animés (vidéos 1080x1920 fournies avec le script), mis en page selon le style.
  let idx = inputs.filter(x => x === '-i').length;
  illus.forEach((w, i) => {
    inputs.push('-i', w.file);
    const d = n(w.end - w.start), a = n(w.start), on = `between(t,${a},${n(w.end)})`;
    const fade = `format=yuva420p,fade=in:st=0:d=${look === 'cinema' ? 0.5 : 0.2}:alpha=1,fade=out:st=${n(w.end - w.start - 0.25)}:d=0.25:alpha=1`;
    const clip = `[${idx}:v]fps=30,scale=1080:1920,setsar=1,tpad=stop_mode=clone:stop_duration=10,trim=0:${d},`;
    const pts = `,setpts=PTS-STARTPTS+${a}/TB[il${i}]`;
    if (look === 'propre') {
      g += `;${last}split[pa${i}][pb${i}];[pb${i}]boxblur=30:3,eq=brightness=-0.15[pc${i}];[pa${i}][pc${i}]overlay=0:0:enable='${on}'[pd${i}]`;
      g += `;${clip}crop=1080:1400:0:150,scale=900:-1,pad=iw+24:ih+24:12:12:white,${fade}${pts};[pd${i}][il${i}]overlay=x=(W-w)/2:y=200:eof_action=pass:enable='${on}'[ov${i}]`;
    } else if (look === 'science') {
      g += `;${last}split[pa${i}][pb${i}];[pb${i}]crop=1080:960:0:420[pc${i}];[pa${i}][pc${i}]overlay=0:960:enable='${on}'[pd${i}]`;
      g += `;${clip}crop=1080:1100:0:150,scale=-1:960,pad=1080:960:(ow-iw)/2:0:0x06121f,${fade}${pts};[pd${i}][il${i}]overlay=0:0:eof_action=pass:enable='${on}'[ov${i}]`;
    } else if (look === 'tiktok') {
      g += `;${clip}crop=1080:1400:0:150,scale=820:-1,pad=iw+16:ih+16:8:8:0x${(style.couleur || '#FFD600').slice(1)},${fade}${pts}`;
      g += `;${last}[il${i}]overlay=x=(W-w)/2:y='if(lt(t-${a},0.3),-h+(220+h)*(1-pow(1-(t-${a})/0.3,3)),220)':eof_action=pass:enable='${on}'[ov${i}]`;
    } else if (look === 'impact') {
      g += `;${clip}format=yuva420p,fade=out:st=${n(w.end - w.start - 0.25)}:d=0.25:alpha=1${pts}`;
      g += `;${last}[il${i}]overlay=x='if(lt(t-${a},0.22),1080*(1-(t-${a})/0.22),0)':y=0:eof_action=pass:enable='${on}'[ov${i}]`;
    } else if (look === 'objets') {
      // Scène plein écran, coupe franche (fondu très court).
      g += `;${clip}format=yuva420p,fade=in:st=0:d=0.08:alpha=1,fade=out:st=${n(w.end - w.start - 0.08)}:d=0.08:alpha=1${pts};${last}[il${i}]overlay=0:0:eof_action=pass:enable='${on}'[ov${i}]`;
    } else {
      g += `;${clip}${fade}${pts};${last}[il${i}]overlay=0:0:eof_action=pass:enable='${on}'[ov${i}]`;
    }
    last = `[ov${i}]`; idx++;
  });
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
