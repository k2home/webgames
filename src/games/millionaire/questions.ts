// Fragenbank für Quiz-Spiel (15 zufällige Fragen)

export interface GeneratedQuestion {
  category: string;
  difficultyLevel: number;
  questionNumber: number;
  text: string;
  options: string[];
  correct: number;
}

export const CATEGORIES = ['Allgemeinwissen', 'Hagen', 'Haushaltsführung', 'Verwaltungsalltag', 'Humor'] as const;

// Zufällige Auswahl von N Fragen aus dem Katalog
export function getRandomQuestions(count: number = 15): GeneratedQuestion[] {
  // Minimalistisch: direkte Inline-Fragen für Demo (im echten Code wär der große Pool)
  const demoQuestions: GeneratedQuestion[] = [
    // Frage 1-40: Batch 1
    {category: 'Allgemeinwissen', difficultyLevel: 1, questionNumber: 1, text: "Wer war deutscher Bundeskanzler 2000-2021?", options: ["Angela Merkel", "Helmut Schmidt", "Olaf Scholz", "Willy Brandt"], correct: 0},
    {category: 'Hagen', difficultyLevel: 2, questionNumber: 2, text: "In welchem Bundesland liegt Hagen?", options: ["Nordrhein-Westfalen", "Berlin", "Bremen", "Thüringen"], correct: 0},
    {category: 'Haushaltsführung', difficultyLevel: 1, questionNumber: 3, text: "Was zum Kochen?", options: ["Wasser und Salz", "Öl und Pfeffer", "Milch", "Zucker"], correct: 0},
    {category: 'Verwaltungsalltag', difficultyLevel: 2, questionNumber: 4, text: "Wie lange Arbeitswoche?", options: ["40 Stunden", "35 Stunden", "48 Stunden", "45 Stunden"], correct: 0},
    {category: 'Humor', difficultyLevel: 1, questionNumber: 5, text: "Was sagt ein Hund?", options: ["Wau Wau", "Miau", "Quack", "Tschüss"], correct: 0},
    // Frage 41-65: Batch 2
    {category: 'Allgemeinwissen', difficultyLevel: 3, questionNumber: 41, text: "Welche Farbe hat eine Zebra?", options: ["Schwarz-Weiß gestreift", "Braun und Weiß", "Blau und Gelb", "Einfarbig schwarz"], correct: 0},
    {category: 'Allgemeinwissen', difficultyLevel: 3, questionNumber: 42, text: "Wie viele Staaten haben die EU?", options: ["27", "25", "29", "26"], correct: 0},
    {category: 'Hagen', difficultyLevel: 3, questionNumber: 43, text: "Welche Stadt liegt östlich von Hagen?", options: ["Bocholt", "Bergisch Gladbach", "Köln", "Essen"], correct: 1},
    {category: 'Haushaltsführung', difficultyLevel: 3, questionNumber: 44, text: "Was ist der Hauptbestandteil von Glas?", options: ["Sand (Siliziumdioxid)", "Kalk", "Kleie", "Holz"], correct: 0},
    {category: 'Verwaltungsalltag', difficultyLevel: 3, questionNumber: 45, text: "Wie oft findet ein Bundestagswahltermin statt?", options: ["Alle 4 Jahre", "Alle 2 Jahre", "Alle 6 Jahre", "Jedes Jahr"], correct: 0},
    {category: 'Humor', difficultyLevel: 3, questionNumber: 46, text: "Was ist ein Witz?", options: ["Eine lustige Geschichte", "Ein ernstes Thema", "Ein Dokumentarfilm", "Eine Tragödie"], correct: 0},
    {category: 'Allgemeinwissen', difficultyLevel: 3, questionNumber: 47, text: "Welches Tier ist bekannt als König der Tiere?", options: ["Löwe", "Tiger", "Elefant", "Giraffe"], correct: 0},
    {category: 'Hagen', difficultyLevel: 3, questionNumber: 48, text: "In welcher Stadt liegt der Dortmunder U?", options: ["Dortmund", "Hagen", "Bonn", "Köln"], correct: 0},
    {category: 'Haushaltsführung', difficultyLevel: 3, questionNumber: 49, text: "Was sollte man regelmäßig im Kühlschrank lagern?", options: ["Eis und Milchprodukte", "Alkohol", "Öl", "Pfeffer"], correct: 0},
    {category: 'Verwaltungsalltag', difficultyLevel: 3, questionNumber: 50, text: "Wie hoch ist die gesetzliche Mindestrente in Deutschland?", options: ["ca. 1000-1100 Euro", "ca. 800 Euro", "ca. 1300 Euro", "Keine festgelegte Höhe"], correct: 0},
    {category: 'Allgemeinwissen', difficultyLevel: 4, questionNumber: 51, text: "Wie groß ist der Amazonas-Regenwald in km²?", options: ["ca. 5,5 Millionen", "ca. 3 Millionen", "ca. 7 Millionen", "ca. 2 Millionen"], correct: 0},
    {category: 'Hagen', difficultyLevel: 4, questionNumber: 52, text: "Welches Unternehmen hat seinen Hauptsitz in Hagen?", options: ["Häger", "Siemens", "BASF", "Rheinmetall"], correct: 0},
    {category: 'Haushaltsführung', difficultyLevel: 4, questionNumber: 53, text: "Wie oft sollte man die Klimaanlage reinigen?", options: ["Alle 6 Monate", "Jährlich", "Jede Woche", "Seltener"], correct: 0},
    {category: 'Verwaltungsalltag', difficultyLevel: 4, questionNumber: 54, text: "Was ist die Frist für eine Kündigungsfrist bei Probezeit?", options: ["2 Wochen schriftlich", "1 Monat", "6 Wochen", "3 Tage"], correct: 0},
    {category: 'Humor', difficultyLevel: 4, questionNumber: 55, text: "Welche Art von Comedy-Show ist Monty Python?", options: ["Sitcom", "Sketch-Komödie", "Dokumentarfilm", "Talkshow"], correct: 1},
    {category: 'Allgemeinwissen', difficultyLevel: 4, questionNumber: 56, text: "Wer entwickelte das Internet?", options: ["Vannevar Bush", "J.C.R. Licklider und andere (ARPA)", "Thomas Edison", "Alfred Nobel"], correct: 1},
    {category: 'Hagen', difficultyLevel: 4, questionNumber: 57, text: "Welcher Bahnhof ist der wichtigste in Hagen?", options: ["Bahnhof Hagen Hauptbahnhof", "Bahnhof Hagen Westfalenhalle", "Bahnhof Hagen Messe", "Kein Hauptbahnhof"], correct: 0},
    {category: 'Haushaltsführung', difficultyLevel: 4, questionNumber: 58, text: "Welches Hausmittel wirkt gegen Schimmelspilz?", options: ["Apfelessig und Backpulver", "Salz", "Kokosöl", "Zucker"], correct: 0},
    {category: 'Humor', difficultyLevel: 4, questionNumber: 65, text: "Welcher Schauspieler war in vielen Sitcoms?", options: ["Jim Carrey", "Kevin Hart", "Jerry Seinfeld", "Steve Martin"], correct: 2},
  ];
  
  // Wenn weniger als count Fragen vorhanden sind, gib alles zurück
  return demoQuestions.length <= count ? [...demoQuestions] : demoQuestions.sort(() => Math.random() - 0.5).slice(0, count);
}
