# Spielregelwerk: Kämmerei-Millionär

## Zweck
Einzelspieler-Quiz im Stil einer großen Quizshow. Eine Runde besteht aus 15 aufeinander aufbauenden Fragen mit jeweils vier Antwortmöglichkeiten. Ziel ist es, alle Fragen richtig zu beantworten und die Million zu erreichen.

## Spielablauf
1. Der Spieler gibt vor Spielbeginn seinen Namen ein und startet eine neue Runde.
2. Aus der zentralen Fragenbank werden 15 Fragen zufällig ausgewählt.
3. Jede Runde enthält genau drei Fragen je Schwierigkeitsstufe (1 bis 5) und – bei voller Runde – genau drei Fragen je Kategorie.
4. Die Antwortoptionen werden bei jeder Auswahl zufällig angeordnet. Die Zuordnung der richtigen Antwort wird dabei korrekt mitgeführt.
5. Der Spieler wählt eine Antwort. Nach kurzer Auflösungsanimation wird die richtige Antwort kenntlich gemacht und eine Erklärung eingeblendet.
6. Eine falsche Antwort beendet die Runde. Gesichert bleibt die zuletzt erreichte Sicherheitsstufe.
7. Der Spieler kann vor der Antwort einer Frage freiwillig aussteigen und den Betrag der vorherigen Stufe mitnehmen.
8. Nach der letzten richtigen Antwort ist die Million erreicht. Anschließend wird das Ergebnis angezeigt; eine neue Runde kann gestartet werden.

## Gewinnleiter und Sicherheitsstufen
Die Gewinnstufen lauten:
50 €, 100 €, 200 €, 300 €, 500 €, 1.000 €, 2.000 €, 4.000 €, 8.000 €, 16.000 €, 32.000 €, 64.000 €, 125.000 €, 500.000 € und 1.000.000 €.

- Sicherheitsstufe 1: 500 € nach Frage 5.
- Sicherheitsstufe 2: 16.000 € nach Frage 10.
- Bei einer falschen Antwort vor Frage 5 beträgt der gesicherte Gewinn 0 €.
- Nach Erreichen einer Sicherheitsstufe bleibt mindestens dieser Betrag erhalten.

## Joker
Jeder Joker kann pro Runde einmal eingesetzt werden:
- **50:50:** Zwei falsche Antwortmöglichkeiten werden ausgeblendet.
- **Publikumsjoker:** Zeigt eine simulierte Abstimmung. Die Anzeige muss ausdrücklich als Simulation gekennzeichnet sein.
- **Expertenrat:** Blendet einen redaktionell hinterlegten Hinweis zur aktuellen Frage ein.

Joker können nur vor der Antwort eingesetzt werden. Bereits verwendete Joker sind für den Rest der Runde deaktiviert.

## Fragenbank
- Zentrale Quelle ist `src/games/millionaire/questions.ts`.
- Jede Frage enthält Kategorie, Schwierigkeitsstufe, eindeutige Nummer, Fragetext, vier Antwortoptionen, Lösungsindex, Erklärung und Expertenhinweis.
- Die fünf Kategorien sind Allgemeinwissen, Hagen, Haushaltsführung, Verwaltungsalltag und Humor.
- Der Katalog enthält aktuell 50 Fragen: zehn je Kategorie und zehn je Schwierigkeitsstufe. Jede Kombination aus Kategorie und Schwierigkeitsstufe enthält zwei Fragen.
- Fragen und Antwortoptionen müssen vollständig sein. Doppelte Antwortoptionen, ungültige Lösungsindizes oder fehlende Erklärungen/Hinweise verhindern die Aufnahme in den gültigen Fragenbestand.

## UI und technische Leitplanken
- Einzelspieler-Modus; keine Teams, kein Mehrspieler- und kein Spielleiter-Modus.
- Die Oberfläche zeigt Spielername, aktuelle Frage, Fortschritt, Gewinnleiter, Punktestand und verfügbare Joker.
- Die richtige Antwort bleibt bis zur Auflösung verborgen.
- Die Publikumsabstimmung wird nicht als echte Befragung ausgegeben.
- Die Oberfläche ist für Desktop, Tablet und Smartphone ausgelegt.
- Ein Neustart setzt Fragen, Punktestand und Joker vollständig zurück.

## Zustände
Start, laufende Frage, Antwort ausgewählt, Antwort aufgelöst, Spiel beendet.

## Abnahme
- Eine vollständige Runde enthält 15 Fragen mit ausgewogener Kategorie- und Schwierigkeitsverteilung.
- Antwortpositionen werden zufällig gemischt, ohne den Lösungsindex zu verfälschen.
- Alle drei Joker funktionieren höchstens einmal pro Runde.
- Falsche Antwort, freiwilliger Ausstieg, Sicherheitsstufen und Millionengewinn führen zu korrekten Ergebnissen.
- Zu jeder aufgelösten Frage werden die richtige Antwort und eine Erklärung angezeigt.
- Fragenbank- und Spielfunktionstests sowie der Produktionsbuild laufen erfolgreich durch.
