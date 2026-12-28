import type { WORD_BANK, WORD_CATEGORIES } from './wordBank.js';
export type WordCategory = typeof WORD_CATEGORIES[number];
export type WordDifficulty = 3 | 4 | 5;
export type KrakelWord = (typeof WORD_BANK)[number];
export declare function getAvailableWords(categories?: readonly WordCategory[]): KrakelWord[];
