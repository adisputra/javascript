#!/usr/bin/env bash
# Memasang website Shichi Adventure di VPS Ubuntu/Debian yang baru.
# Jalankan sebagai root:
#   curl -fsSL https://raw.githubusercontent.com/adisputra/javascript/shichi-adventure/deploy/install.sh | bash
# Aman dijalankan ulang: database dan foto yang sudah diunggah tidak dihapus.
set -euo pipefail

DOMAIN="${DOMAIN:-shichiadventure.com}"
BRANCH="${BRANCH:-shichi-adventure}"
REPO="https://github.com/adisputra/javascript.git"
APP_DIR=/opt/shichi
DATA_DIR=/var/lib/shichi
ENV_FILE=/etc/shichi.env

[ "$(id -u)" -eq 0 ] || { echo "Jalankan sebagai root."; exit 1; }
command -v apt-get >/dev/null || { echo "Skrip ini untuk Ubuntu atau Debian."; exit 1; }
export DEBIAN_FRONTEND=noninteractive

echo "== 1/6 Memasang paket dasar"
apt-get update -y
apt-get install -y curl git ca-certificates gnupg openssl debian-keyring debian-archive-keyring apt-transport-https

echo "== 2/6 Memasang Node.js 22"
if ! command -v node >/dev/null || ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)'; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
node -v

echo "== 3/6 Memasang Caddy (HTTPS otomatis)"
if ! command -v caddy >/dev/null; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' -o /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y
  apt-get install -y caddy
fi

echo "== 4/6 Mengambil kode website"
id shichi >/dev/null 2>&1 || useradd --system --home "$DATA_DIR" --shell /usr/sbin/nologin shichi
mkdir -p "$DATA_DIR"
if [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" fetch origin "$BRANCH"
  git -C "$APP_DIR" checkout -B "$BRANCH" "origin/$BRANCH"
  git -C "$APP_DIR" reset --hard "origin/$BRANCH"
else
  git clone --branch "$BRANCH" "$REPO" "$APP_DIR"
fi
cd "$APP_DIR"
npm ci --omit=dev
mkdir -p public/uploads
chown -R shichi:shichi "$DATA_DIR" "$APP_DIR/public/uploads"

NEW_PASS=""
if [ ! -f "$ENV_FILE" ]; then
  NEW_PASS="$(openssl rand -base64 18 | tr -dc 'A-Za-z0-9' | head -c 12)"
  cat > "$ENV_FILE" <<EOF
PORT=3000
HOST=127.0.0.1
DB_FILE=$DATA_DIR/rental.db
ADMIN_EMAIL=admin@$DOMAIN
ADMIN_PASSWORD=$NEW_PASS
SEED_DEMO=0
EOF
  chmod 600 "$ENV_FILE"
fi

echo "== 5/6 Menjalankan website"
cat > /etc/systemd/system/shichi.service <<EOF
[Unit]
Description=Shichi Adventure website
After=network.target

[Service]
User=shichi
WorkingDirectory=$APP_DIR
EnvironmentFile=$ENV_FILE
ExecStart=$(command -v node) server.js
Restart=always

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable shichi >/dev/null
systemctl restart shichi

echo "== 6/6 Menyambungkan domain $DOMAIN"
cat > /etc/caddy/Caddyfile <<EOF
$DOMAIN, www.$DOMAIN {
	encode gzip
	reverse_proxy 127.0.0.1:3000
}
EOF
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  ufw allow 80/tcp >/dev/null
  ufw allow 443/tcp >/dev/null
fi
systemctl enable caddy >/dev/null
systemctl restart caddy

ok=""
for _ in $(seq 1 15); do
  if curl -fsS http://127.0.0.1:3000/api/info >/dev/null 2>&1; then ok=1; break; fi
  sleep 1
done

IP="$(hostname -I | awk '{print $1}')"
echo
echo "=============================================="
if [ -n "$ok" ]; then echo " Website sudah berjalan di server."; else echo " Website belum menyala. Kirim hasil perintah ini: journalctl -u shichi -n 30"; fi
echo " Alamat IP server : $IP"
echo " Website          : https://$DOMAIN (setelah domain diarahkan ke IP di atas)"
echo " Halaman admin    : https://$DOMAIN/admin"
if [ -n "$NEW_PASS" ]; then
  echo " Email admin      : admin@$DOMAIN"
  echo " Password admin   : $NEW_PASS"
  echo " Catat password ini, lalu ganti lewat menu akun setelah masuk."
fi
echo "=============================================="
