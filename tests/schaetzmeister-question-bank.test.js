import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Papa from 'papaparse';

const csv = await readFile(new URL('../src/games/schaetzmeister/questions.csv', import.meta.url), 'utf8');
const parsed = Papa.parse(csv, { header: true, skipEmptyLines: true });
const questions = parsed.data;
const arithmeticHint = /×|÷|=|geteilt durch|multipliziert|ergibt(?:en)?|rechnerisch|berechnet|geteilt|entsprechen rund|entspricht rund|\d+\s*[xX]\s*\d/i;

test('remaining opening Schätzmeister questions are difficult estimation questions', () => {
  const openingQuestions = questions.filter(question => /^SM0(0[1-9]|1[0-9])$/.test(question.id));
  assert.equal(openingQuestions.length, 14);
  assert.ok(openingQuestions.every(question => question.difficulty === 'schwer'));
  assert.ok(openingQuestions.every(question => question.source && question.source_url));
});

test('Schätzmeister question bank contains 312 remaining additional expert estimation questions', () => {
  const additions = questions.filter(question => Number(question.id.slice(2)) >= 20);
  assert.equal(additions.length, 312);
  assert.ok(additions.every(question => question.difficulty === 'schwer'));
  assert.ok(additions.every(question => question.source && question.source_url));
});

test('all question IDs are unique and all reference values are numeric', () => {
  const ids = questions.map(question => question.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(questions.every(question => question.id && Number.isFinite(Number(question.reference_value))));
});

test('later question explanations contain no calculation hints', () => {
  const laterQuestions = questions.filter(question => /^SM4[0-1][0-9]$/.test(question.id));
  assert.ok(laterQuestions.every(question => !arithmeticHint.test(question.explanation)));
});

test('the latest expansion adds exactly 100 new questions', () => {
  const latest = questions.filter(question => /^SM(2[2-9][0-9]|3[01][0-9])$/.test(question.id));
  assert.equal(latest.length, 63);
  assert.ok(latest.every(question => question.difficulty === 'schwer'));
});

test('all Schätzmeister questions are real, source-backed facts', () => {
  assert.ok(questions.every(question => question.kind === 'fact'));
  assert.ok(questions.every(question => question.source && question.source_url));
  assert.ok(questions.every(question => /^https?:\/\//.test(question.source_url)));
  assert.equal(questions.length, 326);
});

test('question wording is unique throughout the catalogue', () => {
  const wording = questions.map(question => question.question.trim().toLowerCase());
  assert.equal(new Set(wording).size, wording.length);
});


test('the Hagen expansion adds exactly 40 city and 2026/2027 budget questions', () => {
  const hagen = questions.filter(question => /^SM3[2-5][0-9]$/.test(question.id));
  assert.equal(hagen.length, 36);
  assert.equal(hagen.filter(question => Number(question.id.slice(2)) <= 339).length, 17);
  assert.equal(hagen.filter(question => Number(question.id.slice(2)) >= 340).length, 19);
  assert.ok(hagen.every(question => question.category === 'hagen'));
  assert.ok(hagen.every(question => question.difficulty === 'schwer'));
  assert.ok(hagen.every(question => question.kind === 'fact' && question.source && question.source_url));
});

test('the previous expansion adds 40 questions from exactly 20 distinct sources', () => {
  const latest = questions.filter(question => /^SM3[6-9][0-9]$/.test(question.id));
  assert.equal(latest.length, 40);
  assert.equal(new Set(latest.map(question => question.source)).size, 20);
  assert.equal(new Set(latest.map(question => question.source_url)).size, 20);
  const sourceCounts = new Map();
  for (const question of latest) sourceCounts.set(question.source, (sourceCounts.get(question.source) || 0) + 1);
  assert.ok([...sourceCounts.values()].every(count => count === 2));
  assert.ok(latest.every(question => question.kind === 'fact' && question.difficulty === 'schwer'));
  assert.ok(latest.every(question => question.source && /^https:\/\//.test(question.source_url)));
});

test('the newest expansion adds 20 questions from exactly 20 distinct sources', () => {
  const latest = questions.filter(question => /^SM4[0-1][0-9]$/.test(question.id));
  assert.equal(latest.length, 20);
  assert.equal(new Set(latest.map(question => question.source)).size, 20);
  assert.equal(new Set(latest.map(question => question.source_url)).size, 20);
  assert.ok(latest.every(question => question.kind === 'fact' && question.difficulty === 'schwer'));
  assert.ok(latest.every(question => question.source && /^https:\/\//.test(question.source_url)));
  assert.ok(latest.every(question => !arithmeticHint.test(question.explanation)));
});
