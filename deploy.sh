#!/usr/bin/env bash
# Deploy techsmantra to the live server.
#
# Usage:
#   ./deploy.sh                      push, pull on server, npm install, build, restart
#   ./deploy.sh --schema             also run `npm run db:schema` (when the DB schema changed)
#   ./deploy.sh --seed=<course-slug> also re-seed one course (repeat for more); takes a DB backup first
#   ./deploy.sh --add-chapters ...   pass --add-chapters to the seed (new chapters, keeps students)
#   ./deploy.sh --content-only ...   notes only: skip npm install, build and restart
#
# Example (RAS notes):
#   ./deploy.sh --content-only --seed=ras-pre-and-mains-complete-course-hindi-medium

set -euo pipefail

SERVER="root@187.126.117.103"
SSH_KEY="$HOME/.ssh/id_ed25519_mytrack_vps"
APP_DIR="/var/www/techsmantra"
PM2_NAME="techsmantra"
DB_NAME="techsmantra"
BRANCH="main"

RUN_SCHEMA=0
CONTENT_ONLY=0
ADD_CHAPTERS=""
SEEDS=()

for arg in "$@"; do
  case "$arg" in
    --schema) RUN_SCHEMA=1 ;;
    --content-only) CONTENT_ONLY=1 ;;
    --add-chapters) ADD_CHAPTERS="--add-chapters" ;;
    --seed=*) SEEDS+=("${arg#--seed=}") ;;
    -h|--help) sed -n '2,13p' "$0"; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; exit 1 ;;
  esac
done

cd "$(dirname "$0")"

# 1. Local checks: right branch, nothing uncommitted.
current=$(git rev-parse --abbrev-ref HEAD)
if [ "$current" != "$BRANCH" ]; then
  echo "On branch '$current', expected '$BRANCH'." >&2; exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "Uncommitted changes. Commit or stash them first:" >&2
  git status --short >&2
  exit 1
fi

# 2. Push.
echo "==> Pushing $BRANCH"
git push origin "$BRANCH"
local_rev=$(git rev-parse HEAD)

# 3. Remote steps.
# ssh joins its arguments into one line, so the list goes over with commas, not spaces.
seed_list=$(IFS=,; echo "${SEEDS[*]:-}")
echo "==> Deploying $local_rev to $SERVER:$APP_DIR"
ssh -i "$SSH_KEY" "$SERVER" \
  APP_DIR="$APP_DIR" PM2_NAME="$PM2_NAME" DB_NAME="$DB_NAME" BRANCH="$BRANCH" \
  RUN_SCHEMA="$RUN_SCHEMA" CONTENT_ONLY="$CONTENT_ONLY" ADD_CHAPTERS="$ADD_CHAPTERS" \
  SEEDS="$seed_list" EXPECTED_REV="$local_rev" 'bash -s' <<'REMOTE'
set -euo pipefail
cd "$APP_DIR"

echo "--> git pull"
git fetch origin "$BRANCH"
git pull --ff-only origin "$BRANCH"
rev=$(git rev-parse HEAD)
if [ "$rev" != "$EXPECTED_REV" ]; then
  echo "Server is at $rev, expected $EXPECTED_REV" >&2; exit 1
fi

if [ "$RUN_SCHEMA" = 1 ] || [ -n "$SEEDS" ]; then
  mkdir -p /root/backups
  backup="/root/backups/${DB_NAME}-$(date +%Y%m%d-%H%M%S).sql.gz"
  echo "--> DB backup: $backup"
  mysqldump --single-transaction "$DB_NAME" | gzip > "$backup"
fi

if [ "$CONTENT_ONLY" != 1 ]; then
  echo "--> npm install"
  npm install --no-audit --no-fund
fi

if [ "$RUN_SCHEMA" = 1 ]; then
  echo "--> db:schema"
  npm run db:schema
fi

for slug in ${SEEDS//,/ }; do
  echo "--> seed $slug"
  node --env-file=.env.local scripts/seed.mjs --update="$slug" $ADD_CHAPTERS
done

if [ "$CONTENT_ONLY" != 1 ]; then
  echo "--> build"
  npm run build
  echo "--> pm2 restart $PM2_NAME"
  pm2 restart "$PM2_NAME" --update-env
fi

pm2 describe "$PM2_NAME" | grep -E 'status|uptime' || true
echo "--> done at $rev"
REMOTE

echo "==> Deployed $local_rev"
