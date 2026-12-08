#!/usr/bin/env bash
set -Eeuo pipefail
INSTALL_DIR="${WEBGAMES_DIR:-/opt/webgames}"
WEB_ROOT="${WEBGAMES_WEB_ROOT:-/var/www/webgames}"
BRANCH="main"
SKIP_DEPS="false"
FROM_WEB="false"
NEW_PASSWORD=""
SET_PASSWORD="false"
while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-dependencies) SKIP_DEPS="true"; shift ;;
    --from-web) FROM_WEB="true"; shift ;;
    -pw)
      if [[ $# -lt 2 || -z "$2" ]]; then
        echo "Fehler: Nach -pw muss ein nicht leeres Kennwort folgen."
        exit 2
      fi
      NEW_PASSWORD="$2"
      SET_PASSWORD="true"
      shift 2
      ;;
    *)
      echo "Unbekannte Option: $1"
      echo "Verwendung: $0 [-pw KENNWORT] [--skip-dependencies] [--from-web]"
      exit 2
      ;;
  esac
done
if [[ "$SET_PASSWORD" == "true" ]] && [[ "$NEW_PASSWORD" == *$'\n'* || "$NEW_PASSWORD" == *$'\r'* ]]; then
  echo "Fehler: Das Kennwort darf keine Zeilenumbrüche enthalten."
  exit 2
fi
if [[ "$FROM_WEB" == "true" ]]; then
  if [[ ! -d /run/webgames-update.lock ]]; then echo "Update muss über die authentifizierte Weboberfläche gestartet werden."; exit 1; fi
  trap 'rmdir /run/webgames-update.lock 2>/dev/null || true' EXIT
fi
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

# Bestehende API-Zugangsdaten erhalten; nur -pw ersetzt gezielt das Kennwort.
if [[ ! -s /etc/webgames.env ]]; then
  TOKEN="$(openssl rand -hex 24)"
  printf 'WEBGAMES_ADMIN_TOKEN=%s\\nWEBGAMES_DIR=%s\\nWEBGAMES_WEB_ROOT=%s\\n' "$TOKEN" "$INSTALL_DIR" "$WEB_ROOT" > /etc/webgames.env
  chmod 600 /etc/webgames.env
  echo "Server-Kennwort wurde neu erzeugt und in /etc/webgames.env gespeichert."
fi
if [[ "$SET_PASSWORD" == "true" ]]; then
  install -m 0600 /dev/null /etc/webgames.env.tmp
  grep -v '^WEBGAMES_ADMIN_TOKEN=' /etc/webgames.env > /etc/webgames.env.tmp || true
  ESCAPED_PASSWORD="${NEW_PASSWORD//\\\\/\\\\\\\\}"
  ESCAPED_PASSWORD="${ESCAPED_PASSWORD//\\\"/\\\\\\\"}"
  printf 'WEBGAMES_ADMIN_TOKEN="%s"\\n' "$ESCAPED_PASSWORD" >> /etc/webgames.env.tmp
  mv /etc/webgames.env.tmp /etc/webgames.env
  chmod 600 /etc/webgames.env
  echo "Server-Kennwort wurde aktualisiert."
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
  sed -i '/location \/ {/i\\    location /api/ {\n        proxy_pass http://127.0.0.1:3001;\n        proxy_http_version 1.1;\n        proxy_set_header Host \$host;\n        proxy_set_header X-Real-IP \$remote_addr;\n        client_max_body_size 6m;\n    }\n' "$NGINX_SITE"
fi

if command -v nginx >/dev/null 2>&1; then nginx -t;systemctl reload nginx;fi
if [[ "$FROM_WEB" == "true" || "$SET_PASSWORD" == "true" ]]; then
  systemctl restart webgames-api
fi
echo "Webgames wurde erfolgreich aktualisiert."
echo "src/games/tabu/cards.csv entspricht jetzt exakt dem Stand aus GitHub ($BRANCH)."
