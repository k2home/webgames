#!/usr/bin/env bash
set -Eeuo pipefail
INSTALL_DIR="${WEBGAMES_DIR:-/opt/webgames}"
WEB_ROOT="${WEBGAMES_WEB_ROOT:-/var/www/webgames}"
BRANCH="main"
SKIP_DEPS="false"
[[ "${1:-}" == "--skip-dependencies" ]] && SKIP_DEPS="true"
if [[ "${EUID}" -ne 0 ]]; then echo "Bitte mit sudo ausführen: sudo $INSTALL_DIR/update.sh";exit 1;fi
if [[ ! -d "$INSTALL_DIR/.git" ]]; then echo "Webgames wurde nicht gefunden. Bitte zuerst install.sh ausführen.";exit 1;fi
export DEBIAN_FRONTEND=noninteractive
if [[ "$SKIP_DEPS" != "true" ]]; then apt-get update;apt-get install -y git rsync openssl;fi

echo "Lade den neuesten Stand von origin/$BRANCH ..."
git -C "$INSTALL_DIR" fetch --prune origin
git -C "$INSTALL_DIR" checkout "$BRANCH"
git -C "$INSTALL_DIR" reset --hard "origin/$BRANCH"

# Das Repository ist die maßgebliche Vorlage: cards.csv wird beim Reset bewusst überschrieben.
cd "$INSTALL_DIR"
npm install --no-audit --no-fund
npm run build
install -d -m 0755 "$WEB_ROOT"
rsync -a --delete "$INSTALL_DIR/dist/" "$WEB_ROOT/"

# API-Zugangsdaten beim ersten Update einer bestehenden Installation anlegen.
if [[ ! -s /etc/webgames.env ]]; then
  TOKEN="$(openssl rand -hex 24)"
  printf 'WEBGAMES_ADMIN_TOKEN=%s\nWEBGAMES_DIR=%s\nWEBGAMES_WEB_ROOT=%s\n' "$TOKEN" "$INSTALL_DIR" "$WEB_ROOT" > /etc/webgames.env
  chmod 600 /etc/webgames.env
  echo "Server-Kennwort für den Tabu-Editor (jetzt sicher notieren): $TOKEN"
fi

cat > /etc/systemd/system/webgames-api.service <<SERVICE
[Unit]
Description=Webgames API
After=network.target
[Service]
Type=simple
WorkingDirectory=$INSTALL_DIR
EnvironmentFile=/etc/webgames.env
ExecStart=/usr/bin/node $INSTALL_DIR/server/index.mjs
Restart=always
RestartSec=3
User=root
[Install]
WantedBy=multi-user.target
SERVICE
systemctl daemon-reload
systemctl enable --now webgames-api

# Bestehende Webgames-Nginx-Konfiguration um den lokalen API-Proxy ergänzen.
NGINX_SITE="/etc/nginx/sites-available/webgames"
if [[ -f "$NGINX_SITE" ]] && ! grep -q 'location /api/' "$NGINX_SITE"; then
  sed -i '/location \/ {/i\\    location /api/ {\n        proxy_pass http://127.0.0.1:3001;\n        proxy_http_version 1.1;\n        proxy_set_header Host \\$host;\n        proxy_set_header X-Real-IP \\$remote_addr;\n        client_max_body_size 6m;\n    }\n' "$NGINX_SITE"
fi

if command -v nginx >/dev/null 2>&1; then nginx -t;systemctl reload nginx;fi
echo "Webgames wurde erfolgreich aktualisiert."
echo "src/games/tabu/cards.csv entspricht jetzt exakt dem Stand aus GitHub ($BRANCH)."
