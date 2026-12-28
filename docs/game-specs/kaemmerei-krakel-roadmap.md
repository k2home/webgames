# Kämmerei-Krakel – Entwicklungsfahrplan

Dieser Fahrplan dokumentiert das gemeinsam ausgewählte Ausbaupaket 2. Die Umsetzung erfolgt schrittweise und möglichst in zusammenhängenden, überprüfbaren Änderungen.

## Zielbild und bestätigte Auswahl

- **Begriffesammlungen:** Allgemein, Fachbegriffe, Humor und Stadt/Verwaltung.
- **Spielmodi:** Klassisch, Blitz und Handicap.
- **Wertung:** Punkte richten sich nach dem Schwierigkeitsgrad.
- **Zeichenfunktionen:** zusätzliche Werkzeuge, Undo/Redo, Vollbild und mobile Touch-Optimierung.
- **Vorgehen:** zusammenhängende Umsetzung aller gewählten Bestandteile.
- **Rundenstart:** immer genau drei auswählbare Begriffe – jeweils Schwierigkeit 3, 4 und 5. Nach Auswahl bleibt nur der gewählte Begriff sichtbar.
- **Zeit:** Standard 60 Sekunden; vor Spielbeginn auswählbar in Sekunden. Auf Mobilgeräten soll die Auswahl als horizontales Karussell bedienbar sein.

## Geplante Umsetzung

### Schritt 1 – Begriffepool und Auswahl-Logik
- Zentrale, typisierte Datenstruktur für Begriffe mit ID, Text, Kategorie und Schwierigkeit.
- Die vier ausgewählten Kategorien abdecken.
- Pro Auswahl genau einen Begriff der Schwierigkeit 3, 4 und 5 liefern.
- Keine doppelten Begriffe innerhalb einer Auswahl.
- Bereits verwendete Begriffe möglichst vermeiden; bei erschöpftem Pool kontrolliert wieder freigeben.
- Auswahlfunktion unabhängig von der Oberfläche testbar machen.

### Schritt 2 – Runden-Setup und geheime Begriffsauswahl
- Manuelle Eingabe durch drei Auswahlkarten ersetzen.
- Nur der gewählte Begriff wird der zeichnenden Person gezeigt.
- Kategorien als aktivierbare Sammlungen vorsehen.
- Zeit-Dropdown am Desktop und touchfreundliche Karussell-Auswahl mobil.
- Standarddauer 60 Sekunden.

### Schritt 3 – Spielmodi und Punktewertung
- Klassisch: gewählte Rundendauer.
- Blitz: kurze, feste Runde (geplant 30 Sekunden).
- Handicap: zufällige Zeichenbeschränkung mit klarer Anzeige vor der Runde.
- Punkte nach Schwierigkeit: Stufe 3 = 10, Stufe 4 = 15, Stufe 5 = 20.
- Fehlversuch oder Zeitablauf: 0 Punkte.

### Schritt 4 – Zeichenwerkzeuge
- Erweiterte Farbpalette und frei wählbare Farbe.
- Stiftbreite, Marker und Radierergröße.
- Mehrstufiges Undo und Redo sowie Fläche leeren.
- Zeichnung beim Wechsel in und aus dem Vollbild erhalten.

### Schritt 5 – Mobile Bedienung und Spielfluss
- Zeichenfläche für Touch und kleinere Displays optimieren.
- Bedienelemente mit ausreichend großen Touch-Flächen.
- Countdown, 10-Sekunden-Warnung und gut erkennbare Treffer-/Rundenanzeige.
- Teamrotation und Ergebnisübersicht abrunden.

### Schritt 6 – Qualitätssicherung und Dokumentation
- Tests für Auswahl, Wiederholungsvermeidung, Modi, Wertung und Zeichenfunktionen.
- Bestehende Krakel-Flow-Tests aktualisieren bzw. erhalten.
- Spielregelwerk und Bedienhinweise mit der Implementierung synchronisieren.
- TypeScript-Build und vollständige Testsuite ausführen.

## Abnahmekriterien

1. Jeder Rundenstart bietet exakt drei Begriffe aus den Schwierigkeitsstufen 3, 4 und 5.
2. Nach Auswahl ist ausschließlich der gewählte Begriff für die zeichnende Person sichtbar.
3. Kategorien können gezielt aktiviert werden; die Auswahl bleibt innerhalb dieser Kategorien.
4. Die Standardzeit beträgt 60 Sekunden; andere angebotene Zeiten lassen sich vor Spielstart einstellen.
5. Die mobile Zeitwahl ist ohne präzise kleine Dropdown-Ziele bedienbar.
6. Klassisch, Blitz und Handicap verhalten sich nachvollziehbar und konsistent.
7. Die Punktevergabe beträgt 10/15/20 für Schwierigkeit 3/4/5.
8. Zeichenwerkzeuge, Undo/Redo, Vollbild und Touch funktionieren ohne Verlust der Zeichnung.
9. Tests und Build laufen erfolgreich.

## Umsetzungsnotizen

- Die geplanten 30 Begriffe je Schwierigkeitsstufe und eine ausgewogene Verteilung auf Kategorien sind ein Startumfang, kein unveränderliches Limit.
- Blitzdauer 30 Sekunden und die konkrete Ausgestaltung der Handicap-Regeln sind Planungsannahmen und werden bei der Umsetzung klar dokumentiert.
- Nicht ausgewählte Extras wie Soundeffekte, Turnierplan und dauerhafte Spielstandspeicherung gehören nicht zum aktuellen Ausbaupaket.
