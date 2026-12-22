'use strict';
// Trascrizione VERA con whisper.cpp (saltata se whisper-cli o il modello non sono disponibili).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { makeTake, hasEspeak } = require('./fixtures');
const { extractAudio } = require('../src/media/ffmpeg');
const { alignWords } = require('../src/media/cuts');

function hasWhisper() { try { execFileSync(process.env.WHISPER_BIN || 'whisper-cli', ['--help'], { stdio: 'ignore' }); return true; } catch { return false; } }
const skip = !hasEspeak() ? 'espeak-ng absent' : !hasWhisper() ? 'whisper-cli absent (installé dans l\'image Docker)' : false;

test('Whisper : mots horodatés en français', { skip, timeout: 600000 }, async () => {
  const { transcribe } = require('../src/media/transcribe');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-whisper-'));
  const take = makeTake(path.join(dir, 'src'));
  const wav = path.join(dir, 'a.wav'); const audio = await extractAudio(take.file, wav);
  const raw = await transcribe(wav, { lang: 'fr', prompt: "Faut-il s'étirer avant le sport ?" });
  const words = alignWords(raw, audio.envelope, audio.stepMs);
  console.log('premier mot brut', raw[0].start, '-> recalé', words[0].start, '(voix réelle à 0,8 s)');
  assert.ok(Math.abs(words[0].start - 0.8) < 0.15, 'premier mot recalé sur la voix');
  const txt = words.map(w => w.w.toLowerCase()).join(' ');
  console.log('transcription :', txt);
  console.log('mots :', JSON.stringify(words.slice(0, 6)));
  assert.ok(words.length >= 10, 'assez de mots');
  assert.match(txt, /sport/); assert.match(txt, /blessure/); assert.match(txt, /échauffement|echauffement/);
  for (let i = 1; i < words.length; i++) assert.ok(words[i].start >= words[i - 1].start - 0.05, 'horaires dans l\'ordre');
  const sport = words.find(w => /sport/i.test(w.w));
  const ref = take.words.find(w => /sport/i.test(w.w));
  assert.ok(Math.abs(sport.start - ref.start) < 0.8, `"sport" vers ${ref.start}s, trouvé à ${sport.start}s`);
});
