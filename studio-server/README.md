# Studio vidéo PT Board (réservé à l'admin)

Petit serveur Node qui tourne sur **Google Cloud Run**, dans le même projet Google que Firebase (`ptboard-1`).
Le reste de PT Board ne change pas : il reste sur GitHub Pages.

- `src/auth.js` : contrôle admin côté serveur. Chaque page du studio et chaque route `/api` passent par là.
- `src/app.js` : routes (connexion, page du studio, API).
- `public/` : seulement la page de connexion (publique).
- `private/` : le studio, servi **uniquement** après vérification de l'admin.
- `test/` : tests du contrôle d'accès (`npm test`).

Aucune clé ni secret dans ce dossier : sur Cloud Run, le serveur utilise le compte de service du projet.

## Qui peut entrer

- Un compte Google dont l'**email est vérifié** et figure dans `ADMIN_EMAILS` (par défaut `stevetsala22@gmail.com`),
  ou un compte qui a le rôle Firebase `admin: true`.
- La connexion crée un **cookie de session de 14 jours** (`HttpOnly`, `Secure`, `SameSite=Strict`), seulement pour l'admin.
  Un autre compte reçoit « Accès refusé » et aucun cookie.

## Mise en ligne (à faire une fois, environ 15 minutes, gratuit)

Tout se fait dans le navigateur, sans rien installer.

1. **Passer Firebase en formule Blaze** : console Firebase › projet `ptboard-1` › ⚙️ › Utilisation et facturation ›
   Formule Blaze. Google demande une carte, mais avec ce studio la facture reste dans le quota gratuit (0 €).
2. **Alerte de budget** : console.cloud.google.com › Facturation › Budgets et alertes › Créer :
   montant **1 €**, alertes à 50 % et 100 %. Tu es prévenu par email au moindre centime.
3. **Ouvrir Cloud Shell** : console.cloud.google.com, bouton `>_` en haut à droite. Puis coller :

   ```bash
   gcloud config set project ptboard-1
   gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
   git clone -b feature/studio-video https://github.com/stevetsala22/ptboard.git
   cd ptboard/studio-server
   gcloud run deploy ptboard-studio --source . --region europe-west1 \
     --allow-unauthenticated --max-instances 1 --memory 512Mi
   ```

   Réponds `Y` aux questions. À la fin, la commande affiche l'adresse du studio,
   du type `https://ptboard-studio-xxxxx-ew.a.run.app`.

   `--allow-unauthenticated` veut seulement dire que Google laisse arriver les visites jusqu'au serveur :
   c'est **le serveur** qui vérifie ensuite que c'est bien toi, sur chaque page et chaque route.
4. **Autoriser cette adresse pour la connexion Google** : console Firebase › Authentication › Paramètres ›
   Domaines autorisés › Ajouter un domaine › colle `ptboard-studio-xxxxx-ew.a.run.app` (sans `https://`).
5. **Envoie-moi l'adresse** : je l'ajoute dans PT Board pour que le lien « 🎬 Studio vidéo » apparaisse dans ton menu admin.

### Si la connexion affiche « Connexion refusée par le serveur »

Le compte de service n'a pas le droit de créer la session. Dans Cloud Shell :

```bash
PN=$(gcloud projects describe ptboard-1 --format='value(projectNumber)')
gcloud projects add-iam-policy-binding ptboard-1 \
  --member="serviceAccount:${PN}-compute@developer.gserviceaccount.com" --role="roles/firebaseauth.admin"
```

## Mettre à jour après une modification

Dans Cloud Shell : `cd ~/ptboard && git pull && cd studio-server && gcloud run deploy ptboard-studio --source . --region europe-west1`

## Coûts

Quota gratuit mensuel de Cloud Run : environ 180 000 secondes de calcul et 2 millions de requêtes.
L'usage prévu (une trentaine de vidéos par mois) reste dedans. `--max-instances 1` empêche toute explosion de la facture.
Option à 0 € : pas d'API Claude (les scripts s'écrivent dans claude.ai puis se collent dans le studio),
et la transcription des sous-titres se fera avec Whisper sur ce même serveur.

## Tests

```bash
npm install
npm test
```
