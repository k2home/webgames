#!/usr/bin/env bash
set -Eeuo pipefail
REPO_URL="https://github.com/k2home/webgames.git"
INSTALL_DIR="${WEBGAMES_DIR:-/opt/webgames}"
WEB_ROOT="${WEBGAMES_WEB_ROOT:-/var/www/webgames}"
DOMAIN="${WEBGAMES_DOMAIN:-_}"
BRANCH="main"
if [[ "${EUID}" -ne 0 ]]; then echo "Bitte mit sudo ausführen."; exit 1; fi
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl git gnupg nginx rsync openssl
install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
chmod 0644 /etc/apt/keyrings/nodesource.gpg
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
apt-get update && apt-get install -y nodejs
if [[ -d "$INSTALL_DIR/.git" ]]; then
 git -C "$INSTALL_DIR" fetch --prune origin;git -C "$INSTALL_DIR" checkout "$BRANCH";git -C "$INSTALL_DIR" reset --hard "origin/$BRANCH"
else
 if [[ -e "$INSTALL_DIR" ]]; then echo "Fehler: $INSTALL_DIR existiert bereits und ist kein Git-Repository.";exit 1;fi
 git clone --branch "$BRANCH" --depth 1 "$REPO_URL" "$INSTALL_DIR"
fi
install -d -m 0755 "$WEB_ROOT"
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
cat > /etc/nginx/sites-available/webgames <<NGINX
server {
 listen 80;
 listen [::]:80;
 server_name $DOMAIN;
 root $WEB_ROOT;
 index index.html;
 location /api/ {
  proxy_pass http://127.0.0.1:3001;
  proxy_http_version 1.1;
  proxy_set_header Host \$host;
  proxy_set_header X-Real-IP \$remote_addr;
  client_max_body_size 6m;
 }
 location / { try_files \$uri \$uri/ /index.html; }
 location ~* \\.(?:css|js|svg|png|jpg|jpeg|gif|ico|woff2?)$ { expires 7d;add_header Cache-Control "public";try_files \$uri =404; }
}
NGINX
ln -sfn /etc/nginx/sites-available/webgames /etc/nginx/sites-enabled/webgames
rm -f /etc/nginx/sites-enabled/default
bash "$INSTALL_DIR/update.sh" --skip-dependencies
systemctl daemon-reload
systemctl enable --now webgames-api
nginx -t
systemctl enable --now nginx
systemctl reload nginx
SERVER_IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
echo;echo "Webgames wurde installiert.";echo "Aufruf: http://${DOMAIN/_/$SERVER_IP}";echo "Update später mit: sudo bash $INSTALL_DIR/update.sh"
