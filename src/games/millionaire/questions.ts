/**
 * Dynamische Fragenbank mit Kategorien und Schwierigkeitsstufen
 */

export interface GeneratedQuestion {
  category: string;
  difficultyLevel: number; // 1-5 (sehr einfach bis sehr schwierig)
  questionNumber: number;
  text: string;
  options: [string, string, string, string];
  correct: number;
}

export interface QuestionPool {
  category: string;
  questions: GeneratedQuestion[];
}

export const CATEGORIES = ['Allgemeinwissen', 'Hagen', 'Haushaltsführung', 'Verwaltungsalltag', 'Humor'] as const;
export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;
export const DIFFICULTIES: Record<number, string> = {
  1: 'Sehr einfach',
  2: 'Einfach', 
  3: 'Mittel',
  4: 'Schwer',
  5: 'Sehr schwierig'
};

function generateQuestion(category: string, difficultyLevel: number, index: number): GeneratedQuestion {
  
  let baseQuestions: [string,string,string,string][] = [];
  
  if (category === 'Allgemeinwissen') {
    baseQuestions = [
      ['Wie viele Wochen hat ein Jahr?', '4 Wochen', '365 Tage', '49 Wochen'],
      ['Welches Element ist O?', 'Osmium', 'Sauerstoff', 'Oganesson'],
      ['Wer war deutscher Bundeskanzler 2000-2021?', 'Angela Merkel', 'Helmut Schmidt', 'Olaf Scholz'],
      ['In welchem Jahr startete Apollo 11 zum Mond?', '1969', '1959', '1979'],
    ];
  } else if (category === 'Hagen') {
    baseQuestions = [
      ['In welchem Bundesland liegt Hagen?', 'Nordrhein-Westfalen', 'Berlin', 'Bremen'],
      ['Welcher Fluss fließt durch Hagen?', 'Lenne', 'Ruhr', 'Ems'],
      ['Wie viele Einwohner hat Hagen etwa?', '160.000', '200.000', '100.000'],
    ];
  } else if (category === 'Haushaltsführung') {
    baseQuestions = [
      ['Was zum Kochen?', 'Wasser und Salz', 'Öl und Pfeffer', 'Milch'],
      ['Wie lagern Gemüse?', '3-4 Tage Kühlschrank', '7 Tage', '1 Monat'],
      ['Welche Temperatur für Fleisch?', '75°C', '50°C', '90°C'],
    ];
  } else if (category === 'Verwaltungsalltag') {
    baseQuestions = [
      ['Wie lange Arbeitswoche?', '40 Stunden', '35 Stunden', '48 Stunden'],
      ['Was kostet Fahrkarte?', '1,60-1,90 Euro', '2,50 Euro', '0,80 Euro'],
      ['Mindesturlaub?', '20 Tage', '14 Tage', '25 Tage'],
    ];
  } else if (category === 'Humor') {
    baseQuestions = [
      ['Was sagt ein Hund?', 'Wau Wau', 'Miau', 'Quack'],
      ['Welches Wort reimt auf "Bär"?', 'Här', 'Fenster', 'Sänger'],
      ['Elefant hat was?', 'Rüssel', 'Schuppen', 'Pinne'],
    ];
  } else {
    baseQuestions = [
      ['Standard-Frage A', 'Antwort A1', 'Antwort B1', 'Antwort C1'],
      ['Standard-Frage B', 'Antwort A2', 'Antwort B2', 'Antwort C2'],
      ['Standard-Frage C', 'Antwort A3', 'Antwort B3', 'Antwort C3'],
    ];
  }
  
  // Index basierend auf difficultyLevel und index variieren für Vielfalt
  const qIndex = ((index + difficultyLevel) % baseQuestions.length);
  let options: string[];
  const [correctAnswer, ...wrongAnswers] = baseQuestions[qIndex];
  options = wrongAnswers.concat(correctAnswer).sort(() => Math.random() - 0.5);
  
  return {
    category, 
    difficultyLevel, 
    questionNumber: index,
    text: correctAnswer,
    options: [options[0], options[1], options[2], options[3]] as any,
    correct: options.indexOf(correctAnswer)
  };
}

export function generateInitialQuestions(): GeneratedQuestion[] {
  const questions: GeneratedQuestion[] = [];
  
  for (let level = 1; level <= 10; level++) {
    let difficulty: number;
    
    if (level <= 3) difficulty = 1;       // sehr einfach (erste 3 Fragen)
    else if (level <= 6) difficulty = 2; // einfach/mittel  
    else if (level <= 8) difficulty = 3; // mittel/schwer
    else if (level === 9) difficulty = 4;     // schwer
    else difficulty = 5;                      // sehr schwierig (letzte Frage)
    
    const categoryIndex = (level - 1) % CATEGORIES.length;
    const selectedCategory = CATEGORIES[categoryIndex];
    
    questions.push(generateQuestion(selectedCategory, difficulty, level));
  }
  
  return questions;
}
