#!/usr/bin/env bash
# Memperbarui website ke versi terbaru di GitHub. Database dan foto tetap aman.
#   curl -fsSL https://raw.githubusercontent.com/adisputra/javascript/shichi-adventure/deploy/update.sh | bash
set -euo pipefail
BRANCH="${BRANCH:-shichi-adventure}"
cd /opt/shichi
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"
npm ci --omit=dev
systemctl restart shichi
echo "Website sudah diperbarui."
