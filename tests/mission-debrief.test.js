import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/mission/MissionHaushaltsrettung.tsx', import.meta.url), 'utf8');

test('Mission requires both a station title and task before starting', () => {
  assert.match(source, /stations\.findIndex\(s=>!s\.title\.trim\(\)\|\|!s\.task\.trim\(\)\)/);
  assert.match(source, /Station \$\{missing\+1\} einen Titel und eine Aufgabenstellung eintragen/);
});

test('Mission counts each hint only once per station and resets counts for a new mission', () => {
  assert.match(source, /setHintCounts\(\{\}\)/);
  assert.match(source, /if\(revealed\.includes\(index\)\)return/);
  assert.match(source, /\[station\.id\]:\(old\[station\.id\]\|\|0\)\+1/);
  assert.match(source, /hintCounts\[s\.id\]\|\|0/);
});

test('Mission retains sequential station gating and reopening completed stations', () => {
  assert.match(source, /findIndex\(\(s,i\)=>i>current&&!completed\.includes\(s\.id\)\)/);
  assert.match(source, /setCompleted\(old=>old\.filter\(x=>x!==id\)\)/);
});
