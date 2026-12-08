import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [app, vite] = await Promise.all([
  readFile(new URL('../src/App.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../vite.config.ts', import.meta.url), 'utf8')
]);

test('every playable game is loaded on demand behind a suspense boundary', () => {
  const games = [
    './games/tabu/TabuGame',
    './games/schaetzmeister/Schaetzmeister',
    './games/buzzer/KaemmereiBuzzer',
    './games/millionaire/KaemmereiMillionaer',
    './games/krakel/KaemmereiKrakel',
    './games/mission/MissionHaushaltsrettung',
    './games/survey/HundertKaemmereimitarbeiter'
  ];
  for (const game of games) {
    assert.ok(app.includes(`lazy(() => import('${game}'))`), `${game} must be lazy-loaded`);
  }
  assert.equal((app.match(/<Suspense fallback={<GameLoading \/>}>/g) || []).length, games.length);
  assert.match(app, /function GameLoading\(\)/);
});

test('production build separates shared React, icon and CSV parsing dependencies', () => {
  assert.match(vite, /manualChunks\(id\)/);
  assert.match(vite, /'react-vendor'/);
  assert.match(vite, /'icons-vendor'/);
  assert.match(vite, /'data-vendor'/);
  assert.doesNotMatch(vite, /chunkSizeWarningLimit/);
});
