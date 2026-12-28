import test from 'node:test';
import assert from 'node:assert/strict';
import { WORD_BANK, WORD_CATEGORIES, getAvailableWords } from '../src/games/krakel/wordBank.js';
import { selectRoundOptions } from '../src/games/krakel/wordSelection.js';

test('word bank covers all four selected collections and all three difficulties', () => {
  assert.deepEqual([...new Set(WORD_BANK.map(item => item.category))].sort(), [...WORD_CATEGORIES].sort());
  for (const difficulty of [3, 4, 5]) {
    assert.ok(WORD_BANK.some(item => item.difficulty === difficulty));
  }
});

test('each round option set contains exactly one word for difficulties 3, 4 and 5', () => {
  const options = selectRoundOptions({ random: () => 0 });
  assert.equal(options.length, 3);
  assert.deepEqual(options.map(item => item.difficulty), [3, 4, 5]);
  assert.equal(new Set(options.map(item => item.id)).size, 3);
});

test('selection respects enabled categories', () => {
  const options = selectRoundOptions({ categories: ['fach'], random: () => 0 });
  assert.ok(options.every(item => item.category === 'fach'));
  assert.ok(getAvailableWords(['fach']).every(item => item.category === 'fach'));
});

test('selection avoids previously used terms until that difficulty pool is exhausted', () => {
  const first = selectRoundOptions({ random: () => 0 });
  const second = selectRoundOptions({ usedWordIds: first.map(item => item.id), random: () => 0 });
  assert.ok(second.every(item => !first.some(previous => previous.id === item.id)));
});

test('selection reports when an enabled collection has no term for a required difficulty', () => {
  assert.throws(() => selectRoundOptions({ categories: [], random: () => 0 }), /Keine Begriffe/);
});
