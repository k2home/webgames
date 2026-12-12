// Fragenbank - alle Fragen hier direkt definiert (kein JSON-Import)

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

// Alle Fragen direkt im Code (JSON-Datenbank ohne Import)
export function generateInitialQuestions(): GeneratedQuestion[] {
  const questions: GeneratedQuestion[] = [];
  
  // Frage 1: Allgemeinwissen, sehr einfach
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 1,
    questionNumber: 1,
    text: "Wer war deutscher Bundeskanzler 2000-2021?",
    options: ["Angela Merkel", "Helmut Schmidt", "Olaf Scholz", "Willy Brandt"],
    correct: 0  // Richtig: Angela Merkel
  });
  
  // Frage 2: Hagen, einfach
  questions.push({
    category: 'Hagen',
    difficultyLevel: 2,
    questionNumber: 2,
    text: "In welchem Bundesland liegt Hagen?",
    options: ["Nordrhein-Westfalen", "Berlin", "Bremen", "Thüringen"],
    correct: 0  // Richtig: Nordrhein-Westfalen
  });
  
  // Frage 3: Haushaltsführung, sehr einfach
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 1,
    questionNumber: 3,
    text: "Was zum Kochen?",
    options: ["Wasser und Salz", "Öl und Pfeffer", "Milch", "Zucker"],
    correct: 0  // Richtig: Wasser und Salz
  });
  
  // Frage 4: Verwaltungsalltag, einfach
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 2,
    questionNumber: 4,
    text: "Wie lange Arbeitswoche?",
    options: ["40 Stunden", "35 Stunden", "48 Stunden", "45 Stunden"],
    correct: 0  // Richtig: 40 Stunden
  });
  
  // Frage 5: Humor, sehr einfach
  questions.push({
    category: 'Humor',
    difficultyLevel: 1,
    questionNumber: 5,
    text: "Was sagt ein Hund?",
    options: ["Wau Wau", "Miau", "Quack", "Tschüss"],
    correct: 0  // Richtig: Wau Wau
  });
  
  // Frage 6: Allgemeinwissen, einfach
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 2,
    questionNumber: 6,
    text: "Welches Element ist O?",
    options: ["Osmium", "Sauerstoff", "Oganesson", "Oxonium"],
    correct: 1  // Richtig: Sauerstoff (zweite Option)
  });
  
  // Frage 7: Allgemeinwissen, einfach
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 2,
    questionNumber: 7,
    text: "Was ist das Hauptnahrungsmittel in Deutschland?",
    options: ["Brot", "Kartoffeln", "Reis", "Fleisch"],
    correct: 0  // Richtig: Brot
  });
  
  // Frage 8: Hagen, mittel
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 8,
    text: "Welcher Fluss fließt durch Hagen?",
    options: ["Lenne", "Ruhr", "Ems", "Weser"],
    correct: 0  // Richtig: Lenne
  });
  
  // Frage 9: Haushaltsführung, mittel
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 3,
    questionNumber: 9,
    text: "In welchem Jahr startete Apollo 11 zum Mond?",
    options: ["1969", "1959", "1979", "1962"],
    correct: 0  // Richtig: 1969
  });
  
  // Frage 10: Verwaltungsalltag, mittel
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 3,
    questionNumber: 10,
    text: "Welcher Staat hat Hauptstadt Paris?",
    options: ["Frankreich", "Deutschland", "Italien", "Spanien"],
    correct: 0  // Richtig: Frankreich
  });
  
  return questions;
}
