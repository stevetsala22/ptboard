'use strict';
const { spawn } = require('child_process');
const fs = require('fs');

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';

// Esegue un comando; onProgress(secondi elaborati) se si usa "-progress pipe:1".
function run(bin, args, { onProgress, timeoutMs = 60 * 60 * 1000, cwd } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'], cwd, windowsHide: true });
    let out = '', err = '';
    const timer = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('timeout')); }, timeoutMs);
    p.stdout.on('data', d => {
      const s = d.toString(); out += s; if (out.length > 2e6) out = out.slice(-1e6);
      if (onProgress) { const m = /out_time_ms=(\d+)/g; let x, last = null; while ((x = m.exec(s))) last = x[1]; if (last) onProgress(Number(last) / 1e6); }
    });
    p.stderr.on('data', d => { err += d.toString(); if (err.length > 2e5) err = err.slice(-1e5); });
    p.on('error', e => { clearTimeout(timer); reject(e); });
    p.on('close', code => {
      clearTimeout(timer);
      if (code === 0) resolve({ out, err });
      else reject(Object.assign(new Error(`${bin} code ${code}: ${err.split('\n').filter(Boolean).slice(-4).join(' | ')}`), { stderr: err }));
    });
  });
}
const ffmpeg = (args, opts) => run(FFMPEG, ['-hide_banner', '-nostdin', '-y', ...args], opts);

// Informazioni sul video: durata, dimensioni GIA' ruotate (i video iPhone portano la rotazione nei metadati).
async function probe(file) {
  const { out } = await run(FFPROBE, ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file]);
  const j = JSON.parse(out);
  const v = (j.streams || []).find(s => s.codec_type === 'video');
  const a = (j.streams || []).find(s => s.codec_type === 'audio');
  let rotation = 0;
  if (v) {
    if (v.tags && v.tags.rotate) rotation = Number(v.tags.rotate) || 0;
    for (const sd of v.side_data_list || []) if (typeof sd.rotation === 'number') rotation = sd.rotation;
  }
  const swap = Math.abs(rotation) % 180 === 90;
  const [n, d] = String((v && (v.avg_frame_rate || v.r_frame_rate)) || '30/1').split('/').map(Number);
  return {
    duration: Number((j.format && j.format.duration) || (v && v.duration) || 0),
    width: v ? (swap ? v.height : v.width) : 0,
    height: v ? (swap ? v.width : v.height) : 0,
    rotation, fps: d ? n / d : 30, hasVideo: !!v, hasAudio: !!a,
    size: Number((j.format && j.format.size) || 0),
  };
}

// Audio mono 16 kHz (per Whisper) + inviluppo del volume in dBFS, un valore ogni stepMs.
async function extractAudio(src, wavOut, stepMs = 50) {
  await ffmpeg(['-i', src, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wavOut]);
  const buf = fs.readFileSync(wavOut);
  let off = 12, dataOff = 44, dataLen = buf.length - 44;
  while (off + 8 <= buf.length) { // cerca il blocco "data" del WAV
    const id = buf.toString('ascii', off, off + 4), len = buf.readUInt32LE(off + 4);
    if (id === 'data') { dataOff = off + 8; dataLen = Math.min(len, buf.length - dataOff); break; }
    off += 8 + len + (len % 2);
  }
  const n = Math.floor(dataLen / 2), per = Math.round(16000 * stepMs / 1000), env = [];
  for (let i = 0; i < n; i += per) {
    let sum = 0, c = 0;
    for (let k = i; k < Math.min(n, i + per); k++) { const s = buf.readInt16LE(dataOff + k * 2) / 32768; sum += s * s; c++; }
    const rms = Math.sqrt(sum / Math.max(1, c));
    env.push(rms > 0 ? Math.max(-90, Math.round(20 * Math.log10(rms) * 10) / 10) : -90);
  }
  return { envelope: env, stepMs, duration: n / 16000 };
}

// Misura del volume (EBU R128) per la normalizzazione in due passaggi.
async function measureLoudness(file) {
  const { err } = await ffmpeg(['-i', file, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-']);
  const m = err.slice(err.lastIndexOf('{')); const j = JSON.parse(m.slice(0, m.indexOf('}') + 1));
  return { I: j.input_i, TP: j.input_tp, LRA: j.input_lra, thresh: j.input_thresh, offset: j.target_offset };
}
async function integratedLoudness(file) {
  const { err } = await ffmpeg(['-i', file, '-af', 'ebur128', '-f', 'null', '-']);
  const m = /I:\s+(-?[\d.]+) LUFS/g; let x, last = null; while ((x = m.exec(err))) last = Number(x[1]);
  return last;
}

module.exports = { run, ffmpeg, probe, extractAudio, measureLoudness, integratedLoudness, FFMPEG };
