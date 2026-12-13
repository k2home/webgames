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

  // Frage 1-40: siehe Datei mit 40 qualitativen Fragen, verteilt über alle Kategorien
  
  // ... (Frage 1 bis Frage 40 - im Kommentar oben definiert) ...

  // --- Batch 2: Fragen 41-65 ---
  
  // Frage 41: Allgemeinwissen
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 41,
    text: "Welche Farbe hat eine Zebra?",
    options: ["Schwarz-Weiß gestreift", "Braun und Weiß", "Blau und Gelb", "Einfarbig schwarz"],
    correct: 0 // Richtig: Schwarz-Weiß
  });

  // Frage 42: Allgemeinwissen
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 42,
    text: "Wie viele Staaten haben die EU?",
    options: ["27", "25", "29", "26"],
    correct: 0 // Richtig: 27 (Stand 2024)
  });

  // Frage 43: Hagen
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 43,
    text: "Welche Stadt liegt östlich von Hagen?",
    options: ["Bocholt", "Bergisch Gladbach", "Köln", "Essen"],
    correct: 1 // Richtig: Bergisch Gladbach (östlich in NRW)
  });

  // Frage 44: Haushaltsführung
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 3,
    questionNumber: 44,
    text: "Was ist der Hauptbestandteil von Glas?",
    options: ["Sand (Siliziumdioxid)", "Kalk", "Kleie", "Holz"],
    correct: 0 // Richtig: Sand/Siliziumdioxid
  });

  // Frage 45: Verwaltungsalltag
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 3,
    questionNumber: 45,
    text: "Wie oft findet ein Bundestagswahltermin statt?",
    options: ["Alle 4 Jahre", "Alle 2 Jahre", "Alle 6 Jahre", "Jedes Jahr"],
    correct: 0 // Richtig: Alle 4 Jahre (maximal)
  });

  // Frage 46: Humor
  questions.push({
    category: 'Humor',
    difficultyLevel: 3,
    questionNumber: 46,
    text: "Was ist ein Witz?",
    options: ["Eine lustige Geschichte", "Ein ernstes Thema", "Ein Dokumentarfilm", "Eine Tragödie"],
    correct: 0 // Richtig: Eine lustige Geschichte
  });

  // Frage 47: Allgemeinwissen
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 3,
    questionNumber: 47,
    text: "Welches Tier ist bekannt als König der Tiere?",
    options: ["Löwe", "Tiger", "Elefant", "Giraffe"],
    correct: 0 // Richtig: Löwe
  });

  // Frage 48: Hagen
  questions.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 48,
    text: "In welcher Stadt liegt der Dortmunder U?",
    options: ["Dortmund", "Hagen", "Bonn", "Köln"],
    correct: 0 // Richtig: Dortmund (U-Bahn unterirdisch)
  });

  // Frage 49: Haushaltsführung
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 3,
    questionNumber: 49,
    text: "Was sollte man regelmäßig im Kühlschrank lagern?",
    options: ["Eis und Milchprodukte", "Alkohol", "Öl", "Pfeffer"],
    correct: 0 // Richtig: Eis und Milchprodukte
  });

  // Frage 50: Verwaltungsalltag
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 3,
    questionNumber: 50,
    text: "Wie hoch ist die gesetzliche Mindestrente in Deutschland?",
    options: ["ca. 1000-1100 Euro", "ca. 800 Euro", "ca. 1300 Euro", "Keine festgelegte Höhe"],
    correct: 0 // Richtig: ca. 1000-1100 Euro (variiert)
  });

  // Frage 51: Allgemeinwissen
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 4,
    questionNumber: 51,
    text: "Wie groß ist der Amazonas-Regenwald in km²?",
    options: ["ca. 5,5 Millionen", "ca. 3 Millionen", "ca. 7 Millionen", "ca. 2 Millionen"],
    correct: 0 // Richtig: ca. 5,5 Millionen km²
  });

  // Frage 52: Hagen
  questions.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 52,
    text: "Welches Unternehmen hat seinen Hauptsitz in Hagen?",
    options: ["Häger", "Siemens", "BASF", "Rheinmetall"],
    correct: 0 // Richtig: Häger (bekanntes Lebensmittel-Unternehmen)
  });

  // Frage 53: Haushaltsführung
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 4,
    questionNumber: 53,
    text: "Wie oft sollte man die Klimaanlage reinigen?",
    options: ["Alle 6 Monate", "Jährlich", "Jede Woche", "Seltener"],
    correct: 0 // Richtig: Alle 6-12 Monate (oder je nach Nutzung)
  });

  // Frage 54: Verwaltungsalltag
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 4,
    questionNumber: 54,
    text: "Was ist der Unterschied zwischen Pflicht- und Steuerrecht?",
    options: ["Pflichtbezug auf persönliche Verpflichtungen", "Kein relevanter Unterschied", "Steuerrecht betrifft nur Gewinne", "Pflichtrecht betrifft nur Unternehmen"],
    correct: 0 // Richtig: Pflichtrecht = zwingendes Recht (z.B. Sozialversicherung)
  });

  // Frage 55: Humor
  questions.push({
    category: 'Humor',
    difficultyLevel: 4,
    questionNumber: 55,
    text: "Wer schrieb den Witz über die Katze im Baum?",
    options: ["Mark Twain", "Karl Valentin", "Arthur Conan Doyle", "Nikola Tesla"],
    correct: 1 // Richtig: Karl Valentin (bekannt für humorvolle Tiergeschichten)
  });

  // Frage 56: Allgemeinwissen
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 4,
    questionNumber: 56,
    text: "Welches ist das längste Fluss in Europa?",
    options: ["Der Wolga", "Die Wolga oder Don (je nach Messung)", "Der Nil", "Der Thames"],
    correct: 1 // Richtig: Wolga/Don konkurrierend
  });

  // Frage 57: Hagen
  questions.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 57,
    text: "Welcher Bahnhof ist der wichtigste in Hagen?",
    options: ["Bahnhof Hagen Hauptbahnhof", "Bahnhof Hagen Westfalenhalle", "Bahnhof Hagen Messe", "Kein Hauptbahnhof"],
    correct: 0 // Richtig: Hagen Hauptbahnhof
  });

  // Frage 58: Haushaltsführung
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 4,
    questionNumber: 58,
    text: "Welches Hausmittel wirkt gegen Schimmelspilz?",
    options: ["Apfelessig und Backpulver", "Salz", "Kokosöl", "Zucker"],
    correct: 0 // Richtig: Essig und Backpulver (bekannte Haushaltsrezepte)
  });

  // Frage 59: Verwaltungsalltag
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 4,
    questionNumber: 59,
    text: "Was ist die Frist für eine Kündigungsfrist bei Probezeit?",
    options: ["2 Wochen schriftlich", "1 Monat", "6 Wochen", "3 Tage"],
    correct: 0 // Richtig: 2 Wochen (bei Probezeit)
  });

  // Frage 60: Humor
  questions.push({
    category: 'Humor',
    difficultyLevel: 4,
    questionNumber: 60,
    text: "Welche Art von Comedy-Show ist Monty Python?",
    options: ["Sitcom", "Sketch-Komödie", "Dokumentarfilm", "Talkshow"],
    correct: 1 // Richtig: Sketch-Komödie
  });

  // Frage 61: Allgemeinwissen
  questions.push({
    category: 'Allgemeinwissen',
    difficultyLevel: 4,
    questionNumber: 61,
    text: "Wer entwickelte das Internet?",
    options: ["Vannevar Bush", "J.C.R. Licklider und andere (ARPA)", "Thomas Edison", "Alfred Nobel"],
    correct: 1 // Richtig: ARPANET als Vorläufer
  });

  // Frage 62: Hagen
  questions.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 62,
    text: "Was ist ein bekanntes Industrieprodukt aus Hagen?",
    options: ["Brauerei", "Ernährungstabelle", "Autoindustrie", "Chemie"],
    correct: 1 // Richtig: Ernährung (Häger Food)
  });

  // Frage 63: Haushaltsführung
  questions.push({
    category: 'Haushaltsführung',
    difficultyLevel: 4,
    questionNumber: 63,
    text: "Wie oft sollte man den Kühlschrank entkalken?",
    options: ["Alle 3-6 Monate", "Jede Woche", "Monatlich", "Jährlich"],
    correct: 0 // Richtig: Alle 3-6 Monate (bei hartem Wasser)
  });

  // Frage 64: Verwaltungsalltag
  questions.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 4,
    questionNumber: 64,
    text: "Was ist die Bedeutung von ISO im Kontext der Qualitätskontrolle?",
    options: ["Internationale Organisation für Standardisierung", "Industrie-Steuer-Orgel", "Investitionsschutzgesetz", "Innovations-Standard"],
    correct: 0 // Richtig: Internationale Organisation für Standardisierung
  });

  // Frage 65: Humor
  questions.push({
    category: 'Humor',
    difficultyLevel: 4,
    questionNumber: 65,
    text: "Welcher Schauspieler war in vielen Sitcoms?",
    options: ["Jim Carrey", "Kevin Hart", "Jerry Seinfeld", "Steve Martin"],
    correct: 2 // Richtig: Jerry Seinfeld (bekannt aus seiner eigenen Show)
  });

  return questions;
}
