export type WordCategory = 'allgemein' | 'fach' | 'humor' | 'stadt';
export type WordDifficulty = 3 | 4 | 5;
export interface KrakelWord {
  id: string;
  word: string;
  category: WordCategory;
  difficulty: WordDifficulty;
}
export declare const WORD_CATEGORIES: readonly WordCategory[];
export declare const WORD_BANK: readonly KrakelWord[];
export declare function getAvailableWords(categories?: readonly WordCategory[]): KrakelWord[];
