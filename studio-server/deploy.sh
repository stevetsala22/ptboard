#!/usr/bin/env bash
# Mise en ligne du studio vidéo sur Google Cloud Run (projet Firebase ptboard-1).
# À lancer dans Cloud Shell, depuis le dossier studio-server :   bash deploy.sh
# Sans risque si on le relance : chaque étape vérifie ce qui existe déjà.
set -euo pipefail

PROJECT="${PROJECT:-ptboard-1}"
REGION="${REGION:-us-central1}"          # région du quota gratuit (stockage 5 Go offert aux États-Unis)
SERVICE="${SERVICE:-ptboard-studio}"
BUCKET="${STUDIO_BUCKET:-ptboard-1-studio}"
SA_NAME="studio-run"
SA="${SA_NAME}@${PROJECT}.iam.gserviceaccount.com"

echo "== 1/6 Projet et services Google"
gcloud config set project "$PROJECT" >/dev/null
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com \
  iamcredentials.googleapis.com firestore.googleapis.com storage.googleapis.com

echo "== 2/6 Compte de service du studio (droits minimum)"
gcloud iam service-accounts describe "$SA" >/dev/null 2>&1 \
  || gcloud iam service-accounts create "$SA_NAME" --display-name "Studio video PT Board"
for role in roles/datastore.user roles/firebaseauth.admin; do
  gcloud projects add-iam-policy-binding "$PROJECT" --member "serviceAccount:$SA" --role "$role" --condition=None >/dev/null
done
# Permet au serveur de signer les liens de téléchargement temporaires (15 min).
gcloud iam service-accounts add-iam-policy-binding "$SA" --member "serviceAccount:$SA" \
  --role roles/iam.serviceAccountTokenCreator >/dev/null

echo "== 3/6 Stockage privé des vidéos (aucun accès public possible)"
gcloud storage buckets describe "gs://$BUCKET" >/dev/null 2>&1 \
  || gcloud storage buckets create "gs://$BUCKET" --location="$REGION" --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets add-iam-policy-binding "gs://$BUCKET" --member "serviceAccount:$SA" --role roles/storage.objectAdmin >/dev/null

echo "== 4/6 Construction et mise en ligne (5 à 10 minutes la première fois)"
gcloud run deploy "$SERVICE" --source . --region "$REGION" --service-account "$SA" \
  --allow-unauthenticated --min-instances 0 --max-instances 1 --cpu 1 --memory 2Gi \
  --no-cpu-throttling --timeout 3600 --set-env-vars "STUDIO_BUCKET=$BUCKET" --quiet

echo "== 5/6 Nettoyage automatique des anciennes versions de l'image (reste dans le gratuit)"
cat > /tmp/studio-cleanup.json <<'JSON'
[
  {"name": "garder-les-2-dernieres", "action": {"type": "Keep"}, "mostRecentVersions": {"keepCount": 2}},
  {"name": "supprimer-le-reste", "action": {"type": "Delete"}, "condition": {"olderThan": "1d"}}
]
JSON
gcloud artifacts repositories set-cleanup-policies cloud-run-source-deploy --location "$REGION" \
  --policy /tmp/studio-cleanup.json --no-dry-run >/dev/null || echo "(nettoyage non configuré, sans gravité)"

echo "== 6/6 Terminé"
URL=$(gcloud run services describe "$SERVICE" --region "$REGION" --format 'value(status.url)')
echo
echo "Adresse du studio : $URL/admin/studio"
echo "À faire maintenant : Firebase > Authentication > Paramètres > Domaines autorisés > ajouter : ${URL#https://}"
