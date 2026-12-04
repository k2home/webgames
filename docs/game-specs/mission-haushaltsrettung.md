# Spielregelwerk: Mission Haushaltsrettung

## Zweck
Kooperatives, moderiertes Team-Abenteuer mit aufeinanderfolgenden digitalen Stationen. Alle Teams arbeiten gemeinsam auf ein Ziel hin; es gibt keine Konkurrenzwertung zwischen Teams.

## Rollen
- Spielmeister: erstellt Mission und Stationen, gibt Aufgaben frei, zeigt Hinweise, bewertet Lösungen und verwaltet Fortschritt.
- Teams: beraten sich gemeinsam und geben Lösungen mündlich ab; direkte Teilnehmer-Eingabe ist nicht erforderlich.

## Ablauf
1. Beteiligte Teams und Missionsstationen vorbereiten.
2. Für jede Station Titel und Aufgabenstellung sowie optional Musterlösung und bis zu drei Hinweise hinterlegen. Fehlende Titel oder Aufgabenstellungen verhindern den Start; die betroffene Stationsnummer wird angezeigt.
3. Erste Station freischalten; weitere Stationen bleiben bis zum Abschluss der vorherigen gesperrt.
4. Aufgabe anzeigen, Hinweise bei Bedarf einzeln freigeben und Lösung mündlich entgegennehmen.
5. Spielmeister markiert die Station als gelöst oder lässt das Team weiter beraten.
6. Nach Erfolg nächste Station freischalten. Bereits gelöste Stationen bleiben in der Fortschrittsübersicht sichtbar und können durch die Spielleitung zur Korrektur erneut geöffnet werden.
7. Mission vollständig oder vorzeitig abschließen; optional wird die Gesamtzeit erfasst.

## Wertung
Gemeinsames Ziel statt Teamwettbewerb. Keine vorgegebenen Punktwerte, Zeitboni oder Fehlversuchsstrafen. Der Erfolg wird über gelöste Stationen und optional die Gesamtzeit dokumentiert. Im Abschluss wird zusätzlich je gelöster Station die Zahl der freigegebenen Hinweise ausgewiesen, damit der Lösungsweg nachvollziehbar bleibt.

## UI und technische Leitplanken
- Setup mit Teams, optionaler Gesamtzeit und frei pflegbaren Stationen.
- Stationen besitzen Titel, Aufgabenbeschreibung, optionale Musterlösung und bis zu drei Hinweise.
- Fortschritt und Sperrstatus aller Stationen jederzeit sichtbar.
- Hinweise werden einzeln und nur auf Aktion des Spielmeisters freigegeben.
- Stationen können nicht versehentlich übersprungen werden; manuelle Korrektur durch erneutes Öffnen gelöster Stationen ist möglich.
- Keine Rätsel, Musterlösungen oder Dummy-Aufgaben vorbefüllen.

## Zustände
setup, active, review, complete.

## Abnahme
Stationen einzeln freigebbar/abschließbar, Hinweise separat anzeigbar, Fortschritt jederzeit sichtbar, Mission kontrolliert abschließbar und zurücksetzbar.
