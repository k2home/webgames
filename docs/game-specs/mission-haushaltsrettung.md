# Spielregelwerk: Mission Haushaltsrettung

## Zweck
Moderiertes Team-Abenteuer mit aufeinanderfolgenden digitalen Stationen. Der Spielmeister steuert Freigabe, Hinweise, Bewertung und Fortschritt.

## Rollen
- Spielmeister: startet Mission, schaltet Stationen frei, zeigt Aufgaben/Hinweise, bewertet Lösungen und verwaltet Fortschritt.
- Teams: beraten sich und geben Lösungen mündlich ab; direkte Teilnehmer-Eingabe ist nicht erforderlich.

## Ablauf
1. Mission und Teams vorbereiten.
2. Erste Station freischalten.
3. Aufgabenstellung anzeigen und Teamlösung entgegennehmen.
4. Antwort als gelöst/nicht gelöst bewerten; optional Hinweis anzeigen.
5. Bei Erfolg nächste Station freischalten.
6. Fortschritt und optionale Gesamtzeit anzeigen.
7. Mission abschließen und Ergebnis präsentieren.

## UI-Rahmen
Setup mit Teams, Missionsmodus und optionaler Gesamtzeit; Stationsübersicht mit Status; aktive Station mit Aufgabenbereich, Hinweisen und Bewertungsaktionen; Abschlussansicht.

## Zustände
setup, mission-ready, station-active, answer-review, station-complete, mission-complete, finished.

## Wertung
Vor Implementierung festlegen, ob kooperatives gemeinsames Ziel oder Teamwettbewerb. Punkte, Zeitbonus, Hinweise und Fehlversuche konfigurierbar halten.

## Datenmodell – später
Mission-ID, Stationen, Aufgabenbeschreibung, optionale Lösung, Hinweise, Freischaltbedingung und Abschlusskriterium. Noch keine Rätsel oder Lösungen anlegen.

## Technische Leitplanken
Fortschritt sichtbar und navigationsfest speichern; Stationen nicht versehentlich überspringen; manuelle Korrektur durch Spielmeister ermöglichen; Hinweise kontrolliert freischalten; Inhalte und Missionslogik trennen.

## Abnahme
Stationen einzeln freigebbar/abschließbar, Hinweise separat anzeigbar, Fortschritt jederzeit sichtbar, Mission kontrolliert abschließbar und zurücksetzbar.
