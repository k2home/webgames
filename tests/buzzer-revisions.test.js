import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/buzzer/KaemmereiBuzzer.tsx', import.meta.url), 'utf8');

test('Buzzer supports correcting the latest evaluation without retaining its points', () => {
  assert.match(source, /function undoLastEvaluation\(\)/);
  assert.match(source, /setTeams\(items => items\.map\(team => team\.id === lastRound\.teamId \? \{ \.\.\.team, score: team\.score - lastRound\.points \} : team\)\)/);
  assert.match(source, /setRounds\(items => items\.slice\(0, -1\)\)/);
  assert.match(source, /setPhase\('answer-review'\)/);
  assert.match(source, /Bewertung korrigieren/);
});

test('Buzzer still requires an active buzz phase and a registered team before scoring', () => {
  assert.match(source, /phase !== 'buzz-open' \|\| buzzedTeamId/);
  assert.match(source, /phase !== 'answer-review' \|\| !buzzedTeamId/);
});
