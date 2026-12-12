// Importiere JSON-Datenbank für Fragen
import generatedData from './generated_questions.json';

export interface GeneratedQuestion {
  category: string;
  difficultyLevel: number; // 1-5 (sehr einfach bis sehr schwierig)
  questionNumber: number;
  text: string; // Die FRAGE selbst
  options: string[]; // Array von 4 Antwortoptionen
  correct: number; // Index der richtigen Antwort (0-3)
}

export interface QuestionPool {
  category: string;
  questions: GeneratedQuestion[];
}

export const CATEGORIES = ['Allgemeinwissen', 'Hagen', 'Haushaltsführung', 'Verwaltungsalltag', 'Humor'] as const;

// Fragen-Datenbank aus JSON mit progressiver Schwierigkeit
export function generateInitialQuestions(): GeneratedQuestion[] {
  const questions: GeneratedQuestion[] = [];
  
  // Nutze die JSON-Fragenbank mit progressiver Schwierigkeit
  generatedData.forEach((data, index) => {
    let difficultyVal: number;
    
    if (index <= 2) difficultyVal = 1;      // sehr einfach (Index 0-2)
    else if (index <= 5) difficultyVal = 2; // einfach/mittel (3-5)  
    else difficultyVal = 3;                  // mittel/schwer (6+)
    
    questions.push({
      ...data,
      questionNumber: index + 1,
      difficultyLevel: difficultyVal as any
    } as GeneratedQuestion);
  });
  
  return questions;
}
