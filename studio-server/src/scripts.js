'use strict';
// Copioni. Opzione 0 euro: niente API. Il studio prepara la consigna da incollare in claude.ai
// (con la descrizione di PT Board e il CTA dei Réglages), poi legge la risposta incollata (JSON).

const WPS = 2.5; // parole al secondo, ritmo parlato
const TONS = { educatif: 'éducatif et clair', ludique: 'ludique et léger', motivant: 'motivant et énergique', mythe: '« mythe ou réalité » : annonce une idée reçue puis tranche avec les preuves', quiz: 'quiz : pose une question, laisse 2 secondes, puis donne la réponse' };
const PUBLICS = { debutant: 'débutants', confirme: 'pratiquants confirmés', coachs: 'coachs sportifs et personal trainers' };
const LANGUES = { fr: 'français', it: 'italien', en: 'anglais' };
const DUREES = [15, 30, 60, 90];
const STATUTS = ['brouillon', 'filme', 'publie'];

const DEFAULT_SETTINGS = {
  saasNom: 'PT Board',
  saasDescription: "Application pour coachs sportifs : bilans, programmes d'entraînement créés en quelques minutes, lien à envoyer au client qui suit ses séances sur son téléphone. Gratuite jusqu'à 3 clients.",
  cta: 'Crée les programmes de tes clients en 2 minutes avec PT Board',
  mention: 'Lien en bio',
  lien: 'personaltrainerboard.com',
  sousTitres: { couleur: '#FFD600', position: 'bas', taille: 92 },
};

function str(x, max) { return String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, max); }

function cleanBrief(b = {}) {
  return {
    theme: str(b.theme, 60) || 'sport',
    sujet: str(b.sujet, 300),
    ton: TONS[b.ton] ? b.ton : 'educatif',
    duree: DUREES.includes(Number(b.duree)) ? Number(b.duree) : 30,
    langue: LANGUES[b.langue] ? b.langue : 'fr',
    public: PUBLICS[b.public] ? b.public : 'debutant',
  };
}

const SCHEMA_EXEMPLE = `{
  "accroche": "phrase choc dite dans les 3 premières secondes",
  "phrases": ["phrase courte 1", "phrase courte 2", "..."],
  "cta": "appel à l'action final vers l'application",
  "titre": "titre TikTok",
  "description": "description TikTok (1 à 3 phrases)",
  "hashtags": ["#sport", "#..."],
  "textesEcran": [{ "texte": "MOT CLÉ À L'ÉCRAN", "phrase": 1 }],
  "illustrations": ["idée de plan ou d'illustration"]
}`;

function buildPrompt({ brief, settings, action, current }) {
  const b = cleanBrief(brief); const s = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  const mots = Math.round(b.duree * WPS);
  const base = [
    `Tu écris le script d'une vidéo TikTok verticale de ${b.duree} secondes, filmée face caméra avec un téléprompteur.`,
    `Thème : ${b.theme}. Sujet précis : ${b.sujet || '(à choisir, original et utile)'}.`,
    `Ton : ${TONS[b.ton]}. Public : ${PUBLICS[b.public]}. Langue du script : ${LANGUES[b.langue]}.`,
    '',
    'Règles :',
    `- Environ ${mots} mots au total, accroche et appel à l'action compris (rythme parlé de 2,5 mots par seconde).`,
    "- Accroche forte, dite dans les 3 premières secondes.",
    '- Phrases courtes (moins de 15 mots), faciles à lire au téléprompteur, une idée par phrase.',
    "- Rigueur scientifique : uniquement des informations reconnues par la recherche en sport et en nutrition. Pas d'affirmation médicale non fondée, pas de diagnostic, pas de promesse de résultat.",
    "- Si le sujet touche aux douleurs ou aux blessures, ajoute une phrase prudente du type « en cas de douleur, consulte un professionnel de santé ».",
    `- Termine par un appel à l'action vers ${s.saasNom} : ${s.saasDescription} Appel à l'action souhaité : « ${s.cta} ». Mention : « ${s.mention} ».`,
    '- 2 à 4 textes à l\'écran (1 à 4 mots chacun), avec le numéro de la phrase où ils apparaissent.',
    '- 5 à 8 hashtags pertinents.',
    '',
    'Réponds UNIQUEMENT avec un objet JSON valide, sans texte autour, selon ce modèle :',
    SCHEMA_EXEMPLE,
  ];
  const cur = current ? JSON.stringify(current, null, 1) : '';
  const actions = {
    regenerer: "Propose une NOUVELLE version, différente de celle-ci :",
    court: `Raccourcis ce script d'environ 25 % (vise ${Math.round(mots * 0.75)} mots) sans perdre l'accroche ni l'appel à l'action :`,
    drole: "Rends ce script plus drôle et plus vivant, sans perdre la rigueur scientifique ni la durée :",
    simple: "Rends ce script plus simple : mots courants, zéro jargon, phrases encore plus courtes, même durée :",
  };
  if (action && actions[action] && cur) base.push('', actions[action], cur);
  return base.join('\n');
}

// Estrae l'oggetto JSON dalla risposta incollata (anche con ```json ... ``` o testo intorno).
// Se non c'e' JSON, accetta un testo semplice: prima frase = accroche, il resto = frasi.
function parseScript(raw) {
  const text = String(raw || '').trim();
  if (!text) throw new Error('vide');
  let obj = null;
  const a = text.indexOf('{'), z = text.lastIndexOf('}');
  if (a !== -1 && z > a) { try { obj = JSON.parse(text.slice(a, z + 1)); } catch { obj = null; } }
  if (!obj) {
    const parts = text.replace(/\r/g, '').split(/\n+|(?<=[.!?…])\s+/).map(x => x.trim()).filter(Boolean);
    if (!parts.length) throw new Error('vide');
    obj = { accroche: parts[0], phrases: parts.slice(1) };
  }
  return cleanScript(obj);
}

const SCHEMA_FILE = /^[a-z0-9][a-z0-9\-\/]{0,80}\.mp4$/;
const SCHEMA_PATH = /^illustrations\/[a-z0-9-]{1,60}\/\d{1,2}\.mp4$/;
function cleanScript(o = {}) {
  const arr = (x, n, max) => (Array.isArray(x) ? x : typeof x === 'string' ? x.split('\n') : []).map(v => str(v, max)).filter(Boolean).slice(0, n);
  const tags = arr(o.hashtags, 15, 40).map(h => (h.startsWith('#') ? h : '#' + h).replace(/\s+/g, ''));
  const ecran = (Array.isArray(o.textesEcran) ? o.textesEcran : []).slice(0, 8).map(t => typeof t === 'string'
    ? { texte: str(t, 40), phrase: 0 } : { texte: str(t && t.texte, 40), phrase: Math.max(0, Math.min(60, parseInt(t && t.phrase, 10) || 0)), ...(t && t.mot ? { mot: str(t.mot, 40) } : {}),
      ...(t && Array.isArray(t.points) && t.points.length ? { points: t.points.slice(0, 3).map(x => str(x, 60)).filter(Boolean) } : {}) }).filter(t => t.texte);
  // Schémas animés (vidéos fournies par la boîte à scripts) : fichier, mot déclencheur, durée.
  const schemas = (Array.isArray(o.schemas) ? o.schemas : []).slice(0, 12).map(x => ({
    titre: str(x && x.titre, 60), mot: str(x && x.mot, 40),
    duree: Math.max(2, Math.min(8, Number(x && x.duree) || 4.2)),
    ...(x && SCHEMA_PATH.test(String(x.chemin || '')) ? { chemin: x.chemin } : {}),
    ...(x && SCHEMA_FILE.test(String(x.fichier || '')) && !String(x.fichier).includes('..') ? { fichier: x.fichier } : {}),
  })).filter(x => x.chemin || x.fichier);
  const s = {
    accroche: str(o.accroche, 200), phrases: arr(o.phrases, 60, 240), cta: str(o.cta, 240),
    titre: str(o.titre, 150), description: str(o.description, 1500), hashtags: tags,
    textesEcran: ecran, illustrations: arr(o.illustrations, 10, 200), ...(schemas.length ? { schemas } : {}),
  };
  if (!s.accroche && !s.phrases.length) throw new Error('vide');
  return s;
}

function wordCount(s) { return [s.accroche, ...(s.phrases || []), s.cta].join(' ').split(/\s+/).filter(Boolean).length; }
function estimatedSeconds(s) { return Math.round(wordCount(s) / WPS); }
function teleprompterText(s) { return [s.accroche, ...(s.phrases || []), s.cta].filter(Boolean).join('\n\n'); }

module.exports = { SCHEMA_PATH, WPS, TONS, PUBLICS, LANGUES, DUREES, STATUTS, DEFAULT_SETTINGS, cleanBrief, buildPrompt, parseScript, cleanScript, wordCount, estimatedSeconds, teleprompterText };
