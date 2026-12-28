import { getAvailableWords } from './wordBank.js';

/**
 * Draw one word per difficulty (3, 4, 5), avoiding previously used IDs where possible.
 * If a difficulty's unused pool is exhausted, that difficulty is recycled independently.
 */
export function selectRoundOptions({ categories, usedWordIds = [], random = Math.random } = {}) {
  const pool = getAvailableWords(categories);
  const used = new Set(usedWordIds);
  return [3, 4, 5].map(difficulty => {
    const all = pool.filter(item => item.difficulty === difficulty);
    if (!all.length) {
      throw new Error(`Keine Begriffe für Schwierigkeitsstufe ${difficulty} in den aktiven Sammlungen vorhanden.`);
    }
    const unused = all.filter(item => !used.has(item.id));
    const candidates = unused.length ? unused : all;
    const index = Math.min(candidates.length - 1, Math.floor(random() * candidates.length));
    const selected = candidates[index];
    used.add(selected.id);
    return selected;
  });
}
