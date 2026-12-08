import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, ChevronRight, CircleDot, FileText, Flag, Lightbulb, Lock, RotateCcw, ShieldCheck, Users, X } from 'lucide-react';

type Chapter = { id: number; title: string; subtitle: string; goal: string };
type EndingOption = { id: string; label: string; title: string; explanation: string; summary: string; };
type Puzzle = { id: string; title: string; scene: string; task: string; evidence?: string[]; evidenceTable?: { title: string; columns: [string, string, string]; rows: [string, string, string][] }; type: 'choice' | 'number'; options?: string[]; answer: string; placeholder?: string; hints: [string, string, string]; explanation: string; endingOptions?: EndingOption[]; };
type ReplyOption = { value: string; body: string };
type CaseDocument = { id: string; title: string; kind: string; presentationType: 'email' | 'report' | 'memo' | 'archive' | 'table' | 'meeting'; date: string; reference: string; from: string; to: string; subject: string; content: string; origin?: string; pageNumber?: number; sourceDate?: string; meeting?: { name: string; topNumber: string; responsible: string; attachments: { title: string; reference: string }[] }; table?: { columns: string[]; rows: string[][] }; };
type ChapterProgress = { step: number; solved: string[]; verified: string[]; hints: Record<string, number>; responses?: Record<string, string>; };
type CampaignState = { started: boolean; mode: 'solo' | 'group'; groupName: string; playerName: string; completed: number[]; activeChapter: number; chapterProgress: Record<number, ChapterProgress>; endingId?: string };
const STORAGE_KEY = 'webgames-mission-haushaltsrettung-campaign-v1';
const playerNameSuggestions = ['Mara Berger', 'Robin Weber'];
const chapters: Chapter[] = [
  { id: 1, title: 'Der Schock im Rathaus', subtitle: 'Eine Stadt vor dem finanziellen Abgrund', goal: 'Die tatsächliche Haushaltslücke erkennen und die Ausgangslage verstehen.' },
  { id: 2, title: 'Die verschwundene Gewerbesteuer', subtitle: 'Wenn Einnahmen plötzlich wegbrechen', goal: 'Steuerprognosen prüfen und eine unerklärliche Einnahmenabweichung aufklären.' },
  { id: 3, title: 'Die Baustelle ohne Ende', subtitle: 'Ein Projekt läuft aus dem Ruder', goal: 'Kostensteigerungen eines kommunalen Bauprojekts nachvollziehen.' },
  { id: 4, title: 'Die Akte Fördermittel', subtitle: 'Geld mit Bedingungen', goal: 'Förderbedingungen, Fristen und Eigenanteile prüfen.' },
  { id: 5, title: 'Der Preis der Pflichtaufgaben', subtitle: 'Was darf die Stadt überhaupt kürzen?', goal: 'Pflichtaufgaben und freiwillige Leistungen unterscheiden.' },
  { id: 6, title: 'Die falsche Rechnung', subtitle: 'Ein Fehler mit großen Folgen', goal: 'Unstimmigkeiten in Zahlen, Rückstellungen und Planungsannahmen aufdecken.' },
  { id: 7, title: 'Der politische Preis', subtitle: 'Sparen ist selten populär', goal: 'Finanzielle Wirkung und Akzeptanz von Maßnahmen abwägen.' },
  { id: 8, title: 'Der Rettungsplan', subtitle: 'Aus Einzelmaßnahmen wird eine Strategie', goal: 'Ein tragfähiges Konsolidierungspaket zusammenstellen.' },
  { id: 9, title: 'Die Spur im Archiv', subtitle: 'Wie konnte es so weit kommen?', goal: 'Vorgeschichte und Ursachen der Krise rekonstruieren.' },
  { id: 10, title: 'Die letzte Sitzung', subtitle: 'Die Zukunft der Stadt steht auf dem Spiel', goal: 'Den Rettungsplan vertreten und die Kampagne abschließen.' },
];

const chapterOnePuzzles: Puzzle[] = [
  {
    id: 'notice', title: 'Die erste Alarmmeldung', scene: '08:12 Uhr · Büro der Kämmereileitung · E-Mail und Vorbericht',
    task: 'Die Bürgermeisterin verlangt eine erste Lageeinschätzung, bevor sie den Verwaltungsvorstand informiert. Prüfe die Aktenauszüge: Welche Schlussfolgerung ist durch die vorliegenden Informationen tatsächlich gedeckt – und welche wäre voreilig?',
    evidence: [
      'E-Mail der Kämmereileitung, 07:58 Uhr: „Der Entwurf des Haushaltsplans weist im kommenden Jahr ein negatives ordentliches Ergebnis aus. Die Aufstellung ist noch nicht abgeschlossen.“',
      'Vorbericht, Arbeitsstand 30. November: Ordentliche Erträge 48,6 Mio. €; ordentliche Aufwendungen 52,1 Mio. €. Die Ertragszahl enthält bereits die aktualisierte Gewerbesteuer-Jahresprognose von 9,1 Mio. €.',
      'Liquiditätsübersicht: Für den nächsten Monat sind Zahlungseingänge und -ausgänge noch nicht vollständig aktualisiert. Ein kurzfristiger Liquiditätsengpass ist weder belegt noch ausgeschlossen.',
      'Investitionsübersicht: Für bereits beschlossene Investitionen sind Kreditaufnahmen von 6,0 Mio. € vorgesehen. Der Betrag ist eine Finanzierungsermächtigung im Planungsentwurf, kein Ertrag.'
    ],
    type: 'choice',
    options: [
      'Eine aktuelle Liquiditätsübersicht belegt, dass die Stadt fällige Rechnungen nicht mehr bedienen kann und zahlungsunfähig ist.',
      'Der Arbeitsstand weist eine geplante Unterdeckung im ordentlichen Ergebnis aus. Ein zusätzlicher Liquiditätsengpass ist erst durch eine aktualisierte Finanz- und Liquiditätsplanung feststellbar.',
      'Die Stadt weist einen Überschuss von 2,5 Mio. € aus, weil die geplanten Investitionskredite dem ordentlichen Ergebnis zugerechnet werden.',
      'Der Haushaltsentwurf ist abschließend festgestellt; weitere Prognosen oder Änderungen sind nicht mehr möglich.'
    ],
    answer: 'Der Arbeitsstand weist eine geplante Unterdeckung im ordentlichen Ergebnis aus. Ein zusätzlicher Liquiditätsengpass ist erst durch eine aktualisierte Finanz- und Liquiditätsplanung feststellbar.',
    hints: ['Trenne die Aussage über das geplante Jahresergebnis von der Frage, ob heute fällige Zahlungen geleistet werden können.', 'Die Kreditaufnahme ist kein Ertrag. Außerdem ist der Haushaltsentwurf ausdrücklich noch in Bearbeitung.', 'Gesucht ist die stärkste Schlussfolgerung, die sich aus den Unterlagen ergibt, ohne eine nicht belegte Zahlungsunfähigkeit zu behaupten.'],
    explanation: 'Richtig. Belegt ist zunächst ein negatives ordentliches Ergebnis im noch nicht abgeschlossenen Planungsstand. Die Zahlungsfähigkeit lässt sich daraus nicht ableiten: Dafür braucht es eine aktuelle Liquiditätsplanung mit Fälligkeiten, Ein- und Auszahlungen sowie verfügbaren Kredit- und Kassenmitteln. Die Investitionskredite finanzieren Investitionen und verbessern nicht das ordentliche Ergebnis.'
  },
  {
    id: 'gap', title: 'Die Lücke in Zahlen', scene: '08:26 Uhr · Vorläufige Eckdaten und Kontennachweis',
    task: 'Prüfe die Kontenübersicht und ermittle den Fehlbetrag des ordentlichen Ergebnisses. Die außerordentlichen Erträge sind ausdrücklich nicht in den ordentlichen Erträgen enthalten und dürfen für diese Kennzahl nicht gegengerechnet werden. Gib den Fehlbetrag in Euro ohne Tausendertrennzeichen ein.',
    evidence: [
      'Kontenblatt – Arbeitsstand: Die folgenden Einzelpositionen sind dem ordentlichen Ergebnis zugeordnet.',
      'Zusatzvermerk: Außerordentliche Erträge aus einem einmaligen Vorgang: 900.000 €. Diese Position gehört nicht zum ordentlichen Ergebnis.',
      'Abstimmhinweis: Die Summenzeilen stimmen mit dem Vorbericht überein. Die Gewerbesteuer-Jahresprognose von 9.100.000 € ist in den 18.400.000 € Steuern und ähnlichen Abgaben bereits enthalten.'
    ],
    evidenceTable: {
      title: 'Kontenübersicht zum ordentlichen Ergebnis',
      columns: ['Bereich', 'Position', 'Betrag'],
      rows: [
        ['Ordentliche Erträge', 'Steuern und ähnliche Abgaben', '18.400.000 €'],
        ['Ordentliche Erträge', 'Zuwendungen und allgemeine Umlagen', '10.200.000 €'],
        ['Ordentliche Erträge', 'Leistungsentgelte', '7.800.000 €'],
        ['Ordentliche Erträge', 'Sonstige ordentliche Erträge', '12.200.000 €'],
        ['Summe', 'Ordentliche Erträge', '48.600.000 €'],
        ['Ordentliche Aufwendungen', 'Personalaufwendungen', '23.400.000 €'],
        ['Ordentliche Aufwendungen', 'Sach- und Dienstleistungen', '8.600.000 €'],
        ['Ordentliche Aufwendungen', 'Transferaufwendungen', '16.800.000 €'],
        ['Ordentliche Aufwendungen', 'Bilanzielle Abschreibungen', '3.300.000 €'],
        ['Summe', 'Ordentliche Aufwendungen', '52.100.000 €']
      ]
    },
    type: 'number', answer: '3500000', placeholder: 'Fehlbetrag in Euro',
    hints: ['Bilde zunächst die Summe der vier ordentlichen Ertragspositionen und kontrolliere sie mit der Kontrollsumme.', 'Prüfe anschließend die vier ordentlichen Aufwandspositionen. Die außerordentlichen Erträge gehören nicht in diesen Saldo.', '52.100.000 € minus 48.600.000 €. Nicht die 900.000 € außerordentlichen Erträge abziehen.'],
    explanation: 'Genau: Die vier ordentlichen Ertragspositionen ergeben 48.600.000 €, die vier ordentlichen Aufwandspositionen 52.100.000 €. Daraus folgt ein negatives ordentliches Ergebnis von 3.500.000 €. Die außerordentlichen Erträge von 900.000 € verändern diese Kennzahl nicht. Gerade die Prüfung der Kontenzuordnung verhindert, dass unterschiedliche Ergebnisbestandteile vermischt werden.'
  },
  {
    id: 'separation', title: 'Drei Zahlen, drei Bedeutungen', scene: '08:41 Uhr · Aktennotiz aus dem Finanzdezernat',
    task: 'Ein Mitglied des Verwaltungsvorstands schlägt vor, die drei Werte zu saldieren und nur eine „Netto-Krisenzahl“ zu kommunizieren. Welche fachliche Bewertung der Aktennotiz ist korrekt?',
    evidence: [
      'A · Ordentliches Ergebnis: Fehlbetrag von 3,5 Mio. € im Planungsentwurf.',
      'B · Investitionsfinanzierung: vorgesehene Investitionskreditaufnahme von 6,0 Mio. € für konkrete Investitionsmaßnahmen.',
      'C · Liquidität: ausgewiesener Bestand liquider Mittel von 4,2 Mio. € zum letzten Stichtag; die zwischenzeitlichen Zahlungsströme sind noch nicht vollständig verarbeitet.',
      'Prüfhinweis: Die drei Angaben haben unterschiedliche Bezugsgrößen und Zeitpunkte. Die Liquiditätszahl ist ein Stichtagsbestand, keine Prognose für den gesamten Planungszeitraum.'
    ],
    type: 'choice',
    options: [
      'Die Investitionskreditaufnahme von 6,0 Mio. € ist als ordentlicher Ertrag verbucht und erhöht das Ergebnis um 6,0 Mio. €.',
      'Der Bestand liquider Mittel von 4,2 Mio. € ist im ordentlichen Ergebnis vollständig mit dem Fehlbetrag verrechnet.',
      'Die drei Werte beschreiben unterschiedliche Größen: ordentliches Ergebnis, investitionsbezogene Finanzierung und Liquiditätsbestand zum Stichtag.',
      'Der Fehlbetrag von 3,5 Mio. € und die Kreditaufnahme von 6,0 Mio. € sind zu einem Ergebnisüberschuss von 2,5 Mio. € saldiert.'
    ],
    answer: 'Die drei Werte beschreiben unterschiedliche Größen: ordentliches Ergebnis, investitionsbezogene Finanzierung und Liquiditätsbestand zum Stichtag.',
    hints: ['Achte auf die unterschiedlichen Bezugsgrößen: Jahresergebnis, Finanzierung bestimmter Investitionen und Bestand zu einem Stichtag.', 'Ein Kredit ist kein Ertrag. Ein vorhandener Zahlungsmittelbestand ist auch keine Ertragsposition.', 'Nur die dritte Antwort wahrt die fachliche Trennung und berücksichtigt zudem den unterschiedlichen zeitlichen Bezug.'],
    explanation: 'Richtig. Der Fehlbetrag ist eine Ergebnisgröße des Planungszeitraums. Der Investitionskredit ist eine Finanzierung für Investitionen. Die liquiden Mittel sind ein Bestand zu einem bestimmten Stichtag und sagen ohne aktualisierte Zahlungsplanung wenig über die Zahlungsfähigkeit zu späteren Fälligkeitsterminen aus. Eine Saldierung wäre fachlich irreführend.'
  },
  {
    id: 'briefing', title: 'Der Auftrag für den Krisenstab', scene: '09:05 Uhr · Besprechungsraum 2.14 · Entscheidungsvorlage',
    task: 'Die Bürgermeisterin benötigt bis zum Nachmittag einen belastbaren Prüfauftrag. Welche Vorlage verbindet die richtige Reihenfolge der Analyse mit einer sachgerechten Behandlung der unterschiedlichen Finanzgrößen?',
    evidence: [
      'Bekannt: Negatives ordentliches Ergebnis von 3,5 Mio. € im noch vorläufigen Planungsstand.',
      'Noch offen: Welche Ertrags- und Aufwandsansätze beruhen auf belastbaren Prognosen? Welche Abweichungsrisiken bestehen? Sind die unterjährigen Entwicklungen bereits vollständig eingearbeitet?',
      'Noch offen: Wie entwickelt sich die Liquidität unter Berücksichtigung von Fälligkeiten, Investitionsauszahlungen, Kreditabrufen und zweckgebundenen Mitteln?',
      'Rahmenbedingung: Beschlossene und vertraglich gebundene Verpflichtungen dürfen nicht mit frei disponiblen Planungsansätzen gleichgesetzt werden.'
    ],
    type: 'choice',
    options: [
      'Eine pauschale Kürzung aller freiwilligen Leistungen um zehn Prozent ist als gesicherte Ergebnisverbesserung nachgewiesen.',
      'Die vollständige Streichung der Investitionskredite führt zu einer Einsparung von 6,0 Mio. € im ordentlichen Ergebnis.',
      'Die größten Ertrags- und Aufwandspositionen werden anhand ihrer Annahmen, Bindungen und Risiken plausibilisiert. Parallel wird eine rollierende Liquiditätsplanung erstellt; die Investitionsfinanzierung bleibt separat.',
      'Der stichtagsbezogene Bestand liquider Mittel deckt den Fehlbetrag vollständig und macht eine weitere Ursachenanalyse entbehrlich.'
    ],
    answer: 'Die größten Ertrags- und Aufwandspositionen werden anhand ihrer Annahmen, Bindungen und Risiken plausibilisiert. Parallel wird eine rollierende Liquiditätsplanung erstellt; die Investitionsfinanzierung bleibt separat.',
    hints: ['Eine belastbare Diagnose muss Planungsannahmen und tatsächliche Bindungen auseinanderhalten.', 'Ergebnisprüfung und Liquiditätssteuerung können parallel laufen, sind aber nicht dieselbe Rechnung.', 'Wähle die Option, die Ergebnisprognose, rollierende Zahlungsplanung und Investitionsfinanzierung getrennt behandelt.'],
    explanation: 'Genau. Der Krisenstab sollte zunächst die Ergebnisplanung anhand der größten Positionen, ihrer Annahmen, Risiken und Bindungen plausibilisieren. Gleichzeitig ist eine rollierende Liquiditätsplanung erforderlich, die Fälligkeiten und Investitionszahlungen berücksichtigt. Erst eine solche getrennte und belastbare Bestandsaufnahme schafft eine Grundlage für gezielte Maßnahmen – nicht pauschale Kürzungen oder rechnerische Scheinlösungen.'
  }
];

const chapterTwoPuzzles: Puzzle[] = [
  {
    id: 'tax-forecast', title: 'Die Zahl im Vorbericht', scene: '10:18 Uhr · Fachbereich Steuern und Abgaben · Prognoseblatt 04/12',
    task: 'Die Bürgermeisterin hält die bis September eingegangenen 4,7 Mio. € für den maßgeblichen Jahreswert. Prüfe die Aktenlage: Welche Aussage ist fachlich tragfähig, ohne Plan, Prognose und Zahlungsstand gleichzusetzen?',
    evidence: [
      'Ursprünglicher Haushaltsplan: Gewerbesteuer-Ertragsansatz 12.400.000 € für das gesamte Haushaltsjahr. Die Absenkung auf die aktuelle Prognose wurde bereits im Vorbericht aus Kapitel 1 verarbeitet.',
      'Prognoseblatt der Steuerstelle, Stand 30. September: erwarteter Jahresertrag 9.100.000 €. Die Prognose berücksichtigt bekannte Veranlagungen, Vorauszahlungen, erwartete Erstattungen und die Einschätzung für das vierte Quartal.',
      'Kassenbericht: Bis einschließlich 30. September sind 4.700.000 € eingegangen. Der Bericht bildet Einzahlungen ab und ist kein vollständiger Nachweis des erwarteten Jahresertrags.',
      'Aktenvermerk: Die Prognose ist eine Arbeitsannahme. Noch ausstehende Veranlagungen und mögliche Änderungen bei einzelnen großen Steuerfällen bleiben mit Unsicherheit behaftet.'
    ],
    type: 'choice',
    options: [
      'Der Zahlungseingang von 4.700.000 € bildet den vollständigen Gewerbesteuer-Jahresertrag ab.',
      'Die aktuelle Jahresprognose beträgt 9.100.000 €; der Planvergleichswert beträgt 12.400.000 € und der bisherige Zahlungseingang 4.700.000 €.',
      'Der ursprüngliche Planansatz von 12.400.000 € ist zugleich die verbindliche Jahresprognose und darf unterjährig nicht angepasst werden.',
      'Die Jahresprognose von 9.100.000 € vermindert sich um die bereits eingegangenen 4.700.000 €.'
    ],
    answer: 'Die aktuelle Jahresprognose beträgt 9.100.000 €; der Planvergleichswert beträgt 12.400.000 € und der bisherige Zahlungseingang 4.700.000 €.',
    hints: ['Prüfe zuerst, welche Größe sich auf das ganze Haushaltsjahr bezieht und welche nur den bisherigen Zahlungsfluss abbildet.', 'Die Prognose berücksichtigt laut Aktenvermerk bereits die bekannten Zahlungs- und Veranlagungsinformationen. Die Zahlungseingänge sind daher nicht nochmals abzuziehen.', 'Der Planansatz ist Soll-/Vergleichsgröße, die Jahresprognose die aktuelle Erwartung und der Kassenbericht ein unterjähriger Ist-Zahlungsstand.'],
    explanation: 'Richtig. Die drei Werte beantworten unterschiedliche Fragen: 12,4 Mio. € ist der ursprüngliche Planansatz, 9,1 Mio. € die aktuelle Erwartung für das Gesamtjahr und 4,7 Mio. € der bis Ende September realisierte Zahlungseingang. Wichtig für die durchgehende Fallrechnung: Die 9,1 Mio. € sind bereits in den 48,6 Mio. € ordentlichen Erträgen aus Kapitel 1 enthalten. Die Planabweichung von 3,3 Mio. € wird deshalb nicht ein zweites Mal vom Ausgangsfehlbetrag abgezogen. Die Prognose darf weder durch Addition noch durch erneutes Abziehen bereits berücksichtigter Zahlungen verändert werden. Für eine belastbare Bewertung müssen Ertrags- und Zahlungsinformationen aufeinander abgestimmt werden.'
  },
  {
    id: 'tax-gap', title: 'Die Abweichung sauber überleiten', scene: '10:42 Uhr · Abweichungsanalyse · Kontenblatt GewSt',
    task: 'Ermittle die Abweichung der aktuellen Jahresprognose vom Planansatz. Gib den Fehlbetrag gegenüber dem Ansatz in Euro ohne Tausendertrennzeichen ein. Achte auf das Vorzeichen: Gesucht ist der positive Betrag der Unterschreitung.',
    evidence: [
      'Planansatz Gesamtjahr: 12.400.000 €.',
      'Aktuelle Jahresprognose Gesamtjahr: 9.100.000 €.',
      'Bisherige Einzahlungen bis 30. September: 4.700.000 € – diese Zahl ist für die Differenz zwischen Plan und Jahresprognose nicht einzusetzen.',
      'Prüfvermerk: Die Abweichung beschreibt zunächst eine Prognoseabweichung. Sie ist nicht automatisch eine dauerhafte strukturelle Verschlechterung in gleicher Höhe.'
    ],
    type: 'number', answer: '3300000', placeholder: 'Unterschreitung in Euro',
    hints: ['Nimm ausschließlich die beiden Werte mit Bezug auf das gesamte Haushaltsjahr.', 'Der Planansatz ist die höhere Vergleichsgröße; die Prognose ist der erwartete Jahreswert.', '12.400.000 € minus 9.100.000 €. Der Zahlungseingang von 4.700.000 € bleibt außen vor.'],
    explanation: 'Genau: 12.400.000 € − 9.100.000 € = 3.300.000 €. Die Prognose liegt damit 3,3 Mio. € unter dem Planansatz. Das ist zunächst eine Abweichung gegenüber dem beschlossenen Plan. Ob sie dauerhaft wirkt, muss durch eine Ursachen- und Mehrjahresanalyse geklärt werden.'
  },
  {
    id: 'tax-causes', title: 'Einmaleffekt oder strukturelle Lücke?', scene: '11:06 Uhr · Interne Abweichungsnotiz · Version 2',
    task: 'Die Abweichungsnotiz zerlegt die Unterschreitung in drei Ursachen. Für die mittelfristige Planung soll die Kämmerei wissen, welcher Betrag nach Herausrechnung des ausdrücklich einmaligen Effekts aus den übrigen Ursachen verbleibt. Ermittle diesen Betrag in Euro.',
    evidence: [
      'Überleitung Plan zu Prognose: 12.400.000 € − 9.100.000 € = 3.300.000 € Unterschreitung.',
      'Ursache A – Einmaleffekt: 2.200.000 €. Im Vorjahr war eine außergewöhnliche Nachzahlung eingegangen; sie ist nicht als jährlich wiederkehrender Ertrag belegt.',
      'Ursache B – Wirtschaftliche Entwicklung: 600.000 €. Die Steuerstelle bewertet die aktuelle Bemessungsgrundlage und Vorauszahlungen schwächer als bei der Planaufstellung.',
      'Ursache C – Erstattungen und Herabsetzungen: 500.000 €. Für den Prognosezeitraum werden zusätzliche Minderungen erwartet.',
      'Kontrollhinweis: Die drei Ursachen sind vorläufige Analysewerte und ergeben zusammen die gesamte Planabweichung. Die Zuordnung ist noch anhand der Einzelfälle zu belegen.'
    ],
    type: 'number', answer: '1100000', placeholder: 'Verbleibender Betrag in Euro',
    hints: ['Prüfe zunächst, ob die drei Ursachen zusammen die zuvor berechnete Abweichung ergeben.', 'Für die Frage nach dem verbleibenden Betrag wird nur Ursache A als ausdrücklich einmalig herausgerechnet.', '3.300.000 € Gesamtabweichung minus 2.200.000 € Einmaleffekt. Kontrollrechnung: 600.000 € + 500.000 €.'],
    explanation: 'Richtig: 3.300.000 € − 2.200.000 € = 1.100.000 €. Derselbe Betrag ergibt sich aus 600.000 € wirtschaftlicher Entwicklung plus 500.000 € erwarteten Erstattungen und Herabsetzungen. Die 1,1 Mio. € sind damit der nicht durch den benannten Einmaleffekt erklärte Teil der aktuellen Abweichung. Das ist noch kein Beweis, dass dieser Betrag dauerhaft fortbesteht: Auch die beiden übrigen Ursachen müssen zeitlich, sachlich und anhand der Steuerdaten geprüft werden.'
  },
  {
    id: 'tax-response', title: 'Die Prognose belastbar machen', scene: '11:38 Uhr · Risikovermerk für die Kämmereileitung',
    task: 'Vor der nächsten Haushaltsberatung muss die Kämmerei entscheiden, wie sie mit der Prognose und den offenen Risiken umgeht. Welche Vorlage ist fachlich am belastbarsten und vermeidet sowohl eine Schönrechnung als auch eine vorschnelle Fortschreibung?',
    evidence: [
      'Basisszenario der Steuerstelle: 9.100.000 € Jahresertrag; darin sind bekannte Erstattungen und die aktuelle Einschätzung des vierten Quartals bereits berücksichtigt.',
      'Risikovermerk: Für einen größeren Gewerbesteuerfall ist eine Herabsetzung von bis zu 800.000 € möglich. Der Vorgang ist noch nicht entschieden und im Basisszenario nicht als sicherer Minderertrag angesetzt.',
      'Chancenvermerk: Bei zwei noch offenen Veranlagungen könnten zusammen bis zu 300.000 € zusätzliche Erträge entstehen. Auch diese Beträge sind nicht gesichert.',
      'Historischer Hinweis: Die außergewöhnliche Nachzahlung von 2.200.000 € aus dem Vorjahr ist ein Einmaleffekt und darf nicht ohne sachliche Grundlage als jährlich wiederkehrender Ertrag fortgeschrieben werden.',
      'Auftrag: Die Vorlage soll zwischen belastbarem Basisszenario, bezifferten Chancen und Risiken sowie strukturellen Annahmen für die Folgejahre unterscheiden.'
    ],
    type: 'choice',
    options: [
      'Der Basisertrag beträgt 9.400.000 €, da mögliche Mehrerträge von 300.000 € bereits als sicherer Jahresertrag feststehen.',
      'Der Basisertrag beträgt 8.300.000 €, da der mögliche Minderertrag von 800.000 € vollständig eintreten wird.',
      'Das Basisszenario beträgt 9.100.000 €. Chancen und Risiken werden separat quantifiziert; der Einmaleffekt von 2.200.000 € wird nicht als wiederkehrender Ertrag fortgeschrieben.',
      'Der Planansatz von 12.400.000 € bleibt die einzige Planungsgröße; die aktuelle Prognoseabweichung wird erst nach dem Jahresabschluss berücksichtigt.'
    ],
    answer: 'Das Basisszenario beträgt 9.100.000 €. Chancen und Risiken werden separat quantifiziert; der Einmaleffekt von 2.200.000 € wird nicht als wiederkehrender Ertrag fortgeschrieben.',
    hints: ['Ein möglicher Vorgang ist weder automatisch sicher noch bedeutungslos. Achte darauf, was bereits im Basisszenario enthalten ist.', 'Die 800.000 € und 300.000 € sind ausdrücklich als Risiko beziehungsweise Chance gekennzeichnet, nicht als feststehende Änderungen.', 'Gesucht ist eine transparente Szenariodarstellung: Basisszenario unverändert, Unsicherheiten separat, Einmaleffekt nicht dauerhaft fortschreiben.'],
    explanation: 'Genau. Die aktuelle Prognose von 9,1 Mio. € bleibt das Basisszenario, solange keine belastbaren neuen Erkenntnisse eine Änderung rechtfertigen. Der mögliche Minderertrag von bis zu 800.000 € und die Chance von bis zu 300.000 € sind getrennt als Risiken und Chancen darzustellen. Der Einmaleffekt aus dem Vorjahr darf nicht ohne belastbare Wiederholungsannahme in die Folgejahre übernommen werden. So bleibt sichtbar, was erwartet, was unsicher und was strukturell ist.'
  }
];

const chapterThreePuzzles: Puzzle[] = [
  { id: 'build-forecast', title: 'Was kostet das Projekt wirklich?', scene: '13:10 Uhr · Projektstatus Neubau Stadtteilzentrum', task: 'Der ursprüngliche Kostenrahmen beträgt 8.400.000 €. Bereits gezahlt wurden 3.100.000 €, weitere 5.300.000 € sind aus dem ursprünglichen Auftrag noch vertraglich gebunden. Zusätzlich werden 1.800.000 € Mehrkosten erwartet. Wie hoch ist die aktuelle Gesamtkostenprognose?', evidence: [
      "Beschlossener Kostenrahmen: 8.400.000 €; davon 3.100.000 € bereits gezahlt und 5.300.000 € aus dem Ursprungsauftrag gebunden.",
      "Die beiden Beträge sind Bestandteile desselben Kostenrahmens und dürfen nicht zusätzlich zum Rahmen addiert werden.",
      "Zusätzlich prognostizierte Mehrkosten: 1.800.000 €; noch nicht vollständig beauftragt, aber nach aktuellem Projektbericht voraussichtlich erforderlich."
    ],
    type: 'choice', options: [
      'Die Endkostenprognose beträgt 8.400.000 € und entspricht damit dem ursprünglichen Kostenrahmen.',
      'Die Endkostenprognose beträgt 8.400.000 €, weil bereits gezahlte und noch gebundene Beträge nicht zum Projektaufwand gehören.',
      'Die Endkostenprognose beträgt 10.200.000 € und liegt damit 1.800.000 € über dem ursprünglichen Kostenrahmen.',
      'Der zusätzliche Finanzierungsbedarf beträgt 1.800.000 € und entspricht zugleich den gesamten noch offenen Rechnungen.'
    ], answer: 'Die Endkostenprognose beträgt 10.200.000 € und liegt damit 1.800.000 € über dem ursprünglichen Kostenrahmen.', hints: ['Der ursprüngliche Kostenrahmen umfasst bereits gezahlte und noch gebundene Beträge.', 'Die Mehrkosten kommen zusätzlich zum ursprünglichen Kostenrahmen hinzu.', '8.400.000 € + 1.800.000 € ergibt die aktuelle Gesamtkostenprognose.'], explanation: 'Richtig. Der ursprüngliche Kostenrahmen von 8,4 Mio. € ist durch Zahlungen und vertragliche Bindungen vollständig abgebildet. Die zusätzlichen erwarteten Kosten von 1,8 Mio. € führen zu einer aktuellen Gesamtkostenprognose von 10,2 Mio. €. Bereits gezahlte Beträge dürfen nicht ein zweites Mal addiert werden.' },
  { id: 'build-overrun', title: 'Die Überschreitung beziffern', scene: '13:28 Uhr · Kostenkontrolle', task: 'Die aktuelle Gesamtkostenprognose liegt bei 10.200.000 €, der beschlossene Kostenrahmen bei 8.400.000 €. Wie hoch ist die prognostizierte Überschreitung in Euro?', evidence: [
      "Beschlossener Rahmen: 8.400.000 €; aktuelle Endkostenprognose: 10.200.000 €.",
      "Bereits gezahlt: 3.100.000 €; vertraglich gebunden: 5.300.000 €; erwartete zusätzliche Kosten: 1.800.000 €.",
      "Die Endkostenprognose ist nicht mit dem noch offenen Zahlungsbedarf gleichzusetzen."
    ],
    type: 'number', answer: '1800000', placeholder: 'Betrag in Euro', hints: ['Vergleiche Prognose und ursprünglichen Kostenrahmen.', 'Die Prognose liegt über dem Kostenrahmen.', '10.200.000 € minus 8.400.000 €.'], explanation: 'Genau: 10.200.000 € − 8.400.000 € = 1.800.000 €. Das Projekt wird nach aktuellem Stand 1,8 Mio. € teurer als ursprünglich vorgesehen.' },
  { id: 'build-causes', title: 'Woher kommen die Mehrkosten?', scene: '14:02 Uhr · Nachtrag zum Projektbericht', task: 'Der Projektbericht nennt drei Mehrkostenblöcke: 750.000 € für zusätzliche Arbeiten wegen unerwarteter baulicher Befunde, 450.000 € für Preissteigerungen und 600.000 € für nachträglich beschlossene zusätzliche Ausstattungs- und Flächenwünsche. Wie hoch ist die Summe dieser drei Blöcke?', evidence: [
      "Bauliche Befunde: 750.000 €; nach Fachplanung für eine sichere und funktionsfähige Fertigstellung erforderlich.",
      "Preis- und Vertragsentwicklung: 450.000 €; Anspruchshöhe und Nachweise noch zu prüfen.",
      "Zusätzliche Ausstattung und Flächenwünsche: 600.000 €; laut Auftragsregister noch nicht beauftragt. Die drei Blöcke ergeben zusammen 1.800.000 €."
    ],
    type: 'number', answer: '1800000', placeholder: 'Betrag in Euro', hints: ['Es handelt sich um drei getrennte Kostenursachen.', 'Addiere 750.000 €, 450.000 € und 600.000 €.', 'Die Summe muss mit der zuvor ermittelten Überschreitung abgeglichen werden.'], explanation: 'Richtig: 750.000 € + 450.000 € + 600.000 € = 1.800.000 €. Damit ist die rechnerische Überleitung zur Überschreitung vollständig. Inhaltlich sind die Ursachen dennoch unterschiedlich: bauliche Befunde, Preisentwicklung und zusätzliche Leistungswünsche benötigen jeweils eine eigene Bewertung.' },
  { id: 'build-decision', title: 'Der nächste Beschluss', scene: '14:35 Uhr · Krisensitzung mit dem Gebäudemanagement', task: 'Das Gebäudemanagement möchte weitere Ausstattungswünsche aufnehmen. Gleichzeitig sind die Ursachen der bereits bekannten Mehrkosten noch nicht vollständig geprüft. Welche Empfehlung ist für den Krisenstab am belastbarsten?', evidence: [
      "750.000 € bauliche Befunde: fachlich erforderlich, technische Nachweise sind zu dokumentieren.",
      "450.000 € Preis-/Vertragsanpassungen: möglicher Anspruch, Berechnung und Vertragsgrundlage noch offen.",
      "600.000 € zusätzliche Wünsche: noch nicht beauftragt; ein ungeprüfter Baustopp kann seinerseits Termin- und Vertragsrisiken auslösen."
    ],
    type: 'choice', options: [
      'Alle zusätzlichen Wünsche sind bereits beauftragt und Bestandteil der vertraglich gebundenen Projektkosten.',
      'Das Projekt ist vollständig gestoppt; sämtliche bereits gezahlten Beträge gelten als endgültiger Verlust.',
      'Neue optionale Wünsche sind noch nicht beauftragt. Die Mehrkosten werden nach Ursache und Verbindlichkeit unterschieden und in einer aktualisierten Kosten- und Finanzierungsentscheidung berücksichtigt.',
      'Die Kostenüberschreitung ist erst nach Eingang sämtlicher Rechnungen feststellbar und derzeit nicht zu berücksichtigen.'
    ], answer: 'Neue optionale Wünsche sind noch nicht beauftragt. Die Mehrkosten werden nach Ursache und Verbindlichkeit unterschieden und in einer aktualisierten Kosten- und Finanzierungsentscheidung berücksichtigt.', hints: ['Unterscheide bereits eingegangene Verpflichtungen von neuen optionalen Wünschen.', 'Ein Baustopp ist nicht automatisch wirtschaftlich oder rechtlich sinnvoll.', 'Gesucht ist eine kontrollierte Entscheidung auf Basis einer vollständigen Kosten- und Finanzierungsübersicht.'], explanation: 'Genau. Bereits eingegangene Verpflichtungen, notwendige Zusatzarbeiten und optionale Erweiterungen müssen getrennt betrachtet werden. Erst eine belastbare Prognose mit geklärtem Leistungsumfang und Finanzierungsbedarf ermöglicht eine verantwortliche Entscheidung. Im nächsten Kapitel wird geprüft, welche Fördermittel tatsächlich zur Finanzierung beitragen können.' }
];


const chapterFourPuzzles: Puzzle[] = [
  { id: 'grant-eligibility', title: 'Was ist überhaupt förderfähig?', scene: '09:14 Uhr · Fördermittelakte Stadtteilzentrum', task: 'Der fiktive Förderbescheid-Entwurf nennt förderfähige Kosten von höchstens 3.000.000 € innerhalb des Gesamtprojekts. Die aktuelle Projektprognose beträgt 10.200.000 €. Welche Aussage ist richtig?', evidence: [
      "Gesamte Endkostenprognose: 10.200.000 €.",
      "Grundsätzlich förderfähige Kostenarten laut fiktivem Kostenblatt: 3.400.000 €.",
      "Zusätzliche Programmobergrenze der Bemessungsgrundlage: 3.000.000 €. Die niedrigere Grenze ist maßgeblich."
    ],
    type: 'choice', options: [
      'Die gesamten Projektkosten von 10.200.000 € sind förderfähig, weil sie demselben Bauprojekt zugeordnet sind.',
      'Für die Förderberechnung sind nur die anerkannten Kostenarten bis zur Bemessungsgrenze von 3.000.000 € maßgeblich.',
      'Die Bemessungsgrenze von 3.000.000 € entspricht automatisch dem bewilligten Zuschussbetrag.',
      'Bereits bezahlte Rechnungen sind unabhängig vom Förderbescheid vollständig förderfähig.'
    ], answer: 'Für die Förderberechnung sind nur die anerkannten Kostenarten bis zur Bemessungsgrenze von 3.000.000 € maßgeblich.', hints: ['Gesamtkosten eines Projekts und förderfähige Ausgaben sind nicht dasselbe.', 'Die Akte nennt ausdrücklich eine begrenzte förderfähige Bemessungsgrundlage.', 'Die 3 Mio. € sind die Basis für die Berechnung, nicht bereits die Höhe des Zuschusses.'], explanation: 'Richtig. Die Förderfähigkeit richtet sich nach den Bedingungen des konkreten Programms. Im fiktiven Fall können höchstens 3,0 Mio. € als Bemessungsgrundlage angesetzt werden. Die übrigen Projektkosten werden dadurch nicht automatisch förderfähig.' },
  { id: 'grant-amount', title: 'Den möglichen Zuschuss berechnen', scene: '09:36 Uhr · Förderquoten und Höchstbetrag', task: 'Das Programm sieht einen Zuschuss von 40 % der anerkannten förderfähigen Kosten vor, höchstens jedoch 1.200.000 €. Bei einer Bemessungsgrundlage von 3.000.000 €: Wie hoch wäre der Zuschuss nach dieser Regel?', evidence: [
      "Anerkannte Bemessungsgrundlage: höchstens 3.000.000 €.",
      "Förderquote: 40 %; absoluter Höchstbetrag: 1.200.000 €.",
      "Der rechnerische Betrag darf weder die Förderquote noch den absoluten Höchstbetrag überschreiten."
    ],
    type: 'number', answer: '1200000', placeholder: 'Betrag in Euro', hints: ['Berechne zunächst 40 % von 3.000.000 €.', '40 % entsprechen 0,4.', '3.000.000 € × 0,4 = 1.200.000 €. Prüfe anschließend den Höchstbetrag.'], explanation: 'Genau: 3.000.000 € × 40 % = 1.200.000 €. Der errechnete Betrag entspricht genau dem Höchstbetrag. Ein höherer Zuschuss kann nach den hier vorgegebenen Spielbedingungen nicht angesetzt werden.' },
  { id: 'grant-own-share', title: 'Was bleibt bei der Stadt?', scene: '10:02 Uhr · Finanzierungsübersicht', task: 'Die Gesamtkostenprognose des Stadtteilzentrums beträgt 10.200.000 €. Unter den angenommenen Förderbedingungen könnten 1.200.000 € Zuschuss gewährt werden. Wie hoch wäre der verbleibende Finanzierungsbedarf der Stadt, wenn der Zuschuss vollständig bewilligt und ausgezahlt würde?', evidence: [
      "Endkostenprognose: 10.200.000 €.",
      "Rechnerisch möglicher Zuschuss: 1.200.000 €; der Antrag ist noch nicht bewilligt.",
      "Weitere Eigen- oder Drittmittel sind in dieser vereinfachten Rechnung nicht ausgewiesen; Projektfinanzierungsbedarf ist nicht gleich jährlicher Ergebnisfehlbetrag."
    ],
    type: 'number', answer: '9000000', placeholder: 'Betrag in Euro', hints: ['Der Zuschuss deckt nicht die gesamten Projektkosten.', 'Ziehe den möglichen Zuschuss von den Gesamtkosten ab.', '10.200.000 € − 1.200.000 €.'], explanation: 'Richtig: 10.200.000 € − 1.200.000 € = 9.000.000 €. Selbst bei vollständiger Bewilligung bliebe ein kommunaler Finanzierungsbedarf von 9,0 Mio. €. Die Förderung löst die Kostenüberschreitung also nicht allein.' },
  { id: 'grant-deadline', title: 'Der riskante nächste Schritt', scene: '10:27 Uhr · Vergabevermerk und Förderbedingungen', task: 'Der Fachbereich möchte den nächsten Bauauftrag sofort vergeben. In den fiktiven Förderbedingungen steht: Ein vorzeitiger Maßnahmenbeginn ist grundsätzlich förderschädlich, sofern keine ausdrückliche schriftliche Zustimmung vorliegt. Der Förderantrag ist eingereicht, ein Bewilligungsbescheid liegt aber noch nicht vor. Was sollte die Kämmerei empfehlen?', evidence: [
      "Förderstatus: Antrag eingereicht; noch keine Bewilligung und keine schriftliche Zustimmung zum vorzeitigen Maßnahmenbeginn dokumentiert.",
      "Fiktive Nebenbestimmung: Vorzeitiger Beginn kann ohne vorherige schriftliche Zustimmung zum Förderausschluss führen.",
      "Ein Auftrag ist noch nicht vergeben; eine Verschiebung kann aber Termin- und Folgekosten auslösen."
    ],
    type: 'choice', options: [
      'Der Förderantrag gilt mit seiner Einreichung als Bewilligung und berechtigt zur sofortigen Auftragsvergabe.',
      'Die Auftragsvergabe ist zulässig; die Förderstelle wird nachträglich über den Maßnahmenbeginn informiert.',
      'Eine Vergabe setzt die Prüfung des schriftlichen Bewilligungsstands und seiner Bedingungen voraus. Ein vorzeitiger Maßnahmenbeginn erfordert zuvor eine ausdrückliche schriftliche Zustimmung.',
      'Die Förderung ist bereits verbindlich zugesagt, weil die Förderquote im Antragsentwurf genannt wird.'
    ], answer: 'Eine Vergabe setzt die Prüfung des schriftlichen Bewilligungsstands und seiner Bedingungen voraus. Ein vorzeitiger Maßnahmenbeginn erfordert zuvor eine ausdrückliche schriftliche Zustimmung.', hints: ['Ein Förderantrag ist noch kein Bewilligungsbescheid.', 'Der Text nennt ausdrücklich eine mögliche Förderschädlichkeit des vorzeitigen Beginns.', 'Entscheidend ist eine schriftliche Zustimmung vor dem kritischen Schritt, nicht eine nachträgliche Information.'], explanation: 'Genau. Nach den fiktiven Bedingungen darf die Stadt nicht allein auf den eingereichten Antrag vertrauen. Vor dem Auftrag muss der Bewilligungsstand geprüft werden; ein vorzeitiger Beginn benötigt gegebenenfalls die ausdrücklich schriftliche Zustimmung der Förderstelle. Die konkrete Förderakte und die tatsächlich geltenden Nebenbestimmungen wären im echten Fall maßgeblich.' }
];


const chapterFivePuzzles: Puzzle[] = [
  { id: 'duties-classify', title: 'Was ist wirklich disponibel?', scene: '09:08 Uhr · Übersicht der Fachbereiche', task: 'Die Fachbereiche haben ihre Leistungen mit einer ersten rechtlichen und vertraglichen Einordnung versehen. Welche Position ist in dieser fiktiven Akte ausdrücklich als freiwilliges Angebot ohne individuellen gesetzlichen Leistungsanspruch und ohne längerfristige Bindung gekennzeichnet?', evidence: [
      "Fall A: gesetzlicher Leistungsanspruch bei erfüllten Voraussetzungen.",
      "Fall B: mehrjähriger Wartungsvertrag mit Kündigungsfrist.",
      "Fall C: freiwilliges Stadtteil-Sommerfest ohne individuellen gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag; einzelne Bestellungen sind separat zu prüfen.",
      "Fall D: konkret benannte gesetzliche Verkehrssicherungspflicht."
    ],
    type: 'choice', options: [
      'Die Bearbeitung gesetzlich geregelter Leistungsansprüche bei erfüllten Anspruchsvoraussetzungen ist eine Pflichtaufgabe.',
      'Die Erfüllung einer bereits eingegangenen vertraglichen Verpflichtung ist eine freiwillige, jederzeit beendbare Leistung.',
      'Das jährliche Stadtteil-Sommerfest ohne gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag ist eine freiwillige Leistung.',
      'Die Erfüllung einer konkret benannten gesetzlichen Verkehrssicherungspflicht ist eine freiwillige Leistung.'
    ], answer: 'Das jährliche Stadtteil-Sommerfest ohne gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag ist eine freiwillige Leistung.', hints: ['Die Akte enthält nicht nur die Bezeichnung der Leistung, sondern auch Angaben zu Anspruch und Bindung.', 'Eine gesetzliche Pflicht oder ein bestehender Vertrag ist nicht allein durch einen Sparbeschluss erledigt.', 'Gesucht ist die Position, die ausdrücklich weder einen individuellen gesetzlichen Anspruch noch eine längerfristige vertragliche Bindung hat.'], explanation: 'Richtig. Nach den ausdrücklich vorgegebenen Annahmen dieser fiktiven Akte ist das Sommerfest ein freiwilliges Angebot ohne längerfristige Bindung. Daraus folgt nicht, dass jede Kultur- oder Freizeitaufgabe in jeder Kommune rechtlich gleich einzuordnen wäre. Maßgeblich sind immer die konkreten gesetzlichen, vertraglichen und tatsächlichen Rahmenbedingungen.' },
  { id: 'duties-savings', title: 'Die realistische Einsparung', scene: '09:42 Uhr · Vertrags- und Haushaltsübersicht', task: 'Für das nächste Haushaltsjahr sind beim Sommerfest 260.000 € eingeplant, davon sind bereits 80.000 € vertraglich gebunden. Bei einer freiwilligen Erweiterung des Jugendangebots stehen 420.000 € im Plan, davon sind 120.000 € gebunden. Wenn beide Angebote für das nächste Jahr im noch nicht gebundenen Umfang entfallen, wie hoch ist die rechnerisch mögliche Einsparung?', evidence: [
      "Sommerfest: Planansatz 260.000 €, davon 80.000 € bereits vertraglich gebunden.",
      "Erweiterung Jugendangebot: Planansatz 420.000 €, davon 120.000 € gebunden.",
      "Gesucht ist nur der nicht gebundene Teil; Folgekosten und soziale Auswirkungen sind in der Rechenaufgabe noch nicht berücksichtigt."
    ],
    type: 'number', answer: '480000', placeholder: 'Betrag in Euro', hints: ['Nicht der gesamte Planansatz ist noch frei disponibel.', 'Ziehe bei jedem Angebot zuerst die gebundenen Beträge ab.', 'Sommerfest: 260.000 € − 80.000 €; Jugendangebot: 420.000 € − 120.000 €. Addiere beide Restbeträge.'], explanation: 'Genau: Beim Sommerfest wären 180.000 € und beim erweiterten Jugendangebot 300.000 € noch nicht gebunden. Zusammen ergibt das rechnerisch 480.000 €. Das ist eine mögliche Einsparung unter den Spielannahmen, kein automatischer Beschluss und keine Aussage über die Auswirkungen auf Nutzerinnen und Nutzer.' },
  { id: 'duties-recurring', title: 'Einmalig oder dauerhaft?', scene: '10:16 Uhr · Konsolidierungsübersicht', task: 'Zusätzlich könnte die Stadt einmalig 70.000 € durch den Verzicht auf eine geplante Möblierung sparen. Die Reduzierung der beiden freiwilligen Angebote würde unter den Annahmen des Falls jährlich 480.000 € einsparen. Welche Aussage ist richtig?', evidence: [
      "Einzelne Möblierungsbeschaffung: 70.000 € einmalig; in Folgejahren keine gleichartige Beschaffung eingeplant.",
      "Dauerhafte Reduzierung zweier Angebote: rechnerisch 480.000 € pro Jahr, solange die Entscheidung fortgeführt wird.",
      "Die 480.000 € sind Brutto-Planwerte; Umsetzungs- und Folgekosten sind noch nicht eingerechnet."
    ],
    type: 'choice', options: [
      'Die Möblierung und die Angebotsreduzierung führen in jedem Folgejahr dauerhaft zu einer Entlastung von zusammen 550.000 €.',
      'Die Möblierung bewirkt eine einmalige Entlastung. Die Angebotsreduzierung kann eine jährlich wiederkehrende Entlastung bewirken, solange sie fortgeführt wird.',
      'Die Möblierung ist eine jährlich wiederkehrende Einsparung; die Angebotsreduzierung wirkt ausschließlich einmalig.',
      'Einmalige und wiederkehrende Effekte haben dieselbe zeitliche Wirkung und müssen nicht getrennt ausgewiesen werden.'
    ], answer: 'Die Möblierung bewirkt eine einmalige Entlastung. Die Angebotsreduzierung kann eine jährlich wiederkehrende Entlastung bewirken, solange sie fortgeführt wird.', hints: ['Frage dich, ob die Ausgabe jedes Jahr erneut anfällt.', 'Ein einzelner Beschaffungsverzicht wirkt nicht automatisch in allen Folgejahren.', 'Unterscheide einen einmaligen Beschaffungseffekt von einer dauerhaft veränderten jährlichen Leistung.'], explanation: 'Richtig. Der Verzicht auf eine einzelne Möblierung entlastet nur einmal. Eine dauerhaft reduzierte Leistung kann jährlich wirken, sofern die Entscheidung tatsächlich umgesetzt und beibehalten wird. Für eine belastbare Konsolidierung müssen Einmaleffekte und strukturelle Verbesserungen getrennt ausgewiesen werden.' },
  { id: 'duties-decision', title: 'Kein Kahlschlag per Rundschreiben', scene: '10:48 Uhr · Sitzung des Krisenteams', task: 'Die Kämmereileitung erhält den Vorschlag, alle Fachbereiche pauschal um zehn Prozent zu kürzen. Welche Empfehlung berücksichtigt die Erkenntnisse aus der Akte am besten?', evidence: [
      "Zwei Leistungen sind gesetzlich gebunden; eine Leistung unterliegt einem laufenden Vertrag.",
      "Zwei freiwillige Angebote enthalten bereits teilweise ausgelöste Einzelverpflichtungen.",
      "Nicht quantifiziert: Kündigungs-/Abwicklungskosten, Auswirkungen auf Nutzergruppen und Umsetzungszeitpunkt."
    ],
    type: 'choice', options: [
      'Eine Kürzung aller Produkte ist bereits beschlossen; Rechtsgrundlagen und Vertragsfragen werden erst nach der Umsetzung geprüft.',
      'Rechtsgrundlagen, Anspruchslagen, Verträge, Bindungsfristen und Auswirkungen werden vor einer Entscheidung geprüft. Anschließend werden konkrete Maßnahmen mit einmaligen und dauerhaften Effekten bewertet.',
      'Sämtliche freiwilligen Leistungen werden vollständig eingestellt; Nutzerfolgen und Abwicklungskosten bleiben unberücksichtigt.',
      'Gesetzliche Leistungen werden gekürzt, während freiwillige Angebote unabhängig von ihrer Finanzierung unverändert fortgeführt werden.'
    ], answer: 'Rechtsgrundlagen, Anspruchslagen, Verträge, Bindungsfristen und Auswirkungen werden vor einer Entscheidung geprüft. Anschließend werden konkrete Maßnahmen mit einmaligen und dauerhaften Effekten bewertet.', hints: ['Die Bezeichnung einer Leistung allein entscheidet nicht über ihre rechtliche Änderbarkeit.', 'Bereits eingegangene Bindungen und Folgewirkungen können Einsparungen begrenzen.', 'Gesucht ist eine differenzierte Prüfung vor einer pauschalen Entscheidung.'], explanation: 'Genau. Eine verantwortliche Konsolidierung beginnt mit der konkreten Prüfung der Rechtsgrundlagen, Ansprüche und Bindungen. Danach müssen Wirkungen, soziale Folgen, Umsetzbarkeit und zeitliche Effekte bewertet werden. Pauschale Kürzungssätze ersetzen diese Prüfung nicht.' }
];


const chapterSixPuzzles: Puzzle[] = [
  { id: 'audit-duplicate', title: 'Die verdächtige Zusatzzeile', scene: '08:22 Uhr · Prüfvermerk zur Haushaltsübersicht', task: 'Eine Tabelle weist den ursprünglichen Aufwandsplan von 52.100.000 € aus und addiert folgende Veränderungen: Personalprognose +450.000 €, Energieprognose +300.000 €, zusätzliche Erstattungsaufwendungen +150.000 € sowie offene Bestellungen +400.000 €. Im Hinweis zur letzten Zeile steht: „Die offenen Bestellungen sind bereits im ursprünglichen Planansatz enthalten.“ Welche Zeile darf deshalb nicht nochmals als zusätzliche Veränderung addiert werden?', evidence: [
      "Ursprünglicher Aufwandsplan: 52.100.000 €.",
      "Zusätzliche Prognoseänderungen: Personal +450.000 €, Energie +300.000 €, Erstattungsaufwendungen +150.000 €.",
      "Offene Bestellungen +400.000 € sind laut Kontenabgleich bereits im ursprünglichen Plan enthalten und dürfen nicht erneut addiert werden."
    ],
    type: 'choice', options: [
      'Die Personalprognose weist eine zusätzliche Belastung von 450.000 € aus.',
      'Die Energieprognose weist eine zusätzliche Belastung von 300.000 € aus.',
      'Zusätzliche Erstattungsaufwendungen erhöhen die Aufwandsprognose um 150.000 €.',
      'Offene Bestellungen verursachen eine zusätzliche Belastung von 400.000 €.'
    ], answer: 'Offene Bestellungen verursachen eine zusätzliche Belastung von 400.000 €.', hints: ['Prüfe, ob die Position bereits im ursprünglichen Planansatz steckt.', 'Eine bereits enthaltene Verpflichtung darf nicht ein zweites Mal hinzugerechnet werden.', 'Der Hinweis benennt ausdrücklich die offenen Bestellungen als Bestandteil des Planansatzes.'], explanation: 'Richtig. Die offenen Bestellungen von 400.000 € sind laut Aktenhinweis bereits im ursprünglichen Planansatz enthalten. Werden sie erneut addiert, entsteht eine Doppelzählung. Die übrigen drei Positionen sind in diesem fiktiven Beispiel zusätzliche Prognoseveränderungen.' },
  { id: 'audit-total', title: 'Die korrigierte Summe', scene: '08:47 Uhr · Gegenrechnung der Kämmerei', task: 'Berechne die korrigierte Aufwandsprognose: ursprünglicher Plan 52.100.000 € zuzüglich Personal +450.000 €, Energie +300.000 € und Erstattungsaufwendungen +150.000 €. Die bereits im Plan enthaltenen offenen Bestellungen von 400.000 € werden nicht erneut addiert. Wie hoch ist die korrigierte Summe?', evidence: [
      "Ausgangsplan: 52.100.000 €.",
      "Zusätzliche Veränderungen: Personal +450.000 €, Energie +300.000 €, Erstattungsaufwendungen +150.000 €.",
      "Offene Bestellungen +400.000 € sind bereits im Ausgangsplan enthalten; die korrigierte Summe muss diese Doppelzählung vermeiden."
    ],
    type: 'number', answer: '53000000', placeholder: 'Betrag in Euro', hints: ['Addiere nur die drei zusätzlichen Veränderungen.', '450.000 € + 300.000 € + 150.000 € ergeben zusammen 900.000 €.', '52.100.000 € + 900.000 €.'], explanation: 'Genau: Die zusätzlichen Veränderungen betragen zusammen 900.000 €. 52.100.000 € + 900.000 € = 53.000.000 €. Das ist die korrigierte Aufwandsprognose nach den vorgegebenen Annahmen.' },
  { id: 'audit-error', title: 'Wie stark war der Fehler?', scene: '09:13 Uhr · Abgleich der versandten Fassung', task: 'Die bereits versandte Übersicht wies 53.400.000 € aus. Die korrigierte Prognose beträgt 53.000.000 €. Um welchen Betrag war die versandte Zahl zu hoch?', evidence: [
      "Versandte Aufwandsübersicht: 53.400.000 €.",
      "Nach Prüfung der Kontenabstimmung korrigierte Prognose: 53.000.000 €.",
      "Die Differenz entspricht einer bereits im Ausgangsplan enthaltenen Bestellposition, die in der versandten Auswertung nochmals addiert wurde."
    ],
    type: 'number', answer: '400000', placeholder: 'Betrag in Euro', hints: ['Vergleiche die versandte mit der korrigierten Summe.', 'Die Differenz entspricht der doppelt gezählten Position.', '53.400.000 € minus 53.000.000 €.'], explanation: 'Richtig: Die Abweichung beträgt 400.000 €. Genau dieser Betrag wurde durch die doppelte Berücksichtigung der offenen Bestellungen zu hoch ausgewiesen.' },
  { id: 'audit-response', title: 'Was muss jetzt passieren?', scene: '09:40 Uhr · Rückmeldung an die Verwaltungsleitung', task: 'Die fehlerhafte Übersicht wurde bereits an die Verwaltungsleitung weitergegeben. Welche Reaktion ist am professionellsten und fachlich belastbarsten?', evidence: [
      "Die fehlerhafte Fassung wurde bereits an die Verwaltungsleitung und zwei Fachbereiche verteilt.",
      "Eine weitere Auswertung nutzt dieselbe Datenquelle; die Reichweite des Fehlers ist noch nicht geklärt.",
      "Die Korrektur muss nachvollziehbar sein und betroffene Empfänger erreichen; ein Rechenfehler ist keine Einsparung."
    ],
    type: 'choice', options: [
      'Die fehlerhafte Zahl wurde in der nächsten Version stillschweigend geändert; die ursprünglichen Empfänger wurden nicht informiert.',
      'Die ursprüngliche Datei wurde gelöscht; eine Prüfung weiterer Auswertungen derselben Datenquelle fand nicht statt.',
      'Die Berechnung und Datenherkunft wurden dokumentiert korrigiert, die betroffenen Empfänger informiert und weitere Auswertungen auf dieselbe Doppelzählung geprüft.',
      'Die Differenz von 400.000 € wurde als zusätzliche Einsparung im Haushalt verbucht.'
    ], answer: 'Die Berechnung und Datenherkunft wurden dokumentiert korrigiert, die betroffenen Empfänger informiert und weitere Auswertungen auf dieselbe Doppelzählung geprüft.', hints: ['Der Fehler ist bereits weitergegeben worden und kann Folgeentscheidungen beeinflussen.', 'Eine Korrektur sollte nachvollziehbar und transparent sein.', 'Prüfe neben der Berichtigung auch mögliche Folgeauswertungen, die dieselbe Datenquelle verwenden.'], explanation: 'Genau. Die Korrektur muss nachvollziehbar dokumentiert und an alle relevanten Empfänger kommuniziert werden. Zusätzlich ist zu prüfen, ob dieselbe Datenquelle oder Formel in weiteren Berichten verwendet wurde. Ein Rechenfehler ist keine Einsparung und darf nicht als solche gebucht werden.' }
];


const chapterSevenPuzzles: Puzzle[] = [
  { id: 'politics-oneoff', title: 'Was trägt dauerhaft?', scene: '08:55 Uhr · Rückmeldung aus der Bürgerschaft', task: 'Dem Krisenteam liegen vier Maßnahmen mit modellierten jährlichen Wirkungen und Akzeptanzwerten vor: A Prozessoptimierung 280.000 € jährlich / 8 von 10; B Kürzung eines Bibliothekstages 420.000 € jährlich / 4 von 10; C Neupriorisierung eines Förderbudgets 220.000 € jährlich / 7 von 10; D Verschiebung einer einmaligen Gerätebeschaffung 150.000 € einmalig / 9 von 10. Welche Maßnahme darf nicht als wiederkehrende jährliche Einsparung angesetzt werden?', evidence: [
      "A Prozessoptimierung: 280.000 € jährlich; modellierte Akzeptanz 8/10.",
      "B Kürzung eines Bibliothekstages: 420.000 € jährlich; Akzeptanz 4/10. C Neupriorisierung Förderbudget: 220.000 € jährlich; Akzeptanz 7/10.",
      "D Verschiebung einer einzelnen Gerätebeschaffung: 150.000 € einmalig; Akzeptanz 9/10. Alle Akzeptanzwerte sind fiktive Modellannahmen."
    ],
    type: 'choice', options: [
      'Maßnahme A ist die Prozessoptimierung mit einer jährlichen finanziellen Wirkung.',
      'Maßnahme B ist die Kürzung eines Bibliothekstages mit einer jährlichen finanziellen Wirkung.',
      'Maßnahme C ist die Neupriorisierung eines Förderbudgets mit einer jährlichen finanziellen Wirkung.',
      'Maßnahme D ist die Verschiebung einer einmaligen Gerätebeschaffung und damit kein jährlich wiederkehrender Einsparungseffekt.'
    ], answer: 'Maßnahme D ist die Verschiebung einer einmaligen Gerätebeschaffung und damit kein jährlich wiederkehrender Einsparungseffekt.', hints: ['Achte nicht nur auf den Betrag, sondern auf die zeitliche Wirkung.', 'Drei Maßnahmen sind ausdrücklich jährlich beziffert.', 'Die Gerätebeschaffung ist eine einmalige Ausgabe und ihre Verschiebung ist deshalb keine jährliche Dauereinsparung.'], explanation: 'Richtig. Die verschobene Gerätebeschaffung entlastet einmalig um 150.000 €. Sie kann nicht Jahr für Jahr als strukturelle Einsparung fortgeschrieben werden. Die Akzeptanzwerte sind im Fall modellierte Einschätzungen und keine echte Bürgerbefragung.' },
  { id: 'politics-package', title: 'Das tragfähige Maßnahmenpaket', scene: '09:24 Uhr · Entscheidungsmatrix', task: 'Der Stadtrat hat für ein erstes Paket zwei Bedingungen formuliert: mindestens 500.000 € wiederkehrende jährliche Entlastung und eine durchschnittliche Akzeptanz von mindestens 7,5 von 10. Welche Kombination erfüllt beide Bedingungen? Die Werte A bis D stehen in der vorigen Akte.', evidence: [
      "Zielvorgabe: mindestens 500.000 € wiederkehrende jährliche Entlastung.",
      "Zusatzbedingung: durchschnittliche modellierte Akzeptanz mindestens 7,5 von 10.",
      "A: 280.000 €/8; B: 420.000 €/4; C: 220.000 €/7; D: 150.000 € einmalig/9. D zählt nicht zur jährlichen Zielgröße."
    ],
    type: 'choice', options: [
      'Die Kombination A und B umfasst Prozessoptimierung sowie die Kürzung eines Bibliothekstages.',
      'Die Kombination A und C umfasst Prozessoptimierung sowie die Neupriorisierung eines Förderbudgets.',
      'Die Kombination B und C umfasst die Kürzung eines Bibliothekstages sowie die Neupriorisierung eines Förderbudgets.',
      'Die Kombination A und D umfasst Prozessoptimierung sowie die Verschiebung einer einmaligen Gerätebeschaffung.'
    ], answer: 'Die Kombination A und C umfasst Prozessoptimierung sowie die Neupriorisierung eines Förderbudgets.', hints: ['Die einmalige Maßnahme D zählt nicht zur jährlichen Zielgröße.', 'Prüfe für jede Kombination sowohl die Summe der jährlichen Einsparungen als auch den Mittelwert der Akzeptanzwerte.', 'A + C ergibt 280.000 € + 220.000 € und einen Akzeptanzmittelwert aus 8 und 7.'], explanation: 'Genau. A + C erreicht 500.000 € jährlich. Die durchschnittliche Akzeptanz beträgt (8 + 7) ÷ 2 = 7,5. A + B und B + C erreichen zwar höhere Einsparungen, unterschreiten aber die vorgegebene Akzeptanzschwelle. D ist nur einmalig und darf nicht als jährlicher Beitrag gezählt werden.' },
  { id: 'politics-total', title: 'Die Wirkung beziffern', scene: '09:46 Uhr · Vorlage für den Finanzausschuss', task: 'Das ausgewählte Paket A + C umfasst 280.000 € und 220.000 € wiederkehrende jährliche Einsparungen. Wie hoch ist die gesamte jährliche Entlastung in Euro?', evidence: [
      "Ausgewähltes Paket: A Prozessoptimierung 280.000 € jährlich und C Neupriorisierung Förderbudget 220.000 € jährlich.",
      "Die Werte sind Brutto-Modellannahmen und noch keine nachgewiesenen Ist-Einsparungen.",
      "Die spätere Wirkung hängt von Beschluss, Umsetzung, Personal- und Sachkosten sowie dem Realisierungszeitpunkt ab."
    ],
    type: 'number', answer: '500000', placeholder: 'Betrag in Euro', hints: ['Beide ausgewählten Maßnahmen sind jährlich angesetzt.', 'Addiere 280.000 € und 220.000 €.', 'Die Summe ist zugleich die Mindestschwelle des Stadtrats.'], explanation: 'Richtig: 280.000 € + 220.000 € = 500.000 € jährliche Entlastung. Die Rechnung ist nur so belastbar wie die zugrunde liegenden Umsetzungsannahmen; die tatsächliche Wirkung muss später kontrolliert werden.' },
  { id: 'politics-presentation', title: 'Mehr als eine Zahl', scene: '10:12 Uhr · Vorbereitung der öffentlichen Beratung', task: 'Das Paket erfüllt die modellierten Finanz- und Akzeptanzschwellen. Wie sollte es der Öffentlichkeit und den politischen Gremien vorgestellt werden?', evidence: [
      "Die Entscheidungsmatrix enthält modellierte Akzeptanzwerte, keine repräsentative Bürgerbefragung.",
      "Die Maßnahmen betreffen unterschiedliche Leistungen und Nutzergruppen.",
      "Die Vorlage soll finanzielle Wirkung, Annahmen, Unsicherheiten und Rückmeldungen sowie spätere Wirkungskontrolle sichtbar machen."
    ],
    type: 'choice', options: [
      'Die Vorlage enthält ausschließlich die Einsparsumme; Auswirkungen auf Angebote und Nutzergruppen sind nicht dokumentiert.',
      'Die modellierten Akzeptanzwerte werden als repräsentative Bürgerumfrage ausgewiesen, obwohl keine Befragung stattgefunden hat.',
      'Die Vorlage weist Finanzwirkung, betroffene Leistungen, Annahmen und Unsicherheiten aus, dokumentiert die Beteiligung Betroffener und sieht eine Wirkungskontrolle nach Umsetzung vor.',
      'Das Maßnahmenpaket wird als alternativlos dargestellt; Rückmeldungen von Betroffenen sind ausgeschlossen.'
    ], answer: 'Die Vorlage weist Finanzwirkung, betroffene Leistungen, Annahmen und Unsicherheiten aus, dokumentiert die Beteiligung Betroffener und sieht eine Wirkungskontrolle nach Umsetzung vor.', hints: ['Ein Modellwert ist keine echte Befragung.', 'Transparenz über Auswirkungen und Unsicherheiten gehört zu einer nachvollziehbaren Entscheidung.', 'Die richtige Option verbindet Zahlen, Betroffenenperspektive und spätere Wirkungskontrolle.'], explanation: 'Genau. Die Entscheidungsmatrix ist ein Hilfsmittel, keine politische Legitimation und keine repräsentative Befragung. Eine belastbare Vorlage benennt die finanzielle Wirkung, die betroffenen Leistungen, Annahmen und Unsicherheiten, ermöglicht Rückmeldungen und sieht eine spätere Erfolgskontrolle vor.' }
];


const chapterEightPuzzles: Puzzle[] = [
  { id: 'plan-classify', title: 'Was gehört in den Rettungsplan?', scene: '08:30 Uhr · Konsolidierungswerkstatt', task: 'Das Team sammelt fünf bereits untersuchte Werte: 480.000 € mögliche jährliche Einsparung aus noch nicht gebundenen freiwilligen Angeboten; 500.000 € mögliche jährliche Einsparung aus dem Paket A + C; 3.300.000 € Gewerbesteuerabweichung gegenüber dem Plan; 1.200.000 € möglicher projektbezogener Förderzuschuss; 1.800.000 € prognostizierte Mehrkosten des Bauprojekts. Welche beiden Beträge sind in diesem Fall als wiederkehrende jährliche Verbesserungen des laufenden Ergebnisses vorgesehen?', evidence: [
      "480.000 €: möglicher jährlicher Spielraum aus noch nicht gebundenen freiwilligen Angeboten.",
      "500.000 €: modellierte jährliche Wirkung des Pakets A + C.",
      "3.300.000 €: Gewerbesteuer-Prognoseabweichung; 1.200.000 €: möglicher projektbezogener Zuschuss; 1.800.000 €: Bauprojektmehrkosten."
    ],
    type: 'choice', options: [
      'Die Beträge von 480.000 € und 500.000 € beschreiben zwei mögliche wiederkehrende jährliche Verbesserungen.',
      'Die Beträge von 3.300.000 € und 1.200.000 € beschreiben zwei wiederkehrende jährliche Verbesserungen.',
      'Die Beträge von 1.200.000 € und 1.800.000 € beschreiben zwei wiederkehrende jährliche Verbesserungen.',
      'Alle fünf Beträge sind jährliche Einsparungen, weil sie im Zusammenhang mit dem Haushalt stehen.'
    ], answer: 'Die Beträge von 480.000 € und 500.000 € beschreiben zwei mögliche wiederkehrende jährliche Verbesserungen.', hints: ['Nicht jeder Betrag, der den Haushalt beeinflusst, ist eine Einsparung.', 'Eine Planabweichung ist nicht automatisch eine neue Maßnahme; ein Projektzuschuss betrifft die Projektfinanzierung.', 'Die beiden jährlichen Einsparungsansätze stammen aus Kapitel 5 und Kapitel 7.'], explanation: 'Richtig. Die 480.000 € und 500.000 € sind in den vorigen Kapiteln als mögliche wiederkehrende Einsparungen erarbeitet worden. Die Gewerbesteuerabweichung beschreibt eine bereits erkannte Prognoseverschlechterung, der Zuschuss ist projektbezogen und die Mehrkosten betreffen das Investitionsprojekt. Diese Größen dürfen nicht als gleichartige jährliche Einsparungen addiert werden.' },
  { id: 'plan-total', title: 'Die jährliche Wirkung', scene: '09:02 Uhr · Konsolidierungsübersicht', task: 'Wenn beide Maßnahmenpakete umgesetzt werden, wie hoch ist ihre gemeinsame wiederkehrende jährliche Entlastung? Gib den Betrag in Euro ein.', evidence: [
      "Maßnahmenpaket Kapitel 5: 480.000 € jährlich, noch von Prüfung und Umsetzung abhängig.",
      "Maßnahmenpaket Kapitel 7: 500.000 € jährlich, modellierte Wirkung A + C.",
      "Beide Beträge sind Potenziale, keine bereits realisierten Einsparungen."
    ],
    type: 'number', answer: '980000', placeholder: 'Betrag in Euro', hints: ['Addiere nur die beiden als jährlich wiederkehrend ausgewiesenen Einsparungsansätze.', '480.000 € plus 500.000 €.', 'Die Summe beträgt 980.000 €.'], explanation: 'Genau: 480.000 € + 500.000 € = 980.000 € jährliche Entlastung. Das ist ein mögliches Maßnahmenvolumen unter den bisherigen Spielannahmen, kein bereits realisierter Haushaltsverbesserungsbetrag.' },
  { id: 'plan-residual', title: 'Die Lücke bleibt sichtbar', scene: '09:25 Uhr · Abgleich mit dem Ausgangsfehlbetrag', task: 'Aus Kapitel 1 ist ein vorläufiger ordentlicher Fehlbetrag von 3.500.000 € bekannt. Unterstellt, die beiden Maßnahmenpakete verbessern das laufende Ergebnis tatsächlich um 980.000 € pro Jahr: Wie hoch wäre der rechnerisch verbleibende Fehlbetrag?', evidence: [
      "Ausgangsfehlbetrag ordentliches Ergebnis: 3.500.000 €.",
      "Mögliche jährliche Entlastung aus Kapitel 5: 480.000 €; aus Kapitel 7: 500.000 €.",
      "Die Rechnung unterstellt die vollständige Wirkung beider Maßnahmen; Umsetzungszeitpunkte und Risiken sind hier nicht abgebildet."
    ],
    type: 'number', answer: '2520000', placeholder: 'Betrag in Euro', hints: ['Ziehe die mögliche jährliche Entlastung vom Ausgangsfehlbetrag ab.', '3.500.000 € minus 980.000 €.', 'Es verbleiben 2.520.000 €.'], explanation: 'Richtig: 3.500.000 € − 980.000 € = 2.520.000 €. Das Maßnahmenpaket schließt die Lücke noch nicht. Der verbleibende Betrag muss offen ausgewiesen und weiter untersucht werden; ein rechnerischer Zwischenstand darf nicht als ausgeglichener Haushalt dargestellt werden.' },
  { id: 'plan-decision', title: 'Ein ehrlicher Rettungsplan', scene: '10:03 Uhr · Entwurf für die Verwaltungsleitung', task: 'Die Bürgermeisterin möchte den Entwurf als „Haushalt ausgeglichen“ bezeichnen, weil bereits 980.000 € an möglichen Einsparungen identifiziert wurden. Welche Empfehlung ist richtig?', evidence: [
      "Identifiziertes mögliches Maßnahmenvolumen: 980.000 € jährlich.",
      "Rechnerischer Restfehlbetrag nach voller Wirkung: 2.520.000 €.",
      "Fördermittel sind projektbezogen; eine Gewerbesteuerabweichung ist keine neue Einsparung. Potenziale sind nicht gleich Beschluss oder Ist-Wirkung."
    ],
    type: 'choice', options: [
      'Der Haushalt ist ausgeglichen; der verbleibende Fehlbetrag von 2.520.000 € ist in der Vorlage nicht ausgewiesen.',
      'Die Maßnahmen sind vollständig beschlossen und realisiert; ihre Wirkung ist bereits im Jahresabschluss nachgewiesen.',
      'Das Maßnahmenpotenzial von 980.000 € ist als mögliches jährliches Volumen gekennzeichnet. Umsetzungsbedingungen und Risiken sind ausgewiesen; der verbleibende Fehlbetrag beträgt 2.520.000 €.',
      'Der projektbezogene Förderzuschuss ist als jährliche Einsparung verbucht und schließt die verbleibende Ergebnislücke.'
    ], answer: 'Das Maßnahmenpotenzial von 980.000 € ist als mögliches jährliches Volumen gekennzeichnet. Umsetzungsbedingungen und Risiken sind ausgewiesen; der verbleibende Fehlbetrag beträgt 2.520.000 €.', hints: ['Ein identifiziertes Potenzial ist noch keine beschlossene oder realisierte Maßnahme.', 'Ein projektbezogener Zuschuss ist keine wiederkehrende Verbesserung des laufenden Ergebnisses.', 'Ein belastbarer Rettungsplan macht sowohl die Wirkung als auch die verbleibende Lücke transparent.'], explanation: 'Genau. Ein seriöser Plan unterscheidet Potenziale, Beschlüsse und tatsächlich realisierte Wirkungen. Die verbleibende Lücke von 2,52 Mio. € bleibt sichtbar. Kapitel 9 wird deshalb die Vorgeschichte untersuchen und nach strukturellen Ursachen suchen, die bislang noch nicht erklärt sind.' }
];


const chapterNinePuzzles: Puzzle[] = [
  { id: 'archive-timeline', title: 'Die Chronologie der Krise', scene: '08:40 Uhr · Stadtarchiv, Akte „Haushalt 2020–2024“', task: 'Drei Aktenvermerke liegen vor: (1) 2020 wurde ein erweitertes Leistungsangebot mit laufenden Folgekosten beschlossen, ohne dauerhafte Gegenfinanzierung zu benennen. (2) 2021 ging eine einmalige Gewerbesteuernachzahlung von 2.200.000 € ein. (3) 2022 wurde diese Einnahme in der mittelfristigen Planung weitergeführt, obwohl ein Vermerk sie als Einmaleffekt kennzeichnete. Welche Reihenfolge bildet den Ablauf richtig ab?', evidence: [
      "2020: Erweiterung eines kommunalen Leistungsangebots; laufende Folgekosten ohne benannte dauerhafte Gegenfinanzierung.",
      "2021: einmalige Gewerbesteuernachzahlung von 2.200.000 €.",
      "2022: Fortschreibung des Betrags in der mittelfristigen Planung trotz Aktenvermerk „Einmaleffekt“."
    ],
    type: 'choice', options: [
      'Die zeitliche Reihenfolge lautet: Einmaleffekt 2021, Angebotserweiterung 2020, Fortschreibung 2022.',
      'Die zeitliche Reihenfolge lautet: Angebotserweiterung 2020, Einmaleffekt 2021, Fortschreibung 2022.',
      'Die zeitliche Reihenfolge lautet: Fortschreibung 2022, Einmaleffekt 2021, Angebotserweiterung 2020.',
      'Die zeitliche Reihenfolge lautet: Angebotserweiterung 2020, Fortschreibung 2022, Einmaleffekt 2021.'
    ], answer: 'Die zeitliche Reihenfolge lautet: Angebotserweiterung 2020, Einmaleffekt 2021, Fortschreibung 2022.', hints: ['Achte auf die Jahreszahlen in den drei Vermerken.', 'Der laufende Aufwand entstand vor der einmaligen Einnahme.', 'Die Fortschreibung in der Planung erfolgte erst nach dem Eingang der Nachzahlung.'], explanation: 'Richtig. Zuerst wurden 2020 laufende Folgekosten ausgelöst. 2021 kam eine einmalige Gewerbesteuernachzahlung hinzu. 2022 wurde diese Einnahme trotz des Hinweises auf ihren Einmalcharakter weitergeführt. Die zeitliche Abfolge macht den strukturellen Fehler sichtbar.' },
  { id: 'archive-cause', title: 'Der Denkfehler im Haushalt', scene: '09:06 Uhr · Randnotiz aus der Kämmerei', task: 'Die Akte zeigt: Eine einmalige Gewerbesteuernachzahlung wurde zur Finanzierung eines dauerhaft erweiterten Leistungsangebots herangezogen und später in der Planung wie eine wiederkehrende Einnahme behandelt. Welcher strukturelle Fehler liegt darin?', evidence: [
      "Die Leistungserweiterung erzeugt jährlich wiederkehrende Kosten.",
      "Die Gewerbesteuernachzahlung von 2.200.000 € ging nur einmal ein.",
      "Der Aktenvermerk kennzeichnete die Zahlung ausdrücklich als Einmaleffekt; in der Folgeplanung wurde sie dennoch fortgeschrieben."
    ],
    type: 'choice', options: [
      'Eine einmalige Einnahme wurde zur dauerhaften Finanzierung laufender Ausgaben verwendet.',
      'Die einmalige Einnahme durfte grundsätzlich nicht im Haushalt gebucht werden.',
      'Jede Gewerbesteuernachzahlung ist zwingend ausschließlich für Investitionen zu verwenden.',
      'Ein dauerhaftes Leistungsangebot darf grundsätzlich nicht aus Steuereinnahmen finanziert werden.'
    ], answer: 'Eine einmalige Einnahme wurde zur dauerhaften Finanzierung laufender Ausgaben verwendet.', hints: ['Vergleiche die Laufzeit der Einnahme mit der Laufzeit der Ausgabe.', 'Die Nachzahlung fiel nur einmal an; die zusätzlichen Leistungen verursachen jedes Jahr Kosten.', 'Das Problem ist die fehlende dauerhafte Deckung eines wiederkehrenden Aufwands.'], explanation: 'Genau. Ein einmaliger Ertrag kann eine dauerhaft wiederkehrende Ausgabe nicht verlässlich finanzieren. Wird er in späteren Planungen als dauerhaft verfügbar behandelt, entsteht eine strukturelle Lücke, sobald die Einnahme nicht erneut anfällt. Die Einnahme war nicht automatisch falsch gebucht; problematisch war die Annahme ihrer Wiederholbarkeit als Finanzierungsgrundlage.' },
  { id: 'archive-cost', title: 'Die Folgekosten beziffern', scene: '09:31 Uhr · Betriebskostenblatt des erweiterten Angebots', task: 'Das erweiterte Angebot verursacht jährlich 350.000 € Personalaufwand, 250.000 € Gebäudebetrieb und 100.000 € laufende Unterhaltung. Wie hoch sind die jährlichen Folgekosten insgesamt?', evidence: [
      "Personalaufwand jährlich: 350.000 €.",
      "Gebäudebetrieb jährlich: 250.000 €.",
      "Laufende Unterhaltung jährlich: 100.000 €. Alle drei Positionen fallen jedes Jahr an."
    ],
    type: 'number', answer: '700000', placeholder: 'Betrag in Euro', hints: ['Alle drei Positionen fallen jedes Jahr an.', 'Addiere Personal, Gebäudebetrieb und Unterhaltung.', '350.000 € + 250.000 € + 100.000 €.'], explanation: 'Richtig: 350.000 € + 250.000 € + 100.000 € = 700.000 € pro Jahr. Damit wird deutlich, dass die Entscheidung aus 2020 jedes Jahr einen dauerhaften Finanzierungsbedarf ausgelöst hat.' },
  { id: 'archive-remedy', title: 'Die Lehre für die Zukunft', scene: '10:04 Uhr · Abschlussgespräch im Stadtarchiv', task: 'Die Bürgermeisterin fragt, wie ein solcher Fehler künftig vermieden werden kann. Welche Vorgehensweise ist am tragfähigsten?', evidence: [
      "Die historische Fehlannahme betraf die Wiederholbarkeit eines einmaligen Ertrags.",
      "Das Leistungsangebot verursacht laufende Personal-, Betriebs- und Unterhaltungskosten.",
      "Die mittelfristige Planung soll Einmal- und Dauereffekte trennen und Finanzierungsannahmen regelmäßig aktualisieren."
    ],
    type: 'choice', options: [
      'Einmalige Steuermehrerträge werden dauerhaft in die Ertragsplanung übernommen, sobald sie einmal eingegangen sind.',
      'Bei neuen laufenden Angeboten werden ausschließlich die Kosten des ersten Jahres berücksichtigt.',
      'Einmalige und wiederkehrende Erträge werden getrennt geplant. Dauerhafte Ausgaben erhalten eine belastbare wiederkehrende Finanzierungsgrundlage; mehrjährige Risiken werden regelmäßig aktualisiert.',
      'Die mittelfristige Planung wird wegen der Unsicherheit von Prognosen vollständig eingestellt.'
    ], answer: 'Einmalige und wiederkehrende Erträge werden getrennt geplant. Dauerhafte Ausgaben erhalten eine belastbare wiederkehrende Finanzierungsgrundlage; mehrjährige Risiken werden regelmäßig aktualisiert.', hints: ['Die Ursache war eine falsche Annahme über die Wiederholbarkeit einer Einnahme.', 'Laufende Angebote benötigen eine Finanzierung, die auch in Folgejahren trägt.', 'Gesucht ist eine Regel für Planung, Folgekosten und regelmäßige Aktualisierung.'], explanation: 'Genau. Die zentrale Lehre ist eine belastbare mehrjährige Betrachtung: Einmalige Effekte werden als solche ausgewiesen, dauerhafte Ausgaben erhalten eine wiederkehrende Finanzierungsgrundlage und Annahmen werden regelmäßig überprüft. Damit kann das Krisenteam in Kapitel 10 die Geschichte der Krise und den Rettungsplan nachvollziehbar darstellen.' }
];


const chapterTenEndings: EndingOption[] = [
  { id: 'honest-reset', label: 'Der ehrliche Neustart: Die verbleibende Lücke offen benennen, Maßnahmen stufenweise umsetzen und die Wirkung regelmäßig kontrollieren.', title: 'Der ehrliche Neustart', explanation: 'Ihr habt euch für Transparenz und einen belastbaren Weg entschieden. Die verbleibende Lücke wird nicht schöngerechnet. Die Verwaltung legt einen Stufenplan vor, klärt weitere strukturelle Maßnahmen und berichtet regelmäßig über die tatsächliche Wirkung. Das ist kein sofortiger Triumph, aber eine tragfähige Grundlage für Vertrauen.', summary: 'Die Stadt steht weiterhin vor schwierigen Entscheidungen. Doch erstmals sind Ursachen, Risiken und offene Beträge klar benannt. Das Krisenteam hat einen überprüfbaren Weg eröffnet und das Vertrauen in die Kämmerei gestärkt.' },
  { id: 'short-term', label: 'Der schnelle Kompromiss: Vor allem einmalige Entlastungen und Verschiebungen nutzen, um kurzfristig Zeit zu gewinnen.', title: 'Der schnelle Kompromiss', explanation: 'Ihr gewinnt kurzfristig Luft, indem ihr einmalige Effekte und Verschiebungen nutzt. Das verschafft Zeit, löst aber die strukturelle Lücke nicht. Der Plan enthält deshalb ein hohes Risiko, dass dieselben Probleme im Folgejahr zurückkehren. Die Verwaltung muss bald nachsteuern.', summary: 'Die Sitzung endet ohne offenen Konflikt. Einige kurzfristige Maßnahmen verschaffen der Stadt Zeit, aber die wiederkehrenden Probleme bleiben bestehen. Das Krisenteam hat eine Atempause erreicht – noch keine dauerhafte Rettung.' },
  { id: 'paper-balance', label: 'Der Schönwetterhaushalt: Fördermittel, Investitionswerte und Einsparpotenziale großzügig zusammenrechnen und die Lücke als geschlossen darstellen.', title: 'Der Schönwetterhaushalt', explanation: 'Die Rechnung wirkt auf dem Papier überzeugend, vermischt aber unterschiedliche finanzwirtschaftliche Größen und stellt Potenziale als sichere Wirkungen dar. Bei der späteren Prüfung fällt die Darstellung auseinander. Die Stadt muss korrigieren und verliert Vertrauen. Die Entscheidung zeigt, warum Transparenz und saubere Abgrenzung unverzichtbar sind.', summary: 'Der Haushalt sieht zunächst gerettet aus. Doch die vermischten Zahlen halten einer Prüfung nicht stand. Die Korrektur wird öffentlich und beschädigt das Vertrauen. Die Stadt muss die Konsolidierung neu aufsetzen.' }
];
const chapterTenPuzzles: Puzzle[] = [
  { id: 'final-dossier', title: 'Die vollständige Lage', scene: '08:30 Uhr · Sitzungsvorlage für den Rat', task: 'Die Abschlussvorlage fasst die bisherigen Erkenntnisse zusammen. Welche Aussage ist fachlich korrekt?', evidence: [
      "Ausgangsfehlbetrag ordentliches Ergebnis: 3.500.000 €.",
      "Gewerbesteuerprognoseabweichung: 3.300.000 € gegenüber dem ursprünglichen Plan; die aktualisierte Prognose ist bereits in den 48.600.000 € ordentlichen Erträgen aus Kapitel 1 enthalten und darf nicht erneut abgezogen werden.",
      "Bauprojektmehrkosten: 1.800.000 €; möglicher Zuschuss: 1.200.000 €; Maßnahmenpotenzial: 980.000 € jährlich, noch nicht vollständig umgesetzt."
    ],
    type: 'choice', options: [
      'Die Gewerbesteuerabweichung von 3,3 Mio. €, die Bauprojektmehrkosten von 1,8 Mio. € und der Förderzuschuss von 1,2 Mio. € sind drei zusätzliche jährliche Einsparungen.',
      'Der ursprüngliche Fehlbetrag beträgt 3,5 Mio. €. Die Gewerbesteuerabweichung ist Teil der Ertragslage; Bauprojektmehrkosten und Förderzuschuss betreffen andere finanzwirtschaftliche Sachverhalte.',
      'Das Maßnahmenpotenzial von 980.000 € ist bereits realisiert und gleicht den ursprünglichen Fehlbetrag vollständig aus.',
      'Der Liquiditätsbestand von 4,2 Mio. € belegt, dass kein Haushaltsproblem besteht.'
    ], answer: 'Der ursprüngliche Fehlbetrag beträgt 3,5 Mio. €. Die Gewerbesteuerabweichung ist Teil der Ertragslage; Bauprojektmehrkosten und Förderzuschuss betreffen andere finanzwirtschaftliche Sachverhalte.', hints: ['Rufe die Unterscheidung zwischen Ergebnis, Liquidität und Investitionsfinanzierung aus Kapitel 1 ab.', 'Die Gewerbesteuerabweichung erklärt einen Teil der Ertragslage; sie ist nicht zusätzlich zum ursprünglichen Fehlbetrag zu addieren.', 'Die Bauprojektmehrkosten und der mögliche Zuschuss sind keine wiederkehrenden jährlichen Einsparungen des laufenden Ergebnisses.'], explanation: 'Richtig. Der Ausgangsfehlbetrag bleibt die zentrale Ergebnisgröße. Die Gewerbesteuerabweichung ist ein Teil der Erklärung für die Ertragsentwicklung; Investitionsmehrkosten und ein möglicher Förderzuschuss gehören in eine getrennte Projekt- und Finanzierungsbetrachtung. Die 980.000 € sind ein mögliches Maßnahmenvolumen, keine bereits realisierte Wirkung.' },
  { id: 'final-status', title: 'Potenzial ist noch kein Ergebnis', scene: '09:02 Uhr · Letzter Zahlenabgleich', task: 'Das Krisenteam hat 980.000 € mögliche jährliche Verbesserungen identifiziert. Was muss in der Abschlussvorlage zusätzlich deutlich gemacht werden?', evidence: [
      "Maßnahmenpotenzial: 980.000 € jährlich.",
      "Die vier Statusstufen sind zu unterscheiden: identifiziertes Potenzial, politischer Beschluss, Umsetzungsbeginn und tatsächlich erreichte Wirkung.",
      "Auch beschlossene Maßnahmen können verspätet, teilweise oder mit abweichender Netto-Wirkung umgesetzt werden."
    ],
    type: 'choice', options: [
      'Die Maßnahmen sind vollständig beschlossen und umgesetzt; die geplante Wirkung ist bereits realisiert.',
      'Die Maßnahmen stellen zunächst Potenziale dar. Beschluss, Umsetzungsbeginn und tatsächlich erreichte Wirkung werden getrennt dokumentiert.',
      'Die verbleibende Lücke wird durch den möglichen Förderzuschuss automatisch geschlossen.',
      'Eine Überprüfung der tatsächlichen Wirkung ist entbehrlich, sobald die Planung rechnerisch plausibel ist.'
    ], answer: 'Die Maßnahmen stellen zunächst Potenziale dar. Beschluss, Umsetzungsbeginn und tatsächlich erreichte Wirkung werden getrennt dokumentiert.', hints: ['Ein Planwert ist nicht dasselbe wie ein politischer Beschluss.', 'Auch beschlossene Maßnahmen können später anders oder verspätet wirken.', 'Die Vorlage muss zwischen Potenzial, Beschluss, Umsetzung und Ist-Wirkung unterscheiden.'], explanation: 'Genau. Ein belastbarer Bericht weist Potenziale, Beschlüsse, Umsetzungsstand und tatsächlich erreichte Wirkung getrennt aus. Nur so kann die Verwaltung erkennen, ob der Konsolidierungsplan im Alltag trägt.' },
  { id: 'final-nextsteps', title: 'Der Beschlussvorschlag', scene: '09:36 Uhr · Beratung mit der Bürgermeisterin', task: 'Nach Abzug des möglichen Maßnahmenvolumens verbleiben rechnerisch 2.520.000 € Fehlbetrag. Welcher nächste Schritt ist für einen verantwortbaren Beschluss am besten geeignet?', evidence: [
      "Rechnerischer Restfehlbetrag unter voller Wirkung der Maßnahmen: 2.520.000 €.",
      "Weitere Optionen sind noch nicht fachlich, rechtlich und finanziell bewertet.",
      "Ein verantwortbarer Beschluss benötigt Auswirkungen, Risiken, Zuständigkeiten, Zeitplan und überprüfbare Kontrollpunkte."
    ],
    type: 'choice', options: [
      'Der verbleibende Fehlbetrag wird in der Vorlage nicht ausgewiesen; der Haushalt wird als ausgeglichen bezeichnet.',
      'Zusätzliche Maßnahmen werden ohne Prüfung ihrer rechtlichen, finanziellen und sozialen Folgen sofort beschlossen.',
      'Der Restbetrag wird offen ausgewiesen. Weitere strukturelle Optionen werden mit den Fachbereichen geprüft, ihre Auswirkungen und Risiken bewertet und in einem zeitlich gestuften Bericht mit Kontrollpunkten dargestellt.',
      'Die verbleibende Differenz wird als einmaliger Förderertrag verbucht, obwohl noch keine Bewilligung vorliegt.'
    ], answer: 'Der Restbetrag wird offen ausgewiesen. Weitere strukturelle Optionen werden mit den Fachbereichen geprüft, ihre Auswirkungen und Risiken bewertet und in einem zeitlich gestuften Bericht mit Kontrollpunkten dargestellt.', hints: ['Die Lücke ist noch nicht geschlossen.', 'Eine belastbare Entscheidung braucht Prüfung, Auswirkungen und einen Zeitplan.', 'Gesucht ist ein transparenter Vorschlag mit weiterer Ursachen- und Maßnahmenprüfung sowie Wirkungskontrolle.'], explanation: 'Richtig. Die verbleibende Lücke von 2,52 Mio. € muss offen benannt werden. Weitere Maßnahmen benötigen eine fachliche, rechtliche und finanzielle Prüfung sowie eine Bewertung ihrer Auswirkungen. Ein gestufter Bericht mit Kontrollpunkten macht Fortschritte und Risiken nachvollziehbar.' },
  { id: 'final-ending', title: 'Die letzte Entscheidung', scene: '10:15 Uhr · Öffentliche Ratssitzung', task: 'Die Bürgermeisterin bittet das Krisenteam um eine abschließende Empfehlung. Welche Linie soll die Stadt einschlagen?', evidence: [
      "Drei Kampagnenausgänge stehen zur Wahl: transparenter Neustart, kurzfristiger Kompromiss oder beschönigende Darstellung.",
      "Die Auswahl verändert den erzählerischen Abschluss, nicht die fachlichen Rechenergebnisse.",
      "Die Spielenden sollen Zielkonflikte und Konsequenzen abwägen; es gibt keine Punktestrafe für eine andere Wahl."
    ],
    type: 'choice', options: chapterTenEndings.map(ending => ending.label), answer: chapterTenEndings[0].label, hints: ['Es gibt hier keine risikofreie Entscheidung. Entscheidend sind die Konsequenzen, die ihr bereit seid zu tragen.', 'Überlegt, ob kurzfristige Entlastung wichtiger ist als dauerhafte Tragfähigkeit und Vertrauen.', 'Lest die drei Wege genau: Sie führen zu unterschiedlichen Kampagnenausgängen. Eure Wahl entscheidet über das Ende der Geschichte.'], explanation: 'Die Entscheidung legt fest, wie die Stadt aus der Krise herausgehen wird.', endingOptions: chapterTenEndings }
];

const chapterPuzzles: Record<number, Puzzle[]> = { 1: chapterOnePuzzles, 2: chapterTwoPuzzles, 3: chapterThreePuzzles, 4: chapterFourPuzzles, 5: chapterFivePuzzles, 6: chapterSixPuzzles, 7: chapterSevenPuzzles, 8: chapterEightPuzzles, 9: chapterNinePuzzles, 10: chapterTenPuzzles };

const schluchzOfficials = {
  mayor: 'Bürgermeisterin Dr. Johanna Feld', treasurer: 'Kämmerer Martin Reuter',
  treasury: 'Kämmereileiterin Sabine Vogt', tax: 'Amtsleiter Daniel Krüger',
  building: 'Amtsleiterin Petra Seidel', grants: 'Fördermittelkoordinatorin Nina Hartmann',
  social: 'Fachbereichsleiterin Miriam Albrecht', audit: 'Rechnungsprüfer Erik Brandt',
  office: 'Büroleiterin Lena Winter', personnel: 'Amtsleiter Tobias Franke', archivist: 'Stadtarchivarin Claudia Neumann'
};
const departmentByChapter: Record<number, { name: string; lead: string; clerk: string }> = {
  1: { name: 'Kämmerei und Finanzsteuerung', lead: schluchzOfficials.treasury, clerk: schluchzOfficials.treasurer },
  2: { name: 'Steuern und Abgaben', lead: schluchzOfficials.tax, clerk: schluchzOfficials.treasury },
  3: { name: 'Hochbau und Gebäudemanagement', lead: schluchzOfficials.building, clerk: schluchzOfficials.treasury },
  4: { name: 'Fördermittelkoordination', lead: schluchzOfficials.grants, clerk: schluchzOfficials.building },
  5: { name: 'Soziales, Kultur und Bürgerservice', lead: schluchzOfficials.social, clerk: schluchzOfficials.treasury },
  6: { name: 'Rechnungsprüfung und Finanzsteuerung', lead: schluchzOfficials.audit, clerk: schluchzOfficials.treasury },
  7: { name: 'Büro des Rates und Beteiligungsmanagement', lead: schluchzOfficials.office, clerk: schluchzOfficials.mayor },
  8: { name: 'Kämmerei und Konsolidierungssteuerung', lead: schluchzOfficials.treasury, clerk: schluchzOfficials.treasurer },
  9: { name: 'Stadtarchiv', lead: schluchzOfficials.archivist, clerk: schluchzOfficials.audit },
  10: { name: 'Büro der Bürgermeisterin', lead: schluchzOfficials.mayor, clerk: schluchzOfficials.treasury }
};
const ancillaryContext: Record<number, { mail: string; memo: string; agenda: string }> = {
  1: { mail: 'Für die Lagebesprechung im Rathaus werden die Arbeitsstände der beteiligten Fachbereiche in einer gemeinsamen Sitzungsmappe zusammengeführt. Bitte kennzeichnet Entwürfe eindeutig und verwendet für den Umlauf ausschließlich die freigegebenen Fassungen.', memo: 'Die Besprechung dient zunächst der organisatorischen Vorbereitung des Verwaltungsvorstands. Die Fachbereiche stellen ihre jeweiligen Zuständigkeits- und Verfahrenshinweise bereit; eine politische Vorfestlegung ist mit diesem Umlauf nicht verbunden.', agenda: 'Vorbereitung der Lagebesprechung\nZusammenstellung der Fachbereichsrückmeldungen\nFestlegung der nächsten verwaltungsinternen Abstimmung\nDokumentation der offenen Geschäftsgangpunkte' },
  2: { mail: 'Die Steuerstelle koordiniert derzeit die Rückmeldungen aus den zuständigen Veranlagungs- und Kassenbereichen. Personenbezogene Einzelfallinformationen werden ausschließlich über die dafür vorgesehenen geschützten Aktenwege übermittelt.', memo: 'Für die weitere Bearbeitung sind die Zuständigkeiten zwischen Veranlagung, Kasse und Finanzsteuerung einzuhalten. Rückfragen werden dokumentiert und der jeweils sachbearbeitenden Stelle zugeleitet; diese Notiz trifft keine Aussage zur steuerlichen Würdigung einzelner Fälle.', agenda: 'Geschäftsgang der Steuerstelle\nRücklauf aus den zuständigen Organisationseinheiten\nDokumentation von Rückfragen und Zuständigkeiten\nTerminierung der nächsten internen Abstimmung' },
  3: { mail: 'Das Gebäudemanagement stimmt die nächste Begehung des Stadtteilzentrums mit Projektsteuerung und Bauleitung ab. Zutrittsregelungen, Arbeitsschutz und die Ablage der Gesprächsprotokolle sind vor dem Termin zu klären.', memo: 'Projektbezogene Korrespondenz und Protokolle werden in der Bauakte geführt. Technische Feststellungen sind durch die zuständigen Fachplanenden zu dokumentieren; diese Organisationsnotiz ersetzt weder eine Abnahme noch eine fachtechnische Prüfung.', agenda: 'Abstimmung des nächsten Baustellentermins\nRückmeldungen von Projektsteuerung und Bauleitung\nAblage und Freigabe der Gesprächsprotokolle\nFestlegung der weiteren Kommunikationswege' },
  4: { mail: 'Die Fördermittelkoordination bündelt die Kommunikation mit der Bewilligungsstelle. Eingangsbestätigungen, Nachforderungen und schriftliche Freigaben sind vollständig in der Förderakte abzulegen; telefonische Auskünfte werden mit Gesprächsdatum protokolliert.', memo: 'Die Förderakte ist nach Programm, Projekt und Schriftverkehr zu strukturieren. Für externe Kommunikation ist die Fördermittelkoordination federführend. Diese Notiz regelt den Aktenlauf und enthält keine Aussage über Förderfähigkeit oder Bewilligungsreife.', agenda: 'Stand der Kommunikation mit der Bewilligungsstelle\nAblage eingegangener Schreiben und Nachweise\nZuständigkeit für Rückfragen\nWiedervorlage und Fristenkontrolle' },
  5: { mail: 'Für die Abstimmung mit den betroffenen Einrichtungen werden die jeweiligen Ansprechpersonen und Kommunikationswege aktualisiert. Hinweise von Trägern und Nutzergruppen sind getrennt von internen Verwaltungsbewertungen zu dokumentieren.', memo: 'Bei der Vorbereitung von Gesprächen sind Zugänglichkeit, Betroffeneninformation und die Zuständigkeit der jeweiligen Fachstelle zu berücksichtigen. Diese Organisationsnotiz nimmt keine rechtliche Einordnung einzelner Leistungen vor.', agenda: 'Abstimmung der beteiligten Einrichtungen\nKommunikationsweg zu Trägern und Nutzergruppen\nDokumentation eingehender Stellungnahmen\nPlanung der nächsten Gesprächsrunde' },
  6: { mail: 'Die Rechnungsprüfung bittet darum, die Unterlagen mit nachvollziehbarer Versionskennzeichnung und vollständigem Bearbeitungsvermerk bereitzustellen. Rückfragen zu Buchungs- und Belegläufen werden über die zuständigen Stellen koordiniert.', memo: 'Die Aktenführung soll eine nachvollziehbare Prüfungskette gewährleisten. Änderungen an Arbeitsständen sind mit Datum und Bearbeitungsstelle zu dokumentieren; fachliche Feststellungen werden ausschließlich im gesonderten Prüfvermerk getroffen.', agenda: 'Vollständigkeit der Prüfunterlagen\nNachvollziehbarkeit der Bearbeitungsstände\nZuständigkeiten für Rückfragen\nDokumentation des weiteren Prüfablaufs' },
  7: { mail: 'Das Büro des Rates bereitet die nächste Beratungsfolge vor. Die Fraktionsgeschäftsstellen erhalten die Unterlagen über den regulären Verteiler; nachgereichte Anlagen sind eindeutig zu kennzeichnen und mit einem Eingangsdatum zu versehen.', memo: 'Die Sitzungsorganisation trennt verwaltungsinterne Arbeitsunterlagen von den für die politischen Gremien bestimmten Vorlagen. Änderungen an Tagesordnung und Beratungsfolge werden durch die Geschäftsstelle dokumentiert.', agenda: 'Organisatorischer Stand der Gremienberatung\nVollständigkeit und Verteilung der Sitzungsunterlagen\nRückmeldungen der Fraktionsgeschäftsstellen\nAbstimmung der weiteren Beratungsfolge' },
  8: { mail: 'Für die ressortübergreifende Konsolidierungsrunde werden die Rückmeldungen der Fachbereiche in einer einheitlichen Ablagestruktur gesammelt. Bitte benennt jeweils eine feste Kontaktperson für Rückfragen und Aktualisierungen.', memo: 'Die Konsolidierungswerkstatt dient der Koordination der Fachbereichsbeiträge. Arbeitsstände sind als vorläufig zu kennzeichnen; abgestimmte Vorlagen werden erst nach dokumentierter Rückmeldung der zuständigen Organisationseinheiten weitergegeben.', agenda: 'Rückmeldungen der Fachbereiche\nEinheitliche Dokumentation der Arbeitsstände\nZuständigkeiten und Aktualisierungswege\nVorbereitung der nächsten Steuerungsrunde' },
  9: { mail: 'Das Stadtarchiv stellt die angeforderten Vorgänge nach Maßgabe der geltenden Benutzungs- und Schutzregelungen bereit. Ausgehobene Akten werden im Aushebeverzeichnis erfasst und nach Abschluss der Einsicht vollständig zurückgeführt.', memo: 'Für die Rekonstruktion älterer Verwaltungsvorgänge sind Herkunft, Laufzeit und Ablagezusammenhang der Unterlagen festzuhalten. Die Archivnotiz dokumentiert den Bestand und die Ausleihe, nicht die fachliche Bewertung des damaligen Verwaltungshandelns.', agenda: 'Bereitstellung der angeforderten Archivbestände\nDokumentation der Aktenherkunft\nRückführung und Vollständigkeitskontrolle\nAblage der Recherchevermerke' },
  10: { mail: 'Das Büro der Bürgermeisterin koordiniert die abschließende Sitzungsvorbereitung. Die Vorlagen werden nach Tagesordnung sortiert; Redebeiträge und ergänzende Anlagen sind rechtzeitig an die Geschäftsstelle zu übermitteln.', memo: 'Die Sitzungsmappe wird in einer abgestimmten Fassung bereitgestellt. Beschlussvorschläge, Sachstandsberichte und Anlagen bleiben als unterschiedliche Dokumentarten erkennbar. Diese Notiz regelt ausschließlich den organisatorischen Ablauf.', agenda: 'Eröffnung und Feststellung der Tagesordnung\nVorstellung der Verwaltungsunterlagen\nBeratung und Dokumentation der Wortbeiträge\nWeiteres Verfahren und Protokollfreigabe' }
};

type EvidencePresentation = 'report' | 'memo' | 'archive';
const evidencePresentationByPuzzle: Record<string, EvidencePresentation[]> = {
  'notice':['archive','report','report','report'], gap:['report','memo','memo'], separation:['report','report','report','memo'], briefing:['memo','report','report','memo'],
  'tax-forecast':['report','report','report','memo'], 'tax-gap':['report','report','report','memo'], 'tax-causes':['report','report','report','report','memo'], 'tax-response':['report','memo','memo','archive','memo'],
  'build-forecast':['report','memo','report'], 'build-overrun':['report','report','memo'], 'build-causes':['report','report','report'], 'build-decision':['report','memo','memo'],
  'grant-eligibility':['report','report','memo'], 'grant-amount':['report','report','memo'], 'grant-own-share':['report','report','memo'], 'grant-deadline':['memo','memo','archive'],
  'duties-classify':['archive','archive','archive','memo'], 'duties-savings':['report','report','memo'], 'duties-recurring':['report','report','memo'], 'duties-decision':['memo','memo','report'],
  'audit-duplicate':['report','report','report'], 'audit-total':['report','report','memo'], 'audit-error':['report','report','memo'], 'audit-response':['memo','memo','report'],
  'politics-oneoff':['report','report','archive'], 'politics-package':['report','report','report'], 'politics-total':['report','report','memo'], 'politics-presentation':['memo','report','memo'],
  'plan-classify':['report','report','memo'], 'plan-total':['report','report','memo'], 'plan-residual':['report','report','memo'], 'plan-decision':['memo','memo','report'],
  'archive-timeline':['archive','archive','archive'], 'archive-cause':['archive','archive','memo'], 'archive-cost':['report','report','report'], 'archive-remedy':['memo','archive','memo'],
  'final-dossier':['report','report','memo'], 'final-status':['report','memo','memo'], 'final-nextsteps':['memo','memo','report'], 'final-ending':['memo','report','archive']
};
function evidencePresentation(puzzleId: string, index: number, item: string): EvidencePresentation {
  const explicit = evidencePresentationByPuzzle[puzzleId]?.[index];
  if (explicit) return explicit;
  if (/Aktenvermerk|Prüfvermerk|Prüfhinweis|Kontrollhinweis|Verfügung|Geschäftsgang/i.test(item)) return 'memo';
  if (/Bericht|Übersicht|Kontenblatt|Prognose|Kosten|Abweichung|Summe|Finanzierung|Kassenbericht|Betrag|Ansatz|Ertrag|Aufwand|Jahreswirkung/i.test(item)) return 'report';
  return 'archive';
}
function reportMetrics(content: string): { label: string; value: string }[] {
  return [...content.matchAll(/(?:^|[;\n])\s*([^:;\n]{3,55}):\s*([\d.,]+\s*(?:Mio\.\s*)?€|[\d.,]+\s*%)/g)].map(match => ({ label: match[1].trim(), value: match[2].trim() })).slice(0, 4);
}
function CaseDocumentBody({ document }: { document: CaseDocument }) {
  const paragraphs = document.content.split('\n').filter(Boolean);
  if (document.presentationType === 'report') {
    const metrics = reportMetrics(document.content);
    return <div className="campaign-paper-report"><div className="campaign-report-heading"><span>FACHBEREICHLICHE AUSWERTUNG</span><strong>{document.subject}</strong><small>Datenstand: {document.date} · Quelle: {document.origin || document.from}</small></div>
      {metrics.length > 0 && <div className="campaign-report-metrics">{metrics.map((metric,index)=><div key={index}><small>{metric.label}</small><strong>{metric.value}</strong></div>)}</div>}
      <div className="campaign-paper-content">{document.content.split('\n').map((line,index)=>line?<p key={index}>{line}</p>:<div className="campaign-paper-spacer" key={index}/>)}</div><div className="campaign-report-footnote">Arbeitsstand · Werte und Einordnungen gemäß vorliegendem Vorgang</div></div>;
  }
  if (document.presentationType === 'memo') {
    const sections = [
      { label: 'Anlass', test: /^(Anlass)\\s*:/i },
      { label: 'Prüfung / Bewertung', test: /^(Prüfung|Bewertung|Prüfhinweis|Prüfvermerk|Kontrollhinweis)\\b/i },
      { label: 'Ergebnis', test: /^(Ergebnis|Feststellung)\\s*:/i },
      { label: 'Verfügung / weiteres Vorgehen', test: /^(Verfügung|Weiteres Vorgehen|Empfehlung)\\s*:/i }
    ];
    const buckets = sections.map(section => ({ ...section, items: [] as string[] }));
    const sachstand: string[] = [];
    paragraphs.forEach(paragraph => {
      const section = buckets.find(item => item.test.test(paragraph));
      if (section) section.items.push(paragraph);
      else sachstand.push(paragraph);
    });
    return <div className="campaign-paper-memo"><div className="campaign-memo-form-heading">AKTENVERMERK <span>Interner Geschäftsgang</span></div>
      <div className="campaign-memo-field"><strong>Betreff</strong><p>{document.subject}</p></div>
      <div className="campaign-memo-field"><strong>Anlass</strong><p>{buckets[0].items.length ? buckets[0].items.join(' ') : 'Im vorliegenden Schriftstück nicht gesondert ausgewiesen'}</p></div>
      <div className="campaign-memo-field"><strong>Sachstand</strong><p>{sachstand.length ? sachstand.join(' ') : 'Im vorliegenden Schriftstück nicht gesondert ausgewiesen'}</p></div>
      {buckets.slice(1).map(section => <div className="campaign-memo-field" key={section.label}><strong>{section.label}</strong><p>{section.items.length ? section.items.join(' ') : 'Im vorliegenden Schriftstück nicht gesondert ausgewiesen'}</p></div>)}
    </div>;
  }
  if (document.presentationType === 'archive') return <div className="campaign-paper-archive"><div className="campaign-archive-top"><span>STADT SCHLUCHZ · AKTENABLAGE</span><strong>AKTENBLATT</strong></div>
    <div className="campaign-archive-fields"><div><small>Aktenzeichen</small><strong>{document.reference}</strong></div><div><small>Blattnummer</small><strong>{String(document.pageNumber||1).padStart(2,'0')}</strong></div><div><small>Herkunft / Bestand</small><strong>{document.origin||document.from}</strong></div><div><small>Datum / Zeitraum laut Beleg</small><strong>{document.sourceDate || 'Im Belegtext nicht ausgewiesen'}</strong></div></div>
    <div className="campaign-archive-source">Übernommener Schriftstückinhalt</div><div className="campaign-paper-content">{document.content.split('\n').map((line,index)=>line?<p key={index}>{line}</p>:<div className="campaign-paper-spacer" key={index}/>)}</div><div className="campaign-archive-stamp">ABLAGE<br/>VORGANG</div></div>;
  if (document.presentationType === 'meeting') {
    const agendaItems = paragraphs.slice(0, 4);
    const meetingNotes = paragraphs.slice(4);
    return <div className="campaign-paper-meeting"><div className="campaign-meeting-header"><span>SITZUNGSVORLAGE · VERWALTUNGSINTERNE ABSTIMMUNG</span><strong>{document.meeting?.name||'Interne Abstimmungsrunde'}</strong></div>
      <div className="campaign-meeting-meta"><div><small>Sitzungsdatum</small><strong>{document.date}</strong></div><div><small>TOP-Nummer</small><strong>{document.meeting?.topNumber||'–'}</strong></div><div><small>Zuständigkeit</small><strong>{document.meeting?.responsible||document.from}</strong></div></div>
      <h3>Tagesordnungspunkt</h3><div className="campaign-meeting-topic">{document.subject}</div><h3>Tagesordnung</h3><ol className="campaign-meeting-agenda">{agendaItems.map((item,index)=><li key={index}>{item}</li>)}</ol>
      <h3>Sachstand und Beratungsgrundlage</h3><div className="campaign-paper-content">{meetingNotes.map((line,index)=><p key={index}>{line}</p>)}</div>
      <h3>Anlagenverzeichnis</h3><ol className="campaign-meeting-attachments">{(document.meeting?.attachments||[]).map(item=><li key={item.reference}><span>{item.title}</span><small>{item.reference}</small></li>)}</ol></div>;
  }
  return <div className="campaign-paper-content">{document.content.split('\n').map((line,index)=>line?<p key={index}>{line}</p>:<div className="campaign-paper-spacer" key={index}/>)}</div>;
}

function buildPuzzleDocuments(puzzle: Puzzle, chapterId: number, puzzleIndex: number, playerName: string): CaseDocument[] {
  const department = departmentByChapter[chapterId] || departmentByChapter[1];
  const context = ancillaryContext[chapterId] || ancillaryContext[1];
  const date = '03. Dezember 2026';
  const ref = `SZ-${String(chapterId).padStart(2, '0')}-${String(puzzleIndex + 1).padStart(2, '0')}/2026`;
  const sender = department.lead;
  const mailSubjects: Record<number, string> = {
    1: 'Aktueller Stand zum Haushaltsentwurf', 2: 'Rückmeldungen aus der Steuerstelle',
    3: 'Projektstand Stadtteilzentrum', 4: 'Unterlagen zum Förderprogramm',
    5: 'Abstimmung mit den Fachbereichen', 6: 'Aktualisierte Haushaltsübersicht',
    7: 'Vorbereitung der nächsten Beratung', 8: 'Unterlagen für die Konsolidierungsrunde',
    9: 'Bereitstellung der älteren Haushaltsakten', 10: 'Vorbereitung der Ratssitzung'
  };
  const mailBodies: Record<number, string[]> = {
    1: ['ich habe den aktuellen Arbeitsstand zum Haushaltsentwurf zusammengestellt und die Unterlagen in der gemeinsamen Ablage ergänzt. Für die interne Abstimmung am Vormittag wäre eine kurze Rückmeldung hilfreich, sobald du alles durchgesehen hast.', 'die ergänzenden Zahlenblätter sind inzwischen eingegangen. Ich habe sie zur bestehenden Übersicht genommen, damit wir in der heutigen Besprechung mit demselben Stand arbeiten.', 'für die weitere Abstimmung liegen jetzt auch die Rückmeldungen aus den beteiligten Bereichen vor. Schau dir die Unterlagen bitte in Ruhe an; wir sprechen anschließend die offenen Punkte durch.', 'ich habe die Unterlagen für die Runde mit dem Verwaltungsvorstand aktualisiert. Wenn du bei der Durchsicht Auffälligkeiten bemerkst, gib mir bitte kurz Bescheid.'],
    2: ['aus der Steuerstelle sind weitere Unterlagen und Rückmeldungen eingegangen. Ich habe den aktuellen Bearbeitungsstand in der Ablage ergänzt, damit wir ihn in der nächsten internen Runde gemeinsam durchgehen können.', 'die Kassen- und Veranlagungsbereiche haben ihre aktuellen Arbeitsstände übermittelt. Die Unterlagen liegen jetzt vollständig für die weitere Abstimmung bereit.', 'ich habe die jüngsten Rückmeldungen zur Gewerbesteuer in der gemeinsamen Ablage ergänzt. Bitte verwende für die Besprechung diese aktuelle Fassung.', 'für die nächste Abstimmung habe ich die Unterlagen der Steuerstelle zusammengestellt. Melde dich gern, wenn dir bei der Durchsicht noch etwas fehlt.'],
    3: ['der Projektbericht zum Stadtteilzentrum ist aktualisiert worden. Die ergänzenden Unterlagen aus Projektsteuerung und Bauleitung liegen jetzt ebenfalls in der Bauakte.', 'nach dem letzten Abstimmungstermin sind weitere Unterlagen zum Bauvorhaben eingegangen. Ich habe sie dem bisherigen Projektstand zugeordnet.', 'ich habe die aktuelle Dokumentation zum Stadtteilzentrum zusammengestellt. Die nächste interne Besprechung findet wie vorgesehen am Nachmittag statt.', 'die Projektbeteiligten haben ihre Unterlagen nachgereicht. In der Bauakte liegt jetzt die aktuelle Zusammenstellung für unsere weitere Abstimmung.'],
    4: ['die Fördermittelkoordination hat den Schriftverkehr und die aktuellen Programmunterlagen ergänzt. Ich habe alles in der Förderakte abgelegt.', 'von der Bewilligungsstelle liegt eine weitere Rückmeldung vor. Die Unterlagen sind jetzt zusammen mit dem bisherigen Schriftverkehr abgelegt.', 'ich habe die aktuelle Fassung der Förderunterlagen zusammengestellt. Für die interne Abstimmung können wir damit auf demselben Dokumentenstand arbeiten.', 'die Förderakte ist um die zuletzt eingegangenen Unterlagen ergänzt. Bitte nutze für die weitere Abstimmung ausschließlich diese aktuelle Zusammenstellung.'],
    5: ['die Fachbereiche haben ihre Rückmeldungen zu den bestehenden Angeboten übermittelt. Ich habe die Unterlagen in der gemeinsamen Ablage zusammengeführt.', 'für die nächste Abstimmungsrunde liegen nun auch die ergänzenden Angaben aus den Einrichtungen vor. Die aktuelle Fassung ist im Vorgang hinterlegt.', 'ich habe die Rückmeldungen der betroffenen Bereiche ergänzt. So können wir die weitere interne Abstimmung auf Grundlage desselben Sachstands führen.', 'die Unterlagen aus den Fachbereichen sind inzwischen eingegangen. Ich habe sie zur Vorbereitung unseres nächsten Gesprächs zusammengestellt.'],
    6: ['bei der Durchsicht der aktuellen Haushaltsübersicht sind ergänzende Unterlagen hinzugekommen. Ich habe die neue Fassung und die zugehörigen Belege gemeinsam abgelegt.', 'die überarbeitete Übersicht liegt jetzt zusammen mit den Kontenabgleichen vor. Bitte achte bei der weiteren Bearbeitung auf die aktuelle Version.', 'ich habe die Unterlagen zur Haushaltsübersicht aktualisiert und die bisherigen Fassungen im Vorgang belassen, damit der Bearbeitungsstand nachvollziehbar bleibt.', 'für die nächste Abstimmung habe ich die ergänzten Auswertungen und Belege zusammengestellt. Die aktuelle Fassung liegt in der gemeinsamen Ablage.'],
    7: ['das Büro des Rates hat die Unterlagen für die nächste Beratungsfolge zusammengestellt. Die aktuelle Fassung liegt jetzt im gemeinsamen Bereich.', 'die Rückmeldungen aus den Geschäftsstellen sind eingegangen. Ich habe die Unterlagen für die weitere Sitzungsplanung ergänzt.', 'für die anstehende Beratung liegt nun eine aktualisierte Zusammenstellung vor. Die ergänzenden Unterlagen sind im Sitzungsbereich abgelegt.', 'ich habe die aktuellen Unterlagen für die interne Vorbereitung der nächsten Beratung zusammengestellt.'],
    8: ['die Rückmeldungen aus den Fachbereichen sind inzwischen eingegangen. Ich habe sie in der gemeinsamen Übersicht zusammengeführt.', 'für die nächste Konsolidierungsrunde liegt jetzt eine aktualisierte Zusammenstellung der Fachbereichsbeiträge vor.', 'ich habe die aktuellen Arbeitsstände der beteiligten Bereiche ergänzt. Die Unterlagen stehen für die weitere Abstimmung bereit.', 'die gemeinsame Übersicht wurde um die zuletzt eingegangenen Rückmeldungen ergänzt. Bitte verwende für die Besprechung diese Fassung.'],
    9: ['das Stadtarchiv hat die angeforderten älteren Vorgänge bereitgestellt. Die Akten sind im Aushebeverzeichnis erfasst und liegen zur Einsicht bereit.', 'die angeforderten Haushaltsakten aus den Vorjahren sind inzwischen eingetroffen. Ich habe die Bestandsübersicht und die zugehörigen Vermerke ergänzt.', 'ich habe die bereitgestellten Archivunterlagen zusammengestellt. Die ursprüngliche Ablage und die jeweiligen Laufzeiten sind in der Bestandsübersicht vermerkt.', 'die Rechercheunterlagen aus dem Archiv liegen jetzt vollständig im gemeinsamen Bereich.'],
    10: ['die Unterlagen für die nächste Ratssitzung sind zusammengestellt. Ich habe die aktuelle Fassung der Sitzungsmappe im gemeinsamen Bereich abgelegt.', 'für die abschließende Beratung liegen nun die aktualisierten Vorlagen und Anlagen vor. Die Geschäftsstelle hat den Eingang dokumentiert.', 'ich habe die Unterlagen für die Sitzung ergänzt und die aktuelle Reihenfolge der Tagesordnung berücksichtigt.', 'die Sitzungsmappe ist aktualisiert. Die ergänzenden Unterlagen liegen jetzt in der abgestimmten Fassung bereit.']
  };
  const mailRequests: Record<number, string[]> = Object.fromEntries(Array.from({ length: 10 }, (_, index) => [index + 1, [
    'Kannst du den Vorgang bitte durchsehen und mir deine fachliche Einschätzung für die weitere Abstimmung geben?',
    'Ich wäre dir dankbar, wenn du die Unterlagen prüfst und mir eine kurze Rückmeldung zum aktuellen Stand gibst.',
    'Bitte nimm dir den Vorgang vor und gib mir Bescheid, sobald du dir ein Bild gemacht hast.',
    'Kannst du die Unterlagen für unseren nächsten Termin sichten und die wesentlichen Punkte für die Besprechung festhalten?'
  ]]));
  const docs: CaseDocument[] = [{
    id: 'request-email', title: 'E-Mail · ' + mailSubjects[chapterId], kind: 'E-Mail', presentationType: 'email', date, reference: ref + '-E1', origin: department.name,
    from: sender, to: `${playerName} · Sachbearbeitung Haushalt`, subject: mailSubjects[chapterId],
    content: `Hallo ${firstNameOf(playerName)},\n\n${mailBodies[chapterId][puzzleIndex % mailBodies[chapterId].length]}\n\n${mailRequests[chapterId][puzzleIndex % mailRequests[chapterId].length]}\n\nViele Grüße\n${sender}\n${department.name} · Stadt Schluchz`
  }];
  (puzzle.evidence || []).forEach((item, index) => {
    const title = item.split(/[,:–—]/)[0].trim();
    const isEmail = /^E-Mail/i.test(item);
    const presentationType = isEmail ? 'email' : evidencePresentation(puzzle.id, index, item);
    const kind = presentationType === 'email' ? 'E-Mail' : presentationType === 'report' ? 'Bericht / Auswertung' : presentationType === 'memo' ? 'Aktenvermerk' : 'Aktenauszug';
    docs.push({
      id: `source-${index}`, title: title.length > 58 ? `${kind} ${index + 1}` : title, kind, presentationType, date, reference: `${ref}-A${index + 1}`, origin: department.name, pageNumber: index + 1, sourceDate: item.match(/\b20\d{2}\b/)?.[0] || 'Im Belegtext nicht ausgewiesen',
      from: department.lead,
      to: isEmail ? `${playerName} · Sachbearbeitung Haushalt` : 'Elektronische Vorgangsakte · Stadt Schluchz',
      subject: isEmail ? mailSubjects[chapterId] : `${mailSubjects[chapterId]} – ${kind.toLowerCase()}`,
      content: isEmail ? `Hallo ${firstNameOf(playerName)},\\n\\n${item.replace(/^E-Mail[^:]*:\\s*/, '').replace(/^„|“$/g, '')}\\n\\nViele Grüße\\n${department.lead}` : item.replace(/;\\s+/g, ';\\n')
    });
  });
  if (puzzle.evidenceTable) docs.push({ id: 'table', title: puzzle.evidenceTable.title, kind: 'Tabellarische Anlage', presentationType: 'table', date, reference: `${ref}-T1`, origin: department.name, from: department.lead, to: 'Elektronische Vorgangsakte · Stadt Schluchz', subject: `${puzzle.title} – Zahlenwerk`, content: 'Tabellarische Anlage zum Vorgang. Die Werte und Summen sind dem nachfolgenden Tabellenstand zu entnehmen.', table: { columns: [...puzzle.evidenceTable.columns], rows: puzzle.evidenceTable.rows.map(row => [...row]) } });
  docs.push({
    id: 'mail-context', title: 'E-Mail · Organisatorische Abstimmung', kind: 'E-Mail', presentationType: 'email', date, reference: `${ref}-M1`, origin: department.name,
    from: schluchzOfficials.office, to: `${department.lead}; ${department.clerk}; ${playerName} · Sachbearbeitung Haushalt`, subject: 'Abstimmung zur heutigen Besprechung',
    content: `Hallo zusammen,\n\n${context.mail}\n\nDanke euch und viele Grüße\n${schluchzOfficials.office}\nLena Winter\nBüroleitung · Büro der Bürgermeisterin · Stadt Schluchz`
  });
  docs.push({
    id: 'memo-context', title: 'Aktennotiz · Zuständigkeit und weitere Bearbeitung', kind: 'Aktenvermerk', presentationType: 'memo', date, reference: `${ref}-O1`, origin: department.name,
    from: department.lead, to: 'Elektronische Vorgangsakte · Stadt Schluchz', subject: `Geschäftsgang zum Vorgang „${puzzle.title}“`,
    content: `Bearbeitung: ${playerName} · Sachbearbeitung Haushalt.\n\nAnlass: Bearbeitung des Vorgangs „${puzzle.title}“ im Rahmen der verwaltungsinternen Haushaltsprüfung.\n\nZuständigkeit: ${department.name}. Die Federführung liegt bei ${department.lead}; die finanzielle Gesamtkoordination erfolgt durch ${schluchzOfficials.treasury}.\n\nWeiteres Vorgehen: ${context.memo}\n\n${department.lead}\n${department.name} · Stadt Schluchz`
  });
  docs.push({
    id: 'agenda-context', title: 'Sitzungsunterlage · Tagesordnung', kind: 'Sitzungsunterlage', presentationType: 'meeting', date, reference: `${ref}-S1`, origin: department.name, meeting: { name: 'Verwaltungsvorstand · Interne Abstimmungsrunde', topNumber: `TOP ${String(puzzleIndex + 1).padStart(2, '0')}`, responsible: department.lead, attachments: docs.filter(document => document.id !== 'request-email').map(document => ({ title: document.title, reference: document.reference })) },
    from: schluchzOfficials.treasurer, to: 'Verwaltungsvorstand · Stadt Schluchz', subject: `Tagesordnungspunkt: ${puzzle.title}`,
    content: `${context.agenda}\n\nDie Sitzung dient der verwaltungsinternen Koordination. Beschlüsse und fachliche Bewertungen werden in gesonderten Vorlagen dokumentiert.\n\nBearbeitung: ${playerName} · Sachbearbeitung Haushalt\n\nMartin Reuter\nKämmerer · Stadt Schluchz`
  });
  return docs;
}

const chapterSummaries: Record<number, string> = {
  1: 'Das Krisenteam hat die vorläufige Ergebnislücke von 3,5 Mio. € identifiziert und Ergebnisplanung, Investitionsfinanzierung und Liquidität sauber getrennt. Im nächsten Kapitel führt die Spur zu einer auffälligen Abweichung bei der Gewerbesteuer.',
  2: 'Die Gewerbesteuerprognose liegt 3,3 Mio. € unter dem Ansatz. Das Team hat Plan, Prognose und unterjährige Zahlungseingänge unterschieden und die Abweichung in vorläufige Ursachen zerlegt. Der nächste Prüfpunkt ist ein kommunales Bauprojekt, dessen Kostenentwicklung ebenfalls aus dem Ruder zu laufen scheint.',
  3: 'Das Stadtteilzentrum wird voraussichtlich 10,2 Mio. € kosten und damit den ursprünglichen Rahmen um 1,8 Mio. € überschreiten. Das Team hat die Mehrkosten in bauliche Befunde, Preissteigerungen und zusätzliche Wünsche aufgeteilt. Im nächsten Kapitel wird die Förderakte geprüft: Welche Kosten sind förderfähig und welche Bedingungen gelten?',
  4: 'Die Förderakte verspricht im fiktiven Szenario höchstens 1,2 Mio. € – selbst dann bleiben 9,0 Mio. € zu finanzieren. Außerdem ist der vorzeitige Maßnahmenbeginn ein Risiko. Der Krisenstab muss deshalb prüfen, welche kommunalen Aufgaben tatsächlich Spielraum bieten und welche nicht ohne Weiteres gekürzt werden können.',
  5: 'Das Team hat die freiwilligen Angebote, gesetzlichen Aufgaben und vertraglichen Bindungen anhand der Fallakte unterschieden. Eine mögliche jährliche Entlastung von 480.000 € steht im Raum, muss aber hinsichtlich ihrer Wirkung und Umsetzbarkeit bewertet werden. Im nächsten Kapitel taucht eine fehlerhafte Rechnung auf, die den tatsächlichen Konsolidierungsbedarf verzerrt.',
  6: 'Die versandte Haushaltsübersicht war um 400.000 € zu hoch, weil offene Bestellungen doppelt gezählt wurden. Das Team hat die korrekte Prognose nachvollzogen und die notwendige transparente Fehlerkorrektur festgelegt. Nun steht die Frage im Raum, wie die Stadt finanzielle Wirkung und politische Akzeptanz miteinander vereinbaren kann.',
  7: 'Das Maßnahmenpaket A + C erreicht die modellierten Zielwerte: 500.000 € jährliche Entlastung bei einer durchschnittlichen Akzeptanz von 7,5 von 10. Die Entscheidung muss dennoch transparent erläutert und später überprüft werden. Aus den Einzelmaßnahmen soll nun ein umfassender Rettungsplan entstehen.',
  8: 'Der erste Rettungsplan bündelt 980.000 € mögliche jährliche Verbesserungen. Zugleich bleibt ein rechnerischer Fehlbetrag von 2,52 Mio. € offen. Das Team entscheidet sich bewusst gegen eine beschönigende Darstellung und sucht im Archiv nach den Ursachen, die in den bisherigen Zahlen noch nicht vollständig sichtbar geworden sind.',
  9: 'Die Akten zeigen den strukturellen Fehler: Eine einmalige Gewerbesteuernachzahlung von 2,2 Mio. € wurde zur dauerhaften Finanzierung laufender Leistungen herangezogen. Das Krisenteam hat die Folgekosten von 700.000 € pro Jahr rekonstruiert und die Lehre für die künftige Planung formuliert. In der letzten Sitzung muss es nun die Krise erklären und einen verantwortbaren Weg nach vorn vertreten.',
  10: 'Die Kampagne endet mit der Entscheidung des Krisenteams. Je nach gewähltem Weg fällt die Zukunft der Stadt unterschiedlich aus.'
};

const initialState: CampaignState = { started: false, mode: 'solo', groupName: 'Unser Kämmerei-Team', playerName: playerNameSuggestions[0], completed: [], activeChapter: 1, chapterProgress: {} };
const initialChapterProgress = (): ChapterProgress => ({ step: 0, solved: [], verified: [], hints: {}, responses: {} });
function readSavedState(): CampaignState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<CampaignState>;
    return { ...initialState, ...saved, started: typeof saved.playerName === 'string' ? !!saved.started : false, playerName: typeof saved.playerName === 'string' && saved.playerName.trim() ? saved.playerName.trim() : initialState.playerName, completed: Array.isArray(saved.completed) ? [...new Set(saved.completed.filter(n => Number.isInteger(n) && n >= 1 && n <= 10))] : [], chapterProgress: saved.chapterProgress && typeof saved.chapterProgress === 'object' ? saved.chapterProgress : {} };
  } catch { return initialState; }
}
function fullNameOf(value: string) { return value.replace(/^(?:Bürgermeisterin|Kämmerer|Kämmereileiterin|Amtsleiterin|Amtsleiter|Fördermittelkoordinatorin|Fachbereichsleiterin|Rechnungsprüfer|Büroleiterin|Stadtarchivarin)\s+/, ''); }
function firstNameOf(value: string) { const cleaned = fullNameOf(value).replace(/^(?:(?:Prof\.\s+)?Dr\.|Prof\.)\s+/, '').trim(); return cleaned.split(/\s+/)[0] || cleaned; }
function normalizeAnswer(value: string) { return value.trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.').toLowerCase(); }

const numericReplyOptions: Record<string, ReplyOption[]> = {
  gap: [{value:'2600000',body:'Unter Einbeziehung der außerordentlichen Erträge ergibt sich ein Fehlbetrag von 2.600.000 €.'},{value:'4200000',body:'Der maßgebliche Fehlbetrag beträgt entsprechend dem letzten Liquiditätsbestand 4.200.000 €.'},{value:'3500000',body:'Der Fehlbetrag des ordentlichen Ergebnisses beträgt nach Abgleich der Summen 3.500.000 €.'},{value:'6000000',body:'Für die Ergebnisbetrachtung ist die vorgesehene Investitionskreditaufnahme von 6.000.000 € maßgeblich.'}],
  'tax-gap': [{value:'7700000',body:'Nach Gegenüberstellung des Planansatzes mit den bisherigen Einzahlungen ergibt sich eine Abweichung von 7.700.000 €.'},{value:'3300000',body:'Die aktuelle Jahresprognose unterschreitet den Planansatz um 3.300.000 €.'},{value:'4700000',body:'Die bisherige Abweichung entspricht dem bis Ende September verbuchten Zahlungseingang von 4.700.000 €.'},{value:'9100000',body:'Die Differenz zum Planansatz beträgt 9.100.000 €, entsprechend der aktuellen Jahresprognose.'}],
  'tax-causes': [{value:'3300000',body:'Für die weitere Planung ist die gesamte Planabweichung von 3.300.000 € anzusetzen.'},{value:'2200000',body:'Nach der Ursachenüberleitung verbleibt der Einmaleffekt von 2.200.000 €.'},{value:'600000',body:'Als verbleibender Betrag ist ausschließlich die wirtschaftliche Entwicklung von 600.000 € zu berücksichtigen.'},{value:'1100000',body:'Nach Herausrechnung des ausdrücklich einmaligen Effekts verbleiben 1.100.000 € aus den übrigen Ursachen.'}],
  'build-overrun': [{value:'10200000',body:'Die Überschreitung entspricht der vollständigen Endkostenprognose von 10.200.000 €.'},{value:'1800000',body:'Die prognostizierte Überschreitung des ursprünglichen Kostenrahmens beträgt 1.800.000 €.'},{value:'8400000',body:'Die Überschreitung beträgt 8.400.000 €, also den ursprünglichen Kostenrahmen.'},{value:'1500000',body:'Die prognostizierte Überschreitung beträgt nach Abzug der bereits gezahlten Kosten 1.500.000 €.'}],
  'build-causes': [{value:'750000',body:'Die Summe der Mehrkosten entspricht allein den zusätzlichen Arbeiten wegen baulicher Befunde von 750.000 €.'},{value:'1200000',body:'Die drei Mehrkostenblöcke ergeben zusammen 1.200.000 €.'},{value:'1800000',body:'Die drei ausgewiesenen Mehrkostenblöcke ergeben zusammen 1.800.000 €.'},{value:'2250000',body:'Die Summe der drei Mehrkostenblöcke beträgt 2.250.000 €.'}],
  'grant-amount': [{value:'3000000',body:'Der Zuschuss entspricht der vollständigen förderfähigen Bemessungsgrundlage von 3.000.000 €.'},{value:'480000',body:'Der Zuschuss beträgt 480.000 € nach Anwendung der Förderquote auf eine Bemessungsgrundlage von 1.200.000 €.'},{value:'1500000',body:'Der Zuschuss beträgt 1.500.000 € und liegt damit über dem genannten Höchstbetrag.'},{value:'1200000',body:'Der mögliche Zuschuss beträgt nach Förderquote und Höchstbetrag 1.200.000 €.'}],
  'grant-own-share': [{value:'10200000',body:'Der kommunale Finanzierungsbedarf entspricht unverändert der gesamten Projektprognose von 10.200.000 €.'},{value:'9000000',body:'Bei vollständiger Bewilligung des Zuschusses verbleibt ein kommunaler Finanzierungsbedarf von 9.000.000 €.'},{value:'1200000',body:'Der kommunale Finanzierungsbedarf beträgt nur den möglichen Zuschuss von 1.200.000 €.'},{value:'8400000',body:'Nach Abzug des Zuschusses verbleiben 8.400.000 € kommunal zu finanzieren.'}],
  'duties-savings': [{value:'680000',body:'Die rechnerisch mögliche Einsparung beträgt 680.000 €, wenn die Planansätze ohne Abzug der Bindungen addiert werden.'},{value:'600000',body:'Nach Abzug der Bindungen verbleiben insgesamt 600.000 € als mögliche Einsparung.'},{value:'480000',body:'Im noch nicht gebundenen Umfang ergibt sich zusammen eine rechnerisch mögliche Einsparung von 480.000 €.'},{value:'550000',body:'Die mögliche Entlastung beträgt 550.000 € einschließlich der einmaligen Möblierungsbeschaffung.'}],
  'audit-total': [{value:'53400000',body:'Die Aufwandsprognose beträgt einschließlich der offenen Bestellungen 53.400.000 €.'},{value:'52900000',body:'Die korrigierte Aufwandsprognose beträgt 52.900.000 €.'},{value:'52600000',body:'Die korrigierte Aufwandsprognose beträgt 52.600.000 €.'},{value:'53000000',body:'Die korrigierte Aufwandsprognose beträgt nach Berücksichtigung der zusätzlichen Veränderungen 53.000.000 €.'}],
  'audit-error': [{value:'900000',body:'Die versandte Übersicht lag um 900.000 € über der korrigierten Prognose.'},{value:'400000',body:'Die versandte Übersicht lag um 400.000 € über der korrigierten Prognose.'},{value:'150000',body:'Die versandte Übersicht lag um 150.000 € über der korrigierten Prognose.'},{value:'3400000',body:'Die versandte Übersicht lag um 3.400.000 € über der korrigierten Prognose.'}],
  'politics-total': [{value:'980000',body:'Das ausgewählte Maßnahmenpaket erreicht eine wiederkehrende jährliche Entlastung von 980.000 €.'},{value:'280000',body:'Das ausgewählte Maßnahmenpaket erreicht eine wiederkehrende jährliche Entlastung von 280.000 €.'},{value:'500000',body:'Das ausgewählte Maßnahmenpaket erreicht eine wiederkehrende jährliche Entlastung von 500.000 €.'},{value:'700000',body:'Das ausgewählte Maßnahmenpaket erreicht eine wiederkehrende jährliche Entlastung von 700.000 €.'}],
  'plan-total': [{value:'980000',body:'Beide Maßnahmenpakete zusammen ergeben eine mögliche jährliche Entlastung von 980.000 €.'},{value:'1480000',body:'Beide Maßnahmenpakete zusammen ergeben eine mögliche jährliche Entlastung von 1.480.000 €.'},{value:'500000',body:'Beide Maßnahmenpakete zusammen ergeben eine mögliche jährliche Entlastung von 500.000 €.'},{value:'3300000',body:'Beide Maßnahmenpakete zusammen ergeben eine mögliche jährliche Entlastung von 3.300.000 €.'}],
  'plan-residual': [{value:'3500000',body:'Der rechnerisch verbleibende Fehlbetrag beträgt weiterhin 3.500.000 €.'},{value:'1540000',body:'Unter der Annahme vollständiger Maßnahmenwirkung verbleibt ein Fehlbetrag von 1.540.000 €.'},{value:'2800000',body:'Unter der Annahme vollständiger Maßnahmenwirkung verbleibt ein Fehlbetrag von 2.800.000 €.'},{value:'2520000',body:'Unter der Annahme vollständiger Maßnahmenwirkung verbleibt ein Fehlbetrag von 2.520.000 €.'}],
  'archive-cost': [{value:'600000',body:'Die jährlichen Folgekosten des Angebots betragen insgesamt 600.000 €.'},{value:'750000',body:'Die jährlichen Folgekosten des Angebots betragen insgesamt 750.000 €.'},{value:'700000',body:'Die jährlichen Personal-, Betriebs- und Unterhaltungskosten summieren sich auf 700.000 €.'},{value:'2200000',body:'Die jährlichen Folgekosten entsprechen der einmaligen Gewerbesteuernachzahlung von 2.200.000 €.'}]
};
function getReplyOptions(puzzle: Puzzle): ReplyOption[] {
  if (puzzle.endingOptions) return puzzle.endingOptions.map(option => ({ value: option.label, body: option.label }));
  if (puzzle.type === 'choice') return (puzzle.options || []).map(option => ({ value: option, body: option }));
  return numericReplyOptions[puzzle.id] || [];
}


export default function MissionHaushaltsrettung({ onExit }: { onExit: () => void }) {
  const [campaign, setCampaign] = useState<CampaignState>(readSavedState);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [answer, setAnswer] = useState('');
  const [, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [openDocument, setOpenDocument] = useState<CaseDocument | null>(null);
  const completedCount = campaign.completed.length;
  const unlockedThrough = useMemo(() => Math.min(10, Math.max(1, ...campaign.completed.map(n => n + 1))), [campaign.completed]);
  const selected = chapters.find(chapter => chapter.id === selectedChapter);
  const progressKey = selectedChapter || 1;
  const currentProgress = campaign.chapterProgress[progressKey] || initialChapterProgress();
  const currentPuzzles = selectedChapter ? chapterPuzzles[selectedChapter] : undefined;
  const puzzle: Puzzle = currentPuzzles?.[currentProgress.step] || chapterOnePuzzles[0];
  const chapterDone = !!currentPuzzles && currentProgress.step >= currentPuzzles.length;
  const isComplete = completedCount === chapters.length;
  const campaignEnding = chapterTenEndings.find(ending => ending.id === campaign.endingId);
  const puzzleDocuments = selectedChapter ? buildPuzzleDocuments(puzzle, selectedChapter, Math.max(0, (currentPuzzles || []).indexOf(puzzle)), campaign.playerName) : [];

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign)); } catch { /* Storage may be unavailable; the current session still works. */ }
  }, [campaign]);

  const startCampaign = () => setCampaign(current => ({ ...current, playerName: current.playerName.trim(), started: !!current.playerName.trim(), activeChapter: 1 }));
  const openChapter = (chapter: Chapter) => {
    if (chapter.id > unlockedThrough && !campaign.completed.includes(chapter.id)) return;
    setCampaign(current => ({ ...current, activeChapter: chapter.id }));
    setAnswer('');
    setFeedback(null);
    const puzzleList = chapterPuzzles[chapter.id];
    const progress = campaign.chapterProgress[chapter.id] || initialChapterProgress();
    const activePuzzle = puzzleList?.[progress.step];
    if (activePuzzle) {
      setAnswer(progress.responses?.[activePuzzle.id] || '');
      if (progress.solved.includes(activePuzzle.id)) setFeedback(progress.verified.includes(activePuzzle.id) ? 'correct' : 'incorrect');
    }
    setSelectedChapter(chapter.id);
  };
  const submitAnswer = () => {
    if (!puzzle || selectedChapter === null || !answer.trim()) return;
    const progress = campaign.chapterProgress[selectedChapter] || initialChapterProgress();
    if (progress.solved.includes(puzzle.id)) return;
    const selectedReply = getReplyOptions(puzzle).find(option => option.value === answer);
    const endingChoice = puzzle.endingOptions?.find(ending => normalizeAnswer(ending.label) === normalizeAnswer(answer));
    const correct = !!selectedReply && (puzzle.endingOptions ? !!endingChoice : normalizeAnswer(selectedReply.value) === normalizeAnswer(puzzle.answer));
    setFeedback(correct ? 'correct' : 'incorrect');
    setCampaign(current => {
      const currentProgress = current.chapterProgress[selectedChapter] || initialChapterProgress();
      if (currentProgress.solved.includes(puzzle.id)) return current;
      return {
        ...current,
        ...(correct && endingChoice ? { endingId: endingChoice.id } : {}),
        chapterProgress: {
          ...current.chapterProgress,
          [selectedChapter]: {
            ...currentProgress,
            solved: [...currentProgress.solved, puzzle.id],
            verified: correct ? [...currentProgress.verified, puzzle.id] : currentProgress.verified,
            responses: { ...(currentProgress.responses || {}), [puzzle.id]: answer }
          }
        }
      };
    });
  };
  const advancePuzzle = () => {
    if (!puzzle || selectedChapter === null) return;
    setCampaign(current => {
      const progress = current.chapterProgress[selectedChapter] || initialChapterProgress();
      if (!progress.solved.includes(puzzle.id)) return current;
      return { ...current, chapterProgress: { ...current.chapterProgress, [selectedChapter]: { ...progress, step: Math.min((chapterPuzzles[selectedChapter] || []).length, progress.step + 1) } } };
    });
    setFeedback(null);
    setAnswer('');
  };
  const revealHint = () => {
    if (!puzzle || selectedChapter === null) return;
    setCampaign(current => {
      const progress = current.chapterProgress[selectedChapter] || initialChapterProgress();
      const count = progress.hints[puzzle.id] || 0;
      if (count >= 3) return current;
      return { ...current, chapterProgress: { ...current.chapterProgress, [selectedChapter]: { ...progress, hints: { ...progress.hints, [puzzle.id]: count + 1 } } } };
    });
  };
  const finishChapter = () => {
    if (!selected || !chapterDone) return;
    setCampaign(current => ({ ...current, completed: [...new Set([...current.completed, selected.id])], activeChapter: Math.min(10, selected.id + 1) }));
    setSelectedChapter(null);
    setFeedback(null);
  };
  const resetCampaign = () => {
    setCampaign(initialState);
    setSelectedChapter(null);
    setConfirmReset(false);
    setAnswer('');
    setFeedback(null);
  };

  return <main className="shell mission-shell">
    <header className="topbar">
      <button className="back-button" onClick={selectedChapter === null ? onExit : () => { setSelectedChapter(null); setFeedback(null); }}><ArrowLeft size={17}/>{selectedChapter === null ? 'Zur Spieleübersicht' : 'Zur Kampagnenübersicht'}</button>
      <a className="brand" href="#" onClick={event => event.preventDefault()}>webgames</a>
      <span className="top-note"><ShieldCheck size={15}/> Mission Haushaltsrettung</span>
    </header>

    {selectedChapter === null ? <section className="campaign-layout">
      <div className="campaign-hero">
        <div className="eyebrow">STORY-KAMPAGNE · 10 KAPITEL</div>
        <h1>Mission<br/><span>Haushaltsrettung.</span></h1>
        <p>Eine Stadt steht vor einer schweren Haushaltskrise. In der Funktion Sachbearbeitung Haushalt prüfst du Zahlen, bereitest Entscheidungen vor und rekonstruierst, wie es so weit kommen konnte.</p>
        <div className="campaign-facts">
          <div><Users size={17}/><span>Allein oder gemeinsam</span></div>
          <div><BookOpen size={17}/><span>Kapitel einzeln abschließbar</span></div>
          <div><ShieldCheck size={17}/><span>Fortschritt im Browser gespeichert</span></div>
        </div>
        <div className="campaign-progress-card">
          <div className="campaign-progress-label"><span>Kampagnenfortschritt</span><strong>{completedCount} / 10 Kapitel</strong></div>
          <div className="campaign-progress-track"><span style={{ width: `${completedCount * 10}%` }}/></div>
          <small>{isComplete ? 'Die Kampagne ist abgeschlossen.' : 'Neue Kapitel werden im Verlauf der Kampagne freigeschaltet.'}</small>
        </div>
      </div>
      <section className="campaign-panel">
        {!campaign.started ? <>
          <div className="panel-heading"><div><div className="eyebrow">KAMPAGNE VORBEREITEN</div><h2>Wer übernimmt die Rettung?</h2></div><Users size={21}/></div>
          <div className="campaign-mode-select">
            <button className={campaign.mode === 'solo' ? 'selected' : ''} onClick={() => setCampaign(current => ({ ...current, mode: 'solo' }))}><CircleDot size={18}/><strong>Allein spielen</strong><small>Eine Person löst die Aufgaben.</small></button>
            <button className={campaign.mode === 'group' ? 'selected' : ''} onClick={() => setCampaign(current => ({ ...current, mode: 'group' }))}><Users size={18}/><strong>Gemeinsam spielen</strong><small>Eine kleine Gruppe berät und entscheidet zusammen.</small></button>
          </div>
          {<label className="campaign-name-field">Name der Sachbearbeitung<input type="text" list="mission-player-name-suggestions" value={campaign.playerName} onChange={event => setCampaign(current => ({ ...current, playerName: event.target.value }))} placeholder="Vollständigen Namen eingeben"/><datalist id="mission-player-name-suggestions">{playerNameSuggestions.map(name => <option key={name} value={name}/>)}</datalist><small>Zwei Namensvorschläge · Funktion: Sachbearbeitung Haushalt</small></label>}
          {campaign.mode === 'group' && <label className="campaign-name-field">Name des Teams<input value={campaign.groupName} onChange={event => setCampaign(current => ({ ...current, groupName: event.target.value }))} placeholder="z. B. Team Haushalt"/></label>}
          <div className="campaign-note">Die Kampagne wird an einem gemeinsamen Bildschirm gespielt. Aufgaben und Eingaben erfolgen direkt auf der Webseite; für einzelne Rätsel kann zusätzlich Papier und Stift hilfreich sein.</div>
          <button className="primary-button full" onClick={startCampaign} disabled={!campaign.playerName.trim()}>Kampagne beginnen <ChevronRight size={16}/></button>
        </> : <>
          <div className="panel-heading"><div><div className="eyebrow">DEIN KAMPAGNENVERLAUF</div><h2>{campaign.mode === 'solo' ? 'Einzelmission' : campaign.groupName || 'Krisenteam'}</h2></div><Flag size={21}/></div>
          <div className="campaign-chapter-list">
            {chapters.map(chapter => {
              const done = campaign.completed.includes(chapter.id);
              const locked = chapter.id > unlockedThrough && !done;
              return <button key={chapter.id} className={`campaign-chapter-row ${done ? 'done' : ''} ${locked ? 'locked' : ''}`} disabled={locked} onClick={() => openChapter(chapter)}>
                <span className="campaign-chapter-number">{done ? <Check size={16}/> : locked ? <Lock size={15}/> : String(chapter.id).padStart(2, '0')}</span>
                <span className="campaign-chapter-copy"><strong>{chapter.title}</strong><small>{chapter.subtitle}</small></span>
                <span className="campaign-chapter-status">{done ? 'Abgeschlossen' : locked ? 'Gesperrt' : 'Öffnen'}</span>
                {!locked && <ChevronRight size={16}/>}
              </button>;
            })}
          </div>
          <div className="campaign-footer-actions">
            <span>{campaign.mode === 'solo' ? 'Einzelspieler-Modus' : 'Gemeinsames Krisenteam'}</span>
            <button className="subtle-button" onClick={() => setConfirmReset(true)}><RotateCcw size={14}/> Kampagne zurücksetzen</button>
          </div>
          {confirmReset && <div className="campaign-reset-confirm"><p>Den gesamten Kampagnenfortschritt wirklich löschen?</p><button className="subtle-button" onClick={() => setConfirmReset(false)}>Abbrechen</button><button className="campaign-danger-button" onClick={resetCampaign}>Zurücksetzen</button></div>}
        </>}
      </section>
    </section> : selected && currentPuzzles ? <section className="campaign-chapter-view">
      <div className="campaign-chapter-topline"><span className="eyebrow">KAPITEL {String(selected.id).padStart(2, '0')} / 10</span><span className="campaign-step-count">{chapterDone ? 'Kapitel abgeschlossen' : `Aufgabe ${Math.min(currentProgress.step + 1, currentPuzzles.length)} von ${currentPuzzles.length}`}</span></div>
      <h1>{selected.title}</h1>
      <p className="campaign-chapter-subtitle">{selected.subtitle}</p>
      {!chapterDone ? <>
        <div className="campaign-story-card"><div className="campaign-story-meta"><FileText size={15}/> {puzzle.scene}</div><h2>{puzzle.title}</h2>{puzzleDocuments.filter(doc => doc.id === 'request-email').map(doc => <section className="campaign-incoming-email" key={doc.id}><div className="eyebrow">NEUE E-MAIL · AUFTRAG ZUR BEARBEITUNG</div><button className="campaign-document-link campaign-document-link-primary" onClick={() => setOpenDocument(doc)}><span className="campaign-document-icon"><FileText size={17}/></span><span className="campaign-document-link-copy"><strong>{doc.title}</strong><small>Von: {doc.from} · An: {doc.to}</small><small>Betreff: {doc.subject}</small></span><ChevronRight size={16}/></button></section>)}{puzzleDocuments.filter(doc => doc.id !== 'request-email').length > 0 && <section className="campaign-document-register"><div className="campaign-document-register-head"><div><div className="eyebrow">DIGITALE FALLAKTE · STADT SCHLUCHZ</div><h3>Unterlagen zum Vorgang</h3><p>Schriftverkehr, Berichte und Anlagen zum Vorgang</p></div><span>{puzzleDocuments.filter(doc => doc.id !== 'request-email').length} Dokumente</span></div><div className="campaign-document-grid">{puzzleDocuments.filter(doc => doc.id !== 'request-email').map(doc => <button className="campaign-document-link" key={doc.id} onClick={() => setOpenDocument(doc)}><span className="campaign-document-icon"><FileText size={17}/></span><span className="campaign-document-link-copy"><strong>{doc.title}</strong><small>{doc.kind} · {doc.reference}</small></span><ChevronRight size={16}/></button>)}</div></section>}</div>
        <section className="campaign-puzzle-panel">
          <div className="campaign-puzzle-progress" aria-label="Fragenfortschritt">{currentPuzzles.map((item, index) => {
            const answered = currentProgress.solved.includes(item.id);
            const savedResponse = currentProgress.responses?.[item.id];
            const correct = answered && (savedResponse !== undefined
              ? item.endingOptions
                ? item.endingOptions.some(ending => normalizeAnswer(ending.label) === normalizeAnswer(savedResponse))
                : normalizeAnswer(savedResponse) === normalizeAnswer(item.answer)
              : currentProgress.verified.includes(item.id));
            const stateClass = answered ? (correct ? 'done' : 'wrong') : index === currentProgress.step ? 'current' : '';
            return <span key={item.id} className={stateClass} aria-label={answered ? (correct ? `Frage ${index + 1}: richtig` : `Frage ${index + 1}: falsch`) : `Frage ${index + 1}: noch offen`} title={answered ? (correct ? 'Richtig beantwortet' : 'Falsch beantwortet') : 'Noch offen'}>{answered ? (correct ? <Check size={13}/> : <X size={13}/>) : index + 1}</span>;
          })}</div>
          <div className="eyebrow">ANTWORT AUF DIE E-MAIL</div>
          <div className="campaign-reply-mail"><div className="campaign-reply-meta"><span>{currentProgress.solved.includes(puzzle.id) ? 'Gesendete E-Mail' : answer ? 'E-Mail-Vorschau' : 'Antwortentwurf'}</span><small>An: {departmentByChapter[selectedChapter || 1]?.lead}</small></div><p><strong>Betreff: {puzzle.title}</strong></p><p>Hallo {firstNameOf(departmentByChapter[selectedChapter || 1]?.lead || '')},</p>{!answer ? <><p className="campaign-reply-instruction">Wähle den passenden Mittelteil deiner Antwortmail:</p><div className="campaign-answer-options">{getReplyOptions(puzzle).map((option, index) => <button key={`${puzzle.id}-${index}`} className={answer === option.value ? 'chosen' : ''} onClick={() => setAnswer(option.value)}>{option.body}</button>)}</div></> : <p className="campaign-reply-selected-body">{getReplyOptions(puzzle).find(option => option.value === answer)?.body || answer}</p>}<p>Viele Grüße<br/>{campaign.playerName}<br/>Sachbearbeitung Haushalt</p></div>
          {!currentProgress.solved.includes(puzzle.id) && <div className="campaign-reply-actions">{answer && <button className="subtle-button" onClick={() => setAnswer('')}>Antwort ändern <RotateCcw size={15}/></button>}<button className="primary-button" onClick={submitAnswer} disabled={!answer.trim()}>Senden <ChevronRight size={16}/></button></div>}
          {currentProgress.solved.includes(puzzle.id) && <div className={`campaign-feedback ${currentProgress.verified.includes(puzzle.id) ? 'correct' : 'incorrect'}`}>{currentProgress.verified.includes(puzzle.id) ? <strong><Check size={16}/> Richtig beantwortet</strong> : <strong>Leider nicht richtig beantwortet</strong>}<p>{currentProgress.verified.includes(puzzle.id) ? (puzzle.endingOptions?.find(ending => ending.id === campaign.endingId)?.explanation || puzzle.explanation) : `Eine Korrektur ist nicht möglich. ${puzzle.explanation}`}</p><button className="primary-button" onClick={advancePuzzle}>{currentProgress.step === currentPuzzles.length - 1 ? 'Kapitelzusammenfassung öffnen' : 'Weiter zur nächsten Frage'} <ChevronRight size={16}/></button></div>}
          <div className="campaign-hints"><div><Lightbulb size={16}/> Hinweise</div><span>{currentProgress.hints[puzzle.id] || 0} / 3 geöffnet</span></div>
          <div className="campaign-hint-list">{puzzle.hints.map((hint, index) => <div key={index}>{index < (currentProgress.hints[puzzle.id] || 0) ? <p>{hint}</p> : index === (currentProgress.hints[puzzle.id] || 0) ? <button className="subtle-button" onClick={revealHint}>Hinweis {index + 1} anzeigen</button> : <small>Hinweis {index + 1} noch gesperrt</small>}</div>)}</div>
        </section>
      </> : <div className="campaign-story-card campaign-chapter-finish"><div className="eyebrow">KAPITEL ERFOLGREICH ABGESCHLOSSEN</div><h2>{selected.id === 10 ? campaignEnding?.title || 'Die letzte Sitzung ist beendet.' : selected.id === 1 ? 'Die erste Lage ist geklärt.' : 'Die Ermittlung ist abgeschlossen.'}</h2><p>{selected.id === 10 ? campaignEnding?.summary || chapterSummaries[10] : chapterSummaries[selected.id]}</p>{selected.id < 10 && <div className="campaign-unlock-note"><Lock size={16}/> Kapitel {String(selected.id + 1).padStart(2, '0')} wird mit dem Abschluss freigeschaltet.</div>}<button className="primary-button full" onClick={finishChapter}>Kapitel abschließen und zurück zur Übersicht <Check size={16}/></button></div>}
      <div className="campaign-controls"><button className="subtle-button" onClick={() => { setSelectedChapter(null); setFeedback(null); }}>Zur Kapitelübersicht</button><span>Fortschritt wird automatisch im Browser gespeichert.</span></div>
    </section> : selected ? <section className="campaign-chapter-view">
      <div className="eyebrow">KAPITEL {String(selected.id).padStart(2, '0')} / 10 · KAMPAGNENABSCHNITT</div><h1>{selected.title}</h1><p className="campaign-chapter-subtitle">{selected.subtitle}</p>
      <div className="campaign-story-card"><div className="eyebrow">KAPITELZIEL</div><h2>Worum es geht</h2><p>{selected.goal}</p></div>
      <div className="campaign-chapter-placeholder"><BookOpen size={27}/><strong>Dieses Kapitel wird noch ausgearbeitet.</strong><span>Die inhaltliche und spielmechanische Ausarbeitung folgt kapitelweise. Es werden keine unfertigen Aufgaben als spielbar ausgegeben.</span></div>
      <div className="campaign-controls"><button className="subtle-button" onClick={() => setSelectedChapter(null)}>Zur Kapitelübersicht</button></div>
    </section> : null}
  {openDocument && <div className="campaign-document-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setOpenDocument(null); }}><section className="campaign-document-modal" role="dialog" aria-modal="true" aria-labelledby="campaign-document-title"><div className="campaign-document-modal-toolbar"><div><span className="eyebrow">STADT SCHLUCHZ · DIGITALE VERWALTUNGSAKTE</span><span className="campaign-document-reference">{openDocument.reference}</span></div><button className="campaign-document-close" onClick={() => setOpenDocument(null)} aria-label="Dokument schließen"><X size={20}/></button></div><article className="campaign-paper"><header className="campaign-paper-letterhead"><div className="campaign-paper-city">STADT SCHLUCHZ</div><div className="campaign-paper-department">{departmentByChapter[selectedChapter || 1]?.name || 'Stadtverwaltung'}<br/>Stadtverwaltung Schluchz</div></header><div className="campaign-paper-meta"><span>Aktenzeichen: {openDocument.reference}</span><span>Schluchz, den {openDocument.date}</span>{openDocument.presentationType === 'archive' && <span>Blatt {String(openDocument.pageNumber || 1).padStart(2, '0')}</span>}</div><div className="campaign-paper-type">{openDocument.kind}</div><h2 id="campaign-document-title">{openDocument.title}</h2><div className="campaign-paper-address"><div><small>Von</small><strong>{openDocument.from}</strong></div><div><small>An</small><strong>{openDocument.to}</strong></div><div className="campaign-paper-assignment"><small>Bearbeitung</small><strong>{campaign.playerName}<br/>Sachbearbeitung Haushalt</strong></div></div><div className="campaign-paper-subject"><small>Betreff</small><strong>{openDocument.subject}</strong></div>{openDocument.presentationType === 'table' && <div className="campaign-paper-table-heading"><span>ANLAGE · TABELLENKALKULATION</span><strong>{openDocument.title}</strong><small>Aktenzeichen {openDocument.reference} · Stand {openDocument.date}</small></div>}{openDocument.presentationType === 'table' && <div className="campaign-paper-table-wrap"><table className="campaign-evidence-table"><thead><tr>{openDocument.table?.columns.map((column,index)=><th key={index}>{column}</th>)}</tr></thead><tbody>{openDocument.table?.rows.map((row,index)=><tr key={index} className={/^(Summe|Gesamt|Zwischensumme)/i.test(row[0]||'')?'campaign-table-total':''}>{row.map((cell,cellIndex)=><td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>}{openDocument.presentationType !== 'table' && <CaseDocumentBody document={openDocument}/>} {openDocument.kind !== 'E-Mail' && <footer className="campaign-paper-signature"><span>Mit freundlichen Grüßen</span><strong>{openDocument.from}</strong><span>Stadt Schluchz · {departmentByChapter[selectedChapter || 1]?.name}</span><div className="campaign-paper-seal">STADT<br/>SCHLUCHZ</div></footer>}<div className="campaign-paper-footer">Stadt Schluchz · Rathausplatz 1 · 12345 Schluchz · Telefon 02100 / 555-0 · www.schluchz.example</div></article></section></div>}</main>;
}
