import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Papa from 'papaparse';

const csv = await readFile(new URL('../src/games/schaetzmeister/questions.csv', import.meta.url), 'utf8');
const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true });
const questions = parsed.data;

test('Schätzmeister question bank contains 100 new expert estimation questions', () => {
  const additions = questions.filter(question => /^SM(0[2-9][0-9]|1[01][0-9])$/.test(question.id));
  assert.equal(additions.length, 100);
  assert.ok(additions.every(question => question.difficulty === 'schwer'));
});

test('all question IDs are unique and all reference values are numeric', () => {
  const ids = questions.map(question => question.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(questions.every(question => question.id && Number.isFinite(Number(question.reference_value))));
});

test('new factual questions include an identifiable source and fictional questions are marked', () => {
  const additions = questions.filter(question => Number(question.id.slice(2)) >= 20);
  assert.ok(additions.every(question => question.source));
  assert.ok(additions.filter(question => question.kind === 'fiction').every(question => /Modellrechnung|fiktiv/i.test(question.explanation)));
});
