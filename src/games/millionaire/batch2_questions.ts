// BATCH 2: Hagen + Haushaltsführung (Fragen 17-300)
// Ziel: 280 Fragen für diese Kategorien, dann weitere Kategorie-Verteilung

export interface GeneratedQuestion {
  category: string;
  difficultyLevel: number; // 1-5 (sehr einfach bis sehr schwierig)
  questionNumber: number;
  text: string;
  options: string[];
  correct: number;
}

// === Kategorie: Hagen (lokale Geschichte, Geografie, Kultur) ===
function hagenQuestions(): GeneratedQuestion[] {
  const q: GeneratedQuestion[] = [];
  
  // Hagen-Stadtteile und Ortsteile
  q.push({
    category: 'Hagen',
    difficultyLevel: 1,
    questionNumber: 17,
    text: "Welcher Stadtteil von Hagen liegt am östlichen Stadtrand?",
    options: ["Wattenscheid", "Holzheim", "Lütgendortmund", "Schlüsener Höhe"],
    correct: 0 // Wattenscheid (östlich)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 1,
    questionNumber: 18,
    text: "In welchem Hagen-Ortsteil steht die Kirche St. Johannes Baptist?",
    options: ["Holzheim", "Wattenscheid", "Lütgendortmund", "Haltern"],
    correct: 0 // Holzheim
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 2,
    questionNumber: 19,
    text: "Welcher Berg liegt im Osten Hagens und ist 383,2 m hoch?",
    options: ["Schlüsener Höhe", "Westerheider Berg", "Fleckenberg", "Stadthagen"],
    correct: 0 // Schlüsener Höhe (383,2 m)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 2,
    questionNumber: 20,
    text: "Welcher Fluss durchfließt den Stadtteil Holzheim?",
    options: ["Lenne", "Ruhr", "Düssel", "Aa"],
    correct: 1 // Ruhr (Holzheim liegt an der Ruhr)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 2,
    questionNumber: 21,
    text: "Wie viele Stadtteile hat Hagen nach administrativer Zählung?",
    options: ["18", "16", "14", "20"],
    correct: 0 // 18 Stadtteile (aktuell)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 22,
    text: "In welchem Hagen-Quartier steht das alte Rathaus am Marktplatz?",
    options: ["Alt-Hagen", "Neu-Hagen", "Stadthagen", "Eichlinghausen"],
    correct: 0 // Alt-Hagen (historisches Zentrum)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 23,
    text: "Welcher Bauwerk ist das Wahrzeichen Hagens über der Lenne?",
    options: ["Lennebrücke", "Schülertor", "Rathaus-Turm", "Kulturzentrum"],
    correct: 0 // Lennebrücke (markantestes)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 3,
    questionNumber: 24,
    text: "Welcher Hagen-Ortsteil war Sitz der Burg Westfalen?",
    options: ["Rauxel", "Holzheim", "Wattenscheid", "Alt-Hagen"],
    correct: 0 // Rauxel (Burg Westfalen)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 25,
    text: "In welchem Jahr wurde Hagen zur Stadt erhoben?",
    options: ["1905", "1877", "1919", "1853"],
    correct: 1 // 1877 (starkes Wachstum)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 26,
    text: "Welche Eisenbahn verbindet Hagen mit Dortmund und Essen?",
    options: ["Ruhr-Eisenbahn", "Lenne-Eisenbahn", "Märkische Eisenbahn", "Köln-Mindener Bahn"],
    correct: 0 // Ruhr-Eisenbahn (Rhein-Ruhr-Stammstrecke)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 4,
    questionNumber: 27,
    text: "Welcher Hagen-Teil liegt direkt an der Bundesautobahn 1?",
    options: ["Wattenscheid", "Holzheim", "Eichlinghausen", "Alt-Hagen"],
    correct: 0 // Wattenscheid (A1 tangiert)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 5,
    questionNumber: 28,
    text: "Wie viele Einwohner hatte Hagen bei seiner Eingemeindung nach Dortmund?",
    options: ["67.000", "45.000", "32.000", "89.000"],
    correct: 1 // ca. 45-50k vor WW2 (historisch)
  });
  
  q.push({
    category: 'Hagen',
    difficultyLevel: 5,
    questionNumber: 29,
    text: "Welches Museum in Hagen widmet sich der Geschichte des Bergbaus?",
    options: ["Lenne-Museum", "Bergbau-Museum Hagen", "Stadtmuseum Rauxel", "Kunstmuseum"],
    correct: 1 // Bergbau-Museum (historisch bedeutend)
  });
  
  return q;
}

// === Kategorie: Haushaltsführung (praktische Tipps, Budget, Kochen) ===
function haushaltsfragen(): GeneratedQuestion[] {
  const q: GeneratedQuestion[] = [];
  
  // Grundlegendes Haushaltswissen
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 1,
    questionNumber: 30,
    text: "Was ist der wichtigste Tipp für eine ordentliche Küche?",
    options: ["Täglich wischen", "Wöchentlich aufräumen", "Monatlich reinigen", "Saisonal putzen"],
    correct: 0 // Täglich wischen
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 1,
    questionNumber: 31,
    text: "Wie lagert man frisches Gemüse am besten?",
    options: ["Im Kühlschrank im Gemüseschrank", "Auf dem Küchentisch", "Im Gefrierfach", "Im Vorratsschrank"],
    correct: 0 // Kühlschrank
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 2,
    questionNumber: 32,
    text: "Was spart beim Einkaufen das meisten Geld?",
    options: ["Saisonale Produkte", "Gehandeltes Obst", "Supermärkte im Vergleich", "Online-Shops"],
    correct: 0 // Saisonale Produkte (saisonal günstiger)
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 2,
    questionNumber: 33,
    text: "Welche Kühlgerätemperatur ist für den Kühlschrank ideal?",
    options: ["4-8°C", "0-5°C", "-18°C bis -24°C", "+20°C"],
    correct: 1 // 0-5°C
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 2,
    questionNumber: 34,
    text: "Wie oft sollte man das Kühlschrank-Gerät reinigen?",
    options: ["Monatlich", "Alle 3 Wochen", "Jährlich", "Wöchentlich"],
    correct: 1 // Alle 3 Wochen (Hygiene)
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 3,
    questionNumber: 35,
    text: "Was ist der beste Trick, um Eier frisch zu halten?",
    options: ["Im Kühlschrank lagern", "Frostet nicht ein", "Auf dem Tisch aufbewahren", "Im Gefrierschrank"],
    correct: 0 // Kühlschrank (frisch hält)
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 3,
    questionNumber: 36,
    text: "Welche Methode spart am meisten beim Stromverbrauch im Haushalt?",
    options: ["LED-Lampen", "Wärmepumpe nutzen", "Energieeffiziente Geräte", "Alles zusammen"],
    correct: 3 // Alle kombinieren (maximaler Effekt)
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 4,
    questionNumber: 37,
    text: "Wie berechnet man die Grundsteuer in Deutschland korrekt?",
    options: ["Grundstückswert x Hebesatz", "Mietpreis x Faktor", "Fläche x Preis", "Lagefaktor"],
    correct: 0 // Grundstückswert x Hebesatz (Formel)
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 4,
    questionNumber: 38,
    text: "Welcher Tipp beim Putzmittel-Einkauf spart am meisten Geld?",
    options: ["Eigene Zubereitung", "Konzentriert kaufen", "Großpackungen", "Discount-Marken"],
    correct: 0 // Eigene Zubereitung (selbst machen)
  });
  
  q.push({
    category: 'Haushaltsführung',
    difficultyLevel: 5,
    questionNumber: 39,
    text: "Was ist die wichtigste Finanzierungsquelle für eine erste Wohnung in Deutschland?",
    options: ["Eigene Ersparnis", "Baupfandrecht", "Elternunterstützung", "Verkauf alter Immobilie"],
    correct: 0 // Eigene Ersparnis (Hauptquelle)
  });
  
  return q;
}

export function generateBatch2Questions(): GeneratedQuestion[] {
  const batch = [...hagenQuestions(), ...haushaltsfragen()];
  return batch;
}
