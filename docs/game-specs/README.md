# KI-Spielregelwerke – Webgames

Diese Dokumentation ist die verbindliche fachliche und technische Grundlage für die spätere Implementierung der sechs neuen Spiele. Die Dateien beschreiben Spielidee, Rollen, Bedienablauf, UI-Bausteine, Zustände, Wertung und Qualitätsanforderungen.

## Verbindliche Rahmenbedingungen
- Zielgruppe: Mitarbeiterinnen und Mitarbeiter der Kämmerei einer kommunalen Stadtverwaltung.
- Die Weboberfläche wird zentral durch einen Spielmeister bedient.
- Teilnehmer benötigen grundsätzlich keine eigenen Endgeräte.
- Zusätzliche Zettel, Stifte und externe Hilfsmittel sind zu vermeiden. Erforderliche Eingaben erfolgen durch den Spielmeister in der Weboberfläche.
- Desktop, Tablet und Smartphone berücksichtigen; primärer Bedienfall ist ein zentraler Bildschirm.
- Für noch nicht freigegebene Spiele keine Fragen, Karten, Rätsel, Musterantworten oder sonstigen Spielinhalte ergänzen. Schätzmeister ist inzwischen ausdrücklich als erstes weiteres Spiel freigegeben und besitzt einen versionierten CSV-Beispielfragenbestand.
- Keine Dummy-Inhalte als echte Aufgaben tarnen. Leere Datenbestände klar kennzeichnen.
- Vorhandene Architektur, Navigation, Gestaltung und Speicherstrategie wiederverwenden.
- Keine neue Backend-Abhängigkeit ohne vorherige Abstimmung.
- Spielinhalte später von der Spiellogik trennen und strukturiert pflegbar halten.

## Einzelregelwerke
- Kämmerei-Buzzer: [kaemmerei-buzzer.md](./kaemmerei-buzzer.md)
- Kämmerei-Millionär: [kaemmerei-millionaer.md](./kaemmerei-millionaer.md)
- Kämmerei-Krakel: [kaemmerei-krakel.md](./kaemmerei-krakel.md)
- Schätzmeister: [schaetzmeister.md](./schaetzmeister.md)
- Mission Haushaltsrettung: [mission-haushaltsrettung.md](./mission-haushaltsrettung.md)
- 100 Kämmereimitarbeiter gefragt: [100-kaemmereimitarbeiter-gefragt.md](./100-kaemmereimitarbeiter-gefragt.md)

## Arbeitsauftrag für eine KI
1. Vor Änderungen dieses Dokument und das konkrete Spielregelwerk lesen.
2. Bestehende Projektarchitektur und wiederverwendbare Komponenten prüfen.
3. Nur das beauftragte Spiel bearbeiten; andere Spiele und Tabu nicht unbeabsichtigt verändern.
4. Vorhandene Bedien- und Designmuster übernehmen.
5. Keine Inhalte selbstständig ergänzen. Fehlende fachliche Entscheidungen als Rückfrage formulieren.
6. Tests für Spiellogik und wesentliche Bedienabläufe ergänzen.
7. Build und Tests ausführen und Ergebnisse transparent berichten.
