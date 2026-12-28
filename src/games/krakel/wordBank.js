/**
 * Curated starter vocabulary for Kämmerei-Krakel.
 * Difficulty is an internal game scale from 1 to 5; this release uses 3, 4 and 5.
 */
export const WORD_CATEGORIES = ['allgemein', 'fach', 'humor', 'stadt'];

export const WORD_BANK = [
  // Difficulty 3 – familiar, drawable concepts.
  ...[
    ['allgemein', 'Regenschirm'], ['allgemein', 'Fahrrad'], ['allgemein', 'Schneemann'],
    ['allgemein', 'Kühlschrank'], ['allgemein', 'Gartenschlauch'], ['allgemein', 'Zahnbürste'],
    ['allgemein', 'Wasserfall'], ['allgemein', 'Briefkasten'],
    ['fach', 'Aktenordner'], ['fach', 'Kassenbon'], ['fach', 'Rechnung'], ['fach', 'Stempel'],
    ['fach', 'Taschenrechner'], ['fach', 'Schreibtisch'], ['fach', 'Geldbeutel'], ['fach', 'Quittung'],
    ['humor', 'Aktenmonster'], ['humor', 'Bürokratie-Bremse'], ['humor', 'Kaffeekönig'], ['humor', 'Formularfriedhof'],
    ['humor', 'Stempel-Safari'], ['humor', 'Kopierpapier-Krise'], ['humor', 'Konferenz-Kaktus'],
    ['stadt', 'Rathaus'], ['stadt', 'Marktplatz'], ['stadt', 'Ampel'], ['stadt', 'Stadtpark'],
    ['stadt', 'Bushaltestelle'], ['stadt', 'Fußgängerzone'], ['stadt', 'Brunnen'], ['stadt', 'Baustelle']
  ].map(([category, word], index) => ({ id: 'd3-' + (index + 1), word, category, difficulty: 3 })),

  // Difficulty 4 – more specific concepts and municipal vocabulary.
  ...[
    ['allgemein', 'Wetterhahn'], ['allgemein', 'Heißluftballon'], ['allgemein', 'Fernbedienung'],
    ['allgemein', 'Schlafwandler'], ['allgemein', 'Kreuzfahrtschiff'], ['allgemein', 'Marionette'],
    ['allgemein', 'Wackelpudding'], ['allgemein', 'Schnappschloss'],
    ['fach', 'Haushaltsplan'], ['fach', 'Jahresabschluss'], ['fach', 'Mahngebühr'], ['fach', 'Kassenprüfung'],
    ['fach', 'Rückstellung'], ['fach', 'Gewerbesteuer'], ['fach', 'Mittelübertragung'], ['fach', 'Zahlungsanweisung'],
    ['humor', 'Paragrafen-Piraten'], ['humor', 'Stempelakrobat'], ['humor', 'Haushaltsloch'],
    ['humor', 'Formular-Dschungel'], ['humor', 'Kassen-Kobold'], ['humor', 'Dienstweg-Dreieck'],
    ['humor', 'Aktenzeichen-Yeti'], ['humor', 'Sitzungs-Marathon'],
    ['stadt', 'Bürgerbüro'], ['stadt', 'Ratskeller'], ['stadt', 'Bauzaun'], ['stadt', 'Wochenmarkt'],
    ['stadt', 'Spielplatzkontrolle'], ['stadt', 'Straßenlaterne'], ['stadt', 'Feuerwehrhaus'], ['stadt', 'Parkautomat']
  ].map(([category, word], index) => ({ id: 'd4-' + (index + 1), word, category, difficulty: 4 })),

  // Difficulty 5 – abstract, specialist or deliberately tricky.
  ...[
    ['allgemein', 'Schwarzes Loch'], ['allgemein', 'Zeit paradoxon'], ['allgemein', 'Schwarmintelligenz'],
    ['allgemein', 'Gedankenblitz'], ['allgemein', 'Murphys Gesetz'], ['allgemein', 'Déjà-vu'],
    ['allgemein', 'Schachtelsatz'], ['allgemein', 'Flaschenhals'],
    ['fach', 'Doppik'], ['fach', 'Deckungsfähigkeit'], ['fach', 'Verpflichtungsermächtigung'],
    ['fach', 'Rücklagenentnahme'], ['fach', 'Produktorientierter Haushalt'], ['fach', 'Haushaltsvermerk'],
    ['fach', 'Konnexitätsprinzip'], ['fach', 'Überplanmäßige Ausgabe'],
    ['humor', 'Antrag auf Kaffeepause'], ['humor', 'Verordnung zur Stempelpflicht'],
    ['humor', 'Interkommunale Aktenwanderung'], ['humor', 'Haushaltsloch mit Aussicht'],
    ['humor', 'Genehmigungsverfahren für Nichtstun'], ['humor', 'Sitzung der Sitzungsplanung'],
    ['humor', 'Formular zur Formularbestellung'], ['humor', 'Aktenzeichen im Ruhestand'],
    ['stadt', 'Bebauungsplan'], ['stadt', 'Kommunaler Finanzausgleich'], ['stadt', 'Sondernutzungsgebühr'],
    ['stadt', 'Verkehrsentwicklungsplan'], ['stadt', 'Sanierungsgebiet'], ['stadt', 'Bürgerentscheid'],
    ['stadt', 'Flächennutzungsplan'], ['stadt', 'Städtebaulicher Vertrag']
  ].map(([category, word], index) => ({ id: 'd5-' + (index + 1), word, category, difficulty: 5 }))
];

/** Return the pool filtered to the selected categories and supported difficulties. */
export function getAvailableWords(categories = WORD_CATEGORIES) {
  const enabled = new Set(categories);
  return WORD_BANK.filter(item => enabled.has(item.category) && [3, 4, 5].includes(item.difficulty));
}
