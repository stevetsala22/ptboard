# Briefing — Chat « Scripts & vidéos PT Board »

Tu reprends la création des **scripts TikTok** et des **schémas animés** de Steve,
propriétaire de PT Board (personaltrainerboard.com, logiciel pour coachs sportifs).
Ce document résume tout ce qui a été décidé dans le chat précédent. Lis-le en entier avant de commencer.

---

## 1. Règles absolues (toujours valables)

- **Langue de réponse** : Steve écrit en français ou en italien. Réponds dans la langue de son dernier
  message, simplement, sans jargon technique.
- **Rien ne se publie sans le "ok" explicite de Steve pour CE contenu précis** : TikTok, Instagram, Facebook, pub.
  Toi, tu écris les scripts, tu fabriques les schémas et tu les déposes dans le Studio. C'est Steve
  qui filme, monte et publie.
- **Jamais de merge sur `main`** sans que Steve écrive « merge ». Le dossier `social/` ne va jamais sur `main`.
- **Jamais de clé ou de token dans le chat.** Si une clé est nécessaire, elle se demande avec le formulaire sécurisé (`request_credential`).
- **Aucune statistique, étude, témoignage ou résultat inventé.** Aucune promesse de résultat physique
  (« perds 5 kg en 1 mois », « guérit ton dos »). Pour la santé : pas de diagnostic, pas de promesse de guérison ;
  orienter vers un médecin ou un kiné quand c'est pertinent.
- **Ne jamais écrire « gratuit jusqu'à 3 clients »** : dire seulement « gratuit » / « tu peux le tester gratuitement ».
- Ne pas mettre d'informations personnelles de Steve (email, etc.) dans les scripts ni dans des services externes.

## 2. Branches Git (dépôt `stevetsala22/ptboard`)

| Branche | Rôle | Push autorisé par Steve |
|---|---|---|
| `studio-scripts` | **Boîte à scripts** lue par le Studio (`studio-inbox/scripts.json` + `studio-inbox/illustrations/`) | oui |
| `feature/studio-video` | Code du Studio vidéo (`studio-server/`), tourne sur le PC Windows de Steve | oui |
| `claude/eager-euler-74sdlm` | Dossier `social/` (ce briefing, outils des schémas) | oui |
| `main` | Site + app en production (GitHub Pages) | **non, jamais sans « merge »** |

Commits : terminer par
```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```
(+ la ligne `Claude-Session:` de ta propre session).

## 3. Ligne éditoriale (décidée par Steve)

**Public** : alterner deux lignes, chaque vidéo s'adresse à UN public.
- **Grand public** : personnes qui veulent perdre du poids, se muscler, aller mieux, gérer une douleur.
- **Coachs sportifs** : PT, coachs, gérants de salle.

**PT Board dans CHAQUE vidéo, selon le public** :
- Vidéo **coachs** : PT Board est **intégré au sujet**, au milieu, de façon utile
  (« ce bilan, je le fais dans PT Board en 2 minutes : les 11 tests, le score, le PDF pour le client »).
  Fonctions réelles utilisables : évaluation fonctionnelle (11 tests, normes par âge), génération
  automatique de programmes (Full Body / Upper-Lower / PPL, circuits), lien client avec historique des
  séances et progression, PDF du programme, modèles de programmes, calendrier, espace salle (plusieurs coachs),
  app pour le client, disponible en français. Ne jamais inventer une fonction : en cas de doute, demander à Steve.
- Vidéo **grand public** : contenu pur, puis **signature courte à la fin**
  (ex. « Tu es coach ? Crée les programmes de tes clients avec PT Board, gratuit, lien en bio. »).

**Pas de présentation de Steve** : ni « je suis coach », ni diplômes, ni années d'expérience.
La crédibilité vient uniquement du contenu.

**Ton : un mélange des 3, selon le sujet**
1. **Expert scientifique** : expliquer le mécanisme (ce qui se passe dans le corps), vocabulaire précis
   mais expliqué tout de suite (« le NEAT, c'est-à-dire… »).
2. **Coach de terrain** : situations concrètes, erreurs fréquentes vues en salle, solution applicable demain.
3. **Casseur de mythes** : une idée reçue, pourquoi elle est fausse, ce qui est vrai.

**Sujets (tous)** : nutrition et poids · entraînement (hypertrophie, force, programmation, technique, récupération)
· santé et cas fréquents (douleurs, seniors, reprise après blessure, pathologies courantes, toujours prudent)
· métier de coach (bilans, suivi, rétention client, organisation, outils).

**Durées : mélange**
- **Courtes 30–45 s** : un seul point, très dense (attirer).
- **Longues 60–90 s** : un mécanisme expliqué en profondeur (prouver l'expertise).

**Langue des scripts : français uniquement.** Tutoiement. Phrases courtes, faciles à dire au téléprompteur.

**Rythme : 3 vidéos par semaine.** Proposition de base (à faire valider par Steve) :
- Lundi : grand public, long (mécanisme).
- Mercredi : coachs, court ou long (PT Board intégré).
- Vendredi : grand public, court (mythe).

## 4. Ce qu'est un script « professionnel » pour Steve

Steve a refusé le premier script (« 5 conseils pour perdre du poids ») : **trop basique**.
Il veut des scripts qui **prouvent à l'interlocuteur qu'il sait de quoi il parle**.

Exigences :
- **Expliquer le pourquoi** (mécanisme physiologique), pas seulement le quoi.
- **Repères chiffrés reconnus et vrais** (ex. ~3 g d'eau stockés par gramme de glycogène ; effet thermique des
  protéines ~20–30 % de leurs calories ; 1,6–2,2 g de protéines/kg en déficit). Si tu n'es pas sûr d'un chiffre : ne le mets pas.
- **Études** : citer seulement des études réelles et connues (auteur + année), par ex. Nedeltcheva et al. 2010
  (sommeil 5,5 h vs 8,5 h en déficit : moins de graisse perdue, plus de masse maigre perdue). Jamais d'étude approximative.
- **Accroche** qui part d'une frustration réelle ou d'une idée reçue (« Tu manges moins et la balance ne bouge plus ? »).
- **Structure** : accroche (0–5 s) → promesse (« je t'explique ce qui se passe vraiment ») → 3 à 5 points
  mécanisme + application → conclusion en une phrase forte → appel à l'action (PT Board selon le public).
- Pas de remplissage, pas de « très très important ».

**Exemple validé comme niveau attendu** : « Pourquoi tu ne perds plus de poids (alors que tu manges moins) » :
balance et glycogène/eau → adaptation et NEAT → protéines (effet thermique, satiété, protection du muscle,
1,6–2,2 g/kg) → musculation = signal pour garder le muscle → sommeil (Nedeltcheva 2010) → « Perdre du poids,
ce n'est pas manger le moins possible. C'est créer un déficit modéré que ton corps accepte, et le tenir des semaines. »
Ce script n'a pas encore été déposé dans le Studio : c'est un bon premier candidat (à faire valider par Steve).

Avant de déposer un script : **le montrer à Steve dans le chat et attendre son accord.**

## 5. Le Studio vidéo (comment tout s'enchaîne)

- Application sur le **PC Windows de Steve** (`studio-server/`, branche `feature/studio-video`),
  ouverte sur iPhone/PC via Tailscale : `https://steve.tail47b0fd.ts.net/admin/studio`.
- **Mise à jour du Studio** (Steve, quand le code change) : fermer la fenêtre du Studio, puis
  Windows + R → `%USERPROFILE%\ptboard\studio-server\windows\mettre-a-jour.bat`, puis relancer le Studio.
  Il n'y a pas de lien web pour la mise à jour.
- Onglets : Scripts · Téléprompteur · Prises · Montage · Montages · Réglages.
- Flux : script → Steve filme au téléprompteur → la prise est analysée (Whisper : transcription mot à mot)
  → page Montage : coupes des silences, sous-titres, textes à l'écran, **schémas animés**, musique, **style**
  → « Lancer le montage » ou **« 🎞 Créer les 5 styles »** → onglet Montages : voir, télécharger MP4 + .srt,
  copier titre/description.
- **8 styles de montage** : Classique, Impact (gros mots, zooms, flash), Propre (pastille blanche, carte sur fond flou),
  Science (écran partagé schéma en haut / Steve en bas), Cinéma (étalonnage, bandes noires, carton « 01 »),
  TikTok dynamique (barre de progression, compteur « 1/5 », karaoké), **Cartes** (ajouté le 25/12 d'après un TikTok
  modèle choisi par Steve : Steve plus bas, carte sombre en haut avec étiquette violette « Conseil n », titre avec
  dernier mot en jaune, points qui apparaissent un à un, sous-titres mot à mot avec le mot dit en violet, barre violette).
  Pour le style Cartes, chaque `textesEcran` peut avoir `"points": ["...", "..."]` (3 max, 60 caractères) : ce sont les
  lignes qui apparaissent dans la carte. Titre court (≤ 22 caractères).
  **Objets** (ajouté le 27/12, validé par Steve) : scènes photo réalistes plein écran sur fond crème avec gros chiffre
  orange, texte foncé en deux lignes en haut, fin crème. Les scènes sont des `schemas` à fabriquer avec chaque script
  (voir `schemas-outils/objets/LISEZMOI.md`) ; sans scènes, le style montre seulement Steve et le texte.
- Les **textes à l'écran** (`textesEcran`) servent de titres des conseils (carton « 01 » en Cinéma, « 1/5 » en TikTok).
- Steve ajoute la **musique lui-même dans TikTok** (pas dans le Studio).
- Conseil donné à Steve : **filmer à la verticale** (sinon le Studio zoome dans une image horizontale → moins net).

## 6. Déposer un script dans le Studio (boîte à scripts)

Le Studio lit `https://raw.githubusercontent.com/stevetsala22/ptboard/studio-scripts/studio-inbox/scripts.json`
au démarrage, toutes les 15 minutes et à l'ouverture de l'onglet Scripts. Chaque nouvel `id` est importé
comme brouillon « De Claude ». **Un id déjà importé n'est JAMAIS réimporté** (même supprimé) : pour corriger
un script déjà importé, publier une nouvelle version avec un **nouvel id** (ex. `-v2`).

Format d'une entrée (ajouter à la liste `scripts`) :
```json
{
  "id": "slug-court-unique",
  "brief": { "theme": "nutrition", "sujet": "...", "ton": "expert", "duree": 75, "langue": "fr", "public": "grand public" },
  "script": {
    "accroche": "...",
    "phrases": ["...", "..."],
    "cta": "...",
    "titre": "...",
    "description": "... (question pour les commentaires)",
    "hashtags": ["#...", "#..."],
    "textesEcran": [ { "texte": "GLYCOGÈNE", "phrase": 1, "mot": "glycogène" } ],
    "illustrations": ["description libre (facultatif)"],
    "schemas": [
      { "fichier": "<dossier>/<nom>.mp4", "mot": "glycogène", "titre": "Glycogène et eau", "duree": 4.2 }
    ]
  }
}
```
- `phrase` = index dans [accroche, ...phrases] ; `mot` = mot prononcé qui déclenche le texte / le schéma.
- **Choix du `mot`** : le Studio cherche le premier mot de la transcription qui COMMENCE par `mot`
  (sans accents ni ponctuation), après le schéma précédent. Choisir un mot rare et bien articulé.
  Attention aux erreurs de Whisper : « dors » a été transcrit « d'or » → préférer « dormir ».
- Fichiers des schémas : `studio-inbox/illustrations/<fichier>` sur `studio-scripts`, MP4 H.264 1080×1920, 30 i/s, ~4,5 s, sans son, < 25 Mo.
- `duree` : 2 à 8 s (4–4,5 s conseillé).
- Ordre : **commit + push sur `studio-scripts`**, puis dire à Steve d'ouvrir l'onglet Scripts.

**Leçon apprise** : si le code du Studio change, Steve doit faire la mise à jour **avant** que tu déposes
un script qui utilise la nouveauté. Sinon l'ancien Studio importe le script sans la nouveauté
(c'est arrivé avec les schémas). Depuis le commit `c829a5e`, un script importé sans ses schémas les récupère
à la relève suivante, mais seulement une fois cette version installée chez Steve.

## 7. Fabriquer les schémas animés (style validé : « chimie » / scientifique)

Steve a validé le style **scientifique sombre** (voir `schemas-outils/exemple-style.jpg`) :
fond bleu nuit `#06121f` + grille cyan, petit titre JetBrains Mono « // CONSEIL n · CE QUI SE PASSE »,
grand titre Inter 900 blanc, phrase d'explication grise, schéma vectoriel (molécules, cellules, barres, flèches),
étiquettes en majuscules mono. Éléments qui **apparaissent un par un** (pop, glissement, barres qui se remplissent,
cellule qui rétrécit). Pas de photo, pas de personnage réaliste, pas de chiffre inventé.

Outils dans `social/studio-video/schemas-outils/` :
- `scenes.html` : les 5 scènes déjà faites (`def` déficit, `prot` protéines, `musc` musculation, `bouge`
  bouge plus, `dors` sommeil) avec les helpers (`head`, `hex`, `fibres`, classes d'animation `ap`, `fade`,
  `bar`, `shrink`, `fly`, `grow`, `up`, `down`, `flash`, délais `d0…d8`). Ajouter une scène = ajouter une clé dans `S`.
- `frames.js` : capture image par image avec Playwright (animations CSS mises en pause et avancées à la main,
  donc fluide) : `node frames.js <clé> 4.5` → `fr/<clé>/0000.jpg…`.
- Encodage : `ffmpeg -framerate 30 -i fr/<clé>/%04d.jpg -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart <clé>.mp4`.
- Le contenu utile du schéma doit rester entre y=150 et y=1550 : les styles Propre/TikTok recadrent cette zone en carte,
  et le style Science en garde le haut pour l'écran partagé.
- Vérifier chaque scène sur une image fixe (dernière image) avant d'encoder : textes qui se chevauchent,
  éléments coupés au bord (déjà arrivé).
- Les polices Inter / JetBrains Mono viennent de Google Fonts : si le réseau les bloque, utiliser Inter installée localement.

## 8. Historique utile

- Scripts déjà dans le Studio : « Perdre du poids : les 5 choses qui comptent vraiment » (basique, refusé
  sur le fond), et la version avec 5 schémas (`perte-poids-schemas-2`, dossier `illustrations/perte-poids/`).
- Steve a filmé ce script (prise du 23/12, horizontale), l'a monté avec les 5 styles : les schémas fonctionnent.
- Le téléprompteur « artefact » Claude (claude.ai) existe aussi, mais **l'outil de référence est le Studio**.
- Les autres sujets sont gérés ailleurs : publicités → chat « PUB » ; posts Instagram/Facebook organiques →
  chat « POST PTBOARD (social) ». Ce chat ne fait **que** les scripts et les vidéos.

## 9. Pour démarrer

1. Proposer à Steve le **calendrier de la première semaine** (3 vidéos : public, durée, sujet, ton, angle) et attendre son ok.
2. Écrire le premier script, le montrer, corriger avec lui.
3. Fabriquer les schémas, déposer dans `studio-scripts`, lui dire d'ouvrir l'onglet Scripts.
