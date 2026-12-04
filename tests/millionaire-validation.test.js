import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/millionaire/KaemmereiMillionaer.tsx', import.meta.url), 'utf8');

test('Millionaire identifies incomplete questions by stage', () => {
  assert.match(source, /Stufe \$\{missing\+1\}: Frage, vier Antwortmöglichkeiten und richtige Antwort vollständig pflegen/);
});

test('Millionaire rejects duplicate answer options ignoring case and surrounding whitespace', () => {
  assert.match(source, /new Set\(q\.options\.map\(o=>o\.trim\(\)\.toLocaleLowerCase\('de'\)\)\)\.size!==4/);
  assert.match(source, /Stufe \$\{duplicate\+1\}: Alle vier Antwortmöglichkeiten müssen unterschiedlich sein/);
});

test('Millionaire still requires explicit answer locking before reveal', () => {
  assert.match(source, /const lockAnswer = \(\) => \{ if\(selected!==null\)setPhase\('locked'\); \}/);
  assert.match(source, /const reveal = \(\) => \{/);
  assert.match(source, /if\(selected===null\)return/);
});
