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

// Les 6 styles de montage. "classique" = le rendu d'origine.
const LOOKS = {
  classique: { nom: 'Classique', desc: 'Mots en majuscules, mot en cours en couleur, textes en pastille.' },
  impact: { nom: 'Impact', desc: 'Gros mots 2-3 à la fois, zooms alternés à chaque coupe, petit flash, schéma qui glisse.' },
  propre: { nom: 'Propre', desc: 'Phrase dans une pastille blanche, schéma en carte sur ton image floutée, titre du conseil en haut.' },
  science: { nom: 'Science', desc: 'Écran partagé pendant les schémas : schéma en haut, toi en bas.' },
  cinema: { nom: 'Cinéma', desc: 'Couleurs étalonnées, bandes noires, zoom lent, carton « 01 » avant chaque conseil.' },
  tiktok: { nom: 'TikTok dynamique', desc: 'Barre de progression, compteur « 1/5 », karaoké mot à mot, schéma qui tombe d\'en haut.' },
  cartes: { nom: 'Cartes', desc: 'Toi plus bas, carte sombre en haut (étiquette violette, titre avec mot clé en jaune, points qui apparaissent), sous-titres mot à mot, barre violette.' },
  objets: { nom: 'Objets', desc: 'Scènes photo sur fond crème avec gros chiffres orange (fournies avec le script), toi plus bas, texte foncé en deux lignes en haut, mot dit en orange, fin crème.' },
};
function lookOf(style) { return LOOKS[style && style.modele] ? style.modele : 'classique'; }
const RECT = (w, h) => `m 0 0 l ${w} 0 ${w} ${h} 0 ${h}`;
// Carte arrondie (dessin ASS) de largeur w, hauteur h, rayon r.
const ROUND = (w, h, r) => `m ${r} 0 l ${w - r} 0 b ${w} 0 ${w} 0 ${w} ${r} l ${w} ${h - r} b ${w} ${h} ${w} ${h} ${w - r} ${h} l ${r} ${h} b 0 ${h} 0 ${h} 0 ${h - r} l 0 ${r} b 0 0 0 0 ${r} 0`;
const inAny = (t, wins) => (wins || []).some(x => t >= x.start - 0.01 && t < x.end);

// Sous-titres et habillage propres à chaque style (sauf "classique", traité plus bas).
function lookEvents(look, { groups, style, overlays, duration, illus, cutsAt, upper, speechEnd }) {
  const hl = assColor(style.couleur, '#FFD600');
  const L = []; const ev = (layer, a, b, st, txt) => { if (b > a) L.push(`Dialogue: ${layer},${ts(a)},${ts(b)},${st},,0,0,0,,${txt}`); };
  const text = g => g.words.map(w => esc(w.w)).join(' ');
  const chap = (overlays || []).filter(o => o && o.texte && o.end > o.start).sort((a, b) => a.start - b.start);
  if (look === 'impact') {
    // 3 mots maximum à l'écran, le mot dit en couleur ; plus bas pendant un schéma
    for (const g of groups) {
      const ws = g.words.filter(w => w.w);
      for (let k = 0; k < ws.length; k += 3) {
        const part = ws.slice(k, k + 3);
        part.forEach((w, i) => {
          const end = i + 1 < part.length ? part[i + 1].start : (k + 3 < ws.length ? ws[k + 3].start : g.end);
          const y = inAny(w.start, illus) ? 1560 : 1240;
          ev(1, w.start, end, 'Cap', `{\\pos(540,${y})}` + part.map((x, j) => (j === i ? `{\\c${hl}}` : '{\\c&HFFFFFF&}') + esc(x.w.toUpperCase())).join(' '));
        });
      }
    }
    for (const t of cutsAt || []) ev(3, t, t + 0.12, 'Box', `{\\p1\\pos(0,0)\\c&HFFFFFF&\\alpha&H90&\\fad(0,110)}${RECT(1080, 1920)}`);
    for (const o of chap) ev(2, o.start, o.end, 'Chip', `{\\fad(150,150)\\pos(540,330)} ${esc(o.texte)} `);
  } else if (look === 'propre') {
    for (const g of groups) ev(1, g.start, g.end, 'Pill', '{\\fad(80,80)}' + text(g));
    chap.forEach((o, i) => ev(2, o.start, o.start + 2.2, 'Pill', `{\\an8\\pos(540,150)\\fs54\\fad(150,200)}Conseil ${i + 1} · ${esc(o.texte.charAt(0) + o.texte.slice(1).toLowerCase())}`));
  } else if (look === 'science') {
    for (const g of groups) {
      const on = inAny(g.start, illus);
      ev(1, g.start, g.end, on ? 'Mid' : 'Low', (on ? '{\\pos(540,960)}' : '') + text(g));
    }
    for (const o of chap) if (!inAny(o.start, illus)) ev(2, o.start, o.end, 'Chip', `{\\fad(150,150)\\pos(540,330)} ${esc(o.texte)} `);
  } else if (look === 'cinema') {
    for (const g of groups) ev(1, g.start, g.end, 'Fine', '{\\fad(120,120)}' + text(g));
    ev(5, 0, duration, 'Box', `{\\p1\\pos(0,0)\\c&H000000&}${RECT(1080, 170)}`);
    ev(5, 0, duration, 'Box', `{\\p1\\pos(0,1750)\\c&H000000&}${RECT(1080, 170)}`);
    chap.forEach((o, i) => {
      ev(6, o.start - 0.05, o.start + 1.25, 'Box', `{\\p1\\pos(0,0)\\c&H000000&\\fad(0,250)}${RECT(1080, 1920)}`);
      ev(7, o.start, o.start + 1.2, 'Num', `{\\pos(540,880)\\fad(150,250)\\t(0,1200,\\fscx106\\fscy106)}${String(i + 1).padStart(2, '0')}`);
      ev(7, o.start + 0.15, o.start + 1.2, 'Lab', `{\\pos(540,1080)\\fad(200,250)}${esc(o.texte.toUpperCase())}`);
    });
  } else if (look === 'tiktok') {
    for (const g of groups) {
      const ws = g.words.filter(w => w.w); if (!ws.length) continue;
      const k = ws.map(w => `{\\k${Math.max(1, Math.round((w.end - w.start) * 100))}}${esc(w.w)}`).join(' ');
      ev(1, ws[0].start, g.end, 'Kara', '{\\fad(50,0)}' + k);
    }
    ev(5, 0, duration, 'Box', `{\\p1\\pos(0,0)\\c&HFFFFFF&\\alpha&HA0&}${RECT(1080, 14)}`);
    ev(6, 0, duration, 'Box', `{\\p1\\pos(0,0)\\c${hl}\\fscx0\\t(0,${Math.round(duration * 1000)},\\fscx100)}${RECT(1080, 14)}`);
    chap.forEach((o, i) => {
      const end = i + 1 < chap.length ? chap[i + 1].start : speechEnd;
      const lab = `${i + 1}/${chap.length}  ${esc(o.texte.toUpperCase()).slice(0, 18)}`;
      ev(5, o.start, end, 'Tag', `{\\pos(60,96)\\fad(150,0)\\3c${hl}}${lab}`);
    });
  } else if (look === 'cartes') {
    // Sous-titres mot à mot : les mots apparaissent au fil de la parole, le mot dit en violet clair.
    for (const g of groups) {
      const ws = g.words.filter(w => w.w);
      ws.forEach((w, i) => {
        const end = i + 1 < ws.length ? ws[i + 1].start : g.end;
        ev(1, w.start, end, 'CSub', ws.slice(0, i + 1).map((x, j) => (j === i ? '{\\c&HFA8BA7&}' : '{\\c&HFFFFFF&}') + esc(x.w)).join(' '));
      });
    }
    ev(5, 0, duration, 'Box', `{\\p1\\pos(0,0)\\c&HF65C8B&\\fscx0\\t(0,${Math.round(duration * 1000)},\\fscx100)}${RECT(1080, 10)}`);
    // Une carte par conseil, de son début au conseil suivant ; ses points (facultatifs) apparaissent un à un.
    const X = 100, Y = 230, CW = 880;
    chap.forEach((o, i) => {
      const end = i + 1 < chap.length ? chap[i + 1].start : speechEnd;
      if (end <= o.start) return;
      const pts = (o.points || []).filter(Boolean).slice(0, 3);
      const label = `Conseil ${i + 1}`, pw = 34 + label.length * 16;
      const words = esc(o.texte).toLowerCase().split(/\s+/).filter(Boolean);
      if (words.length) words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
      const title = words.length > 1 ? words.slice(0, -1).join(' ') + ' {\\c&H15CCFA&}' + words[words.length - 1] : `{\\c&H15CCFA&}${words.join('')}`;
      const tl = words.join(' ').length, fs = tl <= 16 ? 50 : tl <= 22 ? 42 : 36;
      for (let k = 0; k <= pts.length; k++) {
        const a = o.start + (end - o.start) * k / (pts.length + 1), b = k < pts.length ? o.start + (end - o.start) * (k + 1) / (pts.length + 1) : end;
        const fad = k === 0 ? '\\fad(200,0)' : '', h = 108 + k * 74 + (k ? 12 : 0);
        ev(3, a, b, 'Box', `{\\p1\\pos(${X},${Y})\\c&H262020&\\1a&H20&${fad}}${ROUND(CW, h, 32)}`);
        ev(4, a, b, 'Box', `{\\p1\\pos(${X + 36},${Y + 30})\\c&HED3A7C&${fad}}${ROUND(pw, 48, 11)}`);
        ev(5, a, b, 'CPill', `{\\an5\\pos(${X + 36 + pw / 2},${Y + 54})${fad}}${label}`);
        ev(5, a, b, 'CTitle', `{\\an4\\q2\\fs${fs}\\pos(${X + 36 + pw + 20},${Y + 54})${fad}}${title}`);
        for (let j = 0; j < k; j++) {
          const y = Y + 108 + j * 74, on = j === k - 1;
          ev(4, a, b, 'Box', `{\\p1\\pos(${X + 36},${y})\\c&HFFFFFF&\\1a&HEB&}${RECT(CW - 72, 2)}`);
          ev(5, a, b, 'Box', `{\\p1\\pos(${X + 40},${y + 33})\\c${on ? '&H5EC522&' : '&HF65C8B&'}}${ROUND(12, 12, 6)}`);
          ev(5, a, b, 'CBul', `{\\an4\\q2\\pos(${X + 68},${y + 39})\\c${on ? '&HFFFFFF&' : '&HAAA1A1&'}}${esc(pts[j])}`);
        }
      }
    });
  } else if (look === 'objets') {
    // Texte en haut sur deux lignes : petite ligne grise + grande ligne foncée. Phrases de 6 mots max.
    // Mots déjà dits foncés, mot dit en orange, mots à venir transparents.
    const all = groups.flatMap(g => g.words.filter(w => w.w).map(w => ({ ...w, gEnd: g.end })));
    const chunks = []; let c = [];
    all.forEach((w, i) => {
      c.push(w);
      const nx = all[i + 1];
      if (/[.,!?…:;]$/.test(w.w) || c.length >= 6 || !nx || nx.start - w.end > 0.8) { chunks.push(c); c = []; }
    });
    chunks.forEach((c, k) => {
      const n1 = c.length < 3 ? 0 : Math.floor((c.length * 2 + 4) / 5);
      const nextStart = k + 1 < chunks.length ? chunks[k + 1][0].start : speechEnd;
      c.forEach((w, j) => {
        const end = j + 1 < c.length ? c[j + 1].start : Math.min(w.end + 0.35, nextStart);
        const word = (x, i, past) => {
          const t = esc(x.w.replace(/[,.]$/, ''));
          if (i === j) return `{\\c&H0074E8&\\alpha&H00&}${t}`;
          return `{\\c${past}\\alpha&H${i < j ? '00' : 'A0'}&}${t}`;
        };
        if (n1) ev(1, w.start, end, 'OL1', c.slice(0, n1).map((x, i) => word(x, i, '&H555555&')).join(' '));
        ev(1, w.start, end, 'OL2', c.slice(n1).map((x, i) => word(x, i + n1, '&H222222&')).join(' '));
      });
    });
  }
  return L;
}

function buildAss({ groups = [], style = {}, intro, outro, overlays = [], duration, illus = [], cutsAt = [] }) {
  const look = lookOf(style);
  const hl = assColor(style.couleur, '#FFD600');
  const size = Math.max(50, Math.min(130, Number(style.taille) || 92));
  const marginV = POSITIONS[style.position] || POSITIONS.bas;
  const upper = style.majuscules !== false;
  const lines = [];
  if (look !== 'classique') lines.push(...lookEvents(look, { groups, style, overlays, duration, illus, cutsAt, upper, speechEnd: duration - ((outro && outro.duree) || 0) }));
  else for (const g of groups) {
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
  if (look === 'classique') for (const o of overlays) {
    if (!o || !o.texte || !(o.end > o.start)) continue;
    lines.push(`Dialogue: 2,${ts(o.start)},${ts(o.end)},Chip,,0,0,0,,{\\fad(150,150)\\pos(540,330)} ${esc(o.texte)} `);
  }
  if (outro && outro.duree > 0 && duration) {
    const s = duration - outro.duree;
    const dk = look === 'objets' ? '\\c&H222222&\\4a&HFF&\\bord0' : '';
    const dk2 = look === 'objets' ? '\\c&H555555&\\4a&HFF&\\bord0' : '';
    if (look === 'objets') {
      if (outro.texte) lines.push(`Dialogue: 2,${ts(s + 0.1)},${ts(duration)},Big,,0,0,0,,{\\fad(200,0)\\pos(540,1180)${dk}}${esc(outro.texte)}`);
      if (outro.sousTexte) lines.push(`Dialogue: 2,${ts(s + 0.3)},${ts(duration)},Sub,,0,0,0,,{\\fad(200,0)\\pos(540,1380)${dk2}}${esc(outro.sousTexte)}`);
      if (outro.mention) lines.push(`Dialogue: 2,${ts(s + 0.6)},${ts(duration)},Chip,,0,0,0,,{\\fad(200,0)\\pos(540,1600)} ${esc(outro.mention)} `);
    } else {
    if (outro.texte) lines.push(`Dialogue: 2,${ts(s + 0.1)},${ts(duration)},Big,,0,0,0,,{\\fad(200,0)\\pos(540,1180)}${esc(outro.texte)}`);
    if (outro.sousTexte) lines.push(`Dialogue: 2,${ts(s + 0.3)},${ts(duration)},Sub,,0,0,0,,{\\fad(200,0)\\pos(540,1380)}${esc(outro.sousTexte)}`);
    if (outro.mention) lines.push(`Dialogue: 2,${ts(s + 0.6)},${ts(duration)},Chip,,0,0,0,,{\\fad(200,0)\\pos(540,1600)} ${esc(outro.mention)} `);
    }
  }
  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${W}
PlayResY: ${H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display Black,${look === 'impact' ? 96 : size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,${Math.round(size / 13)},3,2,60,60,${marginV},1
Style: Intro,Inter Display Black,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,8,4,5,70,70,0,1
Style: Big,Inter Display Black,110,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,8,4,5,60,60,0,1
Style: Sub,Inter Display,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,4,2,5,70,70,0,1
Style: Chip,Inter Display,54,&H00111111,&H00FFFFFF,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,0,0,3,16,0,5,60,60,0,1
Style: Box,Inter Display,10,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1
Style: Pill,Inter Display,58,&H00111111,&H00111111,&H00FFFFFF,&H00FFFFFF,-1,0,0,0,100,100,0,0,3,18,0,2,120,120,300,1
Style: Mid,Inter Display,62,${hl},${hl},&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,5,0,5,60,60,0,1
Style: Low,Inter Display,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,6,0,2,80,80,300,1
Style: Fine,Inter Display,52,&H00F2F2F2,&H00F2F2F2,&H00000000,&H96000000,0,0,0,0,100,100,1,0,1,0,3,2,120,120,250,1
Style: Num,Inter Display Black,300,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: Lab,Inter Display,46,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,12,0,1,0,0,5,0,0,0,1
Style: Kara,Inter Display,76,${hl},&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,7,3,2,80,80,360,1
Style: CSub,Inter Display,72,&H00FFFFFF,&H00FFFFFF,&H40000000,&H80000000,-1,0,0,0,100,100,-1,0,1,2,4,2,70,70,420,1
Style: CTitle,Inter Display Black,50,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
Style: CPill,Inter Display,28,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
Style: CBul,Inter Display,33,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,4,0,0,0,1
Style: OL1,Inter Display,52,&H00555555,&H00555555,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,8,60,60,210,1
Style: OL2,Inter Display Black,80,&H00222222,&H00222222,&H00000000,&H00000000,0,0,0,0,100,100,-1,0,1,0,0,8,60,60,275,1
Style: Tag,Inter Display Black,50,&H00000000,&H00FFFFFF,${hl},${hl},0,0,0,0,100,100,0,0,3,14,0,7,0,0,0,1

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

const SUBS_API = { LOOKS, lookOf, groupWords, retextGroup, buildAss, buildSrt, assColor, ts, srtTs };
if (typeof module !== 'undefined' && module.exports) module.exports = SUBS_API;
if (typeof window !== 'undefined') window.StudioSubs = SUBS_API;
