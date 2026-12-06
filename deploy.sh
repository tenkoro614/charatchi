#!/bin/bash
set -euo pipefail

# Deploys キャラっち: Cloud Run (Tokyo, sleeps when idle) behind Firebase Hosting.
# Needs: gcloud auth login, firebase login. The one-time setup (bucket, secrets, scheduler) is in README.md.

# Your own project's names live in deploy.env (not committed). Copy deploy.env.example to start.
if [ ! -f deploy.env ]; then
  echo "deploy.env is missing: copy deploy.env.example to deploy.env and fill in your own project." >&2
  exit 1
fi
set -a
. ./deploy.env
set +a
: "${PROJECT_ID:?}" "${REGION:?}" "${SERVICE:?}" "${BUCKET:?}" "${SERVICE_ACCOUNT:?}"
if [ ! -f firebase.config.json ]; then
  echo "firebase.config.json is missing: copy firebase.config.example.json and fill in your Firebase web config." >&2
  exit 1
fi

echo "=== Building and deploying to Cloud Run ==="
gcloud run deploy "${SERVICE}" \
  --source . \
  --quiet \
  --project "${PROJECT_ID}" \
  --region "${REGION}" \
  --service-account "${SERVICE_ACCOUNT}" \
  --allow-unauthenticated \
  --execution-environment gen2 \
  --memory 1Gi \
  --cpu 1 \
  --timeout 1800 \
  --min-instances 0 \
  --max-instances 1 \
  --add-volume "name=data,type=cloud-storage,bucket=${BUCKET}" \
  --add-volume-mount "volume=data,mount-path=/data" \
  --set-env-vars "TZ=Asia/Tokyo${GUEST_DAILY_LIMIT:+,GUEST_DAILY_LIMIT=${GUEST_DAILY_LIMIT}}${CHARATCHI_GUEST:+,CHARATCHI_GUEST=${CHARATCHI_GUEST}}" \
  --set-secrets "ANTHROPIC_API_KEY=anthropic-api-key:latest,FAL_KEY=fal-key:latest,SESSION_SECRET=session-secret:latest,CRON_SECRET=cron-secret:latest"

echo "=== Deploying Firebase Hosting ==="
firebase deploy --only hosting --project "${PROJECT_ID}"

echo "=== Done: https://${PROJECT_ID}.web.app ==="
