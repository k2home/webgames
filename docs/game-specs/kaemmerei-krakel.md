# Spielregelwerk: Kämmerei-Krakel

## Zweck
Digitales Zeichen- und Ratespiel. Eine Person zeichnet einen Begriff auf einer digitalen Zeichenfläche; das Team errät ihn mündlich. Das zentrale Spielmeister-Gerät ist ausreichend.

## Rollen
- Spielmeister: verwaltet Teams, zeigt den Begriff geschützt an, startet den Timer und bewertet Treffer.
- Zeichnende Person: nutzt die digitale Zeichenfläche.
- Ratendes Team: ruft Lösungsvorschläge in den Raum.

## Ablauf
1. Teams und Zeitoptionen vorbereiten.
2. Zeichnende Person und Team festlegen.
3. Begriff nur im geschützten Moderationsbereich anzeigen.
4. Zeichenrunde starten und digitale Zeichnung anzeigen.
5. Treffer markieren oder Runde beenden.
6. Zeichenfläche zurücksetzen und nächste Runde starten.

## UI-Rahmen
Setup mit Teams, Rundendauer und Rotation; Zeichenfläche mit Stift, Radierer und Löschen; Timer und Teamstand; geschützter Moderationsbereich zur Begriffsanzeige; Ergebnisstatus.

## Zustände
setup, secret-word, drawing, guessed, round-ended, finished.

## Wertung
Punkte für Treffer und mögliche Zeitboni konfigurierbar. Werte offenlassen.

## Datenmodell – später
Begriff-ID, Begriff, Kategorie und Schwierigkeitsgrad. Noch keine Zeichenbegriffe anlegen.

## Technische Leitplanken
Zeichenfläche muss Maus und Touch unterstützen; Striche löschbar und Fläche zurücksetzbar; Begriff für Ratende verborgen halten; Papier und Stifte ersetzen.

## Abnahme
Zeichenfläche funktioniert mit Maus/Touch, kann gelöscht werden, Begriff ist kontrolliert ein-/ausblendbar und Timer/Trefferstatus sind bedienbar.
