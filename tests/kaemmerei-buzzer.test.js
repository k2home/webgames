import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/buzzer/KaemmereiBuzzer.tsx', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const rules = await readFile(new URL('../docs/game-specs/kaemmerei-buzzer.md', import.meta.url), 'utf8');

test('Kämmerei-Buzzer is connected as a playable dashboard game', () => {
  assert.match(app, /const KaemmereiBuzzer = lazy\(\(\) => import\('.\/games\/buzzer\/KaemmereiBuzzer'\)\)/);
  assert.match(app, /selectedGame === 'kaemmerei-buzzer'.*<KaemmereiBuzzer/s);
  assert.match(app, /const ready = .*kaemmerei-buzzer/);
});

test('a game requires at least two named teams and a manually entered task', () => {
  assert.match(source, /teams\.length < 2 \|\| teams\.some\(team => !team\.name\.trim\(\)\)/);
  assert.match(source, /if \(!draftPrompt\.trim\(\)\)/);
  assert.match(source, /placeholder="Aufgabentext hier eingeben/);
  assert.match(rules, /bewusst keinen vorbefüllten Aufgabenbestand/);
});

test('the first registered team locks the buzzer phase against further registrations', () => {
  assert.match(source, /if \(phase !== 'buzz-open' \|\| buzzedTeamId\) return/);
  assert.match(source, /setBuzzedTeamId\(teamId\);\s*setPhase\('team-locked'\)/);
  assert.match(source, /Teamzuordnung korrigieren/);
});

test('answer evaluation applies configurable correct points and optional wrong-answer penalty', () => {
  assert.match(source, /const \[pointsCorrect, setPointsCorrect\] = useState\(10\)/);
  assert.match(source, /const \[penaltyEnabled, setPenaltyEnabled\] = useState\(false\)/);
  assert.match(source, /correct \? pointsCorrect : \(penaltyEnabled \? -pointsWrong : 0\)/);
  assert.match(source, /setTeams\(items => items\.map\(team => team\.id === buzzedTeamId/);
});

test('task note is explicitly moderator-only and can be revealed separately', () => {
  assert.match(source, /Moderationsnotiz \/ erwartete Antwort/);
  assert.match(source, /showNote \? 'Notiz verbergen' : 'Moderationsnotiz anzeigen'/);
  assert.match(rules, /nur für den Spielmeister sichtbar/);
});

test('buzzer states, round history and responsive layouts are implemented', () => {
  for (const phase of ['setup', 'question', 'buzz-open', 'team-locked', 'answer-review', 'round-result', 'finished']) {
    assert.ok(source.includes(`'${phase}'`), `missing phase ${phase}`);
  }
  assert.match(source, /Rundenverlauf/);
  assert.match(source, /ENDergebnis|ENDERGEBNIS/);
  assert.match(css, /\.buzzer-team-buttons/);
  assert.match(css, /@media\(max-width:600px\)/);
});
