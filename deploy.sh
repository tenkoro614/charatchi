#!/bin/bash
set -euo pipefail

# Deploys キャラっち: Cloud Run (Tokyo, sleeps when idle) behind Firebase Hosting.
# Needs: gcloud auth login, firebase login. The one-time setup (bucket, secrets, scheduler) is in README.md.

PROJECT_ID="your-project-id"
REGION="asia-northeast1"
SERVICE="charatchi"
BUCKET="your-saves-bucket"
SERVICE_ACCOUNT="charatchi-run@${PROJECT_ID}.iam.gserviceaccount.com"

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
  --set-env-vars "TZ=Asia/Tokyo" \
  --set-secrets "ANTHROPIC_API_KEY=anthropic-api-key:latest,FAL_KEY=fal-key:latest,SESSION_SECRET=session-secret:latest,CRON_SECRET=cron-secret:latest"

echo "=== Deploying Firebase Hosting ==="
firebase deploy --only hosting --project "${PROJECT_ID}"

echo "=== Done: https://${PROJECT_ID}.web.app ==="
