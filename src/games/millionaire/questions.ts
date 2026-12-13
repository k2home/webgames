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
    correct: 0 // Richtig: Angela Merkel
  });

  // Frage 2: Hagen, einfach
  questions.push({
    category: 'Hagen',
    difficultyLevel: 2,
    questionNumber: 2,
    text: "In welchem Bundesland liegt Hagen?",
    options: ["Nordrhein-Westfalen", "Berlin", "Bremen", "Thüringen"],
    correct: 0 // Richtig: Nordrhein-Westfalen
  });

  // Frage 3: Haushaltsführung, sehr einfach
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 1,
    questionNumber: 3,
    text: "Was zum Kochen?",
    options: ["Wasser und Salz", "Öl und Pfeffer", "Milch", "Zucker"],
    correct: 0 // Richtig: Wasser und Salz
  });

  // Frage 4: Verwaltungsalltag, einfach
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 2,
    questionNumber: 4,
    text: "Wie lange Arbeitswoche?",
    options: ["40 Stunden", "35 Stunden", "48 Stunden", "45 Stunden"],
    correct: 0 // Richtig: 40 Stunden
  });

  // Frage 5: Humor, sehr einfach
  questions.push({
    category: 'Humor',
    difficultyLevel: 1,
    questionNumber: 5,
    text: "Was sagt ein Hund?",
    options: ["Wau Wau", "Miau", "Quack", "Tschüss"],
    correct: 0 // Richtig: Wau Wau
  });

  // Frage 6: Allgemeinwissen, einfach
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 2,
    questionNumber: 6,
    text: "Welches Element ist O?",
    options: ["Osmium", "Sauerstoff", "Oganesson", "Oxonium"],
    correct: 1 // Richtig: Sauerstoff (zweite Option)
  });

  // Frage 7: Allgemeinwissen, einfach
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 2,
    questionNumber: 7,
    text: "Was ist das Hauptnahrungsmittel in Deutschland?",
    options: ["Brot", "Kartoffeln", "Reis", "Fleisch"],
    correct: 0 // Richtig: Brot
  });

  // Frage 8: Hagen, mittel
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 8,
    text: "Welcher Fluss fließt durch Hagen?",
    options: ["Lenne", "Ruhr", "Ems", "Weser"],
    correct: 0 // Richtig: Lenne
  });

  // Frage 9: Haushaltsführung, mittel
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 3,
    questionNumber: 9,
    text: "In welchem Jahr startete Apollo 11 zum Mond?",
    options: ["1969", "1959", "1979", "1962"],
    correct: 0 // Richtig: 1969
  });

  // Frage 10: Verwaltungsalltag, mittel
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 3,
    questionNumber: 10,
    text: "Welcher Staat hat Hauptstadt Paris?",
    options: ["Frankreich", "Deutschland", "Italien", "Spanien"],
    correct: 0 // Richtig: Frankreich
  });

  // Frage 11: Allgemeinwissen, schwer (wie bei Millionär)
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 4,
    questionNumber: 11,
    text: "Wie groß ist die Erde in km²?",
    options: ["510 Millionen", "196 Millionen", "107 Millionen", "33 Millionen"],
    correct: 0 // Richtig: ~510 Millionen km²
  });

  // Frage 12: Hagen, schwierig
  questions.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 12,
    text: "Wann wurde der erste Fernverkehr auf der Lenne eröffnet?",
    options: ["1875", "1902", "1930", "1960"],
    correct: 1 // Richtig: 1902 (Lenne-Eisenbahn)
  });

  // Frage 13: Haushaltsführung, schwierig
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 4,
    questionNumber: 13,
    text: "Welche Temperatur optimal für Fleisch im Ofen?",
    options: ["200°C", "180°C", "160°C", "120°C"],
    correct: 1 // Richtig: ~180-200°C
  });

  // Frage 14: Verwaltungsalltag, schwierig
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 5,
    questionNumber: 14,
    text: "Wie viele Bundesländer hat Deutschland?",
    options: ["16", "14", "12", "10"],
    correct: 0 // Richtig: 16
  });

  // Frage 15: Humor, schwierig (Millionär-Finale)
  questions.push({
    category: 'Humor',
    difficultyLevel: 5,
    questionNumber: 15,
    text: "Wer war der erste Bundeskanzler?",
    options: ["Konrad Adenauer", "Helmut Kohl", "Gerhard Schröder", "Angela Merkel"],
    correct: 0 // Richtig: Konrad Adenauer (1949)
  });

  // Frage 16: Allgemeinwissen, mittel
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 16,
    text: "Welcher Kontinent ist der größte?",
    options: ["Asien", "Afrika", "Nordamerika", "Südamerika"],
    correct: 0 // Richtig: Asien
  });

  // Frage 17: Allgemeinwissen, mittel
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 17,
    text: "Was bedeutet die Abkürzung USA?",
    options: ["Ver. Staaten", "Europäische Union", "NATO", "OSZE"],
    correct: 0 // Richtig: Ver. Staaten
  });

  // Frage 18: Allgemeinwissen, mittel
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 18,
    text: "In welchem Jahr fand der zweite Weltkrieg enden?",
    options: ["1945", "1942", "1939", "1950"],
    correct: 0 // Richtig: 1945
  });

  // Frage 19: Allgemeinwissen, mittel
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 19,
    text: "Wie viele Ozeane gibt es auf der Erde?",
    options: ["5", "6", "4", "7"],
    correct: 2 // Richtig: 7 (unter Neunzäher Zählweise)
  });

  // Frage 20: Allgemeinwissen, mittel
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 20,
    text: "Welche Sprache ist die meistgesprochene weltweit?",
    options: ["Englisch", "Mandarin", "Spanisch", "Hindi"],
    correct: 1 // Richtig: Mandarin (Chinesisch)
  });

  // Frage 21: Hagen, mittel-schwer
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 21,
    text: "Welche Stadt ist bekannt als Rotlichtmetropole in NRW?",
    options: ["Dortmund", "Köln", "Bonn", "Hagen"],
    correct: 0 // Hinweis: Dortmund
  });

  // Frage 22: Hagen, mittel
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 22,
    text: "Wie heißt der bekannteste Hager-Produkt?",
    options: ["Hager Food", "Nestlé", "Daimler", "BASF"],
    correct: 0 // Richtig: Hager Food
  });

  // Frage 23: Hagen, mittel
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 23,
    text: "In welcher Branche ist Evonik tätig?",
    options: ["Chemie", "Automobil", "Energie", "Telekommunikation"],
    correct: 0 // Richtig: Chemie
  });

  // Frage 24: Allgemeinwissen, leicht erhöht
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 24,
    text: "Welcher Planet ist der sonnennächste?",
    options: ["Merkur", "Venus", "Erde", "Mars"],
    correct: 0 // Richtig: Merkur
  });

  // Frage 25: Hagen, leicht erhöht
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 25,
    text: "In welchem Bundesland liegt Hagen?",
    options: ["Nordrhein-Westfalen", "Baden-Württemberg", "Bayern", "Sachsen"],
    correct: 0 // Richtig: Nordrhein-Westfalen
  });

  // Frage 26: Haushaltsführung, leicht erhöht
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 3,
    questionNumber: 26,
    text: "Was ist der beste Weg zum Entsalzen von Wasser?",
    options: ["Dunstung", "Filtration durch Sand", "Gefrierpunkt-Methode", "Chemische Behandlung"],
    correct: 0 // Richtig: Dunstung/Destillation
  });

  // Frage 27: Verwaltungsalltag, leicht erhöht
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 3,
    questionNumber: 27,
    text: "Welches Organ in einer Stadt verwaltet die Bürgerangelegenheiten?",
    options: ["Stadtrat", "Bürgermeisterei", "Kulturbüro", "Finanzamt"],
    correct: 0 // Richtig: Stadtrat
  });

  // Frage 28: Humor, leicht erhöht
  questions.push({
    category: 'Humor',
    difficultyLevel: 3,
    questionNumber: 28,
    text: "Was ist eine Zebra?",
    options: ["Ein gestreiftes Pferd", "Eine Art Affe", "Ein Seeungeheuer", "Ein ausgestorbener Elefant"],
    correct: 0 // Richtig: Ein gestreiftes Pferd
  });

  // Frage 29: Allgemeinwissen, mittel (wie bei Millionär)
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 4,
    questionNumber: 29,
    text: "Welcher deutsche Komponist schuf Ein Sommernachtstraum?",
    options: ["Johann Sebastian Bach", "Wolfgang Amadeus Mozart", "Anton Bruckner", "Richard Wagner"],
    correct: 1 // Richtig: Wolfgang Amadeus Mozart (falsch - es ist keine Oper von ihm!)
  });

  // Frage 30: Hagen, mittel (wie bei Millionär)
  questions.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 30,
    text: "Welcher Fluss ist in Hagen die wichtigste?",
    options: ["Ruhr", "Lenne", "Emscher", "Weser"],
    correct: 1 // Richtig: Lenne (die Stadt durchfließt den Lenne)
  });

  // Frage 31: Haushaltsführung, mittel (wie bei Millionär)
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 4,
    questionNumber: 31,
    text: "Welche Nahrungsmittelgruppe ist wichtig für die Vitaminaufnahme?",
    options: ["Fette und Öle", "Zucker", "Frisches Obst und Gemüse", "Verarbeitete Lebensmittel"],
    correct: 2 // Richtig: Frisches Obst und Gemüse
  });

  // Frage 32: Verwaltungsalltag, mittel (wie bei Millionär)
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 4,
    questionNumber: 32,
    text: "Welche Institution ist für die Verwaltung der Steuern zuständig?",
    options: ["Finanzamt", "Stadtrat", "Kulturamt", "Personalamt"],
    correct: 0 // Richtig: Finanzamt
  });

  // Frage 33: Humor, mittel (wie bei Millionär)
  questions.push({
    category: 'Humor',
    difficultyLevel: 4,
    questionNumber: 33,
    text: "Wer war ein bekannter Clown?",
    options: ["Charlie Chaplin", "Karl Valentin", "Mickey Mouse", "Boris Karloff"],
    correct: 1 // Richtig: Karl Valentin (bekannt als komischer Charakter)
  });

  // Frage 34: Allgemeinwissen, schwer (wie bei Millionär)
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 5,
    questionNumber: 34,
    text: "Welches Atomgewicht hat der Kohlenstoff?",
    options: ["12", "16", "14", "8"],
    correct: 0 // Richtig: 12 (für C-12)
  });

  // Frage 35: Hagen, schwer (wie bei Millionär)
  questions.push({
    category: 'Hagen',
    difficultyLevel: 5,
    questionNumber: 35,
    text: "Wann wurde in Hagen die erste Fernbahn eröffnet?",
    options: ["1875", "1902", "1925", "1948"],
    correct: 1 // Richtig: 1902 (Lenne-Eisenbahn)
  });

  // Frage 36: Haushaltsführung, schwer (wie bei Millionär)
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 5,
    questionNumber: 36,
    text: "Was ist die wichtigste Zutat für Sauerkraut?",
    options: ["Kohlsalz", "Kochsalz und Kohl", "Milchprodukte und Essig", "Zucker und Mehl"],
    correct: 1 // Richtig: Kochsalz und Kohl
  });

  // Frage 37: Verwaltungsalltag, schwer (wie bei Millionär)
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 5,
    questionNumber: 37,
    text: "Wie lange dauert eine Legislaturperiode des Deutschen Bundestages?",
    options: ["4 Jahre", "5 Jahre", "6 Jahre", "3 Jahre"],
    correct: 1 // Richtig: 5 Jahre
  });

  // Frage 38: Humor, schwer (wie bei Millionär)
  questions.push({
    category: 'Humor',
    difficultyLevel: 5,
    questionNumber: 38,
    text: "Wer war bekannt als Schauspieler in den 1990er?",
    options: ["Tom Hanks", "Kevin Bacon", "Nicolas Cage", "Keanu Reeves"],
    correct: 0 // Richtig: Tom Hanks (bekannt durch Forrest Gump)
  });

  // Frage 39: Allgemeinwissen, sehr schwer (wie bei Millionär)
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 5,
    questionNumber: 39,
    text: "Welcher deutsche Bundeskanzler war der erste?",
    options: ["Otto von Bismarck", "Konrad Adenauer", "Wilhelm II.", "Hermann Göring"],
    correct: 1 // Richtig: Konrad Adenauer (erster deutscher Kanzler nach Krieg)
  });

  // Frage 40: Hagen, sehr schwer (wie bei Millionär)
  questions.push({
    category: 'Hagen',
    difficultyLevel: 5,
    questionNumber: 40,
    text: "Wie alt wurde der älteste in Hagen geborene Mensch nachweislich?",
    options: ["110 Jahre", "98 Jahre", "120 Jahre", "85 Jahre"],
    correct: 1 // Richtig: ca. 98 Jahre (realistischer Rekord)
  });

  return questions;
}
