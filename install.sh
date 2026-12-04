#!/usr/bin/env bash
set -Eeuo pipefail

REPO_URL="https://github.com/k2home/webgames.git"
INSTALL_DIR="${WEBGAMES_DIR:-/opt/webgames}"
WEB_ROOT="${WEBGAMES_WEB_ROOT:-/var/www/webgames}"
DOMAIN="${WEBGAMES_DOMAIN:-_}"
BRANCH="main"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Bitte mit sudo ausführen."
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl git gnupg nginx rsync

install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor --yes -o /etc/apt/keyrings/nodesource.gpg
chmod 0644 /etc/apt/keyrings/nodesource.gpg
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
apt-get update
apt-get install -y nodejs

if [[ -d "$INSTALL_DIR/.git" ]]; then
  git -C "$INSTALL_DIR" fetch --prune origin
  git -C "$INSTALL_DIR" checkout "$BRANCH"
  git -C "$INSTALL_DIR" reset --hard "origin/$BRANCH"
else
  if [[ -e "$INSTALL_DIR" ]]; then
    echo "Fehler: $INSTALL_DIR existiert bereits und ist kein Git-Repository."
    exit 1
  fi
  git clone --branch "$BRANCH" --depth 1 "$REPO_URL" "$INSTALL_DIR"
fi

install -d -m 0755 "$WEB_ROOT"
cat > /etc/nginx/sites-available/webgames <<NGINX
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    root $WEB_ROOT;
    index index.html;
    location / { try_files \$uri \$uri/ /index.html; }
    location ~* \.(?:css|js|svg|png|jpg|jpeg|gif|ico|woff2?)$ {
        expires 7d;
        add_header Cache-Control "public";
        try_files \$uri =404;
    }
}
NGINX

ln -sfn /etc/nginx/sites-available/webgames /etc/nginx/sites-enabled/webgames
rm -f /etc/nginx/sites-enabled/default
bash "$INSTALL_DIR/update.sh" --skip-dependencies
nginx -t
systemctl enable --now nginx
systemctl reload nginx

SERVER_IP="$(hostname -I 2>/dev/null | awk '{print $1}')"
echo
echo "Webgames wurde installiert."
echo "Aufruf: http://${DOMAIN/_/$SERVER_IP}"
echo "Update später mit: sudo bash $INSTALL_DIR/update.sh"
