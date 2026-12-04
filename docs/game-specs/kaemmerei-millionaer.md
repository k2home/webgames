# Spielregelwerk: Kämmerei-Millionär

## Zweck
Moderiertes Quizshow-Spiel mit vier Antwortmöglichkeiten und aufeinander aufbauenden Stufen. Der Spielmeister präsentiert Fragen, bestätigt Antworten und steuert Hilfen.

## Rollen
- Spielmeister: startet Runden, deckt Antwortmöglichkeiten auf, markiert die finale Antwort und steuert Hilfen.
- Teams: beraten sich und nennen ihre Antwort mündlich.

## Ablauf
1. Teams und Modus vorbereiten.
2. Frage und vier Optionen anzeigen.
3. Optional Hilfen freigeben.
4. Finale Teamantwort markieren und bewusst bestätigen.
5. Lösung aufdecken und Stufenfortschritt aktualisieren.
6. Fortsetzen oder Runde beenden; Ergebnis anzeigen.

## UI-Rahmen
Setup mit Teams, Stufenanzahl und Hilfen; Spielansicht mit Frage, vier Antwortfeldern und Fortschrittsanzeige; Aktionen zum Markieren, Fixieren, Auflösen, Hilfe auslösen und nächste Frage; Ergebnis mit erreichter Stufe.

## Zustände
setup, question, answer-selected, answer-locked, reveal, level-result, finished.

## Wertung
Stufenmodell und Sicherungsstufen vor Umsetzung festlegen. Keine Gewinnbeträge oder Punktestufen vorgeben.

## Datenmodell – später
Frage-ID, Fragetext, vier Antwortoptionen, korrekte Option, Kategorie, Schwierigkeitsgrad und optionale Moderationsnotiz. Noch keine Quizfragen anlegen.

## Technische Leitplanken
Lösung vor Aufdeckung verbergen; finale Antwort muss bewusst bestätigt werden; Korrektur vor Auflösung ermöglichen; Hilfen modular halten; keine Teilnehmergeräte voraussetzen.

## Abnahme
Frage und vier Optionen sind klar sichtbar, Antworten auswählbar/fixierbar/auflösbar, Fortschritt nachvollziehbar. Ohne Fragenbestand kein inhaltlicher Quizstart.
