# Spielregelwerk: Schätzmeister der Kämmerei

## Zweck
Teams schätzen eine Zahl oder Größe. Der Spielmeister zeigt die Aufgabe, erfasst die Schätzwerte der Teams und deckt danach den Referenzwert auf.

## Rollen
- Spielmeister: zeigt Aufgabe, erfasst Tipps, löst Referenzwert auf und startet Auswertung.
- Teams: beraten sich und nennen ihren Tipp mündlich.

## Ablauf
1. Teams und Wertungsmodus vorbereiten.
2. Schätzaufgabe anzeigen.
3. Tipp je Team in der Weboberfläche erfassen.
4. Eingaben schließen.
5. Referenzwert aufdecken.
6. Abstände berechnen und Rangfolge anzeigen.
7. Punkte vergeben und nächste Runde starten.

## UI-Rahmen
Setup mit Teams, Zahlen-/Einheitenformat und Wertungsoptionen; Aufgabenanzeige; Team-Eingabefelder und Eingabestatus; Auflösung mit Referenzwert, Differenzen und Rangfolge; Gesamtwertung.

## Zustände
setup, estimate-open, estimates-entered, reveal, scoring, finished.

## Wertung
Vor Umsetzung zwischen nächster Tipp gewinnt, Punkte nach Nähe oder exaktem Treffer entscheiden. Einheit, Rundung, Gleichstände und ungültige Eingaben festlegen.

## Datenmodell – später
Aufgaben-ID, Fragetext, Referenzwert, Einheit, optionale Toleranz und Kategorie. Noch keine Schätzfragen oder Referenzwerte anlegen.

## Technische Leitplanken
Numerische Eingaben validieren; Einheit sichtbar halten; Referenzwert bis zur Auflösung verbergen; Differenzen auch bei Dezimalwerten und großen Zahlen korrekt berechnen; Tipps vor Auflösung korrigierbar machen.

## Abnahme
Tipps pro Team erfassbar, Referenzwert geschützt, Differenzen und Rangfolge korrekt, Gleichstände nachvollziehbar.
