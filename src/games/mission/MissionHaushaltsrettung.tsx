import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, ChevronRight, CircleDot, FileText, Flag, Lightbulb, Lock, RotateCcw, ShieldCheck, Users } from 'lucide-react';

type Chapter = { id: number; title: string; subtitle: string; goal: string };
type Puzzle = { id: string; title: string; scene: string; task: string; type: 'choice' | 'number'; options?: string[]; answer: string; placeholder?: string; hints: [string, string, string]; explanation: string; };
type ChapterProgress = { step: number; solved: string[]; verified: string[]; hints: Record<string, number>; };
type CampaignState = { started: boolean; mode: 'solo' | 'group'; groupName: string; completed: number[]; activeChapter: number; chapterProgress: Record<number, ChapterProgress> };
const STORAGE_KEY = 'webgames-mission-haushaltsrettung-campaign-v1';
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
    id: 'notice', title: 'Die erste Alarmmeldung', scene: '08:12 Uhr · Büro der Kämmereileitung',
    task: 'Im Postfach liegt eine Eilmeldung. Welche Aussage beschreibt den Kern des Problems, das die Kämmerei jetzt zuerst untersuchen muss?',
    type: 'choice',
    options: ['Der Ergebnishaushalt weist nach aktuellem Planungsstand einen Fehlbetrag aus.', 'Die Stadt ist zahlungsunfähig und kann heute keine Rechnungen mehr bezahlen.', 'Die Stadt darf keine Investitionen mehr tätigen.', 'Der Jahresabschluss ist bereits festgestellt und kann nicht mehr geändert werden.'],
    answer: 'Der Ergebnishaushalt weist nach aktuellem Planungsstand einen Fehlbetrag aus.',
    hints: ['Lies genau: Es geht um eine Prognose für das kommende Haushaltsjahr.', 'Ein geplanter Fehlbetrag ist nicht dasselbe wie eine akute Zahlungsunfähigkeit.', 'Gesucht ist die Aussage, die sich unmittelbar aus einem negativen geplanten Jahresergebnis ergibt.'],
    explanation: 'Richtig. Die Meldung beschreibt zunächst eine planerische Schieflage im Ergebnishaushalt. Daraus folgt nicht automatisch, dass die Stadt heute ihre Rechnungen nicht bezahlen kann. Ergebnislage, Liquidität und Investitionsfinanzierung müssen getrennt betrachtet werden.'
  },
  {
    id: 'gap', title: 'Die Lücke in Zahlen', scene: '08:26 Uhr · Vorläufige Eckdaten des Haushalts',
    task: 'Die vorläufige Planung nennt ordentliche Erträge von 48.600.000 € und ordentliche Aufwendungen von 52.100.000 €. Wie hoch ist der Fehlbetrag aus dem Saldo der ordentlichen Erträge und Aufwendungen? Gib den Betrag in Euro ohne Tausendertrennzeichen ein.',
    type: 'number', answer: '3500000', placeholder: 'z. B. 3500000',
    hints: ['Der Saldo ergibt sich aus Erträgen minus Aufwendungen.', '52.100.000 € liegen über 48.600.000 €.', 'Ziehe 48.600.000 € von 52.100.000 € ab.'],
    explanation: 'Genau: 52.100.000 € − 48.600.000 € = 3.500.000 €. Der ordentliche Fehlbetrag beträgt damit 3,5 Mio. €. Das ist die zentrale Ausgangszahl der Krise – noch keine Aussage über den Kassenbestand.'
  },
  {
    id: 'separation', title: 'Drei Zahlen, drei Bedeutungen', scene: '08:41 Uhr · Aktennotiz aus dem Finanzdezernat',
    task: 'In einer Aktennotiz stehen drei Werte: ordentlicher Fehlbetrag 3,5 Mio. €, geplanter Investitionskredit 6,0 Mio. € und liquide Mittel zum Stichtag 4,2 Mio. €. Welche Einordnung ist fachlich am saubersten?',
    type: 'choice',
    options: [
      'Alle drei Beträge sind Teile desselben Jahresfehlbetrags und müssen addiert werden.',
      'Der Fehlbetrag betrifft das geplante ordentliche Ergebnis; Investitionskredit und liquide Mittel beschreiben andere finanzwirtschaftliche Sachverhalte.',
      'Die liquiden Mittel gleichen den Fehlbetrag automatisch aus und stellen den Haushalt damit ausgeglichen dar.',
      'Der Investitionskredit ist ein Ertrag und verringert deshalb den Fehlbetrag.'
    ],
    answer: 'Der Fehlbetrag betrifft das geplante ordentliche Ergebnis; Investitionskredit und liquide Mittel beschreiben andere finanzwirtschaftliche Sachverhalte.',
    hints: ['Nicht jede Zahl im Finanzbericht gehört in die Ergebnisrechnung.', 'Ein Kredit ist eine Finanzierung, kein ordentlicher Ertrag.', 'Unterscheide Ergebnisplanung, Investitionsfinanzierung und Liquiditätsbestand.'],
    explanation: 'Richtig. Der ordentliche Fehlbetrag, die Finanzierung von Investitionen und der Bestand liquider Mittel dürfen nicht zu einer einzigen Defizitzahl vermischt werden. Für die weitere Analyse braucht das Krisenteam getrennte Sichtweisen auf Ergebnis, Finanzierung und Liquidität.'
  },
  {
    id: 'briefing', title: 'Der Auftrag für den Krisenstab', scene: '09:05 Uhr · Besprechungsraum 2.14',
    task: 'Die Bürgermeisterin bittet um eine belastbare erste Arbeitsrichtung. Welche Vorgehensweise ist angesichts der vorliegenden Informationen am sinnvollsten?',
    type: 'choice',
    options: [
      'Sofort alle freiwilligen Leistungen pauschal um zehn Prozent kürzen.',
      'Den Investitionskredit streichen und den Betrag als Einsparung im Ergebnishaushalt verbuchen.',
      'Die größten Ertrags- und Aufwandspositionen auf Planungsannahmen und Abweichungsrisiken prüfen; Ergebnis, Investitionen und Liquidität getrennt ausweisen.',
      'Die liquiden Mittel vollständig einsetzen und die Ursachenanalyse beenden.'
    ],
    answer: 'Die größten Ertrags- und Aufwandspositionen auf Planungsannahmen und Abweichungsrisiken prüfen; Ergebnis, Investitionen und Liquidität getrennt ausweisen.',
    hints: ['Eine belastbare Diagnose kommt vor pauschalen Sparbeschlüssen.', 'Eine Kreditaufnahme zu ändern ist nicht automatisch eine Ergebnisverbesserung.', 'Suche die Option, die Ursachen prüft und die drei finanzwirtschaftlichen Ebenen auseinanderhält.'],
    explanation: 'Genau. Erst müssen Ursachen, Größenordnungen und Risiken belastbar sein. Pauschale Kürzungen oder die Verwechslung von Kreditfinanzierung und Ergebnisverbesserung würden die Diagnose verzerren. Der nächste Hinweis führt deshalb zur Gewerbesteuerplanung.'
  }
];


const chapterTwoPuzzles: Puzzle[] = [
  { id: 'tax-forecast', title: 'Die Zahl im Vorbericht', scene: '10:18 Uhr · Fachbereich Steuern und Abgaben', task: 'Im Vorbericht stehen drei Werte: Ansatz im Haushaltsplan 12.400.000 €, aktuelle Jahresprognose 9.100.000 € und Zahlungseingänge bis Ende September 4.700.000 €. Welche Zahl beschreibt die derzeit erwarteten Gewerbesteuererträge des gesamten Jahres?', type: 'choice', options: ['12.400.000 € – der beschlossene Planansatz', '9.100.000 € – die aktuelle Jahresprognose', '4.700.000 € – die Zahlungseingänge bis Ende September', '26.200.000 € – die Summe aller drei Werte'], answer: '9.100.000 € – die aktuelle Jahresprognose', hints: ['Achte auf den Unterschied zwischen Plan, Prognose und bereits eingegangenen Zahlungen.', 'Die Zahlungseingänge beziehen sich nur auf einen Teil des Jahres.', 'Gesucht ist ausdrücklich der aktuell erwartete Jahreswert, nicht der Planansatz und nicht der bisherige Kassenfluss.'], explanation: 'Richtig. Für die aktuelle Erwartung ist die Jahresprognose von 9,1 Mio. € maßgeblich. Der Planansatz bleibt der Vergleichswert; die bis September eingegangenen 4,7 Mio. € sind ein unterjähriger Zahlungsstand und dürfen nicht ohne weitere Prüfung als Jahresergebnis hochgerechnet werden.' },
  { id: 'tax-gap', title: 'Wie groß ist der Einbruch?', scene: '10:32 Uhr · Abweichungsanalyse', task: 'Der Haushaltsansatz beträgt 12.400.000 €, die aktuelle Jahresprognose 9.100.000 €. Um wie viel Euro liegt die Prognose unter dem Ansatz? Gib den Betrag ohne Tausendertrennzeichen ein.', type: 'number', answer: '3300000', placeholder: 'z. B. 3300000', hints: ['Verglichen werden Planansatz und aktuelle Jahresprognose.', 'Der Ansatz ist der größere Wert.', 'Rechne 12.400.000 € minus 9.100.000 €.'], explanation: 'Genau: 12.400.000 € − 9.100.000 € = 3.300.000 €. Die Gewerbesteuerprognose liegt damit 3,3 Mio. € unter dem Planansatz. Das erklärt einen erheblichen Teil der im ersten Kapitel erkannten Haushaltslücke, ist aber noch keine Ursachenanalyse.' },
  { id: 'tax-causes', title: 'Drei Spuren im Zahlenwerk', scene: '11:06 Uhr · Interne Abweichungsnotiz', task: 'Die Kämmerei hat die Abweichung vorläufig zerlegt: 2.200.000 € entfallen auf einen Einmaleffekt aus dem Vorjahr, 600.000 € auf eine schwächere wirtschaftliche Entwicklung und 500.000 € auf erwartete Erstattungen und Herabsetzungen. Welcher Gesamtbetrag wird damit erklärt?', type: 'number', answer: '3300000', placeholder: 'Betrag in Euro', hints: ['Die drei Positionen sind als getrennte Ursachen ausgewiesen.', 'Addiere Einmaleffekt, wirtschaftliche Entwicklung und Erstattungen/Herabsetzungen.', '2.200.000 € + 600.000 € + 500.000 €.'], explanation: 'Richtig: Die drei Positionen ergeben zusammen 3.300.000 €. Die Notiz ist eine vorläufige Zerlegung der Planabweichung. Sie ist noch zu plausibilisieren und darf nicht als Beleg dafür verstanden werden, dass jede einzelne Ursache endgültig feststeht.' },
  { id: 'tax-response', title: 'Die belastbare Prognose', scene: '11:24 Uhr · Rücksprache mit der Kämmereileitung', task: 'Die Bürgermeisterin fragt, ob die Stadt den Planansatz sofort dauerhaft um 3,3 Mio. € senken und zugleich pauschal dieselbe Summe bei den Ausgaben einsparen sollte. Welche Reaktion ist fachlich am besten begründet?', type: 'choice', options: ['Ja. Eine aktuelle Prognose beweist, dass die Gewerbesteuer dauerhaft um genau 3,3 Mio. € sinken wird.', 'Nein. Die Prognose ist mit Vorauszahlungen, Messbetrags-/Veranlagungsinformationen, Erstattungen, Einmaleffekten und weiteren Risiken zu plausibilisieren; anschließend sind realistische Szenarien abzuleiten.', 'Nein. Zahlungseingänge bis September müssen immer mit zwölf Neunteln hochgerechnet werden.', 'Ja. Der Planansatz darf nicht mehr hinterfragt werden, weil er bereits beschlossen wurde.'], answer: 'Nein. Die Prognose ist mit Vorauszahlungen, Messbetrags-/Veranlagungsinformationen, Erstattungen, Einmaleffekten und weiteren Risiken zu plausibilisieren; anschließend sind realistische Szenarien abzuleiten.', hints: ['Eine Prognose ist eine begründete Erwartung, aber kein endgültiger Jahresabschluss.', 'Ein Einmaleffekt ist anders zu bewerten als ein dauerhafter Rückgang.', 'Gesucht ist ein Vorgehen, das Daten prüft und wiederkehrende von einmaligen Effekten trennt.'], explanation: 'Genau. Die Prognose muss anhand der verfügbaren Steuer- und Zahlungsinformationen sowie der bekannten Einmaleffekte überprüft werden. Erst danach lassen sich Basisszenario und Risiken sauber beschreiben. Eine lineare Hochrechnung unterjähriger Zahlungseingänge oder die vorschnelle Fortschreibung eines Einmaleffekts wäre methodisch zu grob.' }
];

const chapterThreePuzzles: Puzzle[] = [
  { id: 'build-forecast', title: 'Was kostet das Projekt wirklich?', scene: '13:10 Uhr · Projektstatus Neubau Stadtteilzentrum', task: 'Der ursprüngliche Kostenrahmen beträgt 8.400.000 €. Bereits gezahlt wurden 3.100.000 €, weitere 5.300.000 € sind aus dem ursprünglichen Auftrag noch vertraglich gebunden. Zusätzlich werden 1.800.000 € Mehrkosten erwartet. Wie hoch ist die aktuelle Gesamtkostenprognose?', type: 'choice', options: ['8.400.000 € – der ursprüngliche Kostenrahmen', '8.400.000 € – bereits gezahlt und noch gebunden, ohne Mehrkosten', '10.200.000 € – ursprünglicher Kostenrahmen zuzüglich erwarteter Mehrkosten', '1.800.000 € – nur die noch offenen Rechnungen'], answer: '10.200.000 € – ursprünglicher Kostenrahmen zuzüglich erwarteter Mehrkosten', hints: ['Der ursprüngliche Kostenrahmen umfasst bereits gezahlte und noch gebundene Beträge.', 'Die Mehrkosten kommen zusätzlich zum ursprünglichen Kostenrahmen hinzu.', '8.400.000 € + 1.800.000 € ergibt die aktuelle Gesamtkostenprognose.'], explanation: 'Richtig. Der ursprüngliche Kostenrahmen von 8,4 Mio. € ist durch Zahlungen und vertragliche Bindungen vollständig abgebildet. Die zusätzlichen erwarteten Kosten von 1,8 Mio. € führen zu einer aktuellen Gesamtkostenprognose von 10,2 Mio. €. Bereits gezahlte Beträge dürfen nicht ein zweites Mal addiert werden.' },
  { id: 'build-overrun', title: 'Die Überschreitung beziffern', scene: '13:28 Uhr · Kostenkontrolle', task: 'Die aktuelle Gesamtkostenprognose liegt bei 10.200.000 €, der beschlossene Kostenrahmen bei 8.400.000 €. Wie hoch ist die prognostizierte Überschreitung in Euro?', type: 'number', answer: '1800000', placeholder: 'Betrag in Euro', hints: ['Vergleiche Prognose und ursprünglichen Kostenrahmen.', 'Die Prognose liegt über dem Kostenrahmen.', '10.200.000 € minus 8.400.000 €.'], explanation: 'Genau: 10.200.000 € − 8.400.000 € = 1.800.000 €. Das Projekt wird nach aktuellem Stand 1,8 Mio. € teurer als ursprünglich vorgesehen.' },
  { id: 'build-causes', title: 'Woher kommen die Mehrkosten?', scene: '14:02 Uhr · Nachtrag zum Projektbericht', task: 'Der Projektbericht nennt drei Mehrkostenblöcke: 750.000 € für zusätzliche Arbeiten wegen unerwarteter baulicher Befunde, 450.000 € für Preissteigerungen und 600.000 € für nachträglich beschlossene zusätzliche Ausstattungs- und Flächenwünsche. Wie hoch ist die Summe dieser drei Blöcke?', type: 'number', answer: '1800000', placeholder: 'Betrag in Euro', hints: ['Es handelt sich um drei getrennte Kostenursachen.', 'Addiere 750.000 €, 450.000 € und 600.000 €.', 'Die Summe muss mit der zuvor ermittelten Überschreitung abgeglichen werden.'], explanation: 'Richtig: 750.000 € + 450.000 € + 600.000 € = 1.800.000 €. Damit ist die rechnerische Überleitung zur Überschreitung vollständig. Inhaltlich sind die Ursachen dennoch unterschiedlich: bauliche Befunde, Preisentwicklung und zusätzliche Leistungswünsche benötigen jeweils eine eigene Bewertung.' },
  { id: 'build-decision', title: 'Der nächste Beschluss', scene: '14:35 Uhr · Krisensitzung mit dem Gebäudemanagement', task: 'Das Gebäudemanagement möchte weitere Ausstattungswünsche aufnehmen. Gleichzeitig sind die Ursachen der bereits bekannten Mehrkosten noch nicht vollständig geprüft. Welche Empfehlung ist für den Krisenstab am belastbarsten?', type: 'choice', options: ['Alle zusätzlichen Wünsche sofort beauftragen, damit das Projekt nicht verzögert wird.', 'Das Projekt ungeprüft stoppen und sämtliche bisher gezahlten Beträge als Verlust behandeln.', 'Neue optionale Wünsche zunächst zurückstellen, die Mehrkosten nach Ursache und Verbindlichkeit prüfen und eine aktualisierte Kosten- und Finanzierungsentscheidung vorbereiten.', 'Die Überschreitung ignorieren, solange noch nicht alle Rechnungen eingegangen sind.'], answer: 'Neue optionale Wünsche zunächst zurückstellen, die Mehrkosten nach Ursache und Verbindlichkeit prüfen und eine aktualisierte Kosten- und Finanzierungsentscheidung vorbereiten.', hints: ['Unterscheide bereits eingegangene Verpflichtungen von neuen optionalen Wünschen.', 'Ein Baustopp ist nicht automatisch wirtschaftlich oder rechtlich sinnvoll.', 'Gesucht ist eine kontrollierte Entscheidung auf Basis einer vollständigen Kosten- und Finanzierungsübersicht.'], explanation: 'Genau. Bereits eingegangene Verpflichtungen, notwendige Zusatzarbeiten und optionale Erweiterungen müssen getrennt betrachtet werden. Erst eine belastbare Prognose mit geklärtem Leistungsumfang und Finanzierungsbedarf ermöglicht eine verantwortliche Entscheidung. Im nächsten Kapitel wird geprüft, welche Fördermittel tatsächlich zur Finanzierung beitragen können.' }
];


const chapterFourPuzzles: Puzzle[] = [
  { id: 'grant-eligibility', title: 'Was ist überhaupt förderfähig?', scene: '09:14 Uhr · Fördermittelakte Stadtteilzentrum', task: 'Der fiktive Förderbescheid-Entwurf nennt förderfähige Kosten von höchstens 3.000.000 € innerhalb des Gesamtprojekts. Die aktuelle Projektprognose beträgt 10.200.000 €. Welche Aussage ist richtig?', type: 'choice', options: ['Die gesamten 10.200.000 € sind förderfähig, weil sie zum selben Bauprojekt gehören.', 'Nur die im Förderprogramm anerkannten Kosten bis zur genannten Bemessungsgrundlage von 3.000.000 € können in die Förderberechnung eingehen.', 'Die 3.000.000 € sind automatisch der Zuschussbetrag.', 'Die bereits gezahlten Rechnungen sind unabhängig vom Bescheid immer förderfähig.'], answer: 'Nur die im Förderprogramm anerkannten Kosten bis zur genannten Bemessungsgrundlage von 3.000.000 € können in die Förderberechnung eingehen.', hints: ['Gesamtkosten eines Projekts und förderfähige Ausgaben sind nicht dasselbe.', 'Die Akte nennt ausdrücklich eine begrenzte förderfähige Bemessungsgrundlage.', 'Die 3 Mio. € sind die Basis für die Berechnung, nicht bereits die Höhe des Zuschusses.'], explanation: 'Richtig. Die Förderfähigkeit richtet sich nach den Bedingungen des konkreten Programms. Im fiktiven Fall können höchstens 3,0 Mio. € als Bemessungsgrundlage angesetzt werden. Die übrigen Projektkosten werden dadurch nicht automatisch förderfähig.' },
  { id: 'grant-amount', title: 'Den möglichen Zuschuss berechnen', scene: '09:36 Uhr · Förderquoten und Höchstbetrag', task: 'Das Programm sieht einen Zuschuss von 40 % der anerkannten förderfähigen Kosten vor, höchstens jedoch 1.200.000 €. Bei einer Bemessungsgrundlage von 3.000.000 €: Wie hoch wäre der Zuschuss nach dieser Regel?', type: 'number', answer: '1200000', placeholder: 'Betrag in Euro', hints: ['Berechne zunächst 40 % von 3.000.000 €.', '40 % entsprechen 0,4.', '3.000.000 € × 0,4 = 1.200.000 €. Prüfe anschließend den Höchstbetrag.'], explanation: 'Genau: 3.000.000 € × 40 % = 1.200.000 €. Der errechnete Betrag entspricht genau dem Höchstbetrag. Ein höherer Zuschuss kann nach den hier vorgegebenen Spielbedingungen nicht angesetzt werden.' },
  { id: 'grant-own-share', title: 'Was bleibt bei der Stadt?', scene: '10:02 Uhr · Finanzierungsübersicht', task: 'Die Gesamtkostenprognose des Stadtteilzentrums beträgt 10.200.000 €. Unter den angenommenen Förderbedingungen könnten 1.200.000 € Zuschuss gewährt werden. Wie hoch wäre der verbleibende Finanzierungsbedarf der Stadt, wenn der Zuschuss vollständig bewilligt und ausgezahlt würde?', type: 'number', answer: '9000000', placeholder: 'Betrag in Euro', hints: ['Der Zuschuss deckt nicht die gesamten Projektkosten.', 'Ziehe den möglichen Zuschuss von den Gesamtkosten ab.', '10.200.000 € − 1.200.000 €.'], explanation: 'Richtig: 10.200.000 € − 1.200.000 € = 9.000.000 €. Selbst bei vollständiger Bewilligung bliebe ein kommunaler Finanzierungsbedarf von 9,0 Mio. €. Die Förderung löst die Kostenüberschreitung also nicht allein.' },
  { id: 'grant-deadline', title: 'Der riskante nächste Schritt', scene: '10:27 Uhr · Vergabevermerk und Förderbedingungen', task: 'Der Fachbereich möchte den nächsten Bauauftrag sofort vergeben. In den fiktiven Förderbedingungen steht: Ein vorzeitiger Maßnahmenbeginn ist grundsätzlich förderschädlich, sofern keine ausdrückliche schriftliche Zustimmung vorliegt. Der Förderantrag ist eingereicht, ein Bewilligungsbescheid liegt aber noch nicht vor. Was sollte die Kämmerei empfehlen?', type: 'choice', options: ['Den Auftrag sofort vergeben; ein eingereichter Antrag gilt bereits als Bewilligung.', 'Den Auftrag vergeben und die Förderstelle erst nachträglich informieren.', 'Vor einer Vergabe den schriftlichen Bewilligungsstand und die Bedingungen prüfen; falls ein vorzeitiger Beginn nötig ist, vorher eine ausdrückliche schriftliche Zustimmung einholen.', 'Die Förderung als sicher einplanen, weil die Förderquote im Entwurf genannt wird.'], answer: 'Vor einer Vergabe den schriftlichen Bewilligungsstand und die Bedingungen prüfen; falls ein vorzeitiger Beginn nötig ist, vorher eine ausdrückliche schriftliche Zustimmung einholen.', hints: ['Ein Förderantrag ist noch kein Bewilligungsbescheid.', 'Der Text nennt ausdrücklich eine mögliche Förderschädlichkeit des vorzeitigen Beginns.', 'Entscheidend ist eine schriftliche Zustimmung vor dem kritischen Schritt, nicht eine nachträgliche Information.'], explanation: 'Genau. Nach den fiktiven Bedingungen darf die Stadt nicht allein auf den eingereichten Antrag vertrauen. Vor dem Auftrag muss der Bewilligungsstand geprüft werden; ein vorzeitiger Beginn benötigt gegebenenfalls die ausdrücklich schriftliche Zustimmung der Förderstelle. Die konkrete Förderakte und die tatsächlich geltenden Nebenbestimmungen wären im echten Fall maßgeblich.' }
];


const chapterFivePuzzles: Puzzle[] = [
  { id: 'duties-classify', title: 'Was ist wirklich disponibel?', scene: '09:08 Uhr · Übersicht der Fachbereiche', task: 'Die Fachbereiche haben ihre Leistungen mit einer ersten rechtlichen und vertraglichen Einordnung versehen. Welche Position ist in dieser fiktiven Akte ausdrücklich als freiwilliges Angebot ohne individuellen gesetzlichen Leistungsanspruch und ohne längerfristige Bindung gekennzeichnet?', type: 'choice', options: ['Bearbeitung gesetzlich geregelter Leistungsansprüche bei erfüllten Voraussetzungen', 'Erfüllung einer bereits eingegangenen vertraglichen Verpflichtung', 'Jährliches Stadtteil-Sommerfest ohne gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag', 'Erfüllung einer konkret benannten gesetzlichen Verkehrssicherungspflicht'], answer: 'Jährliches Stadtteil-Sommerfest ohne gesetzlichen Leistungsanspruch und ohne längerfristigen Vertrag', hints: ['Die Akte enthält nicht nur die Bezeichnung der Leistung, sondern auch Angaben zu Anspruch und Bindung.', 'Eine gesetzliche Pflicht oder ein bestehender Vertrag ist nicht allein durch einen Sparbeschluss erledigt.', 'Gesucht ist die Position, die ausdrücklich weder einen individuellen gesetzlichen Anspruch noch eine längerfristige vertragliche Bindung hat.'], explanation: 'Richtig. Nach den ausdrücklich vorgegebenen Annahmen dieser fiktiven Akte ist das Sommerfest ein freiwilliges Angebot ohne längerfristige Bindung. Daraus folgt nicht, dass jede Kultur- oder Freizeitaufgabe in jeder Kommune rechtlich gleich einzuordnen wäre. Maßgeblich sind immer die konkreten gesetzlichen, vertraglichen und tatsächlichen Rahmenbedingungen.' },
  { id: 'duties-savings', title: 'Die realistische Einsparung', scene: '09:42 Uhr · Vertrags- und Haushaltsübersicht', task: 'Für das nächste Haushaltsjahr sind beim Sommerfest 260.000 € eingeplant, davon sind bereits 80.000 € vertraglich gebunden. Bei einer freiwilligen Erweiterung des Jugendangebots stehen 420.000 € im Plan, davon sind 120.000 € gebunden. Wenn beide Angebote für das nächste Jahr im noch nicht gebundenen Umfang entfallen, wie hoch ist die rechnerisch mögliche Einsparung?', type: 'number', answer: '480000', placeholder: 'Betrag in Euro', hints: ['Nicht der gesamte Planansatz ist noch frei disponibel.', 'Ziehe bei jedem Angebot zuerst die gebundenen Beträge ab.', 'Sommerfest: 260.000 € − 80.000 €; Jugendangebot: 420.000 € − 120.000 €. Addiere beide Restbeträge.'], explanation: 'Genau: Beim Sommerfest wären 180.000 € und beim erweiterten Jugendangebot 300.000 € noch nicht gebunden. Zusammen ergibt das rechnerisch 480.000 €. Das ist eine mögliche Einsparung unter den Spielannahmen, kein automatischer Beschluss und keine Aussage über die Auswirkungen auf Nutzerinnen und Nutzer.' },
  { id: 'duties-recurring', title: 'Einmalig oder dauerhaft?', scene: '10:16 Uhr · Konsolidierungsübersicht', task: 'Zusätzlich könnte die Stadt einmalig 70.000 € durch den Verzicht auf eine geplante Möblierung sparen. Die Reduzierung der beiden freiwilligen Angebote würde unter den Annahmen des Falls jährlich 480.000 € einsparen. Welche Aussage ist richtig?', type: 'choice', options: ['Beide Maßnahmen verbessern den Haushalt in jedem Folgejahr dauerhaft um zusammen 550.000 €.', 'Die Möblierung ist eine einmalige Entlastung; die Angebotsreduzierung kann eine wiederkehrende jährliche Entlastung sein, solange sie fortgeführt wird.', 'Die Möblierung ist eine jährliche Einsparung, die Angebotsreduzierung dagegen einmalig.', 'Einmalige und wiederkehrende Effekte dürfen in einer Konsolidierungsplanung nicht unterschieden werden.'], answer: 'Die Möblierung ist eine einmalige Entlastung; die Angebotsreduzierung kann eine wiederkehrende jährliche Entlastung sein, solange sie fortgeführt wird.', hints: ['Frage dich, ob die Ausgabe jedes Jahr erneut anfällt.', 'Ein einzelner Beschaffungsverzicht wirkt nicht automatisch in allen Folgejahren.', 'Unterscheide einen einmaligen Beschaffungseffekt von einer dauerhaft veränderten jährlichen Leistung.'], explanation: 'Richtig. Der Verzicht auf eine einzelne Möblierung entlastet nur einmal. Eine dauerhaft reduzierte Leistung kann jährlich wirken, sofern die Entscheidung tatsächlich umgesetzt und beibehalten wird. Für eine belastbare Konsolidierung müssen Einmaleffekte und strukturelle Verbesserungen getrennt ausgewiesen werden.' },
  { id: 'duties-decision', title: 'Kein Kahlschlag per Rundschreiben', scene: '10:48 Uhr · Sitzung des Krisenteams', task: 'Die Kämmereileitung erhält den Vorschlag, alle Fachbereiche pauschal um zehn Prozent zu kürzen. Welche Empfehlung berücksichtigt die Erkenntnisse aus der Akte am besten?', type: 'choice', options: ['Die Kürzung sofort für alle Produkte anordnen; gesetzliche und vertragliche Fragen können später geklärt werden.', 'Zuerst Rechtsgrundlagen, Anspruchslagen, Verträge, Bindungsfristen und Auswirkungen prüfen; danach konkrete, priorisierte Maßnahmen mit einmaligen und dauerhaften Effekten vorlegen.', 'Ausschließlich freiwillige Leistungen vollständig streichen, ohne Nutzer- oder Folgekosten zu betrachten.', 'Alle freiwilligen Angebote unverändert lassen und ausschließlich gesetzliche Leistungen kürzen.'], answer: 'Zuerst Rechtsgrundlagen, Anspruchslagen, Verträge, Bindungsfristen und Auswirkungen prüfen; danach konkrete, priorisierte Maßnahmen mit einmaligen und dauerhaften Effekten vorlegen.', hints: ['Die Bezeichnung einer Leistung allein entscheidet nicht über ihre rechtliche Änderbarkeit.', 'Bereits eingegangene Bindungen und Folgewirkungen können Einsparungen begrenzen.', 'Gesucht ist eine differenzierte Prüfung vor einer pauschalen Entscheidung.'], explanation: 'Genau. Eine verantwortliche Konsolidierung beginnt mit der konkreten Prüfung der Rechtsgrundlagen, Ansprüche und Bindungen. Danach müssen Wirkungen, soziale Folgen, Umsetzbarkeit und zeitliche Effekte bewertet werden. Pauschale Kürzungssätze ersetzen diese Prüfung nicht.' }
];


const chapterSixPuzzles: Puzzle[] = [
  { id: 'audit-duplicate', title: 'Die verdächtige Zusatzzeile', scene: '08:22 Uhr · Prüfvermerk zur Haushaltsübersicht', task: 'Eine Tabelle weist den ursprünglichen Aufwandsplan von 52.100.000 € aus und addiert folgende Veränderungen: Personalprognose +450.000 €, Energieprognose +300.000 €, erwartete Erstattungen +150.000 € sowie offene Bestellungen +400.000 €. Im Hinweis zur letzten Zeile steht: „Die offenen Bestellungen sind bereits im ursprünglichen Planansatz enthalten.“ Welche Zeile darf deshalb nicht nochmals als zusätzliche Veränderung addiert werden?', type: 'choice', options: ['Personalprognose +450.000 €', 'Energieprognose +300.000 €', 'Erwartete Erstattungen +150.000 €', 'Offene Bestellungen +400.000 €'], answer: 'Offene Bestellungen +400.000 €', hints: ['Prüfe, ob die Position bereits im ursprünglichen Planansatz steckt.', 'Eine bereits enthaltene Verpflichtung darf nicht ein zweites Mal hinzugerechnet werden.', 'Der Hinweis benennt ausdrücklich die offenen Bestellungen als Bestandteil des Planansatzes.'], explanation: 'Richtig. Die offenen Bestellungen von 400.000 € sind laut Aktenhinweis bereits im ursprünglichen Planansatz enthalten. Werden sie erneut addiert, entsteht eine Doppelzählung. Die übrigen drei Positionen sind in diesem fiktiven Beispiel zusätzliche Prognoseveränderungen.' },
  { id: 'audit-total', title: 'Die korrigierte Summe', scene: '08:47 Uhr · Gegenrechnung der Kämmerei', task: 'Berechne die korrigierte Aufwandsprognose: ursprünglicher Plan 52.100.000 € zuzüglich Personal +450.000 €, Energie +300.000 € und Erstattungen +150.000 €. Die bereits im Plan enthaltenen offenen Bestellungen von 400.000 € werden nicht erneut addiert. Wie hoch ist die korrigierte Summe?', type: 'number', answer: '53000000', placeholder: 'Betrag in Euro', hints: ['Addiere nur die drei zusätzlichen Veränderungen.', '450.000 € + 300.000 € + 150.000 € ergeben zusammen 900.000 €.', '52.100.000 € + 900.000 €.'], explanation: 'Genau: Die zusätzlichen Veränderungen betragen zusammen 900.000 €. 52.100.000 € + 900.000 € = 53.000.000 €. Das ist die korrigierte Aufwandsprognose nach den vorgegebenen Annahmen.' },
  { id: 'audit-error', title: 'Wie stark war der Fehler?', scene: '09:13 Uhr · Abgleich der versandten Fassung', task: 'Die bereits versandte Übersicht wies 53.400.000 € aus. Die korrigierte Prognose beträgt 53.000.000 €. Um welchen Betrag war die versandte Zahl zu hoch?', type: 'number', answer: '400000', placeholder: 'Betrag in Euro', hints: ['Vergleiche die versandte mit der korrigierten Summe.', 'Die Differenz entspricht der doppelt gezählten Position.', '53.400.000 € minus 53.000.000 €.'], explanation: 'Richtig: Die Abweichung beträgt 400.000 €. Genau dieser Betrag wurde durch die doppelte Berücksichtigung der offenen Bestellungen zu hoch ausgewiesen.' },
  { id: 'audit-response', title: 'Was muss jetzt passieren?', scene: '09:40 Uhr · Rückmeldung an die Verwaltungsleitung', task: 'Die fehlerhafte Übersicht wurde bereits an die Verwaltungsleitung weitergegeben. Welche Reaktion ist am professionellsten und fachlich belastbarsten?', type: 'choice', options: ['Die falsche Zahl stillschweigend in der nächsten Version ändern.', 'Die ursprüngliche Datei löschen und hoffen, dass niemand mit ihr weiterarbeitet.', 'Die Berechnung und Datenherkunft dokumentiert korrigieren, die betroffenen Empfänger aktiv informieren und prüfen, ob die Doppelzählung noch in weiteren Auswertungen steckt.', 'Die Differenz von 400.000 € als zusätzliche Einsparung verbuchen.'], answer: 'Die Berechnung und Datenherkunft dokumentiert korrigieren, die betroffenen Empfänger aktiv informieren und prüfen, ob die Doppelzählung noch in weiteren Auswertungen steckt.', hints: ['Der Fehler ist bereits weitergegeben worden und kann Folgeentscheidungen beeinflussen.', 'Eine Korrektur sollte nachvollziehbar und transparent sein.', 'Prüfe neben der Berichtigung auch mögliche Folgeauswertungen, die dieselbe Datenquelle verwenden.'], explanation: 'Genau. Die Korrektur muss nachvollziehbar dokumentiert und an alle relevanten Empfänger kommuniziert werden. Zusätzlich ist zu prüfen, ob dieselbe Datenquelle oder Formel in weiteren Berichten verwendet wurde. Ein Rechenfehler ist keine Einsparung und darf nicht als solche gebucht werden.' }
];


const chapterSevenPuzzles: Puzzle[] = [
  { id: 'politics-oneoff', title: 'Was trägt dauerhaft?', scene: '08:55 Uhr · Rückmeldung aus der Bürgerschaft', task: 'Dem Krisenteam liegen vier Maßnahmen mit modellierten jährlichen Wirkungen und Akzeptanzwerten vor: A Prozessoptimierung 280.000 € jährlich / 8 von 10; B Kürzung eines Bibliothekstages 420.000 € jährlich / 4 von 10; C Neupriorisierung eines Förderbudgets 220.000 € jährlich / 7 von 10; D Verschiebung einer einmaligen Gerätebeschaffung 150.000 € einmalig / 9 von 10. Welche Maßnahme darf nicht als wiederkehrende jährliche Einsparung angesetzt werden?', type: 'choice', options: ['A – Prozessoptimierung', 'B – Kürzung eines Bibliothekstages', 'C – Neupriorisierung eines Förderbudgets', 'D – Verschiebung einer einmaligen Gerätebeschaffung'], answer: 'D – Verschiebung einer einmaligen Gerätebeschaffung', hints: ['Achte nicht nur auf den Betrag, sondern auf die zeitliche Wirkung.', 'Drei Maßnahmen sind ausdrücklich jährlich beziffert.', 'Die Gerätebeschaffung ist eine einmalige Ausgabe und ihre Verschiebung ist deshalb keine jährliche Dauereinsparung.'], explanation: 'Richtig. Die verschobene Gerätebeschaffung entlastet einmalig um 150.000 €. Sie kann nicht Jahr für Jahr als strukturelle Einsparung fortgeschrieben werden. Die Akzeptanzwerte sind im Fall modellierte Einschätzungen und keine echte Bürgerbefragung.' },
  { id: 'politics-package', title: 'Das tragfähige Maßnahmenpaket', scene: '09:24 Uhr · Entscheidungsmatrix', task: 'Der Stadtrat hat für ein erstes Paket zwei Bedingungen formuliert: mindestens 500.000 € wiederkehrende jährliche Entlastung und eine durchschnittliche Akzeptanz von mindestens 7,5 von 10. Welche Kombination erfüllt beide Bedingungen? Die Werte A bis D stehen in der vorigen Akte.', type: 'choice', options: ['A + B – Prozessoptimierung und Kürzung eines Bibliothekstages', 'A + C – Prozessoptimierung und Neupriorisierung eines Förderbudgets', 'B + C – Kürzung eines Bibliothekstages und Neupriorisierung eines Förderbudgets', 'A + D – Prozessoptimierung und Verschiebung einer einmaligen Gerätebeschaffung'], answer: 'A + C – Prozessoptimierung und Neupriorisierung eines Förderbudgets', hints: ['Die einmalige Maßnahme D zählt nicht zur jährlichen Zielgröße.', 'Prüfe für jede Kombination sowohl die Summe der jährlichen Einsparungen als auch den Mittelwert der Akzeptanzwerte.', 'A + C ergibt 280.000 € + 220.000 € und einen Akzeptanzmittelwert aus 8 und 7.'], explanation: 'Genau. A + C erreicht 500.000 € jährlich. Die durchschnittliche Akzeptanz beträgt (8 + 7) ÷ 2 = 7,5. A + B und B + C erreichen zwar höhere Einsparungen, unterschreiten aber die vorgegebene Akzeptanzschwelle. D ist nur einmalig und darf nicht als jährlicher Beitrag gezählt werden.' },
  { id: 'politics-total', title: 'Die Wirkung beziffern', scene: '09:46 Uhr · Vorlage für den Finanzausschuss', task: 'Das ausgewählte Paket A + C umfasst 280.000 € und 220.000 € wiederkehrende jährliche Einsparungen. Wie hoch ist die gesamte jährliche Entlastung in Euro?', type: 'number', answer: '500000', placeholder: 'Betrag in Euro', hints: ['Beide ausgewählten Maßnahmen sind jährlich angesetzt.', 'Addiere 280.000 € und 220.000 €.', 'Die Summe ist zugleich die Mindestschwelle des Stadtrats.'], explanation: 'Richtig: 280.000 € + 220.000 € = 500.000 € jährliche Entlastung. Die Rechnung ist nur so belastbar wie die zugrunde liegenden Umsetzungsannahmen; die tatsächliche Wirkung muss später kontrolliert werden.' },
  { id: 'politics-presentation', title: 'Mehr als eine Zahl', scene: '10:12 Uhr · Vorbereitung der öffentlichen Beratung', task: 'Das Paket erfüllt die modellierten Finanz- und Akzeptanzschwellen. Wie sollte es der Öffentlichkeit und den politischen Gremien vorgestellt werden?', type: 'choice', options: ['Nur die Einsparsumme nennen und die Auswirkungen auf Angebote ausblenden.', 'Die Akzeptanzwerte als repräsentative Umfrage ausgeben, obwohl sie nur Modellannahmen sind.', 'Finanzwirkung, betroffene Leistungen, Annahmen und Unsicherheiten offenlegen, Betroffene anhören und die tatsächliche Wirkung nach der Umsetzung überprüfen.', 'Das Paket als alternativlos darstellen und keine Rückmeldungen mehr zulassen.'], answer: 'Finanzwirkung, betroffene Leistungen, Annahmen und Unsicherheiten offenlegen, Betroffene anhören und die tatsächliche Wirkung nach der Umsetzung überprüfen.', hints: ['Ein Modellwert ist keine echte Befragung.', 'Transparenz über Auswirkungen und Unsicherheiten gehört zu einer nachvollziehbaren Entscheidung.', 'Die richtige Option verbindet Zahlen, Betroffenenperspektive und spätere Wirkungskontrolle.'], explanation: 'Genau. Die Entscheidungsmatrix ist ein Hilfsmittel, keine politische Legitimation und keine repräsentative Befragung. Eine belastbare Vorlage benennt die finanzielle Wirkung, die betroffenen Leistungen, Annahmen und Unsicherheiten, ermöglicht Rückmeldungen und sieht eine spätere Erfolgskontrolle vor.' }
];


const chapterEightPuzzles: Puzzle[] = [
  { id: 'plan-classify', title: 'Was gehört in den Rettungsplan?', scene: '08:30 Uhr · Konsolidierungswerkstatt', task: 'Das Team sammelt fünf bereits untersuchte Werte: 480.000 € mögliche jährliche Einsparung aus noch nicht gebundenen freiwilligen Angeboten; 500.000 € mögliche jährliche Einsparung aus dem Paket A + C; 3.300.000 € Gewerbesteuerabweichung gegenüber dem Plan; 1.200.000 € möglicher projektbezogener Förderzuschuss; 1.800.000 € prognostizierte Mehrkosten des Bauprojekts. Welche beiden Beträge sind in diesem Fall als wiederkehrende jährliche Verbesserungen des laufenden Ergebnisses vorgesehen?', type: 'choice', options: ['480.000 € und 500.000 €', '3.300.000 € und 1.200.000 €', '1.200.000 € und 1.800.000 €', 'Alle fünf Beträge, weil sie den Haushalt betreffen'], answer: '480.000 € und 500.000 €', hints: ['Nicht jeder Betrag, der den Haushalt beeinflusst, ist eine Einsparung.', 'Eine Planabweichung ist nicht automatisch eine neue Maßnahme; ein Projektzuschuss betrifft die Projektfinanzierung.', 'Die beiden jährlichen Einsparungsansätze stammen aus Kapitel 5 und Kapitel 7.'], explanation: 'Richtig. Die 480.000 € und 500.000 € sind in den vorigen Kapiteln als mögliche wiederkehrende Einsparungen erarbeitet worden. Die Gewerbesteuerabweichung beschreibt eine bereits erkannte Prognoseverschlechterung, der Zuschuss ist projektbezogen und die Mehrkosten betreffen das Investitionsprojekt. Diese Größen dürfen nicht als gleichartige jährliche Einsparungen addiert werden.' },
  { id: 'plan-total', title: 'Die jährliche Wirkung', scene: '09:02 Uhr · Konsolidierungsübersicht', task: 'Wenn beide Maßnahmenpakete umgesetzt werden, wie hoch ist ihre gemeinsame wiederkehrende jährliche Entlastung? Gib den Betrag in Euro ein.', type: 'number', answer: '980000', placeholder: 'Betrag in Euro', hints: ['Addiere nur die beiden als jährlich wiederkehrend ausgewiesenen Einsparungsansätze.', '480.000 € plus 500.000 €.', 'Die Summe beträgt 980.000 €.'], explanation: 'Genau: 480.000 € + 500.000 € = 980.000 € jährliche Entlastung. Das ist ein mögliches Maßnahmenvolumen unter den bisherigen Spielannahmen, kein bereits realisierter Haushaltsverbesserungsbetrag.' },
  { id: 'plan-residual', title: 'Die Lücke bleibt sichtbar', scene: '09:25 Uhr · Abgleich mit dem Ausgangsfehlbetrag', task: 'Aus Kapitel 1 ist ein vorläufiger ordentlicher Fehlbetrag von 3.500.000 € bekannt. Unterstellt, die beiden Maßnahmenpakete verbessern das laufende Ergebnis tatsächlich um 980.000 € pro Jahr: Wie hoch wäre der rechnerisch verbleibende Fehlbetrag?', type: 'number', answer: '2520000', placeholder: 'Betrag in Euro', hints: ['Ziehe die mögliche jährliche Entlastung vom Ausgangsfehlbetrag ab.', '3.500.000 € minus 980.000 €.', 'Es verbleiben 2.520.000 €.'], explanation: 'Richtig: 3.500.000 € − 980.000 € = 2.520.000 €. Das Maßnahmenpaket schließt die Lücke noch nicht. Der verbleibende Betrag muss offen ausgewiesen und weiter untersucht werden; ein rechnerischer Zwischenstand darf nicht als ausgeglichener Haushalt dargestellt werden.' },
  { id: 'plan-decision', title: 'Ein ehrlicher Rettungsplan', scene: '10:03 Uhr · Entwurf für die Verwaltungsleitung', task: 'Die Bürgermeisterin möchte den Entwurf als „Haushalt ausgeglichen“ bezeichnen, weil bereits 980.000 € an möglichen Einsparungen identifiziert wurden. Welche Empfehlung ist richtig?', type: 'choice', options: ['Den Haushalt als ausgeglichen bezeichnen und die verbleibenden 2.520.000 € nicht erwähnen.', 'Die Maßnahmen als beschlossen und realisiert darstellen, obwohl sie noch nicht umgesetzt sind.', 'Die 980.000 € als mögliches jährliches Maßnahmenvolumen kennzeichnen, Umsetzungsbedingungen und Risiken ausweisen und den verbleibenden Fehlbetrag von 2.520.000 € offen benennen.', 'Den projektbezogenen Förderzuschuss zusätzlich als jährliche Einsparung verbuchen, um die Lücke rechnerisch zu schließen.'], answer: 'Die 980.000 € als mögliches jährliches Maßnahmenvolumen kennzeichnen, Umsetzungsbedingungen und Risiken ausweisen und den verbleibenden Fehlbetrag von 2.520.000 € offen benennen.', hints: ['Ein identifiziertes Potenzial ist noch keine beschlossene oder realisierte Maßnahme.', 'Ein projektbezogener Zuschuss ist keine wiederkehrende Verbesserung des laufenden Ergebnisses.', 'Ein belastbarer Rettungsplan macht sowohl die Wirkung als auch die verbleibende Lücke transparent.'], explanation: 'Genau. Ein seriöser Plan unterscheidet Potenziale, Beschlüsse und tatsächlich realisierte Wirkungen. Die verbleibende Lücke von 2,52 Mio. € bleibt sichtbar. Kapitel 9 wird deshalb die Vorgeschichte untersuchen und nach strukturellen Ursachen suchen, die bislang noch nicht erklärt sind.' }
];

const chapterPuzzles: Record<number, Puzzle[]> = { 1: chapterOnePuzzles, 2: chapterTwoPuzzles, 3: chapterThreePuzzles, 4: chapterFourPuzzles, 5: chapterFivePuzzles, 6: chapterSixPuzzles, 7: chapterSevenPuzzles, 8: chapterEightPuzzles };
const chapterSummaries: Record<number, string> = {
  1: 'Das Krisenteam hat die vorläufige Ergebnislücke von 3,5 Mio. € identifiziert und Ergebnisplanung, Investitionsfinanzierung und Liquidität sauber getrennt. Im nächsten Kapitel führt die Spur zu einer auffälligen Abweichung bei der Gewerbesteuer.',
  2: 'Die Gewerbesteuerprognose liegt 3,3 Mio. € unter dem Ansatz. Das Team hat Plan, Prognose und unterjährige Zahlungseingänge unterschieden und die Abweichung in vorläufige Ursachen zerlegt. Der nächste Prüfpunkt ist ein kommunales Bauprojekt, dessen Kostenentwicklung ebenfalls aus dem Ruder zu laufen scheint.',
  3: 'Das Stadtteilzentrum wird voraussichtlich 10,2 Mio. € kosten und damit den ursprünglichen Rahmen um 1,8 Mio. € überschreiten. Das Team hat die Mehrkosten in bauliche Befunde, Preissteigerungen und zusätzliche Wünsche aufgeteilt. Im nächsten Kapitel wird die Förderakte geprüft: Welche Kosten sind förderfähig und welche Bedingungen gelten?',
  4: 'Die Förderakte verspricht im fiktiven Szenario höchstens 1,2 Mio. € – selbst dann bleiben 9,0 Mio. € zu finanzieren. Außerdem ist der vorzeitige Maßnahmenbeginn ein Risiko. Der Krisenstab muss deshalb prüfen, welche kommunalen Aufgaben tatsächlich Spielraum bieten und welche nicht ohne Weiteres gekürzt werden können.',
  5: 'Das Team hat die freiwilligen Angebote, gesetzlichen Aufgaben und vertraglichen Bindungen anhand der Fallakte unterschieden. Eine mögliche jährliche Entlastung von 480.000 € steht im Raum, muss aber hinsichtlich ihrer Wirkung und Umsetzbarkeit bewertet werden. Im nächsten Kapitel taucht eine fehlerhafte Rechnung auf, die den tatsächlichen Konsolidierungsbedarf verzerrt.',
  6: 'Die versandte Haushaltsübersicht war um 400.000 € zu hoch, weil offene Bestellungen doppelt gezählt wurden. Das Team hat die korrekte Prognose nachvollzogen und die notwendige transparente Fehlerkorrektur festgelegt. Nun steht die Frage im Raum, wie die Stadt finanzielle Wirkung und politische Akzeptanz miteinander vereinbaren kann.',
  7: 'Das Maßnahmenpaket A + C erreicht die modellierten Zielwerte: 500.000 € jährliche Entlastung bei einer durchschnittlichen Akzeptanz von 7,5 von 10. Die Entscheidung muss dennoch transparent erläutert und später überprüft werden. Aus den Einzelmaßnahmen soll nun ein umfassender Rettungsplan entstehen.',
  8: 'Der erste Rettungsplan bündelt 980.000 € mögliche jährliche Verbesserungen. Zugleich bleibt ein rechnerischer Fehlbetrag von 2,52 Mio. € offen. Das Team entscheidet sich bewusst gegen eine beschönigende Darstellung und sucht im Archiv nach den Ursachen, die in den bisherigen Zahlen noch nicht vollständig sichtbar geworden sind.'
};

const initialState: CampaignState = { started: false, mode: 'solo', groupName: 'Unser Kämmerei-Team', completed: [], activeChapter: 1, chapterProgress: {} };
const initialChapterProgress = (): ChapterProgress => ({ step: 0, solved: [], verified: [], hints: {} });
function readSavedState(): CampaignState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<CampaignState>;
    return { ...initialState, ...saved, completed: Array.isArray(saved.completed) ? [...new Set(saved.completed.filter(n => Number.isInteger(n) && n >= 1 && n <= 10))] : [], chapterProgress: saved.chapterProgress && typeof saved.chapterProgress === 'object' ? saved.chapterProgress : {} };
  } catch { return initialState; }
}
function normalizeAnswer(value: string) { return value.trim().replace(/\s/g, '').replace(/\./g, '').replace(',', '.').toLowerCase(); }

export default function MissionHaushaltsrettung({ onExit }: { onExit: () => void }) {
  const [campaign, setCampaign] = useState<CampaignState>(readSavedState);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const completedCount = campaign.completed.length;
  const unlockedThrough = useMemo(() => Math.min(10, Math.max(1, ...campaign.completed.map(n => n + 1))), [campaign.completed]);
  const selected = chapters.find(chapter => chapter.id === selectedChapter);
  const progressKey = selectedChapter || 1;
  const currentProgress = campaign.chapterProgress[progressKey] || initialChapterProgress();
  const currentPuzzles = selectedChapter ? chapterPuzzles[selectedChapter] : undefined;
  const puzzle: Puzzle = currentPuzzles?.[currentProgress.step] || chapterOnePuzzles[0];
  const chapterDone = !!currentPuzzles && currentProgress.step >= currentPuzzles.length;
  const isComplete = completedCount === chapters.length;

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign)); } catch { /* Storage may be unavailable; the current session still works. */ }
  }, [campaign]);

  const startCampaign = () => setCampaign(current => ({ ...current, started: true, activeChapter: 1 }));
  const openChapter = (chapter: Chapter) => {
    if (chapter.id > unlockedThrough && !campaign.completed.includes(chapter.id)) return;
    setCampaign(current => ({ ...current, activeChapter: chapter.id }));
    setAnswer('');
    setFeedback(null);
    const puzzleList = chapterPuzzles[chapter.id];
    const progress = campaign.chapterProgress[chapter.id] || initialChapterProgress();
    if (puzzleList?.[progress.step] && progress.verified.includes(puzzleList[progress.step].id)) setFeedback('correct');
    setSelectedChapter(chapter.id);
  };
  const submitAnswer = () => {
    if (!puzzle || selectedChapter === null || !answer.trim()) return;
    if (normalizeAnswer(answer) === normalizeAnswer(puzzle.answer)) {
      setFeedback('correct');
      setCampaign(current => {
        const progress = current.chapterProgress[selectedChapter] || initialChapterProgress();
        if (progress.verified.includes(puzzle.id)) return current;
        return { ...current, chapterProgress: { ...current.chapterProgress, [selectedChapter]: { ...progress, verified: [...progress.verified, puzzle.id] } } };
      });
      setAnswer('');
    } else {
      setFeedback('incorrect');
    }
  };
  const advancePuzzle = () => {
    if (!puzzle || selectedChapter === null) return;
    setCampaign(current => {
      const progress = current.chapterProgress[selectedChapter] || initialChapterProgress();
      if (!progress.verified.includes(puzzle.id) || progress.solved.includes(puzzle.id)) return current;
      return { ...current, chapterProgress: { ...current.chapterProgress, [selectedChapter]: { ...progress, solved: [...progress.solved, puzzle.id], step: Math.min((chapterPuzzles[selectedChapter] || []).length, progress.step + 1) } } };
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
        <p>Eine Stadt steht vor einer schweren Haushaltskrise. Als kleines Krisenteam der Kämmerei müsst ihr Zahlen prüfen, Entscheidungen treffen und herausfinden, wie es so weit kommen konnte.</p>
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
          {campaign.mode === 'group' && <label className="campaign-name-field">Name des Krisenteams<input value={campaign.groupName} onChange={event => setCampaign(current => ({ ...current, groupName: event.target.value }))} placeholder="z. B. Team Haushaltsrettung"/></label>}
          <div className="campaign-note">Die Kampagne wird an einem gemeinsamen Bildschirm gespielt. Aufgaben und Eingaben erfolgen direkt auf der Webseite; für einzelne Rätsel kann zusätzlich Papier und Stift hilfreich sein.</div>
          <button className="primary-button full" onClick={startCampaign}>Kampagne beginnen <ChevronRight size={16}/></button>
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
        <div className="campaign-story-card"><div className="campaign-story-meta"><FileText size={15}/> {puzzle.scene}</div><h2>{puzzle.title}</h2><p>{puzzle.task}</p></div>
        <section className="campaign-puzzle-panel">
          <div className="campaign-puzzle-progress">{currentPuzzles.map((item, index) => <span key={item.id} className={index < currentProgress.step ? 'done' : index === currentProgress.step ? 'current' : ''}>{index < currentProgress.step ? <Check size={13}/> : index + 1}</span>)}</div>
          <div className="eyebrow">DEINE ERMITTLUNG</div>
          {puzzle.type === 'choice' ? <div className="campaign-answer-options">{puzzle.options?.map(option => <button key={option} className={answer === option ? 'chosen' : ''} onClick={() => { setAnswer(option); setFeedback(null); }}>{option}</button>)}</div> : <label className="campaign-number-answer">Betrag in Euro<input inputMode="numeric" value={answer} onChange={event => { setAnswer(event.target.value); setFeedback(null); }} onKeyDown={event => { if (event.key === 'Enter') submitAnswer(); }} placeholder={puzzle.placeholder}/></label>}
          <button className="primary-button full" onClick={submitAnswer} disabled={!answer.trim()}>Antwort prüfen <ChevronRight size={16}/></button>
          {feedback === 'incorrect' && <div className="campaign-feedback incorrect">Das stimmt noch nicht. Prüfe die Unterlagen und versuche es erneut. Es gibt keinen Punktabzug.</div>}
          {(feedback === 'correct' || currentProgress.verified.includes(puzzle.id)) && <div className="campaign-feedback correct"><strong><Check size={16}/> Richtig gelöst</strong><p>{puzzle.explanation}</p><button className="primary-button" onClick={advancePuzzle}>{currentProgress.step === currentPuzzles.length - 1 ? 'Kapitelzusammenfassung öffnen' : 'Weiter zur nächsten Aufgabe'} <ChevronRight size={16}/></button></div>}
          <div className="campaign-hints"><div><Lightbulb size={16}/> Hinweise</div><span>{currentProgress.hints[puzzle.id] || 0} / 3 geöffnet</span></div>
          <div className="campaign-hint-list">{puzzle.hints.map((hint, index) => <div key={index}>{index < (currentProgress.hints[puzzle.id] || 0) ? <p>{hint}</p> : index === (currentProgress.hints[puzzle.id] || 0) ? <button className="subtle-button" onClick={revealHint}>Hinweis {index + 1} anzeigen</button> : <small>Hinweis {index + 1} noch gesperrt</small>}</div>)}</div>
        </section>
      </> : <div className="campaign-story-card campaign-chapter-finish"><div className="eyebrow">KAPITEL ERFOLGREICH ABGESCHLOSSEN</div><h2>{selected.id === 1 ? 'Die erste Lage ist geklärt.' : 'Die Ermittlung ist abgeschlossen.'}</h2><p>{chapterSummaries[selected.id]}</p>{selected.id < 10 && <div className="campaign-unlock-note"><Lock size={16}/> Kapitel {String(selected.id + 1).padStart(2, '0')} wird mit dem Abschluss freigeschaltet.</div>}<button className="primary-button full" onClick={finishChapter}>Kapitel abschließen und zurück zur Übersicht <Check size={16}/></button></div>}
      <div className="campaign-controls"><button className="subtle-button" onClick={() => { setSelectedChapter(null); setFeedback(null); }}>Zur Kapitelübersicht</button><span>Fortschritt wird automatisch im Browser gespeichert.</span></div>
    </section> : selected ? <section className="campaign-chapter-view">
      <div className="eyebrow">KAPITEL {String(selected.id).padStart(2, '0')} / 10 · KAMPAGNENABSCHNITT</div><h1>{selected.title}</h1><p className="campaign-chapter-subtitle">{selected.subtitle}</p>
      <div className="campaign-story-card"><div className="eyebrow">KAPITELZIEL</div><h2>Worum es geht</h2><p>{selected.goal}</p></div>
      <div className="campaign-chapter-placeholder"><BookOpen size={27}/><strong>Dieses Kapitel wird noch ausgearbeitet.</strong><span>Die inhaltliche und spielmechanische Ausarbeitung folgt kapitelweise. Es werden keine unfertigen Aufgaben als spielbar ausgegeben.</span></div>
      <div className="campaign-controls"><button className="subtle-button" onClick={() => setSelectedChapter(null)}>Zur Kapitelübersicht</button></div>
    </section> : null}
  </main>;
}
