'use strict';
// Trascrizione con Whisper (whisper.cpp, open source, gira sul nostro server: 0 euro, nessun account).
// Orari parola per parola con --max-len 1 --split-on-word. Il modello si scarica alla prima
// trascrizione (circa 140 Mo) e resta in memoria finche' il server e' acceso.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { run } = require('./ffmpeg');

const MODEL_NAME = process.env.WHISPER_MODEL || 'base';
const MODEL_URL = process.env.WHISPER_MODEL_URL || `https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-${MODEL_NAME}.bin`;
const modelDir = () => process.env.WHISPER_MODEL_DIR || path.join(os.tmpdir(), 'whisper-models'); // lu au moment voulu

let downloading = null;
async function ensureModel() {
  const file = path.join(modelDir(), `ggml-${MODEL_NAME}.bin`);
  if (fs.existsSync(file) && fs.statSync(file).size > 1e6) return file;
  if (!downloading) downloading = (async () => {
    fs.mkdirSync(modelDir(), { recursive: true });
    const res = await fetch(MODEL_URL);
    if (!res.ok) throw new Error('modele_whisper_' + res.status);
    const tmp = file + '.part';
    fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
    fs.renameSync(tmp, file);
    return file;
  })().finally(() => { downloading = null; });
  return downloading;
}

// Legge l'output JSON di whisper.cpp (-oj) -> [{w, start, end}] in secondi.
function parseWhisperJson(j) {
  const segs = (j && j.transcription) || [];
  const words = [];
  for (const s of segs) {
    const text = String(s.text || '').trim();
    if (!text || /^\[.*\]$/.test(text) || /^\(.*\)$/.test(text)) continue; // [Musique], (rires)...
    const from = (s.offsets && s.offsets.from) / 1000, to = (s.offsets && s.offsets.to) / 1000;
    if (!(to >= from)) continue;
    // Whisper attacca a volte la punteggiatura da sola: la riunisce alla parola precedente.
    if (/^[.,!?;:…]+$/.test(text) && words.length) { words[words.length - 1].w += text; continue; }
    words.push({ w: text, start: Math.round(from * 1000) / 1000, end: Math.round(to * 1000) / 1000 });
  }
  return words;
}

// prompt: il testo del copione aiuta Whisper a scrivere bene i nomi (PT Board, termini tecnici).
async function transcribe(wavFile, { lang = 'fr', prompt = '' } = {}) {
  const model = await ensureModel();
  const outBase = wavFile.replace(/\.wav$/, '') + '-whisper';
  const threads = String(Math.max(1, Math.min(8, os.cpus().length)));
  const args = ['-m', model, '-f', wavFile, '-l', lang || 'auto', '-t', threads, '-ml', '1', '-sow', '-oj', '-of', outBase, '-np'];
  if (prompt) args.push('--prompt', String(prompt).slice(0, 600));
  await run(process.env.WHISPER_BIN || 'whisper-cli', args, { timeoutMs: 30 * 60 * 1000 });
  const j = JSON.parse(fs.readFileSync(outBase + '.json', 'utf8'));
  return parseWhisperJson(j);
}

module.exports = { transcribe, parseWhisperJson, ensureModel };
