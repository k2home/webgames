import type { WordCategory, KrakelWord } from './wordBank.js';
export declare function selectRoundOptions(options?: {
  categories?: readonly WordCategory[];
  usedWordIds?: readonly string[];
  random?: () => number;
}): [KrakelWord, KrakelWord, KrakelWord];
