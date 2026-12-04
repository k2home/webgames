# Spielregelwerk: Schätzmeister der Kämmerei

## Verbindliches Spielkonzept
- Teamwettbewerb mit unbegrenzt vielen Teams und unbegrenzt vielen Runden.
- Der Spielmeister bedient die Weboberfläche zentral. Teams beraten sich mündlich; keine Teilnehmergeräte, Zettel oder Stifte.
- Themen: Haushalt/Finanzen, kommunale Verwaltung, Stadt Hagen, Verwaltungsalltag, Allgemeinwissen sowie kuriose/humorvolle Fragen.
- Gemischter Schwierigkeitsgrad und lockerer Humor.
- Kein Zeitlimit. Alle Teams geben ihre Schätzung ab, bevor der Referenzwert aufgedeckt wird.

## Rundenablauf
1. Eine Frage wird zufällig und möglichst ausgewogen nach Thema und Schwierigkeit ausgewählt.
2. Frage, Kategorie, Schwierigkeit und Einheit werden angezeigt; Referenzwert bleibt verborgen.
3. Der Spielmeister erfasst eine numerische Schätzung für jedes Team. Eingaben bleiben bis zur Auflösung korrigierbar.
4. Erst nach vollständiger Eingabe aller Teams werden Referenzwert, Erklärung und Quelle angezeigt.
5. Die Abweichung und Punkte je Team werden berechnet und die Gesamtwertung aktualisiert.
6. Nächste Frage starten. Fragen werden erst nach einem vollständigen Durchlauf wiederholt.

## Punktevergabe
Relative Abweichung in Prozent: abs(Schätzung - Referenzwert) / abs(Referenzwert) * 100.
Bei Referenzwert 0 wird die absolute Abweichung angezeigt; ein exakter Tipp erhält 100 Punkte, jeder andere Tipp 0 Punkte.
Punkte:
- unter 1 %: 100 Punkte
- unter 5 %: 80 Punkte
- unter 10 %: 60 Punkte
- unter 20 %: 40 Punkte
- unter 35 %: 20 Punkte
- unter 50 %: 10 Punkte
- ab 50 %: 0 Punkte
Grenzen sind jeweils inklusiv am unteren Ende und exklusiv am oberen Ende. Identische Abweichungen erhalten denselben Rang und dieselbe Punktzahl.

## Fragenbestand und Editor
- Die versionierte Quelldatei ist `src/games/schaetzmeister/questions.csv`.
- CSV-Spalten: id, category, question, reference_value, unit, difficulty, explanation, source, source_url, kind.
- `kind=fact` kennzeichnet Tatsachenfragen, `kind=fiction` ausdrücklich fiktive Spaß-/Rechenfragen.
- Der Spielmeister kann Fragen im Webeditor suchen, anlegen, bearbeiten und löschen sowie CSV importieren/exportieren.
- Speichern auf dem Server erfolgt kennwortgeschützt über die bestehende Admin-API. Serverseitig wird die CSV in den Repository-Arbeitsbaum geschrieben und die Web-App neu gebaut.
- Ein Serverupdate setzt den Arbeitsbaum mit Git auf `origin/main` zurück. Damit überschreibt die in GitHub versionierte CSV die auf dem Server lokal gespeicherte CSV. Nicht committete Serveränderungen gehen verloren.
- Der Browser lädt beim Öffnen die Server-CSV; falls die API nicht erreichbar ist, wird die mit GitHub ausgelieferte CSV verwendet.
- Keine Datenbank und kein dauerhafter Browser-LocalStorage als Primärspeicher.

## Fragenqualität
- Tatsachenfragen enthalten Quelle und möglichst einen direkten Quellenlink.
- Zahlen mit zeitlichem Bezug nennen Bezugsjahr bzw. Stand im Fragetext oder in der Erklärung.
- Keine ungesicherten kommunalen Kennzahlen als Fakten ausgeben. Im Zweifel als Schätz-/Fiktivfrage kennzeichnen oder vor Aufnahme verifizieren.
- Fiktive Fragen müssen als solche sichtbar markiert sein und dürfen nicht als Tatsachenwissen gewertet oder präsentiert werden.

## Zustände und UI
setup, estimate-open, reveal, scoring, finished.
Vorbereitung: Teamverwaltung (erstellen, umbenennen, entfernen), Themenauswahl und Start.
Spiel: Rundenzähler, Frage, Eingabefelder je Team, sichtbare Gesamtwertung.
Auflösung: Referenzwert, Erklärung, Quelle/Link, Schätzwerte, prozentuale Abweichung, Punkte.
Frageneditor: Suche, CRUD, CSV-Import, CSV-Export und kennwortgeschütztes Serverspeichern.
Responsive für Desktop, Tablet und Smartphone.

## Technische Leitplanken
- Referenzwert bis zur Auflösung nicht im UI ausgeben.
- Numerische Eingaben einschließlich Dezimalzahlen validieren; Einheit immer anzeigen.
- Unbegrenzte Teamzahl und Rundenzahl unterstützen.
- Ausgewogene Zufallsauswahl nach Kategorien und Schwierigkeitsgraden; keine Wiederholung bis der jeweilige Fragenpool durchlaufen ist.
- Fragen-ID muss eindeutig sein; Referenzwert muss endlich und numerisch sein.
- CSV-Import vor Übernahme strukturell validieren.
- Spielstand wird während einer Sitzung im React-Zustand gehalten; persistente Spielhistorie ist nicht Bestandteil dieser ersten Ausbaustufe.

## Abnahmekriterien
- Spielstart mit mindestens zwei frei benennbaren Teams.
- Alle Teams können vor der Auflösung je genau einen Tipp eingeben und korrigieren.
- Keine Auflösung, solange ein Tipp fehlt oder ungültig ist.
- Referenzwert, Quelle und Erklärung erscheinen erst nach Abschluss der Tipps.
- Abweichungen, Punkte, Gleichstände und Gesamtwertung sind korrekt.
- CSV kann importiert, exportiert, im Browser bearbeitet und kennwortgeschützt auf dem Server gespeichert werden.
- Ein Serverupdate stellt die GitHub-CSV wieder her.
- Build und Tests laufen erfolgreich.
