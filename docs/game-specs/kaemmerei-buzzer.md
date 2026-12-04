# Spielregelwerk: Kämmerei-Buzzer

## Zweck
Moderiertes Quiz für mehrere Teams. Der Spielmeister präsentiert Aufgaben, öffnet eine Buzzer-Phase, registriert die erste Meldung, bewertet die mündliche Antwort und vergibt Punkte. Es werden keine Teilnehmergeräte vorausgesetzt.

## Rollen
- Spielmeister: verwaltet Teams, Aufgaben, Wertung und alle Spielzustände.
- Teams: beraten sich und melden sich mündlich. Der Spielmeister registriert das zuerst meldende Team in der Oberfläche.

## Ablauf
1. Mindestens zwei Teams anlegen und benennen.
2. Wertung festlegen: Standard sind +10 Punkte für eine richtige und 0 Punkte für eine falsche Antwort. Optional kann ein konfigurierbarer Abzug für falsche Antworten aktiviert werden.
3. Der Spielmeister gibt den Aufgabentext für die Runde ein. Eine optionale Moderationsnotiz (z. B. erwartete Antwort) bleibt zunächst verborgen und ist nur für den Spielmeister sichtbar.
4. Aufgabe für alle sichtbar anzeigen und Buzzer-Phase öffnen.
5. Sobald das zuerst meldende Team feststeht, dieses Team in der Oberfläche auswählen. Die Auswahl wird unmittelbar gesperrt; weitere Teams können nicht mehr registriert werden.
6. Antwort mündlich entgegennehmen und als richtig oder falsch bewerten.
7. Punkte unmittelbar aktualisieren und die Runde im Verlauf protokollieren. Bei einer versehentlichen Fehlbewertung kann der Spielmeister die letzte Wertung zurücknehmen; Punkte und Verlauf werden dabei zurückgesetzt und die Antwort kann erneut bewertet werden.
8. Nächsten Aufgabentext eingeben und nächste Runde starten oder Spiel beenden.
9. Endstand als Rangliste anzeigen; bei Punktgleichheit bleibt der Gleichstand sichtbar.

## UI-Rahmen
- Setup: Teams hinzufügen, umbenennen und entfernen (mindestens zwei Teams); Punkte für richtige Antworten einstellen; optionalen Abzug für falsche Antworten aktivieren und einstellen; Aufgaben- und Moderationsnotizfelder.
- Spielansicht: große Aufgabenfläche, optionale nur für den Spielmeister sichtbare Notiz, Rangliste, klarer Buzzer-Status und Rundenverlauf.
- Buzzer geöffnet: Auswahl genau eines Teams durch den Spielmeister; Auswahl ist danach gesperrt.
- Team gesperrt: registriertes Team deutlich anzeigen; Zuordnung darf vor Bewertung korrigiert werden.
- Antwortbewertung: richtige/falsche Antwort explizit durch den Spielmeister bestätigen.
- Rundenergebnis: vergebene Punkte und nächste Aufgabe.
- Spielende: Rangliste und Anzahl ausgewerteter Runden.

## Zustände
setup, question, buzz-open, team-locked, answer-review, round-result, finished.

## Wertung
- Standard: richtige Antwort +10 Punkte, falsche Antwort 0 Punkte.
- Optionaler Fehlversuch-Abzug: standardmäßig deaktiviert; wenn aktiviert, ist die Höhe konfigurierbar und wird bei falscher Antwort abgezogen.
- Es gibt keine automatische Zeitmessung und keinen automatischen physischen Buzzer. Die erste Meldung wird zentral durch den Spielmeister registriert.
- Punktgleichstände sind erlaubt und werden nicht künstlich aufgelöst.

## Datenmodell
Es gibt bewusst keinen vorbefüllten Aufgabenbestand. Der Spielmeister gibt jede Aufgabe vor der Runde manuell ein. Pro Runde werden Aufgabentext, optionale Moderationsnotiz, Team, Bewertungsentscheidung und Punkte protokolliert.

## Technische Leitplanken
Mehrfachregistrierung absichern; falsche Teamzuordnung bis zur Antwortbewertung korrigierbar machen; nach der ersten Registrierung alle weiteren Teams sperren; Spielstand nach jeder Bewertung aktualisieren; keine Teilnehmergeräte voraussetzen. Bei leerem Aufgabentext darf keine Runde gestartet werden.

## Abnahme
Teams können vorbereitet und verwaltet werden. Eine Runde kann nur mit Aufgabentext gestartet werden. Der Spielmeister kann den Buzzer öffnen und schließen, genau ein erstes Team registrieren, die Teamzuordnung vor Bewertung korrigieren, Antworten bewerten und Punktestände zentral verwalten. Falsche Antworten berücksichtigen die optionale Abzugsregel. Der Verlauf und Endstand sind nachvollziehbar. Ohne eingetragene Aufgabe erscheint kein scheinbar spielbarer Quizinhalt.
