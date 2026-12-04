# Spielregelwerk: 100 Kämmereimitarbeiter gefragt

## Zweck
Moderiertes Aufdeckspiel nach dem Prinzip einer Umfrage-Show. Eine Frage und mehrere vorbereitete Antworten liegen verdeckt. Teams nennen Antworten; der Spielmeister deckt passende Felder auf und verwaltet Fehlversuche und Punkte.

## Rollen
- Spielmeister: zeigt Frage, nimmt Zurufe entgegen, deckt Antworten auf, registriert Fehlversuche und verwaltet Punkte.
- Teams: beraten sich und nennen Antworten mündlich.

## Ablauf
1. Teams und Spieloptionen vorbereiten.
2. Frage und verdeckte Antworttafel anzeigen.
3. Team nennt Antwort.
4. Spielmeister ordnet den Zuruf einer Antwort zu und deckt das Feld auf.
5. Trefferpunkte anzeigen.
6. Fehlversuche je nach Regelwerk zählen.
7. Runde beenden, Punkte übertragen und nächste Frage starten.

## UI-Rahmen
Setup mit Teams, Fehlversuchsgrenze und Wertungsoptionen; Spielansicht mit Frage, verdeckter Antworttafel, Teamstatus und Fehlversuchen; Moderation mit Antwortauswahl, Aufdecken, Fehlversuch und Rundenende; Ergebnisübersicht.

## Zustände
setup, question, answer-revealed, strike, round-complete, finished.

## Wertung
Punkte je Antwort und Regeln für Teamwechsel/Übernahme vor Implementierung festlegen. Keine Umfragewerte oder Punktzahlen vorgeben.

## Datenmodell – später
Fragen-ID, Fragetext, Antwortliste mit Antworttext und Gewichtung/Punktwert, optionale Kategorie und Quelle/Notiz. Noch keine Fragen, Antworten oder Umfragewerte anlegen.

## Technische Leitplanken
Antworten vor Aufdeckung verbergen; sinngleiche Zurufe manuell zuordnen können; aufgedeckte Felder und Fehlversuche klar unterscheiden; Antworten nicht doppelt werten; keine Teilnehmergeräte voraussetzen.

## Abnahme
Antworttafel startet verdeckt; Spielmeister deckt Antworten gezielt auf; Fehlversuche und Punkte zentral verwaltet; aufgedeckte Antworten nicht doppelt wertbar.
