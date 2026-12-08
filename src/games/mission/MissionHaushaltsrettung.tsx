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
      'E-Mail der Kämmereileitung (07:58 Uhr, Betreff „Arbeitsstand Haushaltsentwurf 2027“): „Der Entwurf des Haushaltsplans weist im kommenden Jahr ein negatives ordentliches Ergebnis aus. Die Aufstellung ist noch nicht abgeschlossen.“',
      'Vorbericht zum Haushaltsentwurf 2027, Arbeitsstand 30. November 2026: Ordentliche Erträge 48,6 Mio. €; ordentliche Aufwendungen 52,1 Mio. €. Die Ertragszahl enthält bereits den für 2027 angesetzten Gewerbesteuerwert von 9,1 Mio. €, der auf der zuletzt validierten Prognose für 2026 beruht.',
      'Liquiditätsübersicht, Datenstand 28. November 2026: Für Januar 2027 sind Zahlungseingänge und -ausgänge noch nicht vollständig aktualisiert. Ein kurzfristiger Liquiditätsengpass ist weder belegt noch ausgeschlossen.',
      'Investitionsübersicht, Stand 30. November 2026: Für bereits beschlossene Investitionen im Haushaltsjahr 2027 sind Kreditaufnahmen von 6,0 Mio. € vorgesehen. Der Betrag ist eine Finanzierungsermächtigung im Planungsentwurf, kein Ertrag.'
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
      'Kontenblatt Ergebnisrechnung 2027, Arbeitsstand 30. November 2026: Die folgenden Einzelpositionen sind dem ordentlichen Ergebnis zugeordnet.',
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
      'A · Ordentliches Ergebnis: Fehlbetrag von 3,5 Mio. € im Haushaltsentwurf 2027, Arbeitsstand 30. November 2026.',
      'B · Investitionsfinanzierung: vorgesehene Investitionskreditaufnahme von 6,0 Mio. € für konkrete Investitionsmaßnahmen des Haushaltsjahres 2027.',
      'C · Liquidität: ausgewiesener Bestand liquider Mittel von 4,2 Mio. € zum Stichtag 30. November 2026; die zwischenzeitlichen Zahlungsströme sind noch nicht vollständig verarbeitet.',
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
      'Ursprünglicher Haushaltsplan 2026: Gewerbesteuer-Ertragsansatz 12.400.000 € für das gesamte Haushaltsjahr. Die aktuelle Prognose für 2026 beträgt 9.100.000 €; dieser Wert wurde als vorsichtige Planungsgrundlage auch für den Gewerbesteueransatz 2027 im Vorbericht aus Kapitel 1 übernommen.',
      'Prognoseblatt der Steuerstelle, Stand 30. September 2026: erwarteter Jahresertrag 9.100.000 € für das Haushaltsjahr 2026. Die Prognose berücksichtigt bekannte Veranlagungen, Vorauszahlungen, erwartete Erstattungen und die Einschätzung für das vierte Quartal.',
      'Kassenbericht 2026: Bis einschließlich 30. September 2026 sind 4.700.000 € eingegangen. Der Bericht bildet Einzahlungen ab und ist kein vollständiger Nachweis des erwarteten Jahresertrags.',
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
      'Planansatz 2026: 12.400.000 € für das Gesamtjahr.',
      'Aktuelle Jahresprognose 2026: 9.100.000 € für das Gesamtjahr.',
      'Bisherige Einzahlungen bis 30. September 2026: 4.700.000 € – diese Zahl ist für die Differenz zwischen Plan und Jahresprognose nicht einzusetzen.',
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
      'Überleitung Plan 2026 zu Prognose 2026: 12.400.000 € − 9.100.000 € = 3.300.000 € Unterschreitung.',
      'Ursache A – Einmaleffekt: 2.200.000 €. Der ursprüngliche Planansatz 2026 von 12.400.000 € übernahm eine erhöhte Basis aus früheren Planungsrunden. Diese enthielt noch 2.200.000 € aus der einmaligen Nachzahlung 2021; ein wiederkehrender Steuerfall ist dafür nicht nachgewiesen.',
      'Ursache B – Wirtschaftliche Entwicklung: 600.000 €. Die Steuerstelle bewertet die aktuelle Bemessungsgrundlage und Vorauszahlungen schwächer als bei der Planaufstellung.',
      'Ursache C – Erstattungen und Herabsetzungen: 500.000 €. Für den Prognosezeitraum werden zusätzliche Minderungen erwartet.',
      'Kontrollhinweis: Die drei Ursachen sind vorläufige Analysewerte und ergeben zusammen die gesamte Planabweichung. Die Zuordnung ist noch anhand der Einzelfälle zu belegen.'
    ],
    type: 'number', answer: '1100000', placeholder: 'Verbleibender Betrag in Euro',
    hints: ['Prüfe zunächst, ob die drei Ursachen zusammen die zuvor berechnete Abweichung ergeben.', 'Für die Frage nach dem verbleibenden Betrag wird nur Ursache A als ausdrücklich einmalig herausgerechnet.', '3.300.000 € Gesamtabweichung minus 2.200.000 € Einmaleffekt. Kontrollrechnung: 600.000 € + 500.000 €.'],
    explanation: 'Richtig: 3.300.000 € − 2.200.000 € = 1.100.000 €. Derselbe Betrag ergibt sich aus 600.000 € wirtschaftlicher Entwicklung plus 500.000 € erwarteten Erstattungen und Herabsetzungen. Die 2,2 Mio. € erklären den aus früheren Planungsrunden fortgeschriebenen Einmaleffekt im Planansatz 2026; der Rest von 1,1 Mio. € ist damit noch nicht automatisch dauerhaft. Auch die beiden übrigen Ursachen müssen anhand aktueller Steuerdaten und Einzelfallnachweise geprüft werden.'
  },
  {
    id: 'tax-response', title: 'Die Prognose belastbar machen', scene: '11:38 Uhr · Risikovermerk für die Kämmereileitung',
    task: 'Vor der nächsten Haushaltsberatung muss die Kämmerei entscheiden, wie sie mit der Prognose und den offenen Risiken umgeht. Welche Vorlage ist fachlich am belastbarsten und vermeidet sowohl eine Schönrechnung als auch eine vorschnelle Fortschreibung?',
    evidence: [
      'Basisszenario der Steuerstelle: 9.100.000 € Jahresertrag; darin sind bekannte Erstattungen und die aktuelle Einschätzung des vierten Quartals bereits berücksichtigt.',
      'Risikovermerk der Steuerstelle vom 02. Dezember 2026: Für einen größeren Gewerbesteuerfall ist eine Herabsetzung von bis zu 800.000 € möglich. Der Vorgang ist noch nicht entschieden und im Basisszenario nicht als sicherer Minderertrag angesetzt.',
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
      "Projektstatusbericht PS-12/2026 vom 02. Dezember 2026: Beschlossener Kostenrahmen 8.400.000 €; davon 3.100.000 € bereits gezahlt und 5.300.000 € aus dem Ursprungsauftrag gebunden.",
      "Die beiden Beträge sind Bestandteile desselben Kostenrahmens und dürfen nicht zusätzlich zum Rahmen addiert werden. Der Kostenrahmen ist brutto angegeben; die Projektsteuerung führt Zahlungen und Bindungen im Kostenbericht auf derselben Preisbasis.",
      "Zusätzlich prognostizierte Mehrkosten: 1.800.000 € gegenüber dem ursprünglichen Rahmen. Darin enthalten sind 750.000 € bauliche Befunde, 450.000 € Preis-/Vertragsentwicklung und 600.000 € optionale Ausstattungs- und Flächenwünsche. Die 600.000 € sind im aktuellen Szenario enthalten, aber noch nicht beauftragt."
    ],
    type: 'choice', options: [
      'Die Endkostenprognose beträgt 8.400.000 € und entspricht damit dem ursprünglichen Kostenrahmen.',
      'Die Endkostenprognose beträgt 8.400.000 €, weil bereits gezahlte und noch gebundene Beträge nicht zum Projektaufwand gehören.',
      'Die Endkostenprognose beträgt 10.200.000 € und liegt damit 1.800.000 € über dem ursprünglichen Kostenrahmen.',
      'Der zusätzliche Finanzierungsbedarf beträgt 1.800.000 € und entspricht zugleich den gesamten noch offenen Rechnungen.'
    ], answer: 'Die Endkostenprognose beträgt 10.200.000 € und liegt damit 1.800.000 € über dem ursprünglichen Kostenrahmen.', hints: ['Der ursprüngliche Kostenrahmen umfasst bereits gezahlte und noch gebundene Beträge.', 'Die Mehrkosten kommen zusätzlich zum ursprünglichen Kostenrahmen hinzu.', '8.400.000 € + 1.800.000 € ergibt die aktuelle Gesamtkostenprognose.'], explanation: 'Richtig. Der ursprüngliche Kostenrahmen von 8,4 Mio. € ist durch Zahlungen und vertragliche Bindungen vollständig abgebildet. Die zusätzlichen erwarteten Kosten von 1,8 Mio. € führen zu einer aktuellen Gesamtkostenprognose von 10,2 Mio. €. Bereits gezahlte Beträge dürfen nicht ein zweites Mal addiert werden.' },
  { id: 'build-overrun', title: 'Die Überschreitung beziffern', scene: '13:28 Uhr · Kostenkontrolle', task: 'Die aktuelle Gesamtkostenprognose liegt bei 10.200.000 €, der beschlossene Kostenrahmen bei 8.400.000 €. Wie hoch ist die prognostizierte Überschreitung in Euro?', evidence: [
      "Beschlossener Rahmen: 8.400.000 €; aktuelle Endkostenprognose laut Projektstatusbericht PS-12/2026: 10.200.000 € brutto. Der Wert umfasst den ursprünglichen Leistungsumfang und die derzeit prognostizierten Zusatzleistungen.",
      "Bereits gezahlt: 3.100.000 €; vertraglich gebunden: 5.300.000 €; erwartete zusätzliche Kosten: 1.800.000 €.",
      "Die Endkostenprognose ist nicht mit dem noch offenen Zahlungsbedarf gleichzusetzen."
    ],
    type: 'number', answer: '1800000', placeholder: 'Betrag in Euro', hints: ['Vergleiche Prognose und ursprünglichen Kostenrahmen.', 'Die Prognose liegt über dem Kostenrahmen.', '10.200.000 € minus 8.400.000 €.'], explanation: 'Genau: 10.200.000 € − 8.400.000 € = 1.800.000 €. Das Projekt wird nach aktuellem Stand 1,8 Mio. € teurer als ursprünglich vorgesehen.' },
  { id: 'build-causes', title: 'Woher kommen die Mehrkosten?', scene: '14:02 Uhr · Nachtrag zum Projektbericht', task: 'Der Projektbericht nennt drei Mehrkostenblöcke: 750.000 € für zusätzliche Arbeiten wegen unerwarteter baulicher Befunde, 450.000 € für Preissteigerungen und 600.000 € für nachträglich beschlossene zusätzliche Ausstattungs- und Flächenwünsche. Wie hoch ist die Summe dieser drei Blöcke?', evidence: [
      "Nachtrag zum Projektstatusbericht PS-12/2026 vom 02. Dezember 2026 – bauliche Befunde: 750.000 €; nach Fachplanung für eine sichere und funktionsfähige Fertigstellung erforderlich.",
      "Preis- und Vertragsentwicklung: 450.000 €; Anspruchshöhe und Nachweise noch zu prüfen.",
      "Zusätzliche Ausstattung und Flächenwünsche: 600.000 €; laut Auftragsregister vom 02. Dezember 2026 noch nicht beauftragt. Dieser Block ist eine optionale Variante im aktuellen Prognoseszenario und kann bei Verzicht entfallen. Ohne diese Wünsche läge die Prognose rechnerisch bei 9.600.000 €. Die drei Blöcke ergeben zusammen 1.800.000 €."
    ],
    type: 'number', answer: '1800000', placeholder: 'Betrag in Euro', hints: ['Es handelt sich um drei getrennte Kostenursachen.', 'Addiere 750.000 €, 450.000 € und 600.000 €.', 'Die Summe muss mit der zuvor ermittelten Überschreitung abgeglichen werden.'], explanation: 'Richtig: 750.000 € + 450.000 € + 600.000 € = 1.800.000 €. Damit ist die rechnerische Überleitung zur Überschreitung vollständig. Inhaltlich sind die Ursachen dennoch unterschiedlich: bauliche Befunde, Preisentwicklung und zusätzliche Leistungswünsche benötigen jeweils eine eigene Bewertung.' },
  { id: 'build-decision', title: 'Der nächste Beschluss', scene: '14:35 Uhr · Krisensitzung mit dem Gebäudemanagement', task: 'Das Gebäudemanagement möchte weitere Ausstattungswünsche aufnehmen. Gleichzeitig sind die Ursachen der bereits bekannten Mehrkosten noch nicht vollständig geprüft. Welche Empfehlung ist für den Krisenstab am belastbarsten?', evidence: [
      "750.000 € bauliche Befunde: fachlich erforderlich, technische Nachweise sind im Prüfbericht der Bauleitung vom 02. Dezember 2026 zu dokumentieren.",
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
  { id: 'grant-eligibility', title: 'Was ist überhaupt förderfähig?', scene: '09:14 Uhr · Fördermittelakte Stadtteilzentrum', task: 'Der Entwurf des Förderbescheids zum Programm STZ-26 nennt eine Bemessungsgrenze von 3.000.000 €. Die aktuelle Projektprognose beträgt 10.200.000 €. Welche Kostenbasis darf nach den vorliegenden Programmunterlagen höchstens angesetzt werden?', evidence: [
      "Gesamte Endkostenprognose laut Projektstatusbericht PS-12/2026 vom 02. Dezember 2026: 10.200.000 €.",
      "Kostenblatt Förderprogramm STZ-26, geprüfter Stand 02. Dezember 2026: Rohbau und Tragwerk 2.200.000 €, technische Gebäudeausrüstung 800.000 €, barrierefreie Erschließung 400.000 €; zusammen 3.400.000 €. Grundstückserwerb, bewegliche Ausstattung und zusätzliche Nutzerwünsche sind nach dem Programmentwurf nicht förderfähig.",
      "Programmobergrenze der Bemessungsgrundlage: 3.000.000 €. Die Obergrenze gilt unabhängig davon, dass die nach Kostenarten grundsätzlich förderfähigen Ausgaben 3.400.000 € betragen."
    ],
    type: 'choice', options: [
      'Die gesamten Projektkosten von 10.200.000 € sind förderfähig, weil sie demselben Bauprojekt zugeordnet sind.',
      'Für die Förderberechnung sind nur die anerkannten Kostenarten bis zur Bemessungsgrenze von 3.000.000 € maßgeblich.',
      'Die Bemessungsgrenze von 3.000.000 € entspricht automatisch dem bewilligten Zuschussbetrag.',
      'Bereits bezahlte Rechnungen sind unabhängig vom Förderbescheid vollständig förderfähig.'
    ], answer: 'Für die Förderberechnung sind nur die anerkannten Kostenarten bis zur Bemessungsgrenze von 3.000.000 € maßgeblich.', hints: ['Gesamtkosten eines Projekts und förderfähige Ausgaben sind nicht dasselbe.', 'Die Akte nennt ausdrücklich eine begrenzte förderfähige Bemessungsgrundlage.', 'Die 3 Mio. € sind die Basis für die Berechnung, nicht bereits die Höhe des Zuschusses.'], explanation: 'Richtig. Die Förderfähigkeit richtet sich nach den Bedingungen des konkreten Programms. Nach dem vorliegenden Programmentwurf können höchstens 3,0 Mio. € als Bemessungsgrundlage angesetzt werden. Die übrigen Projektkosten werden dadurch nicht automatisch förderfähig.' },
  { id: 'grant-amount', title: 'Den möglichen Zuschuss berechnen', scene: '09:36 Uhr · Förderquoten und Höchstbetrag', task: 'Das Programm sieht einen Zuschuss von 40 % der anerkannten förderfähigen Kosten vor, höchstens jedoch 1.200.000 €. Bei einer Bemessungsgrundlage von 3.000.000 €: Wie hoch wäre der Zuschuss nach dieser Regel?', evidence: [
      "Programmentwurf STZ-26, Stand 02. Dezember 2026: anerkannte Bemessungsgrundlage höchstens 3.000.000 €.",
      "Förderquote: 40 %; absoluter Höchstbetrag: 1.200.000 €.",
      "Der rechnerische Betrag darf weder die Förderquote noch den absoluten Höchstbetrag überschreiten."
    ],
    type: 'number', answer: '1200000', placeholder: 'Betrag in Euro', hints: ['Berechne zunächst 40 % von 3.000.000 €.', '40 % entsprechen 0,4.', '3.000.000 € × 0,4 = 1.200.000 €. Prüfe anschließend den Höchstbetrag.'], explanation: 'Genau: 3.000.000 € × 40 % = 1.200.000 €. Der errechnete Betrag entspricht genau dem Höchstbetrag. Ein höherer Zuschuss kann nach den hier vorgegebenen Spielbedingungen nicht angesetzt werden.' },
  { id: 'grant-own-share', title: 'Was bleibt bei der Stadt?', scene: '10:02 Uhr · Finanzierungsübersicht', task: 'Die Gesamtkostenprognose des Stadtteilzentrums beträgt 10.200.000 €. Unter den angenommenen Förderbedingungen könnten 1.200.000 € Zuschuss gewährt werden. Wie hoch wäre der kumulierte kommunale Finanzierungsanteil an den Gesamtkosten, wenn der Zuschuss vollständig bewilligt würde? Gesucht ist nicht der noch offene Zahlungsbedarf ab heute.', evidence: [
      "Endkostenprognose: 10.200.000 €.",
      "Rechnerisch möglicher Zuschuss: 1.200.000 €; der Antrag ist noch nicht bewilligt.",
      "Weitere Eigen- oder Drittmittel sind in dieser vereinfachten Rechnung nicht ausgewiesen; Projektfinanzierungsbedarf ist nicht gleich jährlicher Ergebnisfehlbetrag."
    ],
    type: 'number', answer: '9000000', placeholder: 'Betrag in Euro', hints: ['Der Zuschuss deckt nicht die gesamten Projektkosten.', 'Ziehe den möglichen Zuschuss von den Gesamtkosten ab.', '10.200.000 € − 1.200.000 €.'], explanation: 'Richtig: 10.200.000 € − 1.200.000 € = 9.000.000 €. Selbst bei vollständiger Bewilligung müsste die Stadt kumuliert 9,0 Mio. € der Gesamtkosten aus eigenen oder weiteren Drittmitteln decken. Das ist der kommunale Finanzierungsanteil über die gesamte Projektlaufzeit, nicht der noch offene Zahlungsbedarf ab heute. Die Förderung löst die Kostenüberschreitung also nicht allein.' },
  { id: 'grant-deadline', title: 'Der riskante nächste Schritt', scene: '10:27 Uhr · Vergabevermerk und Förderbedingungen', task: 'Der Fachbereich möchte den nächsten Bauauftrag sofort vergeben. In den vorliegenden Förderbedingungen steht: Ein vorzeitiger Maßnahmenbeginn ist grundsätzlich förderschädlich, sofern keine ausdrückliche schriftliche Zustimmung vorliegt. Der Förderantrag ist eingereicht, ein Bewilligungsbescheid liegt aber noch nicht vor. Was sollte die Kämmerei empfehlen?', evidence: [
      "Förderstatus, Aktenstand 03. Dezember 2026: Antrag eingereicht; noch keine Bewilligung und keine schriftliche Zustimmung zum vorzeitigen Maßnahmenbeginn dokumentiert.",
      "Nebenbestimmung im Programmentwurf: Ein vorzeitiger Beginn kann ohne vorherige schriftliche Zustimmung zum Förderausschluss führen.",
      "Ein Auftrag ist noch nicht vergeben; eine Verschiebung kann aber Termin- und Folgekosten auslösen."
    ],
    type: 'choice', options: [
      'Der Förderantrag gilt mit seiner Einreichung als Bewilligung und berechtigt zur sofortigen Auftragsvergabe.',
      'Die Auftragsvergabe ist zulässig; die Förderstelle wird nachträglich über den Maßnahmenbeginn informiert.',
      'Eine Vergabe setzt die Prüfung des schriftlichen Bewilligungsstands und seiner Bedingungen voraus. Ein vorzeitiger Maßnahmenbeginn erfordert zuvor eine ausdrückliche schriftliche Zustimmung.',
      'Die Förderung ist bereits verbindlich zugesagt, weil die Förderquote im Antragsentwurf genannt wird.'
    ], answer: 'Eine Vergabe setzt die Prüfung des schriftlichen Bewilligungsstands und seiner Bedingungen voraus. Ein vorzeitiger Maßnahmenbeginn erfordert zuvor eine ausdrückliche schriftliche Zustimmung.', hints: ['Ein Förderantrag ist noch kein Bewilligungsbescheid.', 'Der Text nennt ausdrücklich eine mögliche Förderschädlichkeit des vorzeitigen Beginns.', 'Entscheidend ist eine schriftliche Zustimmung vor dem kritischen Schritt, nicht eine nachträgliche Information.'], explanation: 'Genau. Nach den vorliegenden Programmbedingungen darf die Stadt nicht allein auf den eingereichten Antrag vertrauen. Vor dem Auftrag muss der Bewilligungsstand geprüft werden; ein vorzeitiger Beginn benötigt gegebenenfalls die ausdrücklich schriftliche Zustimmung der Förderstelle. Die konkrete Förderakte und die tatsächlich geltenden Nebenbestimmungen wären im echten Fall maßgeblich.' }
];


const chapterFivePuzzles: Puzzle[] = [
  { id: 'duties-classify', title: 'Was ist wirklich disponibel?', scene: '09:08 Uhr · Übersicht der Fachbereiche', task: 'Die Fachbereiche haben ihre Leistungen mit einer ersten rechtlichen und vertraglichen Einordnung versehen. Welche Position ist in der vorliegenden Fachbereichsübersicht ausdrücklich als freiwilliges Angebot ohne individuellen gesetzlichen Leistungsanspruch und ohne längerfristige Bindung gekennzeichnet?', evidence: [
      "Fall A: gesetzlicher Leistungsanspruch bei erfüllten Voraussetzungen; die Rechtsstelle hat Anspruchsgrundlage und Voraussetzungen in der Einzelfallakte geprüft. Die Übersicht fasst das Ergebnis zusammen.",
      "Fall B: mehrjähriger Wartungsvertrag mit Kündigungsfrist.",
      "Fall C: freiwilliges Stadtteil-Sommerfest ohne individuellen gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag; einzelne Bestellungen sind separat zu prüfen.",
      "Fall D: Verkehrssicherungspflicht für städtische Wege und öffentliche Gebäude; Umfang und Zuständigkeit sind in der kommunalen Dienstanweisung dokumentiert."
    ],
    type: 'choice', options: [
      'Die Bearbeitung gesetzlich geregelter Leistungsansprüche bei erfüllten Anspruchsvoraussetzungen ist eine Pflichtaufgabe.',
      'Die Erfüllung einer bereits eingegangenen vertraglichen Verpflichtung ist eine freiwillige, jederzeit beendbare Leistung.',
      'Das jährliche Stadtteil-Sommerfest ohne gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag ist eine freiwillige Leistung.',
      'Die Erfüllung einer konkret benannten gesetzlichen Verkehrssicherungspflicht ist eine freiwillige Leistung.'
    ], answer: 'Das jährliche Stadtteil-Sommerfest ohne gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag ist eine freiwillige Leistung.', hints: ['Die Akte enthält nicht nur die Bezeichnung der Leistung, sondern auch Angaben zu Anspruch und Bindung.', 'Eine gesetzliche Pflicht oder ein bestehender Vertrag ist nicht allein durch einen Sparbeschluss erledigt.', 'Gesucht ist die Position, die ausdrücklich weder einen individuellen gesetzlichen Anspruch noch eine längerfristige vertragliche Bindung hat.'], explanation: 'Richtig. Nach der dokumentierten fachlichen Einordnung ist das Sommerfest ein freiwilliges Angebot ohne längerfristige Bindung. Vor einer tatsächlichen Einstellung wären dennoch Einzelbestellungen, Förderbindungen und mögliche kommunale Selbstbindungen zu prüfen. Daraus folgt nicht, dass jede Kultur- oder Freizeitaufgabe in jeder Kommune rechtlich gleich einzuordnen wäre. Maßgeblich sind immer die konkreten gesetzlichen, vertraglichen und tatsächlichen Rahmenbedingungen.' },
  { id: 'duties-savings', title: 'Die realistische Einsparung', scene: '09:42 Uhr · Vertrags- und Haushaltsübersicht', task: 'Für das nächste Haushaltsjahr sind beim Sommerfest 260.000 € eingeplant, davon sind bereits 80.000 € vertraglich gebunden. Bei einer freiwilligen Erweiterung des Jugendangebots stehen 420.000 € im Plan, davon sind 120.000 € gebunden. Wenn beide Angebote für das nächste Jahr im noch nicht gebundenen Umfang entfallen, wie hoch ist die rechnerisch mögliche Einsparung?', evidence: [
      "Haushaltsentwurf 2027, Produktübersicht Stand 30. November 2026 – Sommerfest, Produkt 281.10: Planansatz 260.000 €, davon 80.000 € durch Sicherheitsdienst, Bühne und bereits ausgelöste Bestellungen gebunden.",
      "Erweiterung Jugendangebot, Produkt 362.40: Planansatz 420.000 €, davon 120.000 € durch laufende Trägervereinbarungen und bereits bestellte Ferienangebote gebunden.",
      "Gesucht ist nur der nicht gebundene Teil. Kündigungs-, Abwicklungs-, Personal- und Folgekosten sowie Auswirkungen auf Teilnehmende sind noch nicht bewertet."
    ],
    type: 'number', answer: '480000', placeholder: 'Betrag in Euro', hints: ['Nicht der gesamte Planansatz ist noch frei disponibel.', 'Ziehe bei jedem Angebot zuerst die gebundenen Beträge ab.', 'Sommerfest: 260.000 € − 80.000 €; Jugendangebot: 420.000 € − 120.000 €. Addiere beide Restbeträge.'], explanation: 'Genau: Beim Sommerfest wären 180.000 € und beim erweiterten Jugendangebot 300.000 € noch nicht gebunden. Zusammen ergibt das rechnerisch 480.000 €. Das ist eine mögliche Einsparung unter den Spielannahmen, kein automatischer Beschluss und keine Aussage über die Auswirkungen auf Nutzerinnen und Nutzer.' },
  { id: 'duties-recurring', title: 'Einmalig oder dauerhaft?', scene: '10:16 Uhr · Konsolidierungsübersicht', task: 'Zusätzlich könnte die Stadt einmalig 70.000 € durch den Verzicht auf eine geplante Möblierung sparen. Die Reduzierung der beiden freiwilligen Angebote würde unter den Annahmen des Falls jährlich 480.000 € einsparen. Welche Aussage ist richtig?', evidence: [
      "Einzelne Möblierungsbeschaffung: 70.000 € einmalig; in Folgejahren keine gleichartige Beschaffung eingeplant.",
      "Dauerhafte Reduzierung zweier Angebote: rechnerisch 480.000 € pro Jahr, solange die Entscheidung fortgeführt wird.",
      "Die 480.000 € sind rechnerisch nicht gebundene Planansätze, keine bestätigte Nettoeinsparung. Kündigungs-, Abwicklungs-, Personal- und Folgekosten sowie Auswirkungen auf Teilnehmende sind noch nicht eingerechnet."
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
      "Ursprünglicher Aufwandsplan 2027: 52.100.000 €.",
      "Zusätzliche Prognoseänderungen gegenüber dem Planstand 30.09.2026: Personal +450.000 € (Tarif- und Besetzungsprognose), Energie +300.000 € (aktualisierte Liefer- und Verbrauchsprognose), Erstattungsaufwendungen +150.000 € (neue Fallzahl- und Abrechnungsprognose). Die Fachbereiche haben die Beträge zum 02.12.2026 gemeldet.",
      "Offene Bestellungen +400.000 € (Kostenstellen 111.20 und 541.10, Bestelllauf 28.11.2026) sind laut Kontenabgleich bereits im ursprünglichen Plan von 52.100.000 € enthalten. Sie dürfen nicht erneut als zusätzliche Veränderung addiert werden."
    ],
    type: 'choice', options: [
      'Die Personalprognose weist eine zusätzliche Belastung von 450.000 € aus.',
      'Die Energieprognose weist eine zusätzliche Belastung von 300.000 € aus.',
      'Zusätzliche Erstattungsaufwendungen erhöhen die Aufwandsprognose um 150.000 €.',
      'Offene Bestellungen verursachen eine zusätzliche Belastung von 400.000 €.'
    ], answer: 'Offene Bestellungen verursachen eine zusätzliche Belastung von 400.000 €.', hints: ['Prüfe, ob die Position bereits im ursprünglichen Planansatz steckt.', 'Eine bereits enthaltene Verpflichtung darf nicht ein zweites Mal hinzugerechnet werden.', 'Der Hinweis benennt ausdrücklich die offenen Bestellungen als Bestandteil des Planansatzes.'], explanation: 'Richtig. Die offenen Bestellungen von 400.000 € sind laut Aktenhinweis bereits im ursprünglichen Planansatz enthalten. Werden sie erneut addiert, entsteht eine Doppelzählung. Die übrigen drei Positionen sind in dieser Auswertung zusätzliche Prognoseveränderungen.' },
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
      "Die fehlerhafte Fassung Version 1.3 vom 02. Dezember 2026 wurde bereits an die Verwaltungsleitung, das Gebäudemanagement und den Fachbereich Soziales verteilt.",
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
  { id: 'politics-oneoff', title: 'Was trägt dauerhaft?', scene: '08:55 Uhr · Rückmeldung aus der Bürgerschaft', task: 'Dem Krisenteam liegen vier Maßnahmen mit modellierten jährlichen Wirkungen und qualitativen Bewertungsindikatoren vor: A Prozessoptimierung 280.000 € jährlich / 8 von 10; B Kürzung eines Bibliothekstages 420.000 € jährlich / 4 von 10; C Absenkung des jährlichen Ansatzes im Wirtschaftsförderfonds durch Neupriorisierung 220.000 € jährlich / 7 von 10; D Verschiebung einer einmaligen Gerätebeschaffung 150.000 € einmalig / 9 von 10. Welche Maßnahme darf nicht als wiederkehrende jährliche Einsparung angesetzt werden?', evidence: [
      "Maßnahmenmatrix der Kämmerei, Stand 02. Dezember 2026 – A Prozessoptimierung im zentralen Beschaffungs- und Rechnungsworkflow: 280.000 € jährlich; Modellwert 8/10. Die Kalkulation setzt sich aus 120.000 € weniger externen Prozessleistungen, 90.000 € vermiedenen Eilbeschaffungen und 70.000 € geringeren manuellen Bearbeitungskosten zusammen.",
      "B Kürzung eines Bibliothekstages: 420.000 € jährlich; Modellwert 4/10. Der Betrag umfasst Personal-, Öffnungs- und Betriebskosten. C Absenkung des jährlichen Ansatzes im gesonderten Wirtschaftsförderfonds durch Neupriorisierung: 220.000 € jährlich; Modellwert 7/10. Maßnahme C betrifft nicht die in Kapitel 5 betrachteten Budgets für Sommerfest und Jugendangebot.",
      "D Verschiebung einer einzelnen Gerätebeschaffung: 150.000 € einmalig; Modellwert 9/10. Die Werte sind interne qualitative Bewertungsindikatoren auf einer Skala von 0 bis 10; sie berücksichtigen Leistungszugang, Betroffenheit und Umsetzbarkeit und sind keine Ergebnisse einer Bürgerbefragung."
    ],
    type: 'choice', options: [
      'Maßnahme A ist die Prozessoptimierung mit einer jährlichen finanziellen Wirkung.',
      'Maßnahme B ist die Kürzung eines Bibliothekstages mit einer jährlichen finanziellen Wirkung.',
      'Maßnahme C ist die Neupriorisierung eines Förderbudgets mit einer jährlichen finanziellen Wirkung.',
      'Maßnahme D ist die Verschiebung einer einmaligen Gerätebeschaffung und damit kein jährlich wiederkehrender Einsparungseffekt.'
    ], answer: 'Maßnahme D ist die Verschiebung einer einmaligen Gerätebeschaffung und damit kein jährlich wiederkehrender Einsparungseffekt.', hints: ['Achte nicht nur auf den Betrag, sondern auf die zeitliche Wirkung.', 'Drei Maßnahmen sind ausdrücklich jährlich beziffert.', 'Die Gerätebeschaffung ist eine einmalige Ausgabe und ihre Verschiebung ist deshalb keine jährliche Dauereinsparung.'], explanation: 'Richtig. Die verschobene Gerätebeschaffung entlastet einmalig um 150.000 €. Sie kann nicht Jahr für Jahr als strukturelle Einsparung fortgeschrieben werden. Die qualitativen Bewertungswerte sind interne Einschätzungen und keine Ergebnisse einer Bürgerbefragung.' },
  { id: 'politics-package', title: 'Das tragfähige Maßnahmenpaket', scene: '09:24 Uhr · Entscheidungsmatrix', task: 'Der Stadtrat hat für ein erstes Paket zwei Bedingungen formuliert: mindestens 500.000 € wiederkehrende jährliche Entlastung und einen durchschnittlichen qualitativen Bewertungsindikator von mindestens 7,5 von 10. Welche Kombination erfüllt beide Bedingungen? Die Werte A bis D stehen in der vorigen Akte.', evidence: [
      "Zielvorgabe: mindestens 500.000 € wiederkehrende jährliche Entlastung.",
      "Zusatzbedingung: durchschnittlicher modellierter Bewertungsindikator mindestens 7,5 von 10. Der Indikator ist eine interne qualitative Einschätzung und keine gemessene Zustimmung der Bevölkerung.",
      "A: 280.000 €/8; B: 420.000 €/4; C: 220.000 €/7; D: 150.000 € einmalig/9. D zählt nicht zur jährlichen Zielgröße."
    ],
    type: 'choice', options: [
      'Die Kombination A und B umfasst Prozessoptimierung sowie die Kürzung eines Bibliothekstages.',
      'Die Kombination A und C umfasst die Prozessoptimierung sowie die Absenkung des jährlichen Ansatzes im Wirtschaftsförderfonds.',
      'Die Kombination B und C umfasst die Kürzung eines Bibliothekstages sowie die Absenkung des jährlichen Ansatzes im Wirtschaftsförderfonds.',
      'Die Kombination A und D umfasst die Prozessoptimierung sowie die Verschiebung einer einmaligen Gerätebeschaffung.'
    ], answer: 'Die Kombination A und C umfasst die Prozessoptimierung sowie die Absenkung des jährlichen Ansatzes im Wirtschaftsförderfonds.', hints: ['Die einmalige Maßnahme D zählt nicht zur jährlichen Zielgröße.', 'Prüfe für jede Kombination sowohl die Summe der jährlichen Einsparungen als auch den Mittelwert der qualitativen Bewertungsindikatoren.', 'A + C ergibt 280.000 € + 220.000 € und einen Bewertungsindikator-Mittelwert aus 8 und 7.'], explanation: 'Genau. A + C erreicht 500.000 € jährlich. Der durchschnittliche Bewertungsindikator beträgt (8 + 7) ÷ 2 = 7,5. A + B und B + C erreichen zwar höhere Einsparungen, unterschreiten aber die vorgegebene qualitative Bewertungsschwelle. D ist nur einmalig und darf nicht als jährlicher Beitrag gezählt werden.' },
  { id: 'politics-total', title: 'Die Wirkung beziffern', scene: '09:46 Uhr · Vorlage für den Finanzausschuss', task: 'Das ausgewählte Paket A + C umfasst 280.000 € und 220.000 € wiederkehrende jährliche Einsparungen. Wie hoch ist die gesamte jährliche Entlastung in Euro?', evidence: [
      "Ausgewähltes Paket: A Prozessoptimierung 280.000 € jährlich und C Neupriorisierung des Wirtschaftsförderfonds 220.000 € jährlich.",
      "Die Werte sind Brutto-Modellannahmen und noch keine nachgewiesenen Ist-Einsparungen. Für Maßnahme A liegen eine Prozesskostenhochrechnung und für Maßnahme C ein eigener Förderfonds-Beschlussentwurf vor; die Nettoeffekte sind noch zu bestätigen.",
      "Die spätere Wirkung hängt von Beschluss, Umsetzung, Personal- und Sachkosten sowie dem Realisierungszeitpunkt ab."
    ],
    type: 'number', answer: '500000', placeholder: 'Betrag in Euro', hints: ['Beide ausgewählten Maßnahmen sind jährlich angesetzt.', 'Addiere 280.000 € und 220.000 €.', 'Die Summe ist zugleich die Mindestschwelle des Stadtrats.'], explanation: 'Richtig: 280.000 € + 220.000 € = 500.000 € jährliche Entlastung. Die Rechnung ist nur so belastbar wie die zugrunde liegenden Umsetzungsannahmen; die tatsächliche Wirkung muss später kontrolliert werden.' },
  { id: 'politics-presentation', title: 'Mehr als eine Zahl', scene: '10:12 Uhr · Vorbereitung der öffentlichen Beratung', task: 'Das Paket erfüllt die modellierten Finanz- und Bewertungsschwellen. Wie sollte es der Öffentlichkeit und den politischen Gremien vorgestellt werden?', evidence: [
      "Die Entscheidungsmatrix enthält interne qualitative Bewertungsindikatoren, keine repräsentative Bürgerbefragung.",
      "Die Maßnahmen betreffen unterschiedliche Leistungen und Nutzergruppen.",
      "Die Vorlage soll finanzielle Wirkung, Annahmen, Unsicherheiten und Rückmeldungen sowie spätere Wirkungskontrolle sichtbar machen."
    ],
    type: 'choice', options: [
      'Die Vorlage enthält ausschließlich die Einsparsumme; Auswirkungen auf Angebote und Nutzergruppen sind nicht dokumentiert.',
      'Die internen Bewertungsindikatoren werden als repräsentative Bürgerumfrage ausgewiesen, obwohl keine Befragung stattgefunden hat.',
      'Die Vorlage weist Finanzwirkung, betroffene Leistungen, Annahmen und Unsicherheiten aus, dokumentiert die Beteiligung Betroffener und sieht eine Wirkungskontrolle nach Umsetzung vor.',
      'Das Maßnahmenpaket wird als alternativlos dargestellt; Rückmeldungen von Betroffenen sind ausgeschlossen.'
    ], answer: 'Die Vorlage weist Finanzwirkung, betroffene Leistungen, Annahmen und Unsicherheiten aus, dokumentiert die Beteiligung Betroffener und sieht eine Wirkungskontrolle nach Umsetzung vor.', hints: ['Ein Modellwert ist keine echte Befragung.', 'Transparenz über Auswirkungen und Unsicherheiten gehört zu einer nachvollziehbaren Entscheidung.', 'Die richtige Option verbindet Zahlen, Betroffenenperspektive und spätere Wirkungskontrolle.'], explanation: 'Genau. Die Entscheidungsmatrix ist ein Hilfsmittel, keine politische Legitimation und keine repräsentative Befragung. Eine belastbare Vorlage benennt die finanzielle Wirkung, die betroffenen Leistungen, Annahmen und Unsicherheiten, ermöglicht Rückmeldungen und sieht eine spätere Erfolgskontrolle vor.' }
];


const chapterEightPuzzles: Puzzle[] = [
  { id: 'plan-classify', title: 'Was gehört in den Rettungsplan?', scene: '08:30 Uhr · Konsolidierungswerkstatt', task: 'Das Team sammelt fünf bereits untersuchte Werte: 480.000 € mögliche jährliche Einsparung aus noch nicht gebundenen freiwilligen Angeboten; 500.000 € mögliche jährliche Einsparung aus dem Paket A + C; 3.300.000 € Gewerbesteuerabweichung gegenüber dem Plan; 1.200.000 € möglicher projektbezogener Förderzuschuss; 1.800.000 € prognostizierte Mehrkosten des Bauprojekts. Welche beiden Beträge sind in diesem Fall als wiederkehrende jährliche Verbesserungen des laufenden Ergebnisses vorgesehen?', evidence: [
      "Konsolidierungsübersicht 2027, Stand 03. Dezember 2026 – 480.000 €: rechnerischer jährlicher Spielraum aus den nicht gebundenen Ansätzen der Produkte 281.10 (Sommerfest) und 362.40 (Jugendangebot); noch keine nachgewiesene Nettoeinsparung.",
      "500.000 €: modellierte jährliche Bruttowirkung des Pakets A + C aus zentralem Beschaffungs-/Rechnungsworkflow und gesondertem Wirtschaftsförderfonds. Die Kostenstellen überschneiden sich nicht mit den Produkten 281.10 und 362.40 aus Kapitel 5.",
      "3.300.000 €: Gewerbesteuer-Prognoseabweichung; 1.200.000 €: möglicher projektbezogener Zuschuss; 1.800.000 €: Bauprojektmehrkosten."
    ],
    type: 'choice', options: [
      'Die Beträge von 480.000 € und 500.000 € beschreiben zwei mögliche wiederkehrende jährliche Verbesserungen.',
      'Die Beträge von 3.300.000 € und 1.200.000 € beschreiben zwei wiederkehrende jährliche Verbesserungen.',
      'Die Beträge von 1.200.000 € und 1.800.000 € beschreiben zwei wiederkehrende jährliche Verbesserungen.',
      'Alle fünf Beträge sind jährliche Einsparungen, weil sie im Zusammenhang mit dem Haushalt stehen.'
    ], answer: 'Die Beträge von 480.000 € und 500.000 € beschreiben zwei mögliche wiederkehrende jährliche Verbesserungen.', hints: ['Nicht jeder Betrag, der den Haushalt beeinflusst, ist eine Einsparung.', 'Eine Planabweichung ist nicht automatisch eine neue Maßnahme; ein Projektzuschuss betrifft die Projektfinanzierung.', 'Die beiden jährlichen Einsparungsansätze stammen aus Kapitel 5 und Kapitel 7.'], explanation: 'Richtig. Die 480.000 € und 500.000 € sind in den vorigen Kapiteln als mögliche wiederkehrende Einsparungen erarbeitet worden. Die Gewerbesteuerabweichung beschreibt eine bereits erkannte Prognoseverschlechterung, der Zuschuss ist projektbezogen und die Mehrkosten betreffen das Investitionsprojekt. Diese Größen dürfen nicht als gleichartige jährliche Einsparungen addiert werden.' },
  { id: 'plan-total', title: 'Die jährliche Wirkung', scene: '09:02 Uhr · Konsolidierungsübersicht', task: 'Wenn beide Maßnahmenpakete umgesetzt werden, wie hoch ist ihre gemeinsame wiederkehrende jährliche Entlastung? Gib den Betrag in Euro ein.', evidence: [
      "Maßnahmenpaket Kapitel 5: 480.000 € jährlich im Haushaltsjahr 2027, noch von Prüfung und Umsetzung abhängig.",
      "Maßnahmenpaket Kapitel 7: 500.000 € jährlich im Haushaltsjahr 2027, modellierte Bruttowirkung A + C.",
      "Beide Beträge sind Potenziale für dasselbe Haushaltsjahr 2027, keine bereits realisierten Einsparungen. Die Kostenstellenabgrenzung weist keine Überschneidung zwischen den beiden Paketen aus."
    ],
    type: 'number', answer: '980000', placeholder: 'Betrag in Euro', hints: ['Addiere nur die beiden als jährlich wiederkehrend ausgewiesenen Einsparungsansätze.', '480.000 € plus 500.000 €.', 'Die Summe beträgt 980.000 €.'], explanation: 'Genau: 480.000 € + 500.000 € = 980.000 € jährliche Entlastung. Das ist ein mögliches Maßnahmenvolumen unter den bisherigen Spielannahmen, kein bereits realisierter Haushaltsverbesserungsbetrag.' },
  { id: 'plan-residual', title: 'Die Lücke bleibt sichtbar', scene: '09:25 Uhr · Abgleich mit dem Ausgangsfehlbetrag', task: 'Aus Kapitel 1 ist ein vorläufiger ordentlicher Fehlbetrag von 3.500.000 € bekannt. Unterstellt, die beiden Maßnahmenpakete verbessern das laufende Ergebnis tatsächlich um 980.000 € pro Jahr: Wie hoch wäre der rechnerisch verbleibende Fehlbetrag?', evidence: [
      "Ausgangsfehlbetrag ordentliches Ergebnis im Haushaltsentwurf 2027, Arbeitsstand 30.11.2026: 3.500.000 €. Der Gewerbesteueransatz 2027 von 9.100.000 € verwendet bereits die aktualisierte Prognosebasis aus 2026.",
      "Mögliche jährliche Entlastung aus Kapitel 5: 480.000 €; aus Kapitel 7: 500.000 €.",
      "Die Rechnung unterstellt die vollständige Netto-Wirkung beider Maßnahmen ab Beginn des Haushaltsjahres 2027. Umsetzungszeitpunkte, Anlaufkosten und Minderwirkungen sind hier nicht abgebildet; der Restbetrag ist daher ein optimistisches Szenario."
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
      "17.12.2020, Ratsbeschluss 20/143: Erweiterung des kommunalen Stadtteilangebots ab 01.01.2021. Die Beschlussvorlage enthält eine jährliche Folgekostenschätzung, benennt aber keine dauerhafte Gegenfinanzierung.",
      "2021, Gewerbesteuer-Kassenjournal vom 18.11.2021: einmalige Nachzahlung eines Großbetriebs in Höhe von 2.200.000 €. Der Steuervermerk vom 22.11.2021 kennzeichnet den Vorgang ausdrücklich als nicht wiederkehrend.",
      "Mittelfristige Ergebnisplanung, Arbeitsblatt vom 14.09.2022 (Planungsrunde 2023–2026): Der erhöhte Gewerbesteuerwert wurde in die Folgejahre übertragen und in den folgenden Planungsrunden ohne erneute Prüfung fortgeschrieben. Ein Prüfhinweis zum Einmaleffekt war in der Steuerakte vorhanden, wurde in der Planüberleitung aber nicht berücksichtigt."
    ],
    type: 'choice', options: [
      'Die zeitliche Reihenfolge lautet: Einmaleffekt 2021, Angebotserweiterung 2020, Fortschreibung 2022.',
      'Die zeitliche Reihenfolge lautet: Angebotserweiterung 2020, Einmaleffekt 2021, Fortschreibung 2022.',
      'Die zeitliche Reihenfolge lautet: Fortschreibung 2022, Einmaleffekt 2021, Angebotserweiterung 2020.',
      'Die zeitliche Reihenfolge lautet: Angebotserweiterung 2020, Fortschreibung 2022, Einmaleffekt 2021.'
    ], answer: 'Die zeitliche Reihenfolge lautet: Angebotserweiterung 2020, Einmaleffekt 2021, Fortschreibung 2022.', hints: ['Achte auf die Jahreszahlen in den drei Vermerken.', 'Der laufende Aufwand entstand vor der einmaligen Einnahme.', 'Die Fortschreibung in der Planung erfolgte erst nach dem Eingang der Nachzahlung.'], explanation: 'Richtig. Zuerst wurden 2020 laufende Folgekosten ausgelöst. 2021 kam eine einmalige Gewerbesteuernachzahlung hinzu. 2022 wurde diese Einnahme trotz des Hinweises auf ihren Einmalcharakter weitergeführt. Die zeitliche Abfolge macht den strukturellen Fehler sichtbar.' },
  { id: 'archive-cause', title: 'Der Denkfehler im Haushalt', scene: '09:06 Uhr · Randnotiz aus der Kämmerei', task: 'Die Akte zeigt: Eine einmalige Gewerbesteuernachzahlung wurde zur Finanzierung eines dauerhaft erweiterten Leistungsangebots herangezogen. Der erhöhte Ertragswert wurde anschließend über mehrere Planungsrunden fortgeschrieben, obwohl der Einmalcharakter dokumentiert war. Welcher strukturelle Fehler liegt darin?', evidence: [
      "Die Leistungserweiterung wurde zum 01.01.2021 dauerhaft eingerichtet und erzeugt jährlich wiederkehrende Personal-, Betriebs- und Unterhaltungskosten. Eine Befristung oder automatische Beendigung war im Ratsbeschluss nicht vorgesehen.",
      "Die Gewerbesteuernachzahlung von 2.200.000 € ging einmalig im November 2021 ein. Ein gleichartiger Folgeanspruch oder eine Wiederholung war in der Steuerakte nicht prognostiziert.",
      "Der Steuervermerk vom 22.11.2021 kennzeichnete die Zahlung ausdrücklich als Einmaleffekt; in der mittelfristigen Planüberleitung für 2022 wurde der erhöhte Wert dennoch ohne Bereinigung fortgeschrieben."
    ],
    type: 'choice', options: [
      'Eine einmalige Einnahme wurde als dauerhafte Deckung für laufende Ausgaben behandelt.',
      'Die einmalige Einnahme durfte grundsätzlich nicht im Haushalt gebucht werden.',
      'Jede Gewerbesteuernachzahlung ist zwingend ausschließlich für Investitionen zu verwenden.',
      'Ein dauerhaftes Leistungsangebot darf grundsätzlich nicht aus Steuereinnahmen finanziert werden.'
    ], answer: 'Eine einmalige Einnahme wurde zur dauerhaften Finanzierung laufender Ausgaben verwendet.', hints: ['Vergleiche die Laufzeit der Einnahme mit der Laufzeit der Ausgabe.', 'Die Nachzahlung fiel nur einmal an; die zusätzlichen Leistungen verursachen jedes Jahr Kosten.', 'Das Problem ist die fehlende dauerhafte Deckung eines wiederkehrenden Aufwands.'], explanation: 'Genau. Ein einmaliger Ertrag kann eine dauerhaft wiederkehrende Ausgabe nicht verlässlich finanzieren. Wird er in späteren Planungen als dauerhaft verfügbar behandelt, entsteht eine strukturelle Lücke, sobald die Einnahme nicht erneut anfällt. Die Einnahme war nicht automatisch falsch gebucht; problematisch war die Annahme ihrer Wiederholbarkeit als Finanzierungsgrundlage.' },
  { id: 'archive-cost', title: 'Die Folgekosten beziffern', scene: '09:31 Uhr · Betriebskostenblatt des erweiterten Angebots', task: 'Das erweiterte Angebot verursacht jährlich 350.000 € Personalaufwand, 250.000 € Gebäudebetrieb und 100.000 € laufende Unterhaltung. Wie hoch sind die jährlichen Folgekosten insgesamt?', evidence: [
      "Personalaufwand jährlich: 350.000 € (5,0 Vollzeitäquivalente einschließlich Arbeitgeberanteilen und Vertretungsreserve). Der Wert stammt aus der Personalkostenhochrechnung 2026.",
      "Gebäudebetrieb jährlich: 250.000 € (Energie, Reinigung, Hausdienst und laufender Betrieb des genutzten Gebäudeteils). Grundlage ist die Betriebskostenhochrechnung 2026.",
      "Laufende Unterhaltung jährlich: 100.000 € (Wartung, kleinere Instandhaltung und Verbrauchsmaterial). Alle drei Positionen fallen im Regelbetrieb jedes Jahr an; einmalige Einrichtungskosten sind nicht enthalten."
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
      "Konsolidierungsübersicht 2027, Stand 03. Dezember 2026 – Ausgangsfehlbetrag ordentliches Ergebnis: 3.500.000 €.",
      "Gewerbesteuerprognoseabweichung 2026: 3.300.000 € gegenüber dem ursprünglichen Plan. Die daraus abgeleitete vorsichtige Ansatzhöhe von 9.100.000 € ist bereits im Gewerbesteueransatz des Haushaltsentwurfs 2027 und damit in den 48.600.000 € ordentlichen Erträgen aus Kapitel 1 enthalten; sie darf nicht erneut abgezogen werden.",
      "Bauprojektmehrkosten: 1.800.000 € im Investitionsprojekt; möglicher, noch unbewilligter Zuschuss: 1.200.000 €. Maßnahmenpotenzial für das Haushaltsjahr 2027: 980.000 € jährlich, als Brutto-Potenzial und noch nicht vollständig beschlossen oder umgesetzt. Die Projektwerte verändern nicht unmittelbar den ausgewiesenen ordentlichen Fehlbetrag."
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
type PuzzleDocumentContext = {
  emailSubject: string; email: string; request: string;
  memoSubject: string; memoContent: string;
  meetingName: string; agenda: string[]; meetingNotes: string;
};
const puzzleDocumentContext: Record<string, PuzzleDocumentContext> = {
  notice:{emailSubject:'Erste Lageeinschätzung zum Haushaltsentwurf',email:'Für die heutige Lagebesprechung wird eine erste Einordnung des aktuellen Haushaltsstands benötigt. Der Entwurf ist noch in Bearbeitung; bitte verwende ausschließlich den gekennzeichneten Arbeitsstand.',request:'Bitte bereite eine kurze Rückmeldung für die Bürgermeisterin vor und kennzeichne noch offene Daten ausdrücklich.',memoSubject:'Abgrenzung der vorläufigen Haushaltslage',memoContent:'Anlass: Vorbereitung einer ersten Lageeinschätzung für den Verwaltungsvorstand.\nSachstand: Der Haushaltsentwurf befindet sich in Bearbeitung. Unterjährige Daten und Zahlungsinformationen sind noch nicht vollständig eingearbeitet.\nPrüfung: Datenstand, Zeitraum und Herkunft der Ergebnis- und Zahlungsangaben sind abzugleichen.\nErgebnis: Die für die Lagebesprechung erforderlichen Unterlagen sind zusammengestellt; einzelne Rückmeldungen stehen noch aus.\nWeiteres Vorgehen: Kasse und Fachbereiche reichen aktualisierte Übersichten mit Stichtag und Verantwortlichkeit nach.',meetingName:'Lagebesprechung zur Haushaltsaufstellung',agenda:['Stand des Haushaltsentwurfs und Datenqualität','Abgrenzung Ergebnisplanung und Investitionsfinanzierung','Aktualität der Liquiditätsübersicht','Prüfauftrag und Zeitplan'],meetingNotes:'Die Sitzung legt den Prüfauftrag fest. Eine abschließende Krisenfeststellung ist nicht Gegenstand dieses Termins.'},
  gap:{emailSubject:'Abstimmung der Summen im ordentlichen Ergebnis',email:'Für die Haushaltsberatung wird eine nachvollziehbare Überleitung der Ertrags- und Aufwandspositionen benötigt. Die Kontrollsummen sind mit dem Vorbericht abzugleichen.',request:'Bitte prüfe die Kontenzusammenstellung und dokumentiere die verwendeten Ergebnisbestandteile.',memoSubject:'Prüfung der Ergebnisbestandteile',memoContent:'Anlass: Abstimmung der im Vorbericht ausgewiesenen Ergebnisgrößen.\nSachstand: Die Kontenübersicht enthält ordentliche Ertrags- und Aufwandspositionen sowie einen gesondert bezeichneten außerordentlichen Vorgang.\nPrüfung: Kontenzuordnung, Buchungsstand und Übereinstimmung mit den Kontrollsummen sind anhand des Kontennachweises zu prüfen.\nErgebnis: Der Kontenabgleich wird nach Gegenzeichnung zur Haushaltsakte genommen.\nWeiteres Vorgehen: Abweichende Konten und nachträgliche Buchungen in einer Prüfliste dokumentieren.',meetingName:'Abstimmung der Ergebnisrechnung',agenda:['Vorlage der Kontenübersicht','Zuordnung der Ertragspositionen','Zuordnung der Aufwandspositionen','Dokumentation der Kontrollsummen'],meetingNotes:'Die Besprechung behandelt die sachliche Abgrenzung und rechnerische Abstimmung der Ergebnisbestandteile.'},
  separation:{emailSubject:'Rückfrage zur Darstellung der Finanzkennzahlen',email:'Aus dem Verwaltungsvorstand liegt eine Rückfrage zur Zusammenfassung der aktuellen Finanzdaten vor. Die verwendeten Übersichten haben unterschiedliche Stichtage und Bezugsgrößen.',request:'Bitte bereite eine kurze fachliche Erläuterung für die nächste Abstimmung vor.',memoSubject:'Abgrenzung finanzwirtschaftlicher Kennzahlen',memoContent:'Anlass: Rückfrage zur gemeinsamen Darstellung mehrerer Finanzübersichten.\nSachstand: Die Angaben stammen aus Ergebnisplanung, Investitionsübersicht und Kassenbestand.\nPrüfung: Datenquelle, Stichtag, Zeitraum und Buchungsart jeder Angabe sind in der Arbeitsunterlage zu vermerken.\nErgebnis: Die drei Quellenauszüge sind für die Erläuterung im Verwaltungsvorstand zusammengestellt.\nWeiteres Vorgehen: Eine erläuternde Übersicht mit getrennten Quellenangaben vorbereiten.',meetingName:'Finanzkennzahlen und ihre Aussagekraft',agenda:['Vorstellung der drei Kennzahlen','Bezugsgrößen und Stichtage','Mögliche Fehlinterpretationen','Einheitliche Darstellung'],meetingNotes:'Die Vorlage darf keine rechnerische Verknüpfung suggerieren, die fachlich nicht besteht.'},
  briefing:{emailSubject:'Prüfauftrag für den Krisenstab',email:'Die Bürgermeisterin möchte vor der nächsten Sitzung einen klar abgegrenzten Arbeitsauftrag erteilen. Die Fachbereiche sollen ihre aktuellen Datenstände und noch offenen Nachweise benennen.',request:'Bitte bereite einen Vorschlag für die nächsten Prüfschritte und Zuständigkeiten vor.',memoSubject:'Arbeitsauftrag zur Plausibilisierung des Haushalts',memoContent:'Anlass: Vorbereitung eines ressortübergreifenden Prüfauftrags.\nSachstand: Die vorläufige Haushaltslage wurde gemeldet; mehrere Fachbereiche müssen ihre Datenstände und Bindungen noch bestätigen.\nPrüfung: Prognoseannahmen, Zuständigkeiten, Vertragsstände und Zahlungszeitpunkte sind mit den zuständigen Stellen abzustimmen.\nErgebnis: Die offenen Prüfpunkte werden in einer Aufgabenliste mit Verantwortlichen geführt.\nWeiteres Vorgehen: Rückmeldungen terminieren und der Kämmereileitung eine konsolidierte Arbeitsfassung vorlegen.',meetingName:'Arbeitsprogramm des Krisenstabs',agenda:['Verfügbarer Datenstand','Prüfung der größten Ertrags- und Aufwandspositionen','Rollierende Liquiditätsplanung','Zuständigkeiten und Fristen'],meetingNotes:'Maßnahmenentscheidungen erfolgen erst nach Vorlage der fachlichen und finanziellen Prüfung.'},
  'tax-forecast':{emailSubject:'Aktualisierte Gewerbesteuerprognose',email:'Für die nächste Finanzrunde wird eine abgestimmte Darstellung von Planansatz, Jahresprognose und Zahlungseingängen benötigt. Die Steuerstelle hat ihre aktuelle Einschätzung übermittelt.',request:'Bitte gleiche die drei Zahlenstände ab und bereite eine Erläuterung für die Kämmereileitung vor.',memoSubject:'Abgleich von Plan, Prognose und Kassenstand',memoContent:'Anlass: Nachfrage zur aktuellen Gewerbesteuerentwicklung.\nSachstand: Planansatz, Jahresprognose und bisheriger Zahlungseingang liegen in getrennten Auswertungen vor.\nPrüfung: Stichtag, Gesamtjahresbezug, Veranlagungsstand und Kassenbuchungen sind miteinander abzugleichen.\nErgebnis: Die drei Auswertungen werden mit ihrem jeweiligen Datenstand in der Steuerakte dokumentiert.\nWeiteres Vorgehen: Steuerstelle und Kasse gleichen Nachmeldungen vor der nächsten Prognoserunde ab.',meetingName:'Gewerbesteuer: Plan und Entwicklung',agenda:['Planansatz und Anpassungen','Aktuelle Jahresprognose','Zahlungseingänge bis zum Stichtag','Offene Veranlagungen und Risiken'],meetingNotes:'Personenbezogene Steuerdaten werden nicht in die allgemeine Sitzungsmappe übernommen.'},
  'tax-gap':{emailSubject:'Bezifferung der Gewerbesteuerabweichung',email:'Für die Abweichungsanalyse wird ein einheitlicher Vergleich zwischen dem ursprünglichen Planansatz und der aktuellen Jahresprognose benötigt.',request:'Bitte dokumentiere die Differenz und die dafür verwendeten Bezugsgrößen.',memoSubject:'Rechnerische Überleitung der Gewerbesteuer',memoContent:'Anlass: Vorbereitung der Abweichungsanalyse für den Finanzausschuss.\nSachstand: Planansatz und aktuelle Jahresprognose beziehen sich auf das Haushaltsjahr 2026.\nPrüfung: Vergleichszeitraum, Planversion und Prognosestand sind in der Rechenüberleitung eindeutig zu bezeichnen.\nErgebnis: Die Abweichungsrechnung wird als Arbeitsunterlage für die anschließende Ursachenprüfung abgelegt.\nWeiteres Vorgehen: Die Steuerstelle ergänzt eine Erläuterung zu den wesentlichen Veränderungen.',meetingName:'Abweichungsanalyse Gewerbesteuer',agenda:['Vergleichszeitraum','Planansatz und Prognose','Abgrenzung zum Kassen-Ist','Ursachenanalyse'],meetingNotes:'Eine Aussage zur Dauerhaftigkeit ist erst nach Ursachenprüfung möglich.'},
  'tax-causes':{emailSubject:'Ursachenaufteilung der Gewerbesteuerabweichung',email:'Die Steuerstelle hat die Abweichung erstmals nach Ursachen gegliedert. Die Zuordnung beruht noch auf einer vorläufigen Auswertung der bekannten Fälle.',request:'Bitte prüfe die rechnerische Überleitung und kennzeichne, welche Nachweise noch fehlen.',memoSubject:'Vorläufige Ursachenanalyse Gewerbesteuer',memoContent:'Anlass: Einordnung der Gewerbesteuerentwicklung für die mittelfristige Finanzplanung.\nSachstand: Die Abweichungsnotiz enthält mehrere vorläufige Ursachenblöcke und verweist auf frühere Planungsannahmen.\nPrüfung: Einzelfallnachweise, zeitliche Zuordnung und mögliche Überschneidungen sind mit der Steuerstelle abzustimmen.\nErgebnis: Die Ursachenliste wird als vorläufiger Prüfstand gekennzeichnet.\nWeiteres Vorgehen: Anonymisierte Nachweise beiziehen und die Mehrjahresannahmen zur nächsten Planungsrunde aktualisieren.',meetingName:'Ursachen der Gewerbesteuerabweichung',agenda:['Abgleich der Gesamtabweichung','Einordnung des Vorjahreseffekts','Wirtschaftliche Entwicklung und Erstattungen','Nachweise und Mehrjahreswirkung'],meetingNotes:'Rechnerische Überleitung und fachliche Ursachenbewertung bleiben getrennte Prüfschritte.'},
  'tax-response':{emailSubject:'Risikoeinschätzung zur Gewerbesteuer',email:'Vor der nächsten Haushaltsberatung soll die Steuerprognose mit ihren Unsicherheiten transparent dargestellt werden. Neue Erkenntnisse zu offenen Fällen liegen noch nicht abschließend vor.',request:'Bitte prüfe die Szenarien und formuliere eine Empfehlung für die Fortschreibung.',memoSubject:'Szenariodarstellung der Gewerbesteuer',memoContent:'Anlass: Vorbereitung einer belastbaren Gewerbesteuerprognose für die Haushaltsberatung.\nSachstand: Neben dem Basisszenario bestehen Hinweise auf mögliche Veränderungen aus noch offenen Veranlagungen.\nPrüfung: Eintrittsbedingungen, Bearbeitungsstand und zeitlicher Bezug der offenen Fälle sind zu dokumentieren.\nErgebnis: Die offenen Vorgänge werden in einer gesonderten Risikoliste geführt.\nWeiteres Vorgehen: Wiedervorlagetermine festlegen und neue Erkenntnisse vor einer Anpassung der Prognose bewerten.',meetingName:'Gewerbesteuer: Szenarien und Risiken',agenda:['Bestätigung des Basisszenarios','Minderertragsrisiken','Mögliche Mehrerträge','Kriterien für eine Prognoseanpassung'],meetingNotes:'Die Sitzung dokumentiert Unsicherheiten, ohne mögliche Vorgänge als sichere Erträge oder Aufwendungen zu behandeln.'},
  'build-forecast':{emailSubject:'Kostenprognose Stadtteilzentrum',email:'Die Projektsteuerung hat den aktuellen Kostenstand des Stadtteilzentrums übermittelt. Zahlungen, Vertragsbindungen und erwartete Zusatzleistungen sind in der Bauakte getrennt dokumentiert.',request:'Bitte prüfe die Endkostenprognose und die Abgrenzung zum noch offenen Zahlungsvolumen.',memoSubject:'Aktualisierung der Endkostenprognose',memoContent:'Anlass: Berichterstattung zur Kostenentwicklung des Stadtteilzentrums.\nSachstand: Der Projektstatusbericht enthält den ursprünglichen Kostenrahmen, den Zahlungsstand und eine ergänzende Prognose.\nPrüfung: Vertragsstand, bereits geleistete Zahlungen und zusätzliche Leistungspositionen sind mit dem Auftragsregister abzugleichen.\nErgebnis: Der aktuelle Projektstand wird mit Versionsnummer in der Bauakte dokumentiert.\nWeiteres Vorgehen: Projektsteuerung und Kämmerei stimmen Kostenbericht und Zahlungsplan gemeinsam ab.',meetingName:'Kostenstand Stadtteilzentrum',agenda:['Ursprünglicher Kostenrahmen','Bereits geleistete Zahlungen','Erwartete Zusatzkosten','Endkostenprognose und Zahlungsplan'],meetingNotes:'Die Sitzung behandelt die Gesamtprognose; der künftige Liquiditätsbedarf ist ergänzend zu ermitteln.'},
  'build-overrun':{emailSubject:'Abweichung vom Kostenrahmen',email:'Für die Projektlenkungsgruppe wird eine klare Bezifferung der prognostizierten Kostenüberschreitung benötigt.',request:'Bitte gleiche Kostenrahmen und Endkostenprognose ab und dokumentiere die Differenz.',memoSubject:'Abweichung vom Beschlussrahmen',memoContent:'Anlass: Vorbereitung der Kostenmeldung an die Projektlenkungsgruppe.\nSachstand: Der beschlossene Kostenrahmen und die aktuelle Endkostenprognose liegen in Bericht PS-12/2026 vor.\nPrüfung: Projektumfang, Preisbasis und Prognosestichtag sind für den Vergleich zu bestätigen.\nErgebnis: Die Kostenmeldung wird mit dem aktuellen Projektstatusbericht verknüpft.\nWeiteres Vorgehen: Projektsteuerung ergänzt Ursachen, Terminfolgen und einen Vorschlag für die weitere Berichterstattung.',meetingName:'Kostenabweichung Bauvorhaben',agenda:['Beschlossener Kostenrahmen','Aktuelle Endkostenprognose','Abweichung und Unsicherheit','Bericht an die Projektlenkungsgruppe'],meetingNotes:'Kostenüberschreitung, bereits bezahlte Beträge und künftige Zahlungen sind getrennt auszuweisen.'},
  'build-causes':{emailSubject:'Aufteilung der erwarteten Mehrkosten',email:'Die Projektsteuerung hat die erwarteten Mehrkosten erstmals nach Ursachen gegliedert. Für einzelne Positionen fehlen noch technische oder vertragliche Nachweise.',request:'Bitte prüfe die Summe und benenne den Prüfbedarf je Kostenblock.',memoSubject:'Ursachen und Verbindlichkeit der Mehrkosten',memoContent:'Anlass: Prüfung der Kostenentwicklung des Stadtteilzentrums.\nSachstand: Der Nachtrag zum Projektbericht gliedert die Mehrkosten nach technischen, vertraglichen und zusätzlichen Leistungspositionen.\nPrüfung: Für jeden Kostenblock werden Nachweis, Verantwortlichkeit, Beauftragungsstand und zeitliche Wirkung erfasst.\nErgebnis: Die Einzelpositionen werden in einer gesonderten Prüfliste geführt.\nWeiteres Vorgehen: Technische und kaufmännische Nachweise bei Bauleitung und Projektsteuerung anfordern.',meetingName:'Mehrkostenprüfung Stadtteilzentrum',agenda:['Technische Befunde','Preis- und Vertragsnachträge','Zusätzliche Ausstattungswünsche','Nachweise und Entscheidungsvorlage'],meetingNotes:'Die Kostenblöcke haben unterschiedliche rechtliche und wirtschaftliche Qualität.'},
  'build-decision':{emailSubject:'Entscheidung über weitere Projektleistungen',email:'Vor dem nächsten Vergabeschritt ist eine Abstimmung über zusätzliche Leistungen erforderlich. Das Auftragsregister wurde um den aktuellen Beauftragungsstand ergänzt.',request:'Bitte bereite eine Empfehlung vor, die bestehende Verpflichtungen, notwendige Arbeiten und optionale Wünsche trennt.',memoSubject:'Weiteres Vorgehen bei Projektmehrkosten',memoContent:'Anlass: Entscheidungsvorbereitung zu zusätzlichen Projektleistungen.\nSachstand: Das Auftragsregister weist unterschiedliche Beauftragungsstände und noch offene Leistungswünsche aus.\nPrüfung: Technische Erforderlichkeit, Vertragslage, Vergabeweg, Terminfolgen und Finanzierung sind je Leistung zu dokumentieren.\nErgebnis: Die Entscheidungsunterlage wird nach Eingang der Fach- und Vergabeprüfung vervollständigt.\nWeiteres Vorgehen: Zuständige Stellen benennen und die nächste Freigaberunde terminieren.',meetingName:'Projektentscheidung Stadtteilzentrum',agenda:['Bestehende Verpflichtungen','Notwendige Zusatzarbeiten','Optionale Erweiterungswünsche','Termin-, Vertrags- und Finanzierungsfolgen'],meetingNotes:'Notwendige und optionale Leistungen sind in getrennten Entscheidungsvorlagen zu behandeln.'},
  'grant-eligibility':{emailSubject:'Prüfung der förderfähigen Projektkosten',email:'Für die Fördermittelakte ist eine nachvollziehbare Abgrenzung der förderfähigen Kosten erforderlich. Die Programmunterlagen enthalten sowohl eine Liste anerkannter Kostenarten als auch eine Obergrenze.',request:'Bitte gleiche die Projektkosten mit den Förderbedingungen ab.',memoSubject:'Abgrenzung der förderfähigen Ausgaben',memoContent:'Anlass: Vorbereitung der Fördermittelberechnung für das Stadtteilzentrum.\nSachstand: Das Kostenblatt enthält mehrere Kostenarten; der Programmentwurf führt zusätzliche Fördervoraussetzungen auf.\nPrüfung: Kostenbeleg, Kostenart, Förderzeitraum und die jeweilige Programmunterlage sind positionsweise zuzuordnen.\nErgebnis: Die geprüfte Kostenliste wird als Anlage zur Förderakte geführt.\nWeiteres Vorgehen: Offene Nachweise mit der Fördermittelkoordination abstimmen und der Bewilligungsstelle gesammelt vorlegen.',meetingName:'Förderfähige Kosten Stadtteilzentrum',agenda:['Projektkosten nach Kostenarten','Förderfähige und nicht förderfähige Bestandteile','Programmspezifische Bemessungsgrenze','Fehlende Nachweise'],meetingNotes:'Die Sitzung klärt die Berechnungsgrundlage; eine Anerkennung durch die Bewilligungsstelle wird nicht vorweggenommen.'},
  'grant-amount':{emailSubject:'Berechnung des möglichen Förderbetrags',email:'Die Fördermittelkoordination benötigt eine rechnerische Prüfung des Zuschussrahmens auf Grundlage der anerkannten Bemessungsgrundlage.',request:'Bitte prüfe Förderquote und absoluten Höchstbetrag.',memoSubject:'Rechnerische Fördermittelobergrenze',memoContent:'Anlass: Ermittlung des möglichen Zuschussrahmens für die Projektfinanzierung.\nSachstand: Förderquote, Bemessungsgrundlage und absoluter Höchstbetrag sind im Programmentwurf benannt.\nPrüfung: Rechenweg, Rundung, Höchstgrenze und Förderstatus sind in der Berechnungsanlage zu dokumentieren.\nErgebnis: Der Berechnungsstand wird als vorläufige Arbeitsgrundlage abgelegt.\nWeiteres Vorgehen: Berechnung mit der Förderstelle abstimmen und nach Eingang des Bescheids aktualisieren.',meetingName:'Förderquote und Zuschussobergrenze',agenda:['Anerkannte Bemessungsgrundlage','Anwendung der Förderquote','Abgleich mit dem Höchstbetrag','Bewilligungsstatus'],meetingNotes:'Der rechnerische Förderbetrag wird als mögliche, noch nicht bewilligte Finanzierung ausgewiesen.'},
  'grant-own-share':{emailSubject:'Kommunaler Finanzierungsanteil des Bauprojekts',email:'Für den Investitions- und Finanzierungsplan wird der kommunale Anteil unter Einbeziehung der möglichen Förderung benötigt. Der Förderantrag ist noch nicht beschieden.',request:'Bitte berechne den kommunalen Anteil und grenze ihn vom noch offenen Zahlungsbedarf ab.',memoSubject:'Finanzierungsanteil und Zahlungsbedarf',memoContent:'Anlass: Fortschreibung des Finanzierungsplans für das Stadtteilzentrum.\nSachstand: Gesamtkostenprognose und ein möglicher Zuschuss liegen vor; weitere Eigen- oder Drittmittel sind noch nicht belegt.\nPrüfung: Bereits geleistete Zahlungen, künftige Fälligkeiten, Deckungsmittel und Förderstatus sind in einer Zahlungsübersicht zusammenzuführen.\nErgebnis: Der Finanzierungsplan wird mit offenen Quellen und Annahmen gekennzeichnet.\nWeiteres Vorgehen: Kämmerei und Projektsteuerung erstellen eine abgestimmte Mittelbedarfsplanung.',meetingName:'Finanzierung Stadtteilzentrum',agenda:['Gesamtkostenprognose','Möglicher Förderbeitrag und Bewilligungsstatus','Kommunaler Finanzierungsanteil','Offener Zahlungsbedarf'],meetingNotes:'Die Sitzung behandelt die kumulierte Projektfinanzierung; der Liquiditätsbedarf ist separat zu planen.'},
  'grant-deadline':{emailSubject:'Freigabe vor dem nächsten Vergabeschritt',email:'Der Fachbereich möchte den nächsten Auftrag im Stadtteilzentrum zeitnah vergeben. In der Förderakte ist bislang keine schriftliche Zustimmung zum vorzeitigen Maßnahmenbeginn abgelegt.',request:'Bitte prüfe Förderbedingungen und Freigabestand vor einer Empfehlung zur Auftragsvergabe.',memoSubject:'Förderrechtliche Prüfung vor Auftragsvergabe',memoContent:'Anlass: Geplanter nächster Auftrag im geförderten Bauvorhaben.\nSachstand: Der Förderantrag ist eingereicht; die Förderakte enthält noch nicht alle für den nächsten Vergabeschritt benötigten Unterlagen.\nPrüfung: Nebenbestimmungen, schriftliche Rückmeldungen, Vergabestand und mögliche Terminfolgen sind gemeinsam zu prüfen.\nErgebnis: Der Vorgang bleibt bis zur dokumentierten Rückmeldung in Wiedervorlage.\nWeiteres Vorgehen: Schriftliche Klärung bei der Bewilligungsstelle einholen und den Vergabezeitplan aktualisieren.',meetingName:'Förderstatus und nächster Vergabeschritt',agenda:['Aktueller Stand des Förderantrags','Wortlaut der Nebenbestimmung','Schriftliche Freigabe und Vergabeprüfung','Termin- und Kostenfolgen'],meetingNotes:'Die Sitzung trifft keine Förderzusage. Der nächste rechtlich relevante Schritt bleibt bis zur dokumentierten Klärung offen.'},
  'duties-classify':{emailSubject:'Einordnung kommunaler Leistungen',email:'Für die Konsolidierungsprüfung haben die Fachbereiche eine erste Übersicht ihrer Angebote und Bindungen vorgelegt. Die Einordnung ist eine Vorprüfung und ersetzt keine rechtliche Einzelfallbewertung.',request:'Bitte prüfe Anspruchsgrundlagen, Verträge und freiwillige Angebote und kennzeichne weiteren Klärungsbedarf.',memoSubject:'Vorprüfung rechtlicher und vertraglicher Bindungen',memoContent:'Anlass: Vorbereitung einer möglichen Priorisierung kommunaler Leistungen.\nSachstand: Die Fachbereiche haben gesetzliche Aufgaben, vertraglich gebundene Leistungen und freiwillige Angebote gemeldet.\nPrüfung: Rechtsgrundlagen, Anspruchsvoraussetzungen, Satzungen und Vertragslaufzeiten sind je Produkt in der Fallakte nachzuweisen.\nErgebnis: Die Übersicht wird als fachbereichliche Vorprüfung gekennzeichnet.\nWeiteres Vorgehen: Fehlende Rechts- und Vertragsnachweise bei den zuständigen Stellen anfordern.',meetingName:'Leistungsübersicht und Bindungsprüfung',agenda:['Gemeldete Leistungen','Gesetzliche Anspruchs- und Pflichtbindungen','Vertragliche Verpflichtungen','Freiwillige Angebote und Prüfbedarf'],meetingNotes:'Die Sitzung dient einer Vorprüfung und enthält noch keinen Kürzungsbeschluss.'},
  'duties-savings':{emailSubject:'Spielräume in den Angebotsbudgets',email:'Die Kämmerei benötigt eine Übersicht über die noch nicht gebundenen Ansätze der freiwilligen Angebote. Die Fachbereiche sollen auch bereits ausgelöste Bestellungen und laufende Vereinbarungen berücksichtigen.',request:'Bitte ermittle den rechnerisch disponiblen Anteil und kennzeichne nicht bewertete Folgewirkungen.',memoSubject:'Ermittlung des disponiblen Budgetanteils',memoContent:'Anlass: Prüfung möglicher Entlastungen im nächsten Haushaltsjahr.\nSachstand: Für zwei freiwillige Angebote liegen Planansätze und gemeldete Bindungen vor.\nPrüfung: Bestellstände, Vereinbarungen, Kündigungsfristen, Personalfolgen und Auswirkungen auf Nutzende sind je Angebot zu erfassen.\nErgebnis: Die gemeldeten Budgetstände werden als vorläufige Arbeitswerte geführt.\nWeiteres Vorgehen: Fachbereiche legen eine Umsetzungs- und Folgekostenprüfung vor.',meetingName:'Budgetspielräume freiwilliger Angebote',agenda:['Planansätze der Angebote','Bereits eingegangene Bindungen','Rechnerisch disponibler Anteil','Umsetzungs- und Betroffenenfolgen'],meetingNotes:'Die Beträge sind Obergrenzen einer ersten Betrachtung. Realisierbare Nettoeinsparungen sind gesondert zu ermitteln.'},
  'duties-recurring':{emailSubject:'Zeitliche Wirkung möglicher Einsparungen',email:'Für die Konsolidierungsübersicht müssen Einmaleffekte und wiederkehrende Entlastungen getrennt dargestellt werden. Bitte beachte den unterschiedlichen Charakter von Beschaffung und laufendem Angebot.',request:'Bitte bereite eine Mehrjahresdarstellung der beiden Effekte vor.',memoSubject:'Einmalige und wiederkehrende Effekte',memoContent:'Anlass: Erstellung einer mehrjährigen Konsolidierungsübersicht.\nSachstand: Neben einer einmaligen Beschaffungsverschiebung werden Änderungen an laufenden Angeboten geprüft.\nPrüfung: Beginn, Dauer, Folgejahre, Wiederbeschaffungszyklen und mögliche Rückkehr der Ausgabe sind je Maßnahme zu dokumentieren.\nErgebnis: Die zeitlichen Wirkungsprofile werden in der Mehrjahresübersicht getrennt dargestellt.\nWeiteres Vorgehen: Angaben mit den Produktverantwortlichen abstimmen.',meetingName:'Mehrjahreswirkung der Maßnahmen',agenda:['Einmalige Beschaffungsverschiebung','Wiederkehrende Angebotsbudgets','Wirkung in Folgejahren','Darstellung in der mittelfristigen Planung'],meetingNotes:'Die zeitliche Einordnung ist vor Aufnahme in das Konsolidierungsprogramm zu bestätigen.'},
  'duties-decision':{emailSubject:'Prüfmaßstab für mögliche Angebotskürzungen',email:'Aus den Fachbereichen liegt ein Vorschlag für eine pauschale Kürzung der Produktbudgets vor. Zugleich bestehen Hinweise auf Verträge, Bestellungen und unterschiedliche Nutzerfolgen.',request:'Bitte bewerte das Vorgehen und benenne die notwendigen Prüfungen vor einer Entscheidung.',memoSubject:'Verfahrensanforderungen bei Leistungsänderungen',memoContent:'Anlass: Bewertung eines pauschalen Kürzungsvorschlags.\nSachstand: Die betroffenen Produkte unterscheiden sich hinsichtlich Rechtsgrundlage, Vertragsbindung und Nutzerwirkung.\nPrüfung: Anspruchslagen, Kündigungsfristen, Abwicklungskosten, Gleichbehandlung und soziale Auswirkungen sind produktbezogen zu erheben.\nErgebnis: Die Rückmeldungen der Fachbereiche werden für die weitere Beratung gebündelt.\nWeiteres Vorgehen: Für jede vorgeschlagene Änderung einen eigenen Prüfauftrag mit Frist und Zuständigkeit anlegen.',meetingName:'Prüfung möglicher Leistungsänderungen',agenda:['Pauschaler Kürzungsvorschlag','Rechts- und Vertragsbindungen','Finanzielle und soziale Auswirkungen','Produktbezogene Entscheidungsvorlagen'],meetingNotes:'Die Sitzung legt Prüfkriterien fest und nimmt keine Eingriffe in Ansprüche oder Verträge vorweg.'},
  'audit-duplicate':{emailSubject:'Unstimmigkeit in der Aufwandsübersicht',email:'Bei der Plausibilisierung der versandten Haushaltsübersicht ist eine mögliche Doppelzählung aufgefallen. Die Herkunft der einzelnen Veränderungspositionen soll nachvollziehbar abgeglichen werden.',request:'Bitte prüfe jede Position gegen den ursprünglichen Planansatz.',memoSubject:'Prüfung einer möglichen Doppelberücksichtigung',memoContent:'Anlass: Plausibilisierung der aktuellen Aufwandsprognose.\nSachstand: Die Übersicht enthält mehrere Prognoseänderungen und eine gesondert ausgewiesene Bestellposition.\nPrüfung: Für jede Position sind Datenquelle, Planversion und bisherige Berücksichtigung im Kontenabgleich zu dokumentieren.\nErgebnis: Die Prüfschritte werden mit der verwendeten Kontenliste zur Akte genommen.\nWeiteres Vorgehen: Rechenweg durch eine zweite Person gegenprüfen lassen.',meetingName:'Plausibilisierung der Aufwandsprognose',agenda:['Ausgangsplan und aktuelle Auswertung','Zusätzliche Prognoseveränderungen','Abgleich offener Bestellungen','Korrektur- und Kontrollschritte'],meetingNotes:'Die Prüfung soll die vollständige Überleitung vom Plan zur Prognose nachvollziehbar machen.'},
  'audit-total':{emailSubject:'Korrigierte Aufwandsprognose',email:'Nach dem ersten Kontenabgleich soll die Aufwandsprognose rechnerisch neu aufgebaut werden. Bereits im Ausgangsplan enthaltene Verpflichtungen sind nicht nochmals als Veränderung anzusetzen.',request:'Bitte erstelle eine nachvollziehbare Gegenrechnung mit dokumentierter Datenbasis.',memoSubject:'Gegenrechnung der Aufwandspositionen',memoContent:'Anlass: Erstellung einer aktualisierten Aufwandsübersicht.\nSachstand: Der ursprüngliche Planansatz und mehrere zusätzliche Prognosemeldungen liegen in abgestimmten Fassungen vor.\nPrüfung: Die Rechenbrücke muss jede Veränderung mit Quelle, Meldedatum und Zuordnung enthalten.\nErgebnis: Die Gegenrechnung wird als neue Version mit Prüfsumme abgelegt.\nWeiteres Vorgehen: Korrigierte Fassung zur fachlichen Freigabe an die Kämmereileitung geben.',meetingName:'Gegenrechnung der Aufwandsprognose',agenda:['Bestätigung des Ausgangswerts','Prüfung zusätzlicher Veränderungen','Ausschluss bereits enthaltener Positionen','Freigabe der Rechenbrücke'],meetingNotes:'Die Gegenrechnung wird mit Kontennachweis und Versionsstand Bestandteil der Haushaltsakte.'},
  'audit-error':{emailSubject:'Abweichung zwischen versandter und korrigierter Fassung',email:'Die versandte Übersicht weicht vom inzwischen geprüften Zahlenstand ab. Die Ursache ist im Kontenabgleich dokumentiert.',request:'Bitte beziffere die Differenz und ordne sie der festgestellten Ursache zu.',memoSubject:'Feststellung des Auswertungsfehlers',memoContent:'Anlass: Aufklärung einer Abweichung in der versandten Aufwandsübersicht.\nSachstand: Eine ältere Fassung wurde bereits verteilt; die korrigierte Arbeitsfassung liegt vor.\nPrüfung: Beide Versionen sind anhand derselben Datenbasis und mit nachvollziehbarem Änderungsvermerk abzugleichen.\nErgebnis: Die Korrektur wird in der Versionshistorie festgehalten.\nWeiteres Vorgehen: Empfängerkreis und mögliche Folgeauswertungen ermitteln.',meetingName:'Korrektur der Haushaltsübersicht',agenda:['Versandte Fassung','Ergebnis des Kontenabgleichs','Differenz und Ursache','Korrekturkommunikation'],meetingNotes:'Die Berichtigung muss transparent erfolgen und mögliche Folgeauswertungen berücksichtigen.'},
  'audit-response':{emailSubject:'Umgang mit der bereits verteilten Fehlfassung',email:'Die fehlerhafte Auswertung wurde bereits an mehrere Stellen weitergegeben. Der Empfängerkreis und mögliche Folgeauswertungen müssen vollständig erfasst werden.',request:'Bitte schlage ein nachvollziehbares Korrektur- und Informationsverfahren vor.',memoSubject:'Korrektur- und Informationsverfahren',memoContent:'Anlass: Umgang mit einer bereits verteilten Auswertung.\nSachstand: Mehrere Empfänger haben die bisherige Fassung erhalten; die Reichweite möglicher Folgeauswertungen ist noch offen.\nPrüfung: Empfängerkreis, Datenquelle, Berechnungsformel und abgeleitete Berichte sind vollständig zu erfassen.\nErgebnis: Für die Berichtigung wird ein dokumentierter Versand- und Rückmeldeweg vorbereitet.\nWeiteres Vorgehen: Korrigierte Version mit Änderungsvermerk verteilen und den Eingang bei den Empfängern nachhalten.',meetingName:'Fehlerkorrektur und Information',agenda:['Ermittlung aller Empfänger','Korrektur der Ausgangsdatei','Prüfung weiterer Auswertungen','Versand und Dokumentation'],meetingNotes:'Die korrigierte Fassung muss eindeutig versioniert sein und die zuvor versandte Zahl erkennbar berichtigen.'},
  'politics-oneoff':{emailSubject:'Zeitliche Wirkung der vorgeschlagenen Maßnahmen',email:'Für die politische Beratung wurden vier Maßnahmen mit unterschiedlichen finanziellen und qualitativen Wirkungen zusammengestellt. Die Bewertungsindikatoren sind interne Modellannahmen.',request:'Bitte prüfe die zeitliche Einordnung und erläutere die Bewertungsgrundlage.',memoSubject:'Einordnung der Maßnahmenmatrix',memoContent:'Anlass: Vorbereitung der politischen Beratung zu möglichen Konsolidierungsmaßnahmen.\nSachstand: Die Matrix enthält wiederkehrende und einmalige finanzielle Wirkungen sowie qualitative Bewertungsindikatoren.\nPrüfung: Laufzeit, betroffene Zielgruppen, Datenbasis und Bewertungsmethode sind je Maßnahme offenzulegen.\nErgebnis: Die Bewertungsmatrix wird mit Erläuterung der Annahmen zur Vorlage genommen.\nWeiteres Vorgehen: Rückmeldungen der betroffenen Bereiche vor der politischen Beratung ergänzen.',meetingName:'Maßnahmenmatrix und zeitliche Wirkung',agenda:['Vorstellung der Maßnahmen','Einmalige und wiederkehrende Effekte','Methodik der Modellbewertung','Prüfbedarf vor politischer Beratung'],meetingNotes:'Modellwerte dienen dem Vergleich und ersetzen weder Beteiligung noch politische Abwägung.'},
  'politics-package':{emailSubject:'Auswahl eines tragfähigen Maßnahmenpakets',email:'Für ein erstes Paket hat der Stadtrat finanzielle und qualitative Mindestbedingungen formuliert. Einmalige Maßnahmen dürfen nicht in die jährlich wiederkehrende Zielgröße eingerechnet werden.',request:'Bitte prüfe die möglichen Kombinationen anhand beider Kriterien.',memoSubject:'Bewertung der Maßnahmenkombinationen',memoContent:'Anlass: Vorbereitung einer Auswahlentscheidung für das erste Konsolidierungspaket.\nSachstand: Für vier Maßnahmen liegen modellierte Jahreswirkungen und qualitative Bewertungsindikatoren vor.\nPrüfung: Rechenweg, Vergleichsmaßstab und Bewertungsmethode sind für jede Kombination nachvollziehbar zu dokumentieren.\nErgebnis: Die Variantenübersicht wird als Anlage für die politische Abwägung vorbereitet.\nWeiteres Vorgehen: Fachbereiche bestätigen die finanziellen Ausgangsdaten und erläutern Umsetzungsrisiken.',meetingName:'Auswahl des Maßnahmenpakets',agenda:['Finanzielle Mindestwirkung','Qualitative Bewertung','Vergleich möglicher Kombinationen','Vorbereitung der Entscheidung'],meetingNotes:'Die Matrix ist eine rechnerische Entscheidungshilfe. Die politische Abwägung bleibt davon unberührt.'},
  'politics-total':{emailSubject:'Jährliche Wirkung des ausgewählten Pakets',email:'Nach der Vorauswahl soll die finanzielle Größenordnung des Maßnahmenpakets in der Vorlage dargestellt werden. Die Fachbereiche haben die Wirkungen noch nicht als Ist-Einsparungen bestätigt.',request:'Bitte prüfe die Addition und kennzeichne den Betrag als Potenzial.',memoSubject:'Finanzielle Zusammenfassung des Maßnahmenpakets',memoContent:'Anlass: Bezifferung der finanziellen Wirkung der ausgewählten Maßnahmenkombination.\nSachstand: Für beide Maßnahmen liegen modellierte Bruttoeffekte vor; die Umsetzungsplanung ist noch nicht abgeschlossen.\nPrüfung: Ausgangsbasis, Überschneidungen, Umsetzungskosten und Beginn der Wirkung sind zu dokumentieren.\nErgebnis: Der Berechnungsstand wird als vorläufiges Potenzial gekennzeichnet.\nWeiteres Vorgehen: Maßnahmensteckbriefe mit Verantwortlichen, Zeitplan und Kontrollkennzahlen vervollständigen.',meetingName:'Finanzwirkung des Maßnahmenpakets',agenda:['Einzelwirkungen der Maßnahmen','Rechnerische Jahressumme','Umsetzungs- und Folgekosten','Messung der Netto-Wirkung'],meetingNotes:'Die Summe bleibt ein Brutto-Modellwert, bis die Fachbereiche die Nettoeffekte bestätigen.'},
  'politics-presentation':{emailSubject:'Vorbereitung der öffentlichen Beratung',email:'Das ausgewählte Maßnahmenpaket soll in der nächsten öffentlichen Sitzung nachvollziehbar vorgestellt werden. Die internen Akzeptanzindikatoren dürfen nicht als repräsentative Befragung bezeichnet werden.',request:'Bitte prüfe die erforderlichen Angaben zu Finanzwirkung, Betroffenen und Beteiligung.',memoSubject:'Transparenz der politischen Maßnahmenvorlage',memoContent:'Anlass: Vorbereitung der öffentlichen Beratung über das Konsolidierungspaket.\nSachstand: Die Maßnahmen betreffen unterschiedliche Leistungen und Nutzergruppen; Rückmeldungen aus einer repräsentativen Befragung liegen nicht vor.\nPrüfung: Finanzwirkung, Annahmen, Unsicherheiten und Betroffenenfolgen sind verständlich aufzubereiten.\nErgebnis: Die Unterlage wird um eine nachvollziehbare Erläuterung der Bewertungsmethode ergänzt.\nWeiteres Vorgehen: Beteiligungsmöglichkeiten und spätere Wirkungskontrolle mit den zuständigen Stellen abstimmen.',meetingName:'Öffentliche Darstellung der Maßnahmen',agenda:['Finanzielle Wirkung und Annahmen','Betroffene Leistungen und Nutzergruppen','Beteiligung und Rückmeldungen','Kontrolle nach Umsetzung'],meetingNotes:'Die Vorlage muss interne Modellwerte und tatsächliche Rückmeldungen klar unterscheiden.'},
  'plan-classify':{emailSubject:'Zuordnung der Werte zum Konsolidierungsplan',email:'Für die Konsolidierungswerkstatt wurden mehrere finanzielle Größen aus den vorangegangenen Prüfungen zusammengeführt. Sie haben unterschiedliche Zeiträume und Wirkungen.',request:'Bitte ordne die Werte nach Ergebniswirkung, Projektfinanzierung und Wiederkehr.',memoSubject:'Systematisierung der Konsolidierungsbeiträge',memoContent:'Anlass: Aufbau einer einheitlichen Übersicht für den Rettungsplan.\nSachstand: Die Beträge stammen aus Ergebnisplanung, Steuerprognose, Projektfinanzierung und Maßnahmenprüfungen.\nPrüfung: Zeitraum, Einmaligkeit, Projektbezug, Ergebniswirkung und Realisierungsstatus sind je Position zu erfassen.\nErgebnis: Die Arbeitsübersicht wird mit getrennten Kategorien für die weitere Abstimmung vorbereitet.\nWeiteres Vorgehen: Zuordnung mit Kämmerei und Fachbereichen abstimmen.',meetingName:'Systematik des Konsolidierungsplans',agenda:['Zusammenstellung der Werte','Laufendes Ergebnis und Investitionen','Zeitliche Wirkung und Status','Aufbau der Gesamtübersicht'],meetingNotes:'Die Übersicht ist eine Überleitung und keine Addition sämtlicher Vorgangswerte.'},
  'plan-total':{emailSubject:'Zusammenführung der jährlichen Maßnahmenpotenziale',email:'Die Kämmerei möchte zwei bislang getrennt ermittelte Einsparungspotenziale in einer gemeinsamen Übersicht darstellen. Vorher ist eine mögliche Überschneidung auszuschließen.',request:'Bitte prüfe die Abgrenzung der Maßnahmenbereiche und die gemeinsame Jahreswirkung.',memoSubject:'Konsolidierung der jährlichen Potenziale',memoContent:'Anlass: Zusammenführung möglicher jährlicher Entlastungen aus zwei Maßnahmenpaketen.\nSachstand: Für beide Pakete liegen vorläufige Brutto-Potenziale aus unterschiedlichen Produkt- und Kostenstellenbereichen vor.\nPrüfung: Überschneidungsfreiheit, Bezugsjahr, Umsetzungszeitpunkt und Nettoeffekt sind vor der Übernahme in die Gesamtplanung zu bestätigen.\nErgebnis: Die gemeinsame Übersicht bleibt bis zur Bestätigung als Arbeitsstand gekennzeichnet.\nWeiteres Vorgehen: Fachbereiche bestätigen die Abgrenzung schriftlich.',meetingName:'Zusammenführung der Maßnahmenpotenziale',agenda:['Potenzial aus freiwilligen Angeboten','Potenzial aus Maßnahmenpaket A und C','Prüfung möglicher Überschneidungen','Gemeinsame Jahreswirkung'],meetingNotes:'Die Addition setzt getrennte Kostenstellen und den Ausschluss doppelter Einsparungen voraus.'},
  'plan-residual':{emailSubject:'Abgleich der Maßnahmen mit dem Ausgangsfehlbetrag',email:'Für die Steuerungsrunde soll sichtbar werden, welche Lücke nach vollständiger Umsetzung der identifizierten Maßnahmen rechnerisch verbleibt.',request:'Bitte erstelle eine nachvollziehbare Szenariorechnung und kennzeichne ihre Annahmen.',memoSubject:'Szenariorechnung zum verbleibenden Fehlbetrag',memoContent:'Anlass: Abgleich des Ausgangsfehlbetrags mit den identifizierten Maßnahmenpotenzialen.\nSachstand: Die Ausgangsgröße stammt aus dem Haushaltsentwurf 2027; die Maßnahmenwerte sind als jährliche Potenziale ausgewiesen.\nPrüfung: Vergleichszeitraum, voller Wirkungsbeginn, Einmalkosten und mögliche Minderwirkungen sind in der Szenariorechnung zu dokumentieren.\nErgebnis: Die Szenarioversion wird mit ihren Annahmen und Grenzen zur Akte genommen.\nWeiteres Vorgehen: Eine Sensitivitätsrechnung mit späterem Maßnahmenbeginn und geringerer Wirkung erstellen.',meetingName:'Verbleibender Konsolidierungsbedarf',agenda:['Ausgangsfehlbetrag und Bezugsjahr','Jährliche Maßnahmenpotenziale','Szenario bei voller Umsetzung','Risiken und Sensitivitäten'],meetingNotes:'Der Restbetrag beschreibt eine Modellannahme. Abweichende Realisierungszeitpunkte sind gesondert zu berechnen.'},
  'plan-decision':{emailSubject:'Bewertung des Entwurfs für den Rettungsplan',email:'Der Entwurf der Verwaltungsleitung bezeichnet den Haushalt bereits als ausgeglichen, obwohl weitere Maßnahmen offen sind und die Wirkung noch nicht nachgewiesen wurde.',request:'Bitte prüfe die Darstellung und formuliere eine fachliche Empfehlung.',memoSubject:'Plausibilisierung des Rettungsplans',memoContent:'Anlass: Prüfung der vorgesehenen Aussage zum Haushaltsausgleich.\nSachstand: Es liegen identifizierte Einsparpotenziale und mehrere noch offene Prüfaufträge vor.\nPrüfung: Status, Beschlusslage, Umsetzungsstand, Nettoeffekt und Nachweis jeder Maßnahme sind zu aktualisieren.\nErgebnis: Die Entwurfsfassung wird zur Ergänzung der offenen Angaben zurückgegeben.\nWeiteres Vorgehen: Restlücke und weitere Prüfaufträge in der nächsten Vorlage zusammenführen.',meetingName:'Vorlage des ersten Rettungsplans',agenda:['Status der identifizierten Maßnahmen','Rechnerisch verbleibende Ergebnislücke','Projektförderung und laufendes Ergebnis','Überarbeitung der Beschlussvorlage'],meetingNotes:'Die Vorlage darf keine bereits realisierte oder beschlossene Wirkung behaupten, wenn Nachweise fehlen.'},
  'archive-timeline':{emailSubject:'Auswertung der Haushaltsakten 2020 bis 2022',email:'Das Stadtarchiv hat die angeforderten Haushaltsakten für die Rekonstruktion der strukturellen Entwicklung bereitgestellt. Die Unterlagen stammen aus unterschiedlichen Haushaltsjahren.',request:'Bitte ordne die Vorgänge zeitlich und halte die jeweilige Dokumentgrundlage fest.',memoSubject:'Chronologische Rekonstruktion der Haushaltsentwicklung',memoContent:'Anlass: Rekonstruktion der Entstehung wiederkehrender Haushaltsbelastungen.\nSachstand: Die Archivakte enthält einen Ratsbeschluss, einen Steuerzahlungsvorgang und eine spätere mittelfristige Planungsunterlage.\nPrüfung: Entstehungsdatum, Geltungszeitraum, Aktenzeichen und Übernahmezusammenhang der jeweiligen Unterlage sind abzugleichen.\nErgebnis: Die drei Quellen werden in einer chronologischen Synopse dokumentiert.\nWeiteres Vorgehen: Fehlende Beschluss- und Buchungsanlagen beim zuständigen Bestand nachfordern.',meetingName:'Historische Haushaltsentwicklung',agenda:['Archivbestand und Quellenlage','Beschluss zur Leistungserweiterung','Einmaliger Steuerzahlungseingang','Fortschreibung der Planung'],meetingNotes:'Die Sitzung dient der zeitlichen Rekonstruktion. Die fachliche Bewertung erfolgt anschließend.'},
  'archive-cause':{emailSubject:'Bewertung der historischen Finanzierungsannahme',email:'Die zeitliche Rekonstruktion wirft Fragen zur damaligen Finanzierung der erweiterten Leistung auf. Der damalige Vermerk kennzeichnete die Gewerbesteuernachzahlung als einmaligen Vorgang.',request:'Bitte bewerte, ob Einnahme und daraus finanzierte Ausgabe denselben zeitlichen Charakter haben.',memoSubject:'Ursache der strukturellen Finanzierungslücke',memoContent:'Anlass: Fachliche Bewertung der historischen Finanzierungsentscheidung.\nSachstand: Die Archivunterlagen dokumentieren eine dauerhafte Leistung, einen einmaligen Steuerzahlungsvorgang und eine spätere Planfortschreibung.\nPrüfung: Beschlussgrundlage, Laufzeit der Leistung und damalige Planungsannahmen sind anhand der Originalunterlagen nachzuvollziehen.\nErgebnis: Die Finanzierungshistorie wird als eigener Prüfvermerk zur Haushaltsakte genommen.\nWeiteres Vorgehen: Die mittelfristigen Planungsstände der Folgejahre vergleichen.',meetingName:'Ursachenanalyse der strukturellen Lücke',agenda:['Dauer der Leistung und Folgekosten','Zeitlicher Charakter der Einnahme','Annahmen in der mittelfristigen Planung','Lehren für künftige Beschlüsse'],meetingNotes:'Die Bewertung betrifft die Finanzierungslogik, nicht die grundsätzliche Zulässigkeit der Einnahmebuchung.'},
  'archive-cost':{emailSubject:'Betriebskosten der erweiterten Leistung',email:'Für die historische Ursachenanalyse werden die laufenden Folgekosten des erweiterten Angebots benötigt. Die Fachstelle hat die jährlichen Kostenblöcke getrennt ausgewiesen.',request:'Bitte prüfe die Positionen und dokumentiere den wiederkehrenden Finanzierungsbedarf.',memoSubject:'Jährliche Folgekosten des Angebots',memoContent:'Anlass: Quantifizierung der laufenden Belastung aus der Angebotserweiterung.\nSachstand: Die Fachstelle hat Personal-, Gebäude- und Unterhaltungskosten in getrennten Hochrechnungen ausgewiesen.\nPrüfung: Kostenjahr, enthaltene Stellenanteile, Betriebskostenbestandteile und Abgrenzung zu einmaligen Einrichtungskosten sind zu dokumentieren.\nErgebnis: Die Betriebskostenhochrechnung wird mit Quellenangabe in der Bestandsakte abgelegt.\nWeiteres Vorgehen: Preis- und Personalentwicklung für die Folgejahre ergänzen.',meetingName:'Folgekosten der Leistungserweiterung',agenda:['Personalaufwand','Gebäudebetrieb','Laufende Unterhaltung','Mehrjährige Kostenentwicklung'],meetingNotes:'Die Zahlen sind jährliche Betriebskosten; einmalige Investitions- und Einrichtungskosten sind separat zu betrachten.'},
  'archive-remedy':{emailSubject:'Lehren aus der historischen Haushaltsplanung',email:'Die Bürgermeisterin möchte aus der Rekonstruktion verbindliche Verbesserungen für künftige Haushaltsentscheidungen ableiten.',request:'Bitte formuliere einen Vorschlag für die Behandlung einmaliger Erträge und dauerhaft wirkender Ausgaben.',memoSubject:'Vorsorge gegen strukturelle Unterdeckungen',memoContent:'Anlass: Ableitung von Verbesserungen aus der historischen Haushaltsanalyse.\nSachstand: Die damaligen Unterlagen enthalten eine mehrjährige Planung und mehrere Annahmen zu Erträgen und Folgekosten.\nPrüfung: Vollkosten, Laufzeit und Finanzierungsquellen neuer Verpflichtungen sind künftig bereits bei der Beschlussvorbereitung zu erfassen.\nErgebnis: Ein Prüfschema für künftige Vorlagen wird vorbereitet.\nWeiteres Vorgehen: Kämmerei und Fachbereiche stimmen einen verbindlichen Mehrjahrescheck ab.',meetingName:'Standards für künftige Haushaltsbeschlüsse',agenda:['Erkenntnisse aus dem historischen Vorgang','Vollkosten und Folgekosten','Nachweis wiederkehrender Finanzierung','Mehrjahresprüfung und Aktualisierung'],meetingNotes:'Die Sitzung soll einen verbindlichen Prüfstandard vorbereiten, der vor neuen dauerhaften Verpflichtungen angewandt wird.'},
  'final-dossier':{emailSubject:'Abschlussbericht zur Haushaltslage',email:'Für die Ratssitzung wird eine konsolidierte Darstellung der bisherigen Prüfungsergebnisse benötigt. Ergebnisdaten, Steuerprognose, Projektkosten und Maßnahmenstatus müssen klar voneinander abgegrenzt bleiben.',request:'Bitte prüfe die Abgrenzung der Finanzgrößen und bereite die Abschlussübersicht vor.',memoSubject:'Abgrenzung der Abschlusskennzahlen',memoContent:'Anlass: Zusammenführung der Ergebnisse für den Rat.\nSachstand: Die Akte enthält Ergebnisdaten, Steuerprognose, Projektkosten, Förderannahmen und Maßnahmenpotenziale.\nPrüfung: Quelle, Bezugsjahr, Ergebniswirkung, Investitionsbezug und Realisierungsstatus jeder Zahl sind in der Abschlussvorlage nachzuweisen.\nErgebnis: Die Unterlagen werden in getrennte Abschnitte der Ratssitzungsvorlage übernommen.\nWeiteres Vorgehen: Schlussredaktion und Quellenabgleich mit den Fachbereichen durchführen.',meetingName:'Gesamtlage und Abschlussbericht',agenda:['Ausgangslage des ordentlichen Ergebnisses','Gewerbesteuerprognose und Berücksichtigung','Projektkosten und möglicher Zuschuss','Status der Konsolidierungsmaßnahmen'],meetingNotes:'Die Sitzungsvorlage enthält eine nachvollziehbare Überleitung und getrennte Finanzübersichten.'},
  'final-status':{emailSubject:'Statusbericht zu den Konsolidierungsmaßnahmen',email:'Vor der Ratssitzung soll der tatsächliche Bearbeitungsstand der Maßnahmen eindeutig dargestellt werden. Für eine Erfolgsmeldung benötigen wir belastbare Umsetzungsnachweise.',request:'Bitte ordne die Maßnahmen den Statusstufen zu und benenne die erforderlichen Nachweise.',memoSubject:'Status- und Wirkungskontrolle',memoContent:'Anlass: Vorbereitung des Statusberichts für die politische Beratung.\nSachstand: Die Maßnahmen befinden sich in unterschiedlichen Bearbeitungsständen.\nPrüfung: Für jede Maßnahme sind Beschlussdatum, Umsetzungsbeginn, Verantwortlichkeit und belastbare Wirkungskennzahl zu erfassen.\nErgebnis: Die Statusübersicht wird um die noch fehlenden Nachweise ergänzt.\nWeiteres Vorgehen: Verantwortliche melden den Umsetzungsstand zum festgelegten Stichtag.',meetingName:'Status der Konsolidierungsmaßnahmen',agenda:['Identifizierte Potenziale','Politische Beschlüsse','Umsetzungsstand und Verzögerungen','Nachweis der Netto-Wirkung'],meetingNotes:'Die Statusmeldung muss sich auf dokumentierte Beschlüsse und Umsetzungsnachweise stützen.'},
  'final-nextsteps':{emailSubject:'Weiteres Vorgehen bei der verbleibenden Haushaltslücke',email:'Nach der vorläufigen Szenariorechnung verbleibt ein erheblicher Konsolidierungsbedarf. Weitere Optionen sind bislang nicht fachlich, rechtlich und finanziell bewertet.',request:'Bitte bereite einen Vorschlag für die nächsten Prüfschritte und die Berichterstattung an den Rat vor.',memoSubject:'Stufenplan zur weiteren Konsolidierung',memoContent:'Anlass: Vorbereitung eines Beschlussvorschlags für die weitere Haushaltskonsolidierung.\nSachstand: Nach der aktuellen Szenariorechnung bestehen weiterhin offene Prüf- und Entscheidungsbedarfe.\nPrüfung: Weitere Optionen benötigen Angaben zu Rechtslage, Nettoeffekt, Umsetzbarkeit, sozialen Folgen und Risiken.\nErgebnis: Die offenen Prüfaufträge werden in einem gestuften Arbeitsplan zusammengeführt.\nWeiteres Vorgehen: Zuständigkeiten, Fristen und Berichtspunkte für die Ratssitzung festlegen.',meetingName:'Weitere Schritte der Haushaltskonsolidierung',agenda:['Verbleibender Fehlbetrag','Noch nicht geprüfte Handlungsoptionen','Bewertung und Zuständigkeiten','Zeitplan und Berichtspunkte'],meetingNotes:'Der Beschlussvorschlag soll den Prüfauftrag festlegen und keine ungeprüften Einzelmaßnahmen vorwegnehmen.'},
  'final-ending':{emailSubject:'Abschließende Empfehlung an den Rat',email:'Die letzte Beratung soll eine klare Linie für den weiteren Umgang mit der Haushaltskrise festlegen. Die politischen Alternativen haben unterschiedliche Folgen für Transparenz, kurzfristige Entlastung und Vertrauen.',request:'Bitte bereite eine ausgewogene Empfehlung vor und berücksichtige die langfristigen Folgen.',memoSubject:'Entscheidungsalternativen für die Schlussberatung',memoContent:'Anlass: Vorbereitung der abschließenden Beratung des Rates.\nSachstand: Für die Schlussberatung sind unterschiedliche politische Handlungswege vorbereitet.\nPrüfung: Finanzielle Wirkung, Dauerhaftigkeit, Umsetzungsrisiken und Vertrauensfolgen sind in der Sitzungsvorlage getrennt darzustellen.\nErgebnis: Die gewählte Linie wird nach der Beratung im Sitzungsprotokoll festgehalten.\nWeiteres Vorgehen: Aus dem Beschluss werden konkrete Arbeitsaufträge mit Verantwortlichen und Terminen abgeleitet.',meetingName:'Schlussberatung zur Zukunft der Stadt',agenda:['Vorstellung der drei Handlungswege','Finanzielle und zeitliche Konsequenzen','Transparenz und Vertrauen','Entscheidung und Folgeaufträge'],meetingNotes:'Die Schlussberatung entscheidet über die politische Linie, nicht über die zuvor geprüften Zahlen.'}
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
    return <div className="campaign-paper-report"><div className="campaign-report-heading"><span>FACHBEREICHLICHE AUSWERTUNG</span><strong>{document.subject}</strong><small>Dokumentdatum: {document.date} · Quelle: {document.origin || document.from}</small></div>
      {metrics.length > 0 && <div className="campaign-report-metrics">{metrics.map((metric,index)=><div key={index}><small>{metric.label}</small><strong>{metric.value}</strong></div>)}</div>}
      <div className="campaign-paper-content">{document.content.split('\n').map((line,index)=>line?<p key={index}>{line}</p>:<div className="campaign-paper-spacer" key={index}/>)}</div><div className="campaign-report-footnote">Arbeitsstand · Werte und Einordnungen gemäß vorliegendem Vorgang</div></div>;
  }
  if (document.presentationType === 'memo') {
    const sections = [
      { label: 'Anlass', test: /^(Anlass)\s*:/i },
      { label: 'Prüfung / Bewertung', test: /^(Prüfung|Bewertung|Prüfhinweis|Prüfvermerk|Kontrollhinweis)\b/i },
      { label: 'Ergebnis', test: /^(Ergebnis|Feststellung)\s*:/i },
      { label: 'Verfügung / weiteres Vorgehen', test: /^(Verfügung|Weiteres Vorgehen|Empfehlung)\s*:/i }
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
    <div className="campaign-archive-fields"><div><small>Aktenzeichen</small><strong>{document.reference}</strong></div><div><small>Blattnummer im digitalen Auszug</small><strong>{String(document.pageNumber||1).padStart(2,'0')}</strong></div><div><small>Herkunft / Bestand</small><strong>{document.origin||document.from}</strong></div><div><small>Datum / Zeitraum laut Beleg</small><strong>{document.sourceDate || 'Im Belegtext nicht ausgewiesen'}</strong></div></div>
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

function emailSubjectFromEvidence(item: string, fallback: string): string {
  return item.match(/Betreff „([^”]+)“/)?.[1] || `${fallback} · ergänzende Nachricht`;
}
function emailBodyFromEvidence(item: string): string {
  const closing = item.indexOf('):');
  const body = closing >= 0 ? item.slice(closing + 2).trim() : item.replace(/^E-Mail[^:]*:\s*/i, '');
  return body.replace(/^„|“$/g, '');
}

function evidenceDocumentTitle(item: string, presentationType: 'email' | EvidencePresentation): string {
  if (presentationType === 'email') return emailSubjectFromEvidence(item, 'Eingegangene Nachricht');
  if (presentationType === 'archive') {
    if (/Ratsbeschluss/i.test(item)) return 'Ratsbeschluss 20/143 · Stadtteilangebot';
    if (/Gewerbesteuer-Kassenjournal/i.test(item)) return 'Gewerbesteuer-Kassenjournal · Nachzahlung 2021';
    if (/Mittelfristige Ergebnisplanung/i.test(item)) return 'Mittelfristige Ergebnisplanung · Gewerbesteuer';
  }
  const title = item.split(/[,:–—]/)[0].trim();
  return title.length > 82 ? `${title.slice(0, 79).trimEnd()}…` : title;
}

function archiveSourceAuthor(item: string): string {
  if (/Ratsbeschluss/i.test(item)) return 'Rat der Stadt Schluchz · Beschlussauszug';
  if (/Gewerbesteuer-Kassenjournal/i.test(item)) return 'Stadtkasse / Steuerstelle · Kassenjournal';
  if (/Mittelfristige Ergebnisplanung/i.test(item)) return 'Kämmerei · Planungsunterlage';
  return 'Originalbeleg · Absender im Auszug nicht ausgewiesen';
}

function buildPuzzleDocuments(puzzle: Puzzle, chapterId: number, puzzleIndex: number, playerName: string): CaseDocument[] {
  const department = departmentByChapter[chapterId] || departmentByChapter[1];
  const context = puzzleDocumentContext[puzzle.id];
  if (!context) throw new Error(`Missing document context for puzzle ${puzzle.id}`);
  const date = '03. Dezember 2026';
  const ref = `SZ-${String(chapterId).padStart(2, '0')}-${String(puzzleIndex + 1).padStart(2, '0')}/2026`;
  const sender = department.lead;
  const docs: CaseDocument[] = [{
    id: 'request-email', title: 'E-Mail · ' + context.emailSubject, kind: 'E-Mail', presentationType: 'email', date, reference: ref + '-E1', origin: department.name,
    from: sender, to: `${playerName} · Sachbearbeitung Haushalt`, subject: context.emailSubject,
    content: `Hallo ${firstNameOf(playerName)},\n\n${context.email}\n\n${context.request}\n\nViele Grüße\n${sender}\n${department.name} · Stadt Schluchz`
  }];
  (puzzle.evidence || []).forEach((item, index) => {
    const isEmail = /^E-Mail/i.test(item);
    const presentationType = isEmail ? 'email' : evidencePresentation(puzzle.id, index, item);
    const title = evidenceDocumentTitle(item, presentationType);
    const kind = presentationType === 'email' ? 'E-Mail' : presentationType === 'report' ? 'Bericht / Auswertung' : presentationType === 'memo' ? 'Aktenvermerk' : 'Aktenauszug';
    docs.push({
      id: `source-${index}`, title, kind, presentationType, date, reference: `${ref}-A${index + 1}`, origin: chapterId === 9 ? 'Bestand Haushalt 2020–2024 · Stadtarchiv' : department.name, pageNumber: index + 1, sourceDate: item.match(/\b\d{2}\.\d{2}\.20\d{2}\b/)?.[0] || item.match(/\b20\d{2}\b/)?.[0] || 'Im Belegtext nicht ausgewiesen',
      from: chapterId === 9 && presentationType === 'archive' ? archiveSourceAuthor(item) : department.lead,
      to: isEmail ? `${playerName} · Sachbearbeitung Haushalt` : chapterId === 9 && presentationType === 'archive' ? 'Stadtarchiv · Bestand Haushalt 2020–2024' : 'Elektronische Vorgangsakte · Stadt Schluchz',
      subject: isEmail ? emailSubjectFromEvidence(item, context.emailSubject) : presentationType === 'archive' ? title : `${context.emailSubject} – ${kind.toLowerCase()}`,
      content: isEmail ? `Hallo ${firstNameOf(playerName)},\n\n${emailBodyFromEvidence(item)}\n\nViele Grüße\n${department.lead}` : item.replace(/;\s+/g, ';\n')
    });
  });
  if (puzzle.evidenceTable) docs.push({ id: 'table', title: puzzle.evidenceTable.title, kind: 'Tabellarische Anlage', presentationType: 'table', date, reference: `${ref}-T1`, origin: department.name, from: department.lead, to: 'Elektronische Vorgangsakte · Stadt Schluchz', subject: `${puzzle.title} – Zahlenwerk`, content: 'Tabellarische Anlage zum Vorgang. Die Werte und Summen sind dem nachfolgenden Tabellenstand zu entnehmen.', table: { columns: [...puzzle.evidenceTable.columns], rows: puzzle.evidenceTable.rows.map(row => [...row]) } });
  docs.push({
    id: 'memo-context', title: 'Aktenvermerk · ' + context.memoSubject, kind: 'Aktenvermerk', presentationType: 'memo', date, reference: `${ref}-O1`, origin: department.name,
    from: department.lead, to: 'Elektronische Vorgangsakte · Stadt Schluchz', subject: context.memoSubject,
    content: context.memoContent
  });
  docs.push({
    id: 'agenda-context', title: 'Sitzungsunterlage · ' + context.meetingName, kind: 'Sitzungsunterlage', presentationType: 'meeting', date, reference: `${ref}-S1`, origin: department.name,
    meeting: { name: `Verwaltungsvorstand · ${chapters[chapterId - 1]?.title || 'Haushaltsberatung'}`, topNumber: `TOP ${String(puzzleIndex + 1).padStart(2, '0')}`, responsible: department.lead, attachments: docs.filter(document => document.id !== 'request-email').map(document => ({ title: document.title, reference: document.reference })) },
    from: schluchzOfficials.treasurer, to: 'Verwaltungsvorstand · Stadt Schluchz', subject: context.meetingName,
    content: `${context.agenda.join('\n')}\n\nSachstand: ${context.meetingNotes}`
  });
  return docs;
}

const chapterSummaries: Record<number, string> = {
  1: 'Das Krisenteam hat die vorläufige Ergebnislücke von 3,5 Mio. € identifiziert und Ergebnisplanung, Investitionsfinanzierung und Liquidität sauber getrennt. Im nächsten Kapitel führt die Spur zu einer auffälligen Abweichung bei der Gewerbesteuer.',
  2: 'Die Gewerbesteuerprognose liegt 3,3 Mio. € unter dem Ansatz. Das Team hat Plan, Prognose und unterjährige Zahlungseingänge unterschieden und die Abweichung in vorläufige Ursachen zerlegt. Der nächste Prüfpunkt ist ein kommunales Bauprojekt, dessen Kostenentwicklung ebenfalls aus dem Ruder zu laufen scheint.',
  3: 'Das Stadtteilzentrum wird voraussichtlich 10,2 Mio. € kosten und damit den ursprünglichen Rahmen um 1,8 Mio. € überschreiten. Das Team hat die Mehrkosten in bauliche Befunde, Preissteigerungen und zusätzliche Wünsche aufgeteilt. Im nächsten Kapitel wird die Förderakte geprüft: Welche Kosten sind förderfähig und welche Bedingungen gelten?',
  4: 'Nach dem Programmentwurf könnten höchstens 1,2 Mio. € gefördert werden – selbst dann verbleiben 9,0 Mio. € kommunaler Finanzierungsanteil. Außerdem ist der vorzeitige Maßnahmenbeginn ein Risiko. Der Krisenstab muss deshalb prüfen, welche kommunalen Aufgaben tatsächlich Spielraum bieten und welche nicht ohne Weiteres gekürzt werden können.',
  5: 'Das Team hat die freiwilligen Angebote, gesetzlichen Aufgaben und vertraglichen Bindungen anhand der Fallakte unterschieden. Eine mögliche jährliche Entlastung von 480.000 € steht im Raum, muss aber hinsichtlich ihrer Wirkung und Umsetzbarkeit bewertet werden. Im nächsten Kapitel taucht eine fehlerhafte Rechnung auf, die den tatsächlichen Konsolidierungsbedarf verzerrt.',
  6: 'Die versandte Haushaltsübersicht war um 400.000 € zu hoch, weil offene Bestellungen doppelt gezählt wurden. Das Team hat die korrekte Prognose nachvollzogen und die notwendige transparente Fehlerkorrektur festgelegt. Nun steht die Frage im Raum, wie die Stadt finanzielle Wirkung und politische Akzeptanz miteinander vereinbaren kann.',
  7: 'Das Maßnahmenpaket A + C erreicht die modellierten Zielwerte: 500.000 € jährliche Entlastung bei einem durchschnittlichen qualitativen Bewertungsindikator von 7,5 von 10. Die Entscheidung muss dennoch transparent erläutert und später überprüft werden. Aus den Einzelmaßnahmen soll nun ein umfassender Rettungsplan entstehen.',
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
  {openDocument && <div className="campaign-document-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setOpenDocument(null); }}><section className="campaign-document-modal" role="dialog" aria-modal="true" aria-labelledby="campaign-document-title"><div className="campaign-document-modal-toolbar"><div><span className="eyebrow">STADT SCHLUCHZ · DIGITALE VERWALTUNGSAKTE</span><span className="campaign-document-reference">{openDocument.reference}</span></div><button className="campaign-document-close" onClick={() => setOpenDocument(null)} aria-label="Dokument schließen"><X size={20}/></button></div><article className="campaign-paper"><header className="campaign-paper-letterhead"><div className="campaign-paper-city">STADT SCHLUCHZ</div><div className="campaign-paper-department">{departmentByChapter[selectedChapter || 1]?.name || 'Stadtverwaltung'}<br/>Stadtverwaltung Schluchz</div></header><div className="campaign-paper-meta"><span>Aktenzeichen: {openDocument.reference}</span><span>{openDocument.presentationType === 'archive' ? 'Digital erfasst am ' + openDocument.date : 'Schluchz, den ' + openDocument.date}</span>{openDocument.presentationType === 'archive' && <span>Blatt {String(openDocument.pageNumber || 1).padStart(2, '0')}</span>}</div><div className="campaign-paper-type">{openDocument.kind}</div><h2 id="campaign-document-title">{openDocument.title}</h2><div className="campaign-paper-address"><div><small>Von</small><strong>{openDocument.from}</strong></div><div><small>An</small><strong>{openDocument.to}</strong></div><div className="campaign-paper-assignment"><small>Bearbeitung</small><strong>{campaign.playerName}<br/>Sachbearbeitung Haushalt</strong></div></div><div className="campaign-paper-subject"><small>Betreff</small><strong>{openDocument.subject}</strong></div>{openDocument.presentationType === 'table' && <div className="campaign-paper-table-heading"><span>ANLAGE · TABELLENKALKULATION</span><strong>{openDocument.title}</strong><small>Aktenzeichen {openDocument.reference} · erstellt am {openDocument.date}</small></div>}{openDocument.presentationType === 'table' && <div className="campaign-paper-table-wrap"><table className="campaign-evidence-table"><thead><tr>{openDocument.table?.columns.map((column,index)=><th key={index}>{column}</th>)}</tr></thead><tbody>{openDocument.table?.rows.map((row,index)=><tr key={index} className={/^(Summe|Gesamt|Zwischensumme)/i.test(row[0]||'')?'campaign-table-total':''}>{row.map((cell,cellIndex)=><td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>}{openDocument.presentationType !== 'table' && <CaseDocumentBody document={openDocument}/>} {openDocument.presentationType === 'memo' && <footer className="campaign-paper-signature"><span>Bearbeitung / Zeichnung</span><strong>{openDocument.from}</strong><span>Stadt Schluchz · {departmentByChapter[selectedChapter || 1]?.name}</span><div className="campaign-paper-seal">STADT<br/>SCHLUCHZ</div></footer>}
      {openDocument.presentationType === 'report' && <footer className="campaign-paper-document-footer"><strong>Auswertung erstellt durch:</strong> {openDocument.from} · {departmentByChapter[selectedChapter || 1]?.name}</footer>}
      {openDocument.presentationType === 'meeting' && <footer className="campaign-paper-document-footer"><strong>Vorlage erstellt durch:</strong> {openDocument.from} · {departmentByChapter[selectedChapter || 1]?.name}</footer>}<div className="campaign-paper-footer">Stadt Schluchz · Rathausplatz 1 · 12345 Schluchz · Telefon 02100 / 555-0 · www.schluchz.example</div></article></section></div>}</main>;
}
