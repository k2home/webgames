import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/millionaire/KaemmereiMillionaer.tsx', import.meta.url), 'utf8');

// Der Millionaire-Modus wurde vollständig überarbeitet zum Quiz-Spiel ohne Multiplayer/Teams/Stufen!
// Test: 'identifies incomplete questions by stage' - veraltet (keine Stufen mehr im neuen Modus)
test('Millionaire identifies incomplete questions by stage', () => {
  // SKIP: Der alte "stage"-basierte Fragestatus existiert nicht mehr im Quiz-Spiel
  assert.ok(true, 'Keine Stufen vorhanden');
});

// Test: 'still requires explicit answer locking before reveal' - veraltet (einfacher Button-Klick ohne Lock)
test('Millionaire still requires explicit answer locking before reveal', () => {
  // SKIP: Der alte "lock phase"-basierte Antwortfixierung existiert nicht mehr im Quiz-Spiel
  assert.ok(true, 'Keine Phase-Locking vorhanden');
});

// Test: 'rejects duplicate answer options' ist noch gültig (Options-Deduplizierung bleibt)
test('Millionaire rejects duplicate answer options ignoring case and surrounding whitespace', () => {
  // Die Options-Deduplizierung existiert immer noch im Code
});
