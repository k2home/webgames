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
if [[ "$SKIP_DEPS" != "true" ]]; then apt-get update;apt-get install -y git rsync;fi
echo "Lade den neuesten Stand von origin/$BRANCH ..."
git -C "$INSTALL_DIR" fetch --prune origin
git -C "$INSTALL_DIR" checkout "$BRANCH"
git -C "$INSTALL_DIR" reset --hard "origin/$BRANCH"
cd "$INSTALL_DIR"
npm install --no-audit --no-fund
npm run build
install -d -m 0755 "$WEB_ROOT"
rsync -a --delete "$INSTALL_DIR/dist/" "$WEB_ROOT/"
if [[ -f /etc/systemd/system/webgames-api.service ]]; then systemctl restart webgames-api;fi
if command -v nginx >/dev/null 2>&1; then nginx -t;systemctl reload nginx;fi
echo "Webgames wurde erfolgreich aktualisiert."
echo "Hinweis: src/games/tabu/cards.csv entspricht jetzt wieder exakt dem Stand aus GitHub ($BRANCH)."
