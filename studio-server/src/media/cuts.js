'use strict';
// Coupe automatiche: silenzi (dall'inviluppo del volume) + esitazioni ("euh", "hum"...).
// Funzioni pure, usate dal server (render) e dalla pagina (anteprima istantanea delle coupe):
// il file e' servito anche al browser, quindi niente require/Node qui dentro.

const HESITATIONS = /^(e+u+h*|h?e+u+h+|eh+|euhm+|hum+|hm+|mm+|um+|uh+|ehm+|bah|ben|erm+|ah+)$/i;

function clean(w) { return String(w || '').toLowerCase().replace(/[.,;:!?…«»"“”()\-]/g, '').trim(); }
function isHesitation(word) { const c = clean(word); return !!c && HESITATIONS.test(c); }

// Silenzi: tratti in cui il volume (dB, un valore ogni stepMs) resta sotto la soglia per almeno minSilence secondi.
function silencesFromEnvelope(env, stepMs, thresholdDb, minSilence) {
  const out = []; const step = stepMs / 1000; let start = null;
  for (let i = 0; i <= env.length; i++) {
    const quiet = i < env.length && env[i] < thresholdDb;
    if (quiet && start === null) start = i * step;
    if (!quiet && start !== null) {
      const end = i * step;
      if (end - start >= minSilence) out.push({ start: round(start), end: round(end) });
      start = null;
    }
  }
  return out;
}

function hesitationCuts(words) {
  return (words || []).filter(w => isHesitation(w.w)).map(w => ({ start: w.start, end: w.end, raison: 'hesitation', mot: w.w }));
}

// Unisce tratti sovrapposti o vicini (< gap secondi).
function mergeRanges(ranges, gap = 0.05) {
  const r = ranges.filter(x => x.end > x.start).map(x => ({ ...x })).sort((a, b) => a.start - b.start);
  const out = [];
  for (const x of r) {
    const last = out[out.length - 1];
    if (last && x.start <= last.end + gap) last.end = Math.max(last.end, x.end);
    else out.push(x);
  }
  return out;
}

// Dai tagli ai tratti da TENERE. padding = respiro lasciato prima e dopo la voce (s).
// minKeep: un pezzo tenuto piu' corto di cosi' viene scartato (rumore isolato).
function keepSegments(duration, cuts, { padding = 0.12, minKeep = 0.25 } = {}) {
  const shrunk = cuts.map(c => {
    const atStart = c.start <= 0.01, atEnd = c.end >= duration - 0.01;
    const pad = c.raison === 'hesitation' ? 0.02 : padding; // un "euh" si taglia netto
    return { start: atStart ? 0 : c.start + pad, end: atEnd ? duration : c.end - pad };
  }).filter(c => c.end - c.start > 0.05);
  const merged = mergeRanges(shrunk, 0);
  const keep = []; let t = 0;
  for (const c of merged) {
    if (c.start > t) keep.push({ start: round(t), end: round(c.start) });
    t = Math.max(t, c.end);
  }
  if (t < duration) keep.push({ start: round(t), end: round(duration) });
  return keep.filter(s => s.end - s.start >= minKeep);
}

// Proposta completa: silenzi + esitazioni (le esitazioni si possono disattivare una per una nella pagina).
function proposeCuts({ duration, envelope, stepMs, words }, opts = {}) {
  const { thresholdDb = -40, minSilence = 0.45, hesitations = true } = opts;
  const silences = silencesFromEnvelope(envelope || [], stepMs || 50, thresholdDb, minSilence)
    .map(s => ({ ...s, raison: 'silence' }));
  const hes = hesitations ? hesitationCuts(words) : [];
  return [...silences, ...hes].sort((a, b) => a.start - b.start);
}

function totalDuration(segments) { return round(segments.reduce((s, x) => s + (x.end - x.start), 0)); }

// Tempo nel video sorgente -> tempo nel video montato (null se il punto e' stato tagliato).
function mapTime(t, segments) {
  let acc = 0;
  for (const s of segments) {
    if (t < s.start) return null;
    if (t <= s.end) return round(acc + (t - s.start));
    acc += s.end - s.start;
  }
  return null;
}

// Parole riportate sul montaggio: si tengono solo quelle (quasi) intere nei tratti tenuti.
function remapWords(words, segments) {
  const out = [];
  for (const w of words || []) {
    if (isHesitation(w.w)) continue;
    const mid = (w.start + w.end) / 2;
    const seg = segments.find(s => mid >= s.start && mid <= s.end);
    if (!seg) continue;
    const a = mapTime(Math.max(w.start, seg.start), segments);
    const b = mapTime(Math.min(w.end, seg.end), segments);
    if (a === null || b === null) continue;
    out.push({ w: w.w, start: a, end: Math.max(b, a + 0.05), s: w.start }); // s = istante nella prise (chiave delle modifiche)
  }
  return out;
}

function round(x) { return Math.round(x * 1000) / 1000; }

const CUTS_API = { HESITATIONS, isHesitation, silencesFromEnvelope, hesitationCuts, mergeRanges, keepSegments, proposeCuts, totalDuration, mapTime, remapWords };
if (typeof module !== 'undefined' && module.exports) module.exports = CUTS_API;
if (typeof window !== 'undefined') window.StudioCuts = CUTS_API;
