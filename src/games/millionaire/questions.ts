export interface GeneratedQuestion {
  category: string;
  difficultyLevel: number;
  questionNumber: number;
  text: string;
  options: string[];
  correct: number;
  explanation: string;
  hint: string;
}

export const CATEGORIES = ['Allgemeinwissen', 'Hagen', 'Haushaltsführung', 'Verwaltungsalltag', 'Humor'] as const;

const questionBank: GeneratedQuestion[] = [
  // Schwierigkeit 1 – Einstieg
  {category:'Allgemeinwissen',difficultyLevel:1,questionNumber:1,text:'Wie viele Tage hat ein Schaltjahr?',options:['366','365','364','367'],correct:0,explanation:'Ein Schaltjahr hat 366 Tage. Der zusätzliche Tag ist der 29. Februar.',hint:'Im Schaltjahr kommt im Februar ein Tag hinzu.'},
  {category:'Hagen',difficultyLevel:1,questionNumber:2,text:'In welchem Bundesland liegt die Stadt Hagen?',options:['Nordrhein-Westfalen','Niedersachsen','Hessen','Rheinland-Pfalz'],correct:0,explanation:'Hagen liegt im südöstlichen Ruhrgebiet in Nordrhein-Westfalen.',hint:'Hagen liegt im Ruhrgebiet.'},
  {category:'Haushaltsführung',difficultyLevel:1,questionNumber:3,text:'Welche Kennzeichnung steht auf einem Elektrogerät für die Schutzerdung?',options:['Das Schutzleitersymbol','Das Recyclingzeichen','Das CE-Zeichen','Das Energiesparsymbol'],correct:0,explanation:'Das Schutzleitersymbol kennzeichnet den Anschluss für den Schutzleiter.',hint:'Es geht um den grün-gelben Schutzleiter.'},
  {category:'Verwaltungsalltag',difficultyLevel:1,questionNumber:4,text:'Wie heißt die schriftliche Entscheidung einer Behörde in einem Einzelfall häufig?',options:['Bescheid','Protokoll','Satzung','Haushaltsplan'],correct:0,explanation:'Ein Bescheid ist eine typische Form, in der eine Behörde einen Verwaltungsakt bekannt gibt.',hint:'Das Wort steht oft am Ende von Behördenbriefen.'},
  {category:'Humor',difficultyLevel:1,questionNumber:5,text:'Wie nennt man eine kurze, pointierte Geschichte, die zum Lachen bringen soll?',options:['Witz','Chronik','Ballade','Anleitung'],correct:0,explanation:'Ein Witz ist eine kurze Erzählung oder Bemerkung mit überraschender Pointe.',hint:'Die Pointe kommt meistens am Schluss.'},
  {category:'Allgemeinwissen',difficultyLevel:1,questionNumber:6,text:'Welcher Planet ist der Sonne am nächsten?',options:['Merkur','Venus','Mars','Jupiter'],correct:0,explanation:'Merkur ist der innerste Planet unseres Sonnensystems.',hint:'Der Planet hat denselben Anfangsbuchstaben wie ein chemisches Element.'},
  {category:'Hagen',difficultyLevel:1,questionNumber:7,text:'Welche Hochschule hat ihren Sitz in Hagen und bietet Fernstudiengänge an?',options:['FernUniversität in Hagen','Universität zu Köln','Ruhr-Universität Bochum','TU Dortmund'],correct:0,explanation:'Die FernUniversität in Hagen ist eine staatliche Universität mit Sitz in Hagen.',hint:'Der Name verrät bereits die besondere Studienform.'},
  {category:'Haushaltsführung',difficultyLevel:1,questionNumber:8,text:'Welche Temperatur wird für einen Kühlschrank im mittleren Bereich üblicherweise empfohlen?',options:['Etwa 7 °C','Etwa 15 °C','Etwa 0 °C','Etwa 20 °C'],correct:0,explanation:'Für den Kühlschrank werden im Allgemeinen höchstens 7 °C empfohlen; im kälteren Bereich können leicht verderbliche Lebensmittel gelagert werden.',hint:'Die Empfehlung liegt deutlich unter 10 Grad, aber über dem Gefrierpunkt.'},
  {category:'Verwaltungsalltag',difficultyLevel:1,questionNumber:9,text:'Welche demokratisch gewählte Vertretung beschließt in einer Stadt grundsätzlich den kommunalen Haushalt?',options:['Der Rat der Stadt','Das Bürgeramt','Das Standesamt','Die örtliche Polizei'],correct:0,explanation:'Der Rat ist das zentrale kommunalpolitische Beschlussorgan und beschließt den Haushalt.',hint:'Es ist das kommunale Parlament.'},

  // Schwierigkeit 2 – Grundwissen
  {category:'Allgemeinwissen',difficultyLevel:2,questionNumber:10,text:'Welches chemische Symbol steht für Gold?',options:['Au','Ag','Gd','Go'],correct:0,explanation:'Au leitet sich vom lateinischen Namen Aurum ab. Ag steht dagegen für Silber.',hint:'Das Symbol stammt vom lateinischen Namen Aurum.'},
  {category:'Hagen',difficultyLevel:2,questionNumber:11,text:'Welches bekannte Museum in Hagen geht auf das Engagement von Karl Ernst Osthaus zurück?',options:['Osthaus Museum Hagen','Deutsches Bergbau-Museum','Museum Folkwang in Essen','LWL-Museum für Archäologie in Herne'],correct:0,explanation:'Karl Ernst Osthaus gründete in Hagen ein Museum, dessen Tradition heute das Osthaus Museum fortführt.',hint:'Der Name des Museums ist der Familienname des Gründers.'},
  {category:'Haushaltsführung',difficultyLevel:2,questionNumber:12,text:'Welche Angabe auf einer Lebensmittelverpackung bezeichnet den Zeitpunkt, bis zu dem ein Lebensmittel bei richtiger Lagerung seine typischen Eigenschaften behält?',options:['Mindesthaltbarkeitsdatum','Herstellungsdatum','Verkaufsdatum','Chargennummer'],correct:0,explanation:'Das Mindesthaltbarkeitsdatum ist kein automatisches Wegwerfdatum. Lebensmittel können danach häufig noch genießbar sein.',hint:'Die Abkürzung lautet MHD.'},
  {category:'Verwaltungsalltag',difficultyLevel:2,questionNumber:13,text:'Welche Aufgabe gehört typischerweise zum Standesamt?',options:['Beurkundung von Geburten und Eheschließungen','Ausstellung von Führerscheinen','Festsetzung der Einkommensteuer','Genehmigung von Bauanträgen'],correct:0,explanation:'Standesämter beurkunden Personenstandsfälle wie Geburten, Eheschließungen und Sterbefälle.',hint:'Dort werden wichtige Ereignisse des Personenstands registriert.'},
  {category:'Humor',difficultyLevel:2,questionNumber:14,text:'Wie nennt man eine humorvolle Darstellung, die gesellschaftliche oder politische Missstände kritisiert?',options:['Satire','Ode','Elegie','Reportage'],correct:0,explanation:'Satire arbeitet mit Übertreibung, Ironie und Spott, um Kritik zu üben.',hint:'Das Genre nutzt häufig Ironie und Übertreibung.'},
  {category:'Allgemeinwissen',difficultyLevel:2,questionNumber:15,text:'Welcher Ozean ist flächenmäßig der größte?',options:['Pazifischer Ozean','Atlantischer Ozean','Indischer Ozean','Arktischer Ozean'],correct:0,explanation:'Der Pazifik ist der größte und tiefste Ozean der Erde.',hint:'Er liegt zwischen Asien/Australien und Amerika.'},
  {category:'Hagen',difficultyLevel:2,questionNumber:16,text:'Wie heißt das Freilichtmuseum in Hagen, in dem historische Handwerks- und Produktionstechniken gezeigt werden?',options:['LWL-Freilichtmuseum Hagen','Deutsches Museum Bonn','LVR-Industriemuseum Oberhausen','Neanderthal Museum'],correct:0,explanation:'Das LWL-Freilichtmuseum Hagen zeigt technische Kulturgeschichte und historische Handwerksbetriebe.',hint:'Es ist ein Freilichtmuseum des Landschaftsverbandes Westfalen-Lippe.'},
  {category:'Haushaltsführung',difficultyLevel:2,questionNumber:17,text:'Was bedeutet das Energielabel A bei einem Haushaltsgerät im heutigen EU-System?',options:['Es gehört zur höchsten Effizienzklasse','Es hat den höchsten Stromverbrauch','Es darf nur gewerblich genutzt werden','Es ist grundsätzlich besonders laut'],correct:0,explanation:'Im aktuellen EU-Energielabelsystem steht A für die höchste Energieeffizienzklasse; die Skala reicht bis G.',hint:'A ist die beste Effizienzklasse.'},
  {category:'Verwaltungsalltag',difficultyLevel:2,questionNumber:18,text:'Welche Frist gilt im Verwaltungsrecht grundsätzlich für einen Widerspruch, wenn eine ordnungsgemäße Rechtsbehelfsbelehrung beigefügt ist?',options:['Ein Monat','Eine Woche','Drei Monate','Ein Jahr'],correct:0,explanation:'Nach § 70 VwGO beträgt die Widerspruchsfrist grundsätzlich einen Monat nach Bekanntgabe des Verwaltungsakts.',hint:'Die Frist entspricht vier Wochen plus/minus wenigen Tagen – sie wird in Monaten angegeben.'},

  // Schwierigkeit 3 – Fortgeschritten
  {category:'Allgemeinwissen',difficultyLevel:3,questionNumber:19,text:'Welcher Vertrag begründete 1993 die Europäische Union in ihrer heutigen institutionellen Form?',options:['Vertrag von Maastricht','Vertrag von Versailles','Vertrag von Lissabon','Römischer Vertrag von 1957'],correct:0,explanation:'Der Vertrag von Maastricht trat am 1. November 1993 in Kraft und gründete die Europäische Union.',hint:'Der Vertrag ist nach einer Stadt in den Niederlanden benannt.'},
  {category:'Hagen',difficultyLevel:3,questionNumber:20,text:'Welcher Architekt entwarf den Hohenhof in Hagen, ein bedeutendes Gesamtkunstwerk des Jugendstils?',options:['Henry van de Velde','Walter Gropius','Mies van der Rohe','Peter Behrens'],correct:0,explanation:'Henry van de Velde entwarf den Hohenhof für den Kunstmäzen Karl Ernst Osthaus.',hint:'Der belgische Künstler und Architekt war ein wichtiger Vertreter des Jugendstils.'},
  {category:'Haushaltsführung',difficultyLevel:3,questionNumber:21,text:'Welche Kombination sollte man keinesfalls mischen, weil dabei giftiges Chlorgas entstehen kann?',options:['Chlorreiniger und Säure','Wasser und Spülmittel','Essig und Speiseöl','Natron und Wasser'],correct:0,explanation:'Chlorhaltige Reiniger dürfen nicht mit Säuren wie Essig- oder WC-Reiniger gemischt werden. Dabei kann giftiges Chlorgas entstehen.',hint:'Eine der Flüssigkeiten steckt oft in WC- oder Entkalkern.'},
  {category:'Verwaltungsalltag',difficultyLevel:3,questionNumber:22,text:'Was beschreibt der Grundsatz der Wirtschaftlichkeit und Sparsamkeit in der öffentlichen Verwaltung?',options:['Ein festgelegtes Ziel mit möglichst geringem Mitteleinsatz oder mit bestmöglichem Ergebnis erreichen','Immer den billigsten Anbieter wählen','Haushaltsmittel unabhängig vom Zweck vollständig ausgeben','Auf jede freiwillige Leistung verzichten'],correct:0,explanation:'Wirtschaftlichkeit verlangt ein angemessenes Verhältnis zwischen eingesetzten Ressourcen und erreichtem Ergebnis; Sparsamkeit ist dabei ein wichtiger Maßstab.',hint:'Es geht um das Verhältnis von Aufwand und Ergebnis.'},
  {category:'Humor',difficultyLevel:3,questionNumber:23,text:'Welche britische Comedy-Gruppe ist für Filme und Sketche wie „Das Leben des Brian“ bekannt?',options:['Monty Python','The Beatles','The Rolling Stones','The Who'],correct:0,explanation:'Monty Python war eine britische Comedy-Gruppe, die mit surrealem und absurdem Humor bekannt wurde.',hint:'Die Gruppe bestand unter anderem aus John Cleese und Michael Palin.'},
  {category:'Allgemeinwissen',difficultyLevel:3,questionNumber:24,text:'Welcher Wissenschaftler formulierte die drei klassischen Bewegungsgesetze?',options:['Isaac Newton','Albert Einstein','Galileo Galilei','Niels Bohr'],correct:0,explanation:'Isaac Newton veröffentlichte die Bewegungsgesetze 1687 in den Principia.',hint:'Sein Name ist auch mit der Gravitation verbunden.'},
  {category:'Hagen',difficultyLevel:3,questionNumber:25,text:'Welcher Fluss mündet im Hagener Stadtgebiet in die Ruhr?',options:['Lenne','Emscher','Wupper','Sieg'],correct:0,explanation:'Die Lenne mündet bei Hagen-Bathey in die Ruhr.',hint:'Der Fluss ist auch Namensgeber des Lennegebiets.'},
  {category:'Haushaltsführung',difficultyLevel:3,questionNumber:26,text:'Welche Aussage zum Lüften im Winter ist in der Regel richtig?',options:['Mehrmals täglich kurz und kräftig stoßlüften','Fenster dauerhaft gekippt lassen','Nur bei Regen lüften','Heizkörper beim Lüften voll aufdrehen'],correct:0,explanation:'Kurzes Stoßlüften tauscht die Raumluft schnell aus und begrenzt Wärmeverluste gegenüber dauerhaft gekippten Fenstern.',hint:'Kurz weit öffnen statt lange kippen.'},
  {category:'Verwaltungsalltag',difficultyLevel:3,questionNumber:27,text:'Was ist ein kommunaler Hebesatz?',options:['Ein von der Gemeinde festgelegter Multiplikator zur Berechnung bestimmter Realsteuern','Eine bundesweit einheitliche Steuerpauschale','Der Zinssatz für kommunale Kredite','Eine Gebühr für Personalausweise'],correct:0,explanation:'Gemeinden bestimmen insbesondere bei Grund- und Gewerbesteuer den Hebesatz, der auf den Steuermessbetrag angewendet wird.',hint:'Er wird unter anderem bei der Grund- und Gewerbesteuer verwendet.'},

  // Schwierigkeit 4 – Anspruchsvoll
  {category:'Allgemeinwissen',difficultyLevel:4,questionNumber:28,text:'Welches dieser Elemente besitzt bei Normaldruck den höchsten Schmelzpunkt?',options:['Wolfram','Eisen','Kupfer','Aluminium'],correct:0,explanation:'Wolfram hat mit rund 3.422 °C den höchsten Schmelzpunkt aller Metalle.',hint:'Das Metall wird unter anderem für besonders hitzebeständige Anwendungen genutzt.'},
  {category:'Hagen',difficultyLevel:4,questionNumber:29,text:'Welcher Hagener Unternehmer und Kunstmäzen gründete Anfang des 20. Jahrhunderts das Folkwang-Museum, dessen Sammlung später nach Essen gelangte?',options:['Karl Ernst Osthaus','Alfred Krupp','August Thyssen','Friedrich Harkort'],correct:0,explanation:'Karl Ernst Osthaus gründete 1902 das Museum Folkwang in Hagen. Die Sammlung wurde 1922 nach Essen verkauft.',hint:'Er förderte den Jugendstil und ließ den Hohenhof errichten.'},
  {category:'Haushaltsführung',difficultyLevel:4,questionNumber:30,text:'Warum sollte man Speiseöl und Fett nicht in den Ausguss schütten?',options:['Sie können Rohre verkleben und die Abwasserentsorgung belasten','Sie erhöhen den Sauerstoffgehalt des Wassers','Sie neutralisieren automatisch Reinigungsmittel','Sie lösen Kalkablagerungen'],correct:0,explanation:'Fette können in Leitungen abkühlen, verklumpen und zusammen mit anderen Stoffen Verstopfungen verursachen. Größere Mengen gehören in den Restmüll bzw. zur vorgesehenen Sammelstelle.',hint:'Das Fett wird beim Abkühlen fest.'},
  {category:'Verwaltungsalltag',difficultyLevel:4,questionNumber:31,text:'Welche Aussage zur kommunalen Doppik ist richtig?',options:['Sie erfasst Ressourcenverbrauch und Ressourcenaufkommen periodengerecht','Sie betrachtet ausschließlich Ein- und Auszahlungen','Sie verzichtet auf eine Bilanz','Sie wird nur in privatwirtschaftlichen Unternehmen verwendet'],correct:0,explanation:'Die kommunale Doppik orientiert sich an der doppelten Buchführung und bildet unter anderem Ergebnis, Finanzrechnung und Bilanz ab.',hint:'Sie geht über eine reine Kameralistik hinaus.'},
  {category:'Humor',difficultyLevel:4,questionNumber:32,text:'Wie heißt die Stilfigur, bei der etwas durch eine bewusst maßlose Übertreibung komisch oder besonders eindringlich wirkt?',options:['Hyperbel','Metapher','Alliteration','Ellipse'],correct:0,explanation:'Eine Hyperbel ist eine starke Übertreibung, etwa „Ich habe dir das tausendmal gesagt“.',hint:'Das Fremdwort bezeichnet eine Übersteigerung.'},
  {category:'Allgemeinwissen',difficultyLevel:4,questionNumber:33,text:'Welcher Teil des menschlichen Gehirns ist besonders wichtig für Gleichgewicht und Bewegungskoordination?',options:['Kleinhirn','Hypothalamus','Hippocampus','Thalamus'],correct:0,explanation:'Das Kleinhirn spielt eine zentrale Rolle bei der Koordination von Bewegungen, Haltung und Gleichgewicht.',hint:'Der Name beschreibt seine Größe im Vergleich zum Großhirn.'},
  {category:'Hagen',difficultyLevel:4,questionNumber:34,text:'Welcher in Hagen geborene Künstler ist Namensgeber des Emil Schumacher Museums?',options:['Emil Schumacher','Christian Rohlfs','Ernst Ludwig Kirchner','August Macke'],correct:0,explanation:'Emil Schumacher wurde 1912 in Hagen geboren und zählt zu den bedeutenden Vertretern des Informel.',hint:'Der Name des Museums ist zugleich der Vor- und Nachname des Künstlers.'},
  {category:'Haushaltsführung',difficultyLevel:4,questionNumber:35,text:'Was bedeutet bei einem Haushaltsgerät die Angabe „Stand-by-Verbrauch“?',options:['Stromverbrauch im Bereitschaftszustand','Stromverbrauch bei voller Leistung','Energieverbrauch während des Transports','Wärmeverlust im ausgeschalteten Zustand ohne Netzanschluss'],correct:0,explanation:'Im Stand-by-Modus bleibt ein Gerät teilweise aktiv und verbraucht weiterhin elektrische Energie.',hint:'Das Gerät ist nicht vollständig vom Stromnetz getrennt.'},
  {category:'Verwaltungsalltag',difficultyLevel:4,questionNumber:36,text:'Welche Aussage zur Zweckbindung von Haushaltsmitteln ist grundsätzlich richtig?',options:['Mittel dürfen nur für den im Haushaltsplan vorgesehenen Zweck eingesetzt werden, soweit keine Deckungsfähigkeit oder andere Regelung greift','Alle Ansätze dürfen beliebig untereinander verschoben werden','Zweckbindungen gelten ausschließlich für Personalaufwendungen','Zweckbindungen entfallen automatisch zum Jahresbeginn'],correct:0,explanation:'Haushaltsansätze sind grundsätzlich zweckgebunden. Ausnahmen können sich insbesondere aus Deckungsvermerken und haushaltsrechtlichen Regelungen ergeben.',hint:'Der Haushaltsansatz gibt vor, wofür Geld verwendet werden darf.'},

  // Schwierigkeit 5 – Finale
  {category:'Allgemeinwissen',difficultyLevel:5,questionNumber:37,text:'Welcher Mathematiker bewies 1994 den letzten Satz von Fermat?',options:['Andrew Wiles','Grigori Perelman','John Nash','Terence Tao'],correct:0,explanation:'Andrew Wiles veröffentlichte den Beweis des letzten Satzes von Fermat in den 1990er-Jahren; eine Lücke wurde anschließend gemeinsam geschlossen.',hint:'Der britische Mathematiker arbeitete viele Jahre im Verborgenen an dem Problem.'},
  {category:'Hagen',difficultyLevel:5,questionNumber:38,text:'Welcher Architekt prägte mit dem Hohenhof in Hagen ein Hauptwerk des frühen 20. Jahrhunderts und war zugleich ein bedeutender Vertreter des Jugendstils?',options:['Henry van de Velde','Gottfried Semper','Egon Eiermann','Hans Scharoun'],correct:0,explanation:'Henry van de Velde entwarf den Hohenhof als Gesamtkunstwerk für Karl Ernst Osthaus. Das Ensemble zählt zu den wichtigen Zeugnissen des Jugendstils in Deutschland.',hint:'Er stammte aus Belgien und wirkte auch als Designer.'},
  {category:'Haushaltsführung',difficultyLevel:5,questionNumber:39,text:'Welche Maßnahme senkt bei gleicher Raumtemperatur typischerweise den Wärmeverlust eines älteren Gebäudes besonders nachhaltig?',options:['Dämmung der Gebäudehülle und Beseitigung größerer Wärmebrücken','Heizkörper regelmäßig mit Duftspray besprühen','Fenster dauerhaft auf Kipp stellen','Heizkörpernischen vollständig offen lassen'],correct:0,explanation:'Eine verbesserte Dämmung der Gebäudehülle reduziert Transmissionswärmeverluste. Die konkrete Wirtschaftlichkeit hängt vom Gebäude und der Maßnahme ab.',hint:'Es geht um die Begrenzung des Wärmeabflusses durch Außenbauteile.'},
  {category:'Verwaltungsalltag',difficultyLevel:5,questionNumber:40,text:'Welcher Bestandteil des kommunalen Jahresabschlusses zeigt den periodengerechten Ressourcenverbrauch und das Ressourcenaufkommen?',options:['Ergebnisrechnung','Finanzrechnung','Investitionsübersicht','Stellenplan'],correct:0,explanation:'Die Ergebnisrechnung stellt Erträge und Aufwendungen gegenüber und bildet damit das periodengerechte Ressourcenaufkommen und den Ressourcenverbrauch ab.',hint:'Sie enthält Erträge und Aufwendungen, nicht nur Zahlungsströme.'},
  {category:'Humor',difficultyLevel:5,questionNumber:41,text:'Welcher Begriff bezeichnet in der Rhetorik eine scheinbar widersprüchliche Formulierung, die bei näherem Nachdenken einen Sinn ergibt?',options:['Oxymoron','Pleonasmus','Anapher','Chiasmus'],correct:0,explanation:'Ein Oxymoron verbindet scheinbar widersprüchliche Begriffe, zum Beispiel „beredtes Schweigen“.',hint:'Ein bekanntes Beispiel lautet „beredtes Schweigen“.'},
  {category:'Allgemeinwissen',difficultyLevel:5,questionNumber:42,text:'Welcher Vertrag legte 1648 das Ende des Dreißigjährigen Krieges im Heiligen Römischen Reich fest?',options:['Westfälischer Frieden','Augsburger Religionsfrieden','Prager Frieden','Friede von Hubertusburg'],correct:0,explanation:'Der Westfälische Friede wurde 1648 in Münster und Osnabrück geschlossen und beendete den Dreißigjährigen Krieg.',hint:'Die Verhandlungen fanden in zwei Städten Westfalens statt.'},
  {category:'Hagen',difficultyLevel:5,questionNumber:43,text:'Welche Institution betreibt das LWL-Freilichtmuseum Hagen?',options:['Landschaftsverband Westfalen-Lippe','Landschaftsverband Rheinland','Stadt Hagen allein','Ruhrverband'],correct:0,explanation:'Das LWL-Freilichtmuseum Hagen ist ein Museum des Landschaftsverbandes Westfalen-Lippe.',hint:'Die Abkürzung steht im Museumsnamen.'},
  {category:'Haushaltsführung',difficultyLevel:5,questionNumber:44,text:'Welche Aussage beschreibt den Unterschied zwischen Wirkungsgrad und Energieverbrauch eines Haushaltsgeräts am treffendsten?',options:['Der Wirkungsgrad beschreibt das Verhältnis von nutzbarer Energie zur zugeführten Energie; der Verbrauch ist eine Energiemenge über einen Zeitraum oder Vorgang','Beide Begriffe bezeichnen immer exakt denselben Messwert','Der Wirkungsgrad wird ausschließlich in Kilowattstunden angegeben','Der Energieverbrauch ist unabhängig von Nutzung und Betriebsdauer'],correct:0,explanation:'Der Wirkungsgrad ist ein Verhältnis und wird meist als Prozentwert angegeben. Der Energieverbrauch beschreibt eine Energiemenge, etwa in Kilowattstunden.',hint:'Ein Wert ist ein Verhältnis, der andere eine Energiemenge.'},
  {category:'Verwaltungsalltag',difficultyLevel:5,questionNumber:45,text:'Welche Aussage zur Rückstellung im kommunalen Jahresabschluss ist richtig?',options:['Sie bildet eine Verpflichtung oder ein Risiko ab, dessen Höhe oder Fälligkeit noch ungewiss ist','Sie ist ein zweckfreier Geldbestand auf einem Bankkonto','Sie ist identisch mit einer Investitionsauszahlung','Sie darf nur für bereits vollständig bezahlte Rechnungen gebildet werden'],correct:0,explanation:'Rückstellungen berücksichtigen dem Grunde oder der Höhe bzw. dem Zeitpunkt nach ungewisse Verpflichtungen und Risiken, soweit die gesetzlichen Voraussetzungen erfüllt sind.',hint:'Die Verpflichtung ist bereits wirtschaftlich verursacht, aber noch nicht genau bezifferbar oder fällig.'},
  // Zusätzliche Humorfragen gleichen den Kategorienumfang aus.
  {category:'Humor',difficultyLevel:1,questionNumber:46,text:'Wie nennt man eine Person, die andere beruflich oder auf einer Bühne zum Lachen bringt?',options:['Komiker','Archivar','Dirigent','Choreograf'],correct:0,explanation:'Komikerinnen und Komiker treten mit humoristischen Darbietungen auf.',hint:'Das Wort ist eng mit Komödie verwandt.'},
  {category:'Humor',difficultyLevel:2,questionNumber:47,text:'Wie heißt der Hund der Comicfigur Charlie Brown aus den „Peanuts“?',options:['Snoopy','Idefix','Struppi','Pluto'],correct:0,explanation:'Snoopy ist der weltbekannte Beagle aus Charles M. Schulz’ Comicserie „Peanuts“.',hint:'Der Name beginnt mit S.'},
  {category:'Humor',difficultyLevel:3,questionNumber:48,text:'Was bezeichnet man in einer Comedy-Serie als „Running Gag“?',options:['Einen wiederkehrenden Witz oder komischen Einfall','Einen besonders langen Monolog','Eine Szene ohne Dialog','Den Schluss einer Folge'],correct:0,explanation:'Ein Running Gag ist ein wiederkehrender Witz oder eine wiederholte Situation, die durch Wiederholung komisch wirkt.',hint:'Der Witz taucht immer wieder auf.'},
  {category:'Humor',difficultyLevel:4,questionNumber:49,text:'Was ist eine Parodie?',options:['Eine humorvolle Nachahmung, die typische Merkmale einer Vorlage überzeichnet','Eine wortgetreue wissenschaftliche Übersetzung','Ein ernstes historisches Quellenzitat','Ein Musikstück ohne Wiederholungen'],correct:0,explanation:'Eine Parodie ahmt ein Werk, Genre oder eine Person nach und übertreibt typische Merkmale häufig zu humoristischen oder kritischen Zwecken.',hint:'Ein Stil oder Werk wird nachgeahmt und dabei überzeichnet.'},
  {category:'Humor',difficultyLevel:5,questionNumber:50,text:'Welche Kunstrichtung stellte während und nach dem Ersten Weltkrieg traditionelle Kunst- und Gesellschaftsnormen bewusst infrage und nutzte häufig Absurdität und Provokation?',options:['Dadaismus','Klassizismus','Biedermeier','Realismus'],correct:0,explanation:'Der Dadaismus entwickelte sich ab 1916 und setzte unter anderem Zufall, Unsinn, Collage und Provokation als Gegenentwurf zu etablierten Konventionen ein.',hint:'Die Bewegung entstand 1916 in Zürich.'}
];

export function validateQuestionBank(questions: GeneratedQuestion[] = questionBank): string[] {
  const errors: string[] = [];
  const ids = new Set<number>();
  for (const q of questions) {
    if (!q.text.trim()) errors.push(`Frage ${q.questionNumber}: Fragetext fehlt.`);
    if (ids.has(q.questionNumber)) errors.push(`Frage ${q.questionNumber}: Nummer doppelt vergeben.`);
    ids.add(q.questionNumber);
    if (!CATEGORIES.includes(q.category as typeof CATEGORIES[number])) errors.push(`Frage ${q.questionNumber}: unbekannte Kategorie.`);
    if (!Number.isInteger(q.difficultyLevel) || q.difficultyLevel < 1 || q.difficultyLevel > 5) errors.push(`Frage ${q.questionNumber}: Schwierigkeitsgrad muss zwischen 1 und 5 liegen.`);
    if (q.options.length !== 4) errors.push(`Frage ${q.questionNumber}: genau vier Antwortoptionen erforderlich.`);
    const normalized = q.options.map(option => option.trim().toLocaleLowerCase('de-DE'));
    if (normalized.some(option => !option) || new Set(normalized).size !== normalized.length) errors.push(`Frage ${q.questionNumber}: Antwortoptionen fehlen oder sind doppelt.`);
    if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) errors.push(`Frage ${q.questionNumber}: richtige Antwort ist ungültig.`);
    if (!q.explanation?.trim()) errors.push(`Frage ${q.questionNumber}: Erklärung fehlt.`);
    if (!q.hint?.trim()) errors.push(`Frage ${q.questionNumber}: Joker-Hinweis fehlt.`);
  }
  return errors;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function shuffleAnswers(question: GeneratedQuestion): GeneratedQuestion {
  const answers = shuffle(question.options.map((text, index) => ({ text, correct: index === question.correct })));
  return { ...question, options: answers.map(answer => answer.text), correct: answers.findIndex(answer => answer.correct) };
}

/** Liefert 15 Fragen: exakt drei je Schwierigkeitsstufe, anschließend zufällig gemischt. */
export function getRandomQuestions(count: number = 15): GeneratedQuestion[] {
  const requested = Math.max(1, Math.min(15, Math.floor(count)));
  const selected: GeneratedQuestion[] = [];
  const levels = shuffle([1, 2, 3, 4, 5]);
  const categoryOrder = shuffle([...CATEGORIES]);
  levels.forEach((level, levelIndex) => {
    if (selected.length >= requested) return;
    const perLevel = Math.min(3, requested - selected.length);
    // Bei 15 Fragen kommen exakt drei Fragen je Schwierigkeitsstufe und
    // drei Fragen je Kategorie vor. So wird keine Kategorie übergewichtet.
    const categories = Array.from({ length: perLevel }, (_, index) =>
      categoryOrder[(levelIndex * 3 + index) % categoryOrder.length]
    );
    for (const category of categories) {
      const pool = shuffle(questionBank.filter(question =>
        question.difficultyLevel === level && question.category === category
      ));
      if (pool[0]) selected.push(pool[0]);
    }
  });
  return shuffle(selected).map(shuffleAnswers);
}

export function getQuestionBank(): GeneratedQuestion[] {
  return questionBank.map(question => ({ ...question, options: [...question.options] }));
}
