# Spielregelwerk: Kämmerei-Millionär

## Zweck
Moderiertes Teamquiz im Stil einer Quizshow mit vier Antwortmöglichkeiten und zehn aufeinander aufbauenden Stufen.

## Rollen
- Spielmeister: pflegt Fragen, Antwortoptionen und Lösungen, steuert die Anzeige und bestätigt die Auflösung.
- Teams: beraten sich gemeinsam und nennen ihre Antwort mündlich.

## Teammodus und Ablauf
1. Teams werden eingerichtet; jedes Team spielt die identische Zehner-Leiter vollständig nacheinander.
2. Für jede der zehn Stufen pflegt die Spielleitung eine Frage, vier Antwortmöglichkeiten, die korrekte Antwort und optional eine Moderationsnotiz.
3. Das aktive Team berät sich und nennt eine Antwort.
4. Der Spielmeister markiert die Antwort und fixiert sie. Bis zur endgültigen Auflösung kann sie korrigiert werden.
5. Nach der bewussten Auflösung wird die Lösung angezeigt und der Teamfortschritt aktualisiert.
6. Bei einer falschen Antwort endet der Durchgang des Teams. Gesichert bleibt ausschließlich die zuletzt erreichte Sicherheitsstufe.
7. Sicherheitsstufen liegen nach Stufe 5 und Stufe 10. Das Erreichen der zehnten Stufe beendet den Teamdurchgang erfolgreich.
8. Danach spielt das nächste Team dieselbe Leiter. Sind alle Teams fertig, erscheint die Ergebnisübersicht.

## Wertung
- Keine Geldbeträge oder vorgegebenen Punktwerte.
- Ergebnis ist die erreichte Sicherheitsstufe (0, 5 oder 10).
- Ein Team, das vor der ersten Sicherheitsstufe ausscheidet, erhält keinen gesicherten Stufenstand.
- Die Teamreihenfolge und erreichten Stufen werden übersichtlich dargestellt.

## UI und technische Leitplanken
- Setup: Teams sowie zehn vollständig editierbare Fragen mit je vier Optionen, korrekter Option und optionaler Moderationsnotiz.
- Spielansicht: aktive Frage, Antwortauswahl, Stufenleiter, Sicherheitsstufen und Teamstatus.
- Die Lösung bleibt bis zur bewussten Auflösung verborgen.
- Die finale Antwort muss bewusst fixiert werden; Korrektur vor Auflösung ist möglich.
- Moderationsnotizen sind nur separat durch die Spielleitung einblendbar.
- Keine Teilnehmergeräte, kein vorbefüllter Fragenbestand und keine Dummy-Fragen.
- Spielinhalte werden vor Spielbeginn vollständig durch den Spielmeister gepflegt.

## Zustände
setup, question, locked, reveal, team-result, finished.

## Abnahme
Alle Teams spielen dieselbe Zehner-Leiter; Fragen haben exakt vier Optionen; Antwortfixierung und Auflösung sind getrennte Schritte; Sicherheitsstufen und Ausscheiden sind korrekt; Ergebnisübersicht zeigt alle Teams.
