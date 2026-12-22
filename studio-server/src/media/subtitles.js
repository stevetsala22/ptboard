'use strict';
// Sottotitoli stile TikTok (ASS, bruciati con libass) + file .srt.
// Gruppi di 2-4 parole, parola in corso evidenziata, piccolo effetto "pop" a ogni gruppo.
// Funzioni pure: il file e' servito anche alla pagina (raggruppamento e modifica dei sottotitoli).

const W = 1080, H = 1920;

// Gruppi: max `max` parole o `maxChars` caratteri; si va a capo dopo la punteggiatura o una pausa.
function groupWords(words, { min = 2, max = 4, maxChars = 20, pause = 0.6 } = {}) {
  const groups = []; let g = [];
  const flush = () => { if (g.length) groups.push({ start: g[0].start, end: g[g.length - 1].end, words: g }); g = []; };
  for (let i = 0; i < (words || []).length; i++) {
    const w = words[i], next = words[i + 1];
    g.push(w);
    const chars = g.map(x => x.w).join(' ').length;
    const punct = /[.!?…:;,]$/.test(w.w);
    const gap = next ? next.start - w.end : 0;
    if (g.length >= max || chars >= maxChars || (g.length >= min && (punct || gap > pause)) || (punct && /[.!?…]$/.test(w.w)) || gap > 1.2) flush();
  }
  flush();
  return groups;
}

// Testo di un gruppo modificato a mano: i tempi vengono ridistribuiti sulle nuove parole.
function retextGroup(group, text) {
  const parts = String(text || '').trim().split(/\s+/).filter(Boolean).slice(0, 12);
  if (!parts.length) return { ...group, words: [] };
  const d = (group.end - group.start) / parts.length;
  return { start: group.start, end: group.end, words: parts.map((w, i) => ({ w, start: r(group.start + i * d), end: r(group.start + (i + 1) * d) })) };
}

function ts(s) {
  s = Math.max(0, s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${sec.toFixed(2).padStart(5, '0')}`;
}
function srtTs(s) {
  s = Math.max(0, s);
  const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000), sec = Math.floor(ms % 60000 / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`;
}
// Testo sicuro per ASS: niente graffe (comandi) ne' a capo grezzi.
function esc(t) { return String(t || '').replace(/[{}]/g, '').replace(/\\/g, '').replace(/\r?\n/g, '\\N'); }
// Colore "#RRGGBB" -> ASS "&H00BBGGRR&"
function assColor(hex, fallback = '#FFD600') {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '') || /^#?([0-9a-f]{6})$/i.exec(fallback);
  const v = m[1]; return `&H00${v.slice(4, 6)}${v.slice(2, 4)}${v.slice(0, 2)}&`.toUpperCase();
}

const POSITIONS = { bas: 560, milieu: 860, haut: 1250 }; // MarginV dal basso

function buildAss({ groups = [], style = {}, intro, outro, overlays = [], duration }) {
  const hl = assColor(style.couleur, '#FFD600');
  const size = Math.max(50, Math.min(130, Number(style.taille) || 92));
  const marginV = POSITIONS[style.position] || POSITIONS.bas;
  const upper = style.majuscules !== false;
  const lines = [];
  for (const g of groups) {
    const ws = g.words.filter(w => w.w);
    ws.forEach((w, i) => {
      const end = i + 1 < ws.length ? ws[i + 1].start : g.end;
      if (end <= w.start) return;
      const txt = ws.map((x, j) => {
        const t = esc(upper ? x.w.toUpperCase() : x.w);
        return j === i ? `{\\c${hl}}${t}{\\c&HFFFFFF&}` : t;
      }).join(' ');
      const pop = i === 0 ? '{\\fscx88\\fscy88\\t(0,110,\\fscx100\\fscy100)}' : '';
      lines.push(`Dialogue: 1,${ts(w.start)},${ts(end)},Cap,,0,0,0,,${pop}${txt}`);
    });
  }
  if (intro && intro.texte && intro.duree > 0) {
    lines.push(`Dialogue: 2,${ts(0)},${ts(intro.duree)},Intro,,0,0,0,,{\\fad(120,200)\\pos(540,700)}${esc(intro.texte)}`);
  }
  for (const o of overlays) {
    if (!o || !o.texte || !(o.end > o.start)) continue;
    lines.push(`Dialogue: 2,${ts(o.start)},${ts(o.end)},Chip,,0,0,0,,{\\fad(150,150)\\pos(540,330)} ${esc(o.texte)} `);
  }
  if (outro && outro.duree > 0 && duration) {
    const s = duration - outro.duree;
    if (outro.texte) lines.push(`Dialogue: 2,${ts(s + 0.1)},${ts(duration)},Big,,0,0,0,,{\\fad(200,0)\\pos(540,1180)}${esc(outro.texte)}`);
    if (outro.sousTexte) lines.push(`Dialogue: 2,${ts(s + 0.3)},${ts(duration)},Sub,,0,0,0,,{\\fad(200,0)\\pos(540,1380)}${esc(outro.sousTexte)}`);
    if (outro.mention) lines.push(`Dialogue: 2,${ts(s + 0.6)},${ts(duration)},Chip,,0,0,0,,{\\fad(200,0)\\pos(540,1600)} ${esc(outro.mention)} `);
  }
  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display Black,${size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,${Math.round(size / 13)},3,2,60,60,${marginV},1
Style: Intro,Inter Display Black,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,8,4,5,70,70,0,1
Style: Big,Inter Display Black,110,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,8,4,5,60,60,0,1
Style: Sub,Inter Display,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,5,70,70,0,1
Style: Chip,Inter Display,54,&H00111111,&H00FFFFFF,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${lines.join('\n')}
`;
}

function buildSrt(groups) {
  return groups.filter(g => g.words.length).map((g, i) =>
    `${i + 1}\n${srtTs(g.start)} --> ${srtTs(g.end)}\n${g.words.map(w => w.w).join(' ')}\n`).join('\n');
}

function r(x) { return Math.round(x * 1000) / 1000; }

const SUBS_API = { groupWords, retextGroup, buildAss, buildSrt, assColor, ts, srtTs };
if (typeof module !== 'undefined' && module.exports) module.exports = SUBS_API;
if (typeof window !== 'undefined') window.StudioSubs = SUBS_API;
