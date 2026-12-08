# Webgames

Responsive Spielesammlung mit React, TypeScript und Vite. Eine Spielleitung bedient die Spiele für alle Teams.

## Installation und Aktualisierung (Ubuntu / Debian)

Voraussetzungen: Ein Ubuntu- oder Debian-Server mit Internetzugang und Zugriff per SSH. Die Installation benötigt Root-Rechte (`sudo`). Das Skript installiert Node.js 22 LTS, Git, Nginx und alle Projekt-Abhängigkeiten, erstellt den Webserver-Eintrag, baut die Anwendung und veröffentlicht sie unter `/var/www/webgames`.

Den folgenden Block vollständig kopieren. **Für die Erstinstallation** den ersten Befehl ausführen; **für spätere Updates** nur den zweiten Befehl:

```bash
# ERSTINSTALLATION (einmalig):
curl -fsSL https://raw.githubusercontent.com/k2home/webgames/main/install.sh | sudo bash
```

```bash
# UPDATE (bestehendes Server-Kennwort bleibt unverändert):
sudo bash /opt/webgames/update.sh

# UPDATE UND SERVER-KENNWORT NEU FESTLEGEN:
sudo bash /opt/webgames/update.sh -pw 'EinNeuesSicheresKennwort'
```

Der optionale Parameter `-pw KENNWORT` setzt das Kennwort für den geschützten Web-Updater und den Tabu-Karteneditor neu. Ohne `-pw` bleibt das bisherige Kennwort in `/etc/webgames.env` unverändert. Nach einer Änderung startet der Serverdienst neu, damit das neue Kennwort sofort gilt. Das Kennwort als Kommandozeilenargument kann vorübergehend in der Shell-History oder Prozessliste sichtbar sein; daher nur auf einem vertrauenswürdigen Server verwenden und ein eigenes starkes Kennwort wählen.

Nach der Installation ist die Anwendung über die IP-Adresse des Servers erreichbar: `http://SERVER-IP/`. Für eine eigene Domain kann sie bei der Installation angegeben werden:

```bash
curl -fsSL https://raw.githubusercontent.com/k2home/webgames/main/install.sh | sudo env WEBGAMES_DOMAIN=spiele.example.de bash
```

Anpassbare Pfade: `WEBGAMES_DIR` (Quellcode, Standard `/opt/webgames`) und `WEBGAMES_WEB_ROOT` (Webdateien, Standard `/var/www/webgames`). Das Skript deaktiviert die Nginx-Standardseite, damit Webgames auf Port 80 ausgeliefert wird. Vorhandene Nginx-Konfigurationen sollten deshalb vorher geprüft werden.

Das Update lädt den neuesten Stand von `main`, baut die Anwendung neu und veröffentlicht den Build. Dabei werden lokale Änderungen im Installationsverzeichnis verworfen. Spielstände liegen im Browser-LocalStorage und bleiben bei Updates normalerweise erhalten.

### Updates direkt in der Weboberfläche

Nach der einmaligen Aktivierung kann die Anwendung selbst den neuesten Stand des Branches `main` aus GitHub laden und auf dem Server installieren:

1. Im Dashboard oben rechts **Update** öffnen.
2. Das Server-Kennwort aus `/etc/webgames.env` eingeben. Es ist dasselbe Kennwort wie für den geschützten Tabu-Karteneditor.
3. **Aktuelles GitHub-Update laden** wählen und die Sicherheitsabfrage bestätigen.
4. Webgames lädt automatisch den neuesten Stand von `main`, baut die Anwendung und veröffentlicht sie. Der Fortschritt wird im Dialog angezeigt; anschließend kann die Seite neu geladen werden.

Der Update-Endpunkt ist ausschließlich mit dem Server-Kennwort erreichbar. Das Kennwort wird nicht dauerhaft im Browser gespeichert. Der Server aktualisiert ausschließlich den fest vorgegebenen Branch `main`; es werden keine beliebigen Befehle oder Branches aus dem Browser angenommen. Das Update-Protokoll kann im Dialog eingesehen werden.

**Einmalige Aktivierung auf einer bereits installierten Instanz:** Die bestehende Server-Installation kennt diese Funktion noch nicht. Deshalb muss sie einmalig per SSH aktualisiert werden:

```bash
sudo bash /opt/webgames/update.sh
```

Danach steht der Update-Knopf in der Weboberfläche für alle folgenden Aktualisierungen zur Verfügung. Die übliche Aktualisierung per SSH bleibt weiterhin möglich.

### Tabu-Karten direkt auf dem Server speichern

Der Karteneditor schreibt die geänderte CSV über eine geschützte API direkt nach `src/games/tabu/cards.csv` auf dem Server. Danach werden Build und Veröffentlichung automatisch ausgeführt. Beim ersten `install.sh`- oder `update.sh`-Lauf wird ein zufälliges Server-Kennwort in `/etc/webgames.env` erzeugt und einmalig ausgegeben. Dieses Kennwort im Karteneditor beim Speichern eingeben. Bei Bedarf kann es auf dem Server mit `sudo grep WEBGAMES_ADMIN_TOKEN /etc/webgames.env` erneut angezeigt werden.

**Wichtig:** `update.sh` setzt den Quellcode mit `git reset --hard origin/main` zurück. Damit wird auch `src/games/tabu/cards.csv` absichtlich durch die Version aus GitHub ersetzt. Änderungen, die nur über den Karteneditor auf dem Server gespeichert wurden, gehen beim nächsten Update verloren, sofern sie nicht vorher auch nach GitHub übernommen wurden.

Die API lauscht nur lokal auf dem Server und wird über Nginx weitergeleitet. Die Standardinstallation nutzt HTTP. Für den Zugriff über ein öffentliches Netzwerk sollte vor der Eingabe des Kennworts HTTPS (TLS) für die Domain eingerichtet werden.

## Lokal entwickeln

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
npm run dev
npm run build
```

Der statische Produktionsbuild liegt in `dist/`.

## Enthalten
- Dashboard mit modularer Spielebibliothek
- Tabu für unbegrenzt viele Teams
- Kämmerei-Edition NRW mit Hagen-Schwerpunkt und Expertenkarten
- Einstellbarer Timer, Punktevergabe und erlaubte Überspringungen
- Filter nach Themenkategorien und Region
- Speicherung von Teams und Einstellungen im LocalStorage

## Tabu-Karten bearbeiten

Die Begriffsliste liegt in **`src/games/tabu/cards.csv`**. Sie kann direkt in GitHub oder mit Excel/LibreOffice bearbeitet werden.

Spalten: `id,category,word,forbidden1,forbidden2,forbidden3,forbidden4,forbidden5,forbidden6,difficulty,region`.

Jede Zeile enthält eine Karte mit eindeutiger ID, Kategorie, gesuchtem Begriff, sechs verbotenen Wörtern, Schwierigkeitsgrad und regionaler Zuordnung. Regionen sind `ALLGEMEIN`, `NRW` und `HAGEN`. Die CSV wird beim Build eingebunden. Neue Karten können jederzeit ergänzt werden; es gibt keine feste Obergrenze.

Die Kartensammlung umfasst aktuell 256 eindeutige, redaktionell zusammengestellte Expertenkarten. Jede Karte enthält sechs Tabu-Begriffe. Beim Ergänzen neuer Karten sollten vorhandene Begriffe auf Duplikate geprüft werden. Lokale und rechtliche Angaben sollten bei größeren Aktualisierungen anhand der offiziellen Quellen geprüft werden.

## Quellenhinweise zur Edition
- [GO NRW – Landesrecht NRW](https://recht.nrw.de/lrgv/gesetz/01112025-gemeindeordnung-fuer-das-land-nordrhein-westfalen-go-nrw-bekanntmachung-der/)
- [KomHVO NRW – Landesrecht NRW](https://recht.nrw.de/lrgv/rechtsverordnung/01012026-kommunalhaushaltsverordnung-nordrhein-westfalen-komhvo-nrw/)
- [Haushalt und Finanzen – Stadt Hagen](https://www.hagen.de/aus-dem-rathaus/haushalt-und-finanzen/)
- [Aktuelle Haushaltsmeldung – Stadt Hagen](https://www.hagen.de/hagen-aktuell/aktuelle-meldungen/)

Es gibt kein Backend und keine Benutzerkonten. Spielstände werden nur im jeweiligen Browser gespeichert.
