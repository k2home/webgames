import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/mission/MissionHaushaltsrettung.tsx', import.meta.url), 'utf8');
const spec = await readFile(new URL('../docs/game-specs/mission-haushaltsrettung.md', import.meta.url), 'utf8');

test('Mission campaign defines ten distinct story chapters', () => {
  assert.equal((source.match(/\{ id: \d+, title:/g) || []).length, 10);
  assert.match(source, /Der Schock im Rathaus/);
  assert.match(source, /Die letzte Sitzung/);
  assert.match(spec, /zehn zusammenhängenden, einzeln abschließbaren Kapiteln/);
});

test('Campaign supports solo and small-group play and persists progress locally', () => {
  assert.match(source, /mode: 'solo' \| 'group'/);
  assert.match(source, /Allein spielen/);
  assert.match(source, /Gemeinsam spielen/);
  assert.match(source, /localStorage\.setItem\(STORAGE_KEY/);
  assert.match(source, /localStorage\.getItem\(STORAGE_KEY/);
});

test('Campaign unlocks chapters in order and allows completed chapters to be reopened', () => {
  assert.match(source, /chapter\.id > unlockedThrough && !campaign\.completed\.includes\(chapter\.id\)/);
  assert.match(source, /setSelectedChapter\(chapter\.id\)/);
  assert.match(source, /completed: \[\.\.\.new Set\(\[\.\.\.current\.completed, selected\.id\]\)\]/);
});

test('Unwritten chapter content is clearly marked rather than presented as playable puzzles', () => {
  assert.match(source, /Geschichte und Rätsel dieses Kapitels werden ausgearbeitet/);
  assert.match(source, /Konkrete Szenen, Dokumente, interaktive Rätsel, Lösungen/);
  assert.match(spec, /noch keine ausgearbeiteten Szenen, Aufgaben, Rätsel/);
});
