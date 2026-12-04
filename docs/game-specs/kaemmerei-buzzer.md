# Spielregelwerk: Kämmerei-Buzzer

## Zweck
Moderiertes Quiz für mehrere Teams. Der Spielmeister präsentiert Aufgaben, registriert das zuerst buzzende Team, bewertet die mündliche Antwort und vergibt Punkte.

## Rollen
- Spielmeister: startet Runden, zeigt Aufgaben, öffnet/schließt die Buzzer-Phase, ordnet das erste Team zu, bewertet Antworten und verwaltet Punkte.
- Teams: beraten sich und antworten mündlich. Keine eigenen Geräte erforderlich.

## Ablauf
1. Teams und Optionen vorbereiten.
2. Aufgabe für alle sichtbar anzeigen.
3. Buzzer-Phase öffnen.
4. Ersten Buzzer einem Team zuordnen und weitere Buzzer sperren.
5. Antwort mündlich entgegennehmen und als richtig/falsch bewerten.
6. Punkte aktualisieren und nächste Aufgabe starten.
7. Spiel beenden und Endstand anzeigen.

## UI-Rahmen
Setup mit Teams und Wertungsoptionen; Spielansicht mit großer Aufgabenfläche, Buzzer-Status, Teamübersicht und Rundenzähler; Moderationsaktionen für Öffnen, Team erfassen, richtig/falsch, zurücksetzen und nächste Aufgabe; Ergebnisrangliste.

## Zustände
setup, question, buzz-open, team-locked, answer-review, round-result, finished.

## Wertung
Punkte und mögliche Abzüge konfigurierbar. Konkrete Werte vor Implementierung abstimmen.

## Datenmodell – später
Aufgaben-ID, Aufgabentext, optionale Kategorie, optionale Lösung und Moderationshinweis. Noch keine Fragen oder Antworten anlegen.

## Technische Leitplanken
Mehrfachklicks absichern; falsche Teamzuordnung korrigierbar machen; Zeitmessung bei Bedarf zentral verwalten; keine Teilnehmergeräte voraussetzen.

## Abnahme
Teams können vorbereitet, Buzzer-Phasen geöffnet/geschlossen, genau ein erstes Team registriert, Antworten bewertet und Punktestände zentral verwaltet werden. Ohne Aufgabenbestand darf kein scheinbar spielbarer Quizinhalt erscheinen.
