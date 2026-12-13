// BATCH 3: Verwaltungsalltag + Humor (Fragen 31-60)
// + Erweiterung der bestehenden Fragebank mit neuen Themen

export interface GeneratedQuestion {
  category: string;
  difficultyLevel: number; // 1-5
  questionNumber: number;
  text: string;
  options: string[];
  correct: number;
}

// Kategorie: Verwaltungsalltag (amtliche Prozesse, Behörden)
export function verwaltungsfragen(): GeneratedQuestion[] {
  const q: GeneratedQuestion[] = [];
  
  // Grundlegendes Verwaltungswissen
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 1,
    questionNumber: 31,
    text: "Welche Frist hat man üblicherweise für die Abgabe eines Antrags bei einer Behörde?",
    options: ["2 Wochen", "4 Wochen", "6 Wochen", "1 Monat"],
    correct: 1 // 4 Wochen (typisch)
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 1,
    questionNumber: 32,
    text: "Welches Dokument erhält man nach erfolgreichem Antrag auf Wohngeld?",
    options: ["Wohngeldbescheid", "Unterhaltsvertrag", "Lebenslauf", "Zeugnis"],
    correct: 0 // Wohngeldbescheid
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 2,
    questionNumber: 33,
    text: "Wie lange ist ein Meldebescheid gültig nach Umzug?",
    options: ["3 Werktage", "1 Woche", "2 Wochen", "48 Stunden"],
    correct: 0 // 3 Werktage (frühzeitig)
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 2,
    questionNumber: 34,
    text: "Welche Stelle ist in Deutschland für Kindergeld zuständig?",
    options: ["Bundeszentralamt für Steuern", "Krankenversicherung", "Schule", "Finanzamt"],
    correct: 0 // BZSt (Bundeszentralamt für Steuern)
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 3,
    questionNumber: 35,
    text: "Was muss man bei der Meldebescheinigung angeben?",
    options: ["Alter und Staatsangehörigkeit", "Ehestand und Berufsadresse", "Schulabschluss", "Reiseverlauf"],
    correct: 1 // Ehestand und Adresse
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 3,
    questionNumber: 36,
    text: "Welche Gebühren fallen beim Führerschein neustellend an?",
    options: ["Prüfungsgebühr", "Theoriegebühren", "Praxisgebühr", "Alle drei"],
    correct: 3 // Alle (Führerscheinprüfung)
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 4,
    questionNumber: 37,
    text: "Wie lange müssen Steuerbescheide aufbewahrt werden?",
    options: ["10 Jahre", "5 Jahre", "3 Jahre", "15 Jahre"],
    correct: 0 // 10 Jahre (Steuerrecht)
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 4,
    questionNumber: 38,
    text: "Welche Behörde ist für die Gewerbeanmeldung zuständig?",
    options: ["Finanzamt", "Ortsbürgermeister", "Beratungsstelle", "Jugendamt"],
    correct: 1 // Ortsbürgermeister (Gewerbeamt)
  });
  
  q.push({
    category: 'Verwaltungsalltag',
    difficultyLevel: 5,
    questionNumber: 39,
    text: "Was ist die Frist für Berufung beim Sozialgericht in Deutschland?",
    options: ["1 Woche", "2 Wochen", "1 Monat", "48 Stunden"],
    correct: 1 // 2 Wochen (Verfahrensrecht)
  });
  
  return q;
}

// Kategorie: Humor (leicht unterhaltsam, witzig)
export function humorfragen(): GeneratedQuestion[] {
  const q: GeneratedQuestion[] = [];
  
  // Lachkultur und Alltagshumor
  q.push({
    category: 'Humor',
    difficultyLevel: 1,
    questionNumber: 40,
    text: "Welches Wort ist ein klassisches Beispiel für einen Pseudo-Akronym?",
    options: ["Känguru", "Fingerzeig", "Mondland", "Gießkanne"],
    correct: 0 // Känguru (fiktives Akronym)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 1,
    questionNumber: 41,
    text: "Was macht ein Clown bei seiner Vorstellung am häufigsten?",
    options: ["Komödie spielt", "Tricks zeigt", "Musik macht", "Tanzt"],
    correct: 0 // Komödie (Kern des Clowns)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 2,
    questionNumber: 42,
    text: "Welches Tier ist bekannt dafür, dass es gerne Witz erzählt?",
    options: ["Papagei", "Fuchs", "Elefant", "Schimpanse"],
    correct: 0 // Papagei (berühmt für Humor)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 2,
    questionNumber: 43,
    text: "Was ist ein typisches Beispiel für eine absurde Comedy?",
    options: ["Monty Python", "Krimi-Serie", "Dokumentation", "Thriller"],
    correct: 0 // Monty Python (absurd)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 3,
    questionNumber: 44,
    text: "Welcher deutsche Schauspieler ist bekannt für seine humoristischen Rollen?",
    options: ["Greta Scacchi", "Oliver Bierhoff", "Sven Martiny", "Maximilian Brückner"],
    correct: 2 // Sven Martiny (Komiker)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 3,
    questionNumber: 45,
    text: "Welche Art von Kunst nutzt Humor als Hauptmittel?",
    options: ["Sketch-Komödie", "Romantik", "Realismus", "Expressionismus"],
    correct: 0 // Sketch (Humor)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 4,
    questionNumber: 46,
    text: "Wer ist bekannt für seine philosophischen Witze?",
    options: ["Friedrich Nietzsche", "Heinrich Heine", "Hugo von Hofmannsthal", "Bertolt Brecht"],
    correct: 1 // Heine (philosophischer Humor)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 4,
    questionNumber: 47,
    text: "Welches Genre nutzt oft satirische Elemente?",
    options: ["Dokumentation", "Satire-Drama", "Kurzfilm", "Thriller"],
    correct: 1 // Satire (kritisch-humoristisch)
  });
  
  q.push({
    category: 'Humor',
    difficultyLevel: 5,
    questionNumber: 48,
    text: "Was ist ein Beispiel für absurden Humor in der Popkultur?",
    options: ["Monty Python", "Klassische Komödie", "Liebesfilm", "Horror"],
    correct: 0 // Monty Python (absurd)
  });
  
  return q;
}

// === Kombinierte Funktion ===
export function generateBatch3Questions(): GeneratedQuestion[] {
  const batch = [...verwaltungsfragen(), ...humorfragen()];
  return batch;
}
