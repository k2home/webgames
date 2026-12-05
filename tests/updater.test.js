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
  assert.match(server, /req\.url==\='/api\/update\/status'/);
  assert.match(server, /req\.url==\='/api\/update'/);
  assert.match(server, /if\(!authorized\(req\)\)return send\(res,401/);
  assert.match(server, /git.*ls-remote.*origin.*refs\/heads\/main/);
  assert.match(server, /updateAvailable:Boolean\(remoteCommit&&remoteCommit!==localCommit\)/);
});

test('web-triggered update is locked, detached, and restricted to the main update script', () => {
  assert.match(server, /await mkdir\(updateLock\)/);
  assert.match(server, /detached:true/);
  assert.match(server, /'--skip-dependencies','--from-web'/);
  assert.match(updater, /FROM_WEB="true"/);
  assert.match(updater, /git -C "\$INSTALL_DIR" reset --hard "origin\/\$BRANCH"/);
  assert.match(updater, /systemctl restart webgames-api/);
  assert.match(updater, /rmdir \/run\/webgames-update\.lock/);
});

test('dashboard updater asks for the server password and explicit confirmation', () => {
  assert.match(app, /Webgames aktualisieren/);
  assert.match(app, /type="password"/);
  assert.match(app, /window\.confirm/);
  assert.match(app, /\/api\/update\/status/);
  assert.match(app, /\/api\/update'/);
  assert.match(app, /Kennwort wird nur für diese Sitzung verwendet/);
});

test('README explains the one-time activation and normal in-app update process', () => {
  assert.match(docs, /Updates direkt in der Weboberfläche/);
  assert.match(docs, /Einmalige Aktivierung/);
  assert.match(docs, /sudo bash \/opt\/webgames\/update\.sh/);
});
