# Spielregelwerk: Kämmerei-Krakel

## Zweck
Digitales Zeichen- und Ratespiel. Eine Person zeichnet einen geheimen Begriff auf einer digitalen Zeichenfläche; das Team errät ihn mündlich. Das zentrale Spielmeister-Gerät ist ausreichend.

## Rollen
- Spielmeister: verwaltet Teams, Begriffe, Rundendauer und Wertung; steuert Start, Treffer und Rundenende.
- Zeichnende Person: nutzt die digitale Zeichenfläche und sieht den Begriff vor Rundenbeginn.
- Ratendes Team: ruft Lösungsvorschläge in den Raum.

## Ablauf
1. Teams, Rundendauer und Trefferpunkte vorbereiten.
2. Begriff für die Runde manuell eingeben und der zeichnenden Person kurz geschützt anzeigen.
3. Zeichenrunde starten; der Begriff wird verborgen und der Timer läuft.
4. Zeichnung mit Maus oder Touch anfertigen. Stiftfarbe und -breite sind wählbar; ein Radierer ist vorhanden; letzter Strich kann rückgängig gemacht und die Fläche gelöscht werden.
5. Spielmeister markiert Treffer oder beendet die Runde ohne Treffer.
6. Begriff und Ergebnis werden im Rundenverlauf festgehalten; nächste Runde mit neuem Begriff starten.
7. Teams rotieren reihum als zeichnendes Team. Ein neuer Begriff muss eingegeben sein, bevor das nächste Team übernimmt; bei abgelaufenem Timer oder beendetem Durchgang sind keine weiteren Striche mehr möglich.

## Wertung
Trefferpunkte und Rundendauer sind konfigurierbar. Standardmäßig sind 60 Sekunden und 10 Punkte für einen Treffer voreingestellt. Ein nicht erratener Begriff bringt keine Punkte. Keine automatische Spracherkennung.

## Technische Leitplanken
Zeichenfläche unterstützt Maus und Touch über Pointer Events. Striche sind löschbar und rückgängig zu machen. Begriff bleibt nach Start der Zeichenrunde verborgen. Keine vorbefüllten Zeichenbegriffe und keine Dummy-Inhalte.

## Zustände
setup, secret-word, drawing, round-ended, finished.

## Abnahme
Zeichenfläche funktioniert mit Maus/Touch; Werkzeugwahl, Radierer, Undo und Löschen funktionieren; Timer endet automatisch; Trefferstatus und Punkte werden zentral verwaltet; Begriff ist vor Ratenden verborgen.
