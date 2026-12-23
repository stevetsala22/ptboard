# Studio vidéo PT Board (réservé à l'admin) — 100 % gratuit, sur votre PC

Le studio tourne **sur votre PC Windows**. Aucune carte bancaire, aucun abonnement, aucune facture possible.
Le reste de PT Board ne change pas (GitHub Pages).

- **Serveur, FFmpeg, Whisper** : sur le PC (gratuits, open source).
- **Vidéos, musiques, montages, scripts** : dans `C:\Users\<vous>\StudioPTBoard` (privé, sur votre disque).
- **Accès depuis l'iPhone** : Tailscale, gratuit pour un usage personnel. Il donne une adresse HTTPS fixe
  (`https://<nom-du-pc>.<…>.ts.net`) joignable **uniquement par vos appareils** connectés à votre compte.
- **Connexion** : votre compte Google (Firebase Auth, déjà gratuit). Seul `stevetsala22@gmail.com` entre.
- **Contrainte** : le PC doit être allumé, et la fenêtre « Studio vidéo » ouverte, pendant l'utilisation.

## Installation (une seule fois, environ 15 minutes)

1. **Télécharger l'installateur** :
   https://github.com/stevetsala22/ptboard/raw/feature/studio-video/studio-server/windows/installer.ps1
   puis clic droit sur le fichier › **Exécuter avec PowerShell**.
   Si Windows bloque le script : clic droit › Propriétés › cocher « Débloquer » › OK, puis recommencer.
   L'installateur met en place Node.js, FFmpeg, Git, Tailscale et Whisper, puis crée le raccourci
   **« Studio vidéo PT Board »** sur le bureau.
2. **Tailscale sur le PC** : ouvrez Tailscale (icône près de l'horloge) › « Log in » › votre compte Google.
3. **Tailscale sur l'iPhone** : https://apps.apple.com/app/tailscale/id1470499037 › connectez-vous avec le **même** compte.
4. **Activer les adresses HTTPS de Tailscale** (une fois) : https://login.tailscale.com/admin/dns
   › « HTTPS Certificates » › **Enable**.
5. **Démarrer** : double-clic sur « Studio vidéo PT Board ». La fenêtre affiche l'adresse du studio, par exemple
   `https://mon-pc.tail1234.ts.net/admin/studio`.
6. **Autoriser cette adresse pour la connexion Google** :
   https://console.firebase.google.com/project/ptboard-1/authentication/settings
   › Domaines autorisés › Ajouter un domaine › `mon-pc.tail1234.ts.net` (sans `https://`).
7. Ouvrez l'adresse sur l'iPhone (et ajoutez-la à l'écran d'accueil). Envoyez-la à Claude pour le lien
   « 🎬 Studio vidéo » dans le menu admin de PT Board.

Sur le PC lui-même, `http://localhost:8080/admin/studio` marche aussi, même sans Tailscale.

**Mettre à jour** : double-clic sur `studio-server\windows\mettre-a-jour.bat` (dans `C:\Users\<vous>\ptboard`).

## Sécurité

- Chaque page du studio et chaque route `/api` passent par `src/auth.js` : seul un compte Google dont l'email
  vérifié est l'admin entre (contrôle côté serveur, pas seulement un bouton caché).
- La connexion crée un cookie de session de 14 jours (`HttpOnly`, `Secure`, `SameSite=Strict`), signé par le PC
  avec une clé secrète créée à la première ouverture (`StudioPTBoard\secret.key`, jamais dans Git).
- Le serveur n'écoute que sur le PC lui-même (`127.0.0.1`) : il est joignable de l'extérieur seulement par
  Tailscale, donc seulement par vos appareils.
- Vidéos et montages : lisibles uniquement par **liens signés valables 15 minutes** (`/fichiers/…`), créés après
  le contrôle admin. Un lien modifié, expiré ou sans signature est refusé.

## Boîte à scripts de Claude

Claude peut ajouter des scripts au studio sans accès au PC : il les dépose dans le fichier
`studio-inbox/scripts.json` de la branche **`studio-scripts`** du dépôt GitHub (public, lecture seule pour le studio).
Le studio relit ce fichier au démarrage, toutes les 15 minutes et à chaque ouverture de l'onglet **Scripts** :
les nouveaux scripts y apparaissent en **brouillon**, avec l'étiquette « De Claude ».

- Format : un tableau `[{ "id": "perte-poids-5-conseils", "brief": {…}, "script": {accroche, phrases, cta, titre, description, hashtags, textesEcran, illustrations} }]`
  (le même objet `script` que la réponse collée dans « Nouveau script »).
- Un `id` déjà importé n'est jamais réimporté, même si le script a été supprimé dans le studio.
- Rien n'est envoyé vers GitHub : le studio ne fait que lire. Autre adresse : variable `STUDIO_INBOX_URL` ;
  désactiver : `STUDIO_BOITE_OFF=1`.

## Styles de montage et schémas animés

Dans la page Montage, section « Style de montage » :

- **Classique** : le rendu d'origine.
- **Impact** : gros mots 2-3 à la fois, zooms alternés à chaque coupe, petit flash, schéma qui glisse.
- **Propre** : phrase dans une pastille blanche, schéma en carte sur l'image floutée.
- **Science** : écran partagé pendant les schémas (schéma en haut, vous en bas).
- **Cinéma** : couleurs étalonnées, bandes noires, zoom lent, carton « 01 » avant chaque conseil.
- **TikTok dynamique** : barre de progression, compteur « 1/5 », karaoké mot à mot.

« 🎞 Créer les 5 styles » met 5 montages de la même vidéo dans la file : regardez-les dans
Montages et gardez le meilleur. Les « Textes à l'écran » servent de titres des conseils.

**Schémas animés** : Claude les dépose avec le script dans la boîte
(`studio-inbox/illustrations/<fichier>.mp4`, vidéos 1080×1920, champ `schemas` du script :
`{ "fichier", "mot", "titre", "duree" }`). À l'import, ils sont copiés dans le studio. Au montage,
chaque schéma est placé sur le mot clé (`mot`) que vous dites ; début et fin restent modifiables.

## Ce que fait le studio

1. **Scripts** : formulaire (thème, sujet, ton, durée, langue, public) → consigne complète à coller dans claude.ai
   → on colle la réponse → script enregistré, modifiable, statut brouillon / filmé / publié.
   Boutons Régénérer, Plus court, Plus drôle, Plus simple.
2. **Téléprompteur** : celui du prototype, avec le script chargé directement. Enregistrement vertical 1080×1920,
   ~10 Mbit/s (MP4 sur iPhone), envoi automatique au PC en morceaux de 8 Mo avec reprise, reprise de la caméra
   quand iOS la coupe.
3. **Prises** : import d'une vidéo déjà filmée, analyse automatique (volume + transcription Whisper mot à mot).
4. **Montage** : coupes des silences et des « euh » à revoir une par une, sous-titres modifiables (+ `.srt`),
   intro, outro avec logo et appel à l'action, textes à l'écran, musique qui baisse quand vous parlez.
   1080×1920, 30 i/s, H.264 High CRF 18 `+faststart`, son débruité à −14 LUFS, AAC 48 kHz 192 kbit/s.

## Où sont les fichiers

`C:\Users\<vous>\StudioPTBoard\` : `fichiers\prises`, `fichiers\montages`, `fichiers\musiques`,
`studio-donnees.json` (scripts, réglages, historique), `modeles\` (Whisper), `secret.key`.
Pour une sauvegarde, copiez ce dossier.

## Réglages possibles (variables d'environnement)

`STUDIO_DATA` (dossier des données), `PORT` (8080), `ADMIN_EMAILS`, `WHISPER_MODEL` (`base` par défaut,
`small` = plus précis en français mais environ 3 fois plus lent).

## Option Google Cloud (non utilisée)

Le même code peut aussi tourner sur Cloud Run (`bash deploy.sh` dans Cloud Shell) : Firestore + bucket privé.
Gratuit seulement dans les quotas, et Google exige une carte bancaire : option écartée par Steve (déc. 2026).

## Tests

```bash
npm install
npm test        # accès, API complète, mode PC (sessions, liens signés), analyse et montage avec le vrai FFmpeg
```
Les tests de montage utilisent une voix de synthèse (`espeak-ng`) ; le test Whisper demande `WHISPER_BIN`.
