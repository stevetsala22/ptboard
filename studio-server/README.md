# Studio vidéo PT Board (réservé à l'admin)

Petit serveur Node qui tourne sur **Google Cloud Run**, dans le même projet Google que Firebase (`ptboard-1`).
Le reste de PT Board ne change pas : il reste sur GitHub Pages.

## Ce que fait le studio

1. **Scripts** : formulaire (thème, sujet, ton, durée, langue, public) → le studio prépare une consigne complète
   pour claude.ai (option gratuite, sans API) → on colle la réponse → script enregistré, modifiable,
   avec statut brouillon / filmé / publié. Boutons Régénérer, Plus court, Plus drôle, Plus simple.
2. **Téléprompteur** (`/admin/studio/prompteur`) : repris du prototype. Le script se charge directement.
   Enregistrement vertical 1080×1920 à ~10 Mbit/s (MP4 sur iPhone), envoi automatique de chaque prise
   en morceaux de 8 Mo avec reprise, reprise de la caméra quand iOS la coupe.
3. **Prises** : liste, import d'une vidéo déjà filmée, lecture et téléchargement par lien privé de 15 minutes.
   Chaque prise est analysée automatiquement : volume (pour les silences) et transcription mot à mot (Whisper).
4. **Montage** : coupes proposées (silences et « euh ») à revoir une par une, sous-titres modifiables,
   intro, outro avec logo et appel à l'action, textes à l'écran, musique avec baisse automatique sous la voix.
   Rendu dans une file d'attente sur le serveur : 1080×1920, 30 i/s, H.264 High CRF 18, `+faststart`,
   son débruité, −14 LUFS, AAC 48 kHz 192 kbit/s, plus un fichier `.srt`.

## Sécurité

- Chaque page du studio et chaque route `/api` passent par `src/auth.js` : seul un compte Google dont l'email
  vérifié est `stevetsala22@gmail.com` (variable `ADMIN_EMAILS`), ou qui a le rôle Firebase `admin: true`, entre.
- Connexion = cookie de session de 14 jours (`HttpOnly`, `Secure`, `SameSite=Strict`), créé seulement pour l'admin.
- Vidéos, musiques et montages : bucket Cloud Storage **privé** (accès public impossible).
  Lecture et téléchargement uniquement par **liens signés valables 15 minutes**, créés après le contrôle admin.
- Scripts, prises, montages : collections Firestore `studio*`, lues et écrites **uniquement par le serveur**.
  Depuis le navigateur, la règle « bloque tout le reste » de `firestore.rules` les refuse déjà : rien à changer.
- Aucune clé ni secret dans le code : le serveur utilise son compte de service Google (`studio-run`).

## Mise en ligne (une seule fois, environ 15 minutes)

Tout se fait dans le navigateur, sans rien installer.

1. **Formule Blaze** : console Firebase › projet `ptboard-1` › ⚙️ › Utilisation et facturation › Formule Blaze.
   Google demande une carte, mais l'usage du studio reste dans le quota gratuit.
2. **Alerte de budget** : console.cloud.google.com › Facturation › Budgets et alertes › Créer un budget de **1 €**
   avec alertes à 50 % et 100 %.
3. **Cloud Shell** (bouton `>_` en haut à droite de console.cloud.google.com), puis coller :

   ```bash
   git clone -b feature/studio-video https://github.com/stevetsala22/ptboard.git
   cd ptboard/studio-server
   bash deploy.sh
   ```

   Le script active les services, crée le compte de service et le stockage privé, construit et met en ligne.
   Il affiche à la fin l'adresse du studio (`https://ptboard-studio-…run.app/admin/studio`).
4. **Autoriser cette adresse pour la connexion Google** : console Firebase › Authentication › Paramètres ›
   Domaines autorisés › Ajouter le domaine affiché par le script (sans `https://`).
5. Envoyer l'adresse à Claude : elle est ajoutée dans PT Board (`STUDIO_URL`) pour que le lien « 🎬 Studio vidéo »
   apparaisse dans le menu admin.

**Mettre à jour** après une modification : dans Cloud Shell, `cd ~/ptboard && git pull && cd studio-server && bash deploy.sh`.

## Coûts (option à 0 €)

| Élément | Choix | Coût |
|---|---|---|
| Scripts | consigne collée dans claude.ai (votre abonnement) | 0 € |
| Transcription | Whisper (whisper.cpp) sur le serveur, modèle `base` | 0 € |
| Serveur + FFmpeg | Cloud Run, 1 instance maximum, 1 processeur, 2 Go | quota gratuit mensuel |
| Stockage | bucket privé en `us-central1` | 5 Go gratuits |
| Base de données | Firestore (déjà utilisé par PT Board) | quota gratuit |
| Image du serveur | Artifact Registry, 2 versions gardées | ≈ 0,5 Go gratuits, au pire quelques centimes |

Pour rester dans les 5 Go : supprimez les prises et montages dont vous n'avez plus besoin (bouton 🗑).
`--max-instances 1` empêche toute explosion de la facture ; l'alerte à 1 € prévient au moindre centime.

## Réglages possibles (variables d'environnement)

- `STUDIO_BUCKET` : nom du bucket (par défaut `ptboard-1-studio` dans `deploy.sh`).
- `ADMIN_EMAILS` : emails admin séparés par des virgules.
- `WHISPER_MODEL` : `base` (défaut, rapide) ou `small` (plus précis en français, environ 3 fois plus lent).
- `X264_PRESET` : `medium` (défaut).

## Tests

```bash
npm install
npm test        # contrôle d'accès, API complète, analyse et montage avec le vrai FFmpeg
```

Les tests de montage créent une prise de test avec une voix de synthèse (`espeak-ng`) ; ils sont ignorés si
`espeak-ng` n'est pas installé.
