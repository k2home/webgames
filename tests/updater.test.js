import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [server, updater, app, docs] = await Promise.all([
  readFile(new URL('../server/index.mjs', import.meta.url), 'utf8'),
  readFile(new URL('../update.sh', import.meta.url), 'utf8'),
  readFile(new URL('../src/App.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../README.md', import.meta.url), 'utf8')
]);

test('GitHub updater exposes only authenticated status and update endpoints', () => {
  assert.ok(server.includes("req.url==='/api/update/status'"));
  assert.ok(server.includes("req.url==='/api/update'"));
  assert.ok(server.includes("if(!authorized(req))return send(res,401"));
  assert.ok(server.includes("capture('git',['ls-remote','origin','refs/heads/main'])"));
  assert.ok(server.includes("updateAvailable:Boolean(remoteCommit&&remoteCommit!==localCommit)"));
});

test('web-triggered update is locked, detached, and restricted to the main update script', () => {
  assert.ok(server.includes('await mkdir(updateLock)'));
  assert.ok(server.includes('detached:true'));
  assert.ok(server.includes("'--skip-dependencies','--from-web'"));
  assert.ok(updater.includes('FROM_WEB="true"'));
  assert.ok(updater.includes('    -pw)'));
  assert.ok(updater.includes('NEW_PASSWORD="$2"'));
  assert.ok(updater.includes('WEBGAMES_ADMIN_TOKEN=') && updater.includes('printf '));
  assert.ok(!updater.includes('\\\\nWEBGAMES_DIR='));
  assert.ok(updater.includes("grep -v '^WEBGAMES_ADMIN_TOKEN=' /etc/webgames.env"));
  assert.ok(updater.includes('SET_PASSWORD="true"'));
  assert.ok(updater.includes('FROM_WEB" == "true" || "$SET_PASSWORD" == "true"'));
  assert.ok(updater.includes('git -C "$INSTALL_DIR" reset --hard "origin/$BRANCH"'));
  assert.ok(updater.includes('systemctl restart webgames-api'));
  assert.ok(updater.includes('rmdir /run/webgames-update.lock'));
});

test('dashboard updater asks for the server password and explicit confirmation', () => {
  assert.ok(app.includes('Webgames aktualisieren'));
  assert.ok(app.includes('Aktuelles GitHub-Update laden'));
  assert.ok(app.includes("fetch('/api/update', { method: 'POST'"));
  assert.ok(app.includes('type="password"'));
  assert.ok(app.includes('window.confirm'));
  assert.ok(app.includes('/api/update/status'));
  assert.ok(app.includes("fetch('/api/update'"));
  assert.ok(app.includes('Kennwort wird nicht gespeichert'));
});

test('README explains the one-time activation and normal in-app update process', () => {
  assert.ok(docs.includes('Updates direkt in der Weboberfläche'));
  assert.ok(docs.includes('Einmalige Aktivierung'));
  assert.ok(docs.includes('sudo bash /opt/webgames/update.sh'));
});
