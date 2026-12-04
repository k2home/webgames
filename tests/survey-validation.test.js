import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/survey/HundertKaemmereimitarbeiter.tsx', import.meta.url), 'utf8');

test('Survey rejects duplicate answer texts ignoring case and whitespace', () => {
  assert.match(source, /new Set\(validAnswers\.map\(a=>a\.text\.trim\(\)\.toLocaleLowerCase\('de'\)\)\)\.size!==validAnswers\.length/);
  assert.match(source, /jede Antwort nur einmal und eindeutig/);
});

test('Survey point values are clamped to the supported range', () => {
  assert.match(source, /Math\.max\(0,Math\.min\(10000,Number\(e\.target\.value\)\|\|0\)\)/);
});

test('Survey preserves one-time steal and prevents scoring a revealed answer twice', () => {
  assert.match(source, /if\(revealed\.includes\(id\)\)return/);
  assert.match(source, /if\(stealing\)/);
  assert.match(source, /finishRound\(starting,false,nextStrikes\)/);
});
