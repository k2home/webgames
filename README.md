# Webgames

Responsive Spielesammlung mit React, TypeScript und Vite. Eine Spielleitung bedient die Spiele für alle Teams.

## Installation und Aktualisierung (Ubuntu / Debian)

Voraussetzungen: Ein Ubuntu- oder Debian-Server mit Internetzugang und Zugriff per SSH. Die Installation benötigt Root-Rechte (\`sudo\`). Das Skript installiert Node.js 22 LTS, Git, Nginx und alle Projekt-Abhängigkeiten, erstellt den Webserver-Eintrag, baut die Anwendung und veröffentlicht sie unter \`/var/www/webgames\`.

Den folgenden Block vollständig kopieren. **Für die Erstinstallation** den ersten Befehl ausführen; **für spätere Updates** nur den zweiten Befehl:

\`\`\`bash
# ERSTINSTALLATION (einmalig):
curl -fsSL https://raw.githubusercontent.com/k2home/webgames/main/install.sh | sudo bash

# UPDATE (bei späteren Aktualisierungen):
# sudo bash /opt/webgames/update.sh
\`\`\`

Nach der Installation ist die Anwendung über die IP-Adresse des Servers erreichbar: \`http://SERVER-IP/\`. Für eine eigene Domain kann sie bei der Installation angegeben werden:

\`\`\`bash
curl -fsSL https://raw.githubusercontent.com/k2home/webgames/main/install.sh | sudo env WEBGAMES_DOMAIN=spiele.example.de bash
\`\`\`

Anpassbare Pfade: \`WEBGAMES_DIR\` (Quellcode, Standard \`/opt/webgames\`) und \`WEBGAMES_WEB_ROOT\` (Webdateien, Standard \`/var/www/webgames\`). Das Skript deaktiviert die Nginx-Standardseite, damit Webgames auf Port 80 ausgeliefert wird. Vorhandene Nginx-Konfigurationen sollten deshalb vorher geprüft werden.

Das Update lädt den neuesten Stand von \`main\`, baut die Anwendung neu und veröffentlicht den Build. Dabei werden lokale Änderungen im Installationsverzeichnis verworfen. Spielstände liegen im Browser-LocalStorage und bleiben bei Updates normalerweise erhalten.

## Lokal entwickeln

Voraussetzung: Node.js 20 oder neuer.

\`\`\`bash
npm install
npm run dev
npm run build
\`\`\`

Der statische Produktionsbuild liegt in \`dist/\`.

## Enthalten
- Dashboard mit modularer Spielebibliothek
- Tabu für unbegrenzt viele Teams
- Einstellbarer 60-Sekunden-Timer, Punktevergabe und erlaubte Überspringungen
- Kategorienfilter und Team-Punktestand
- Speicherung von Teams und Einstellungen im LocalStorage

## Tabu-Karten bearbeiten
Die Begriffsliste liegt in **\`src/games/tabu/cards.csv\`**. Sie kann direkt in GitHub oder mit Excel/LibreOffice bearbeitet werden.
Spalten: \`id,category,word,forbidden1,forbidden2,forbidden3,forbidden4,forbidden5\`.
Jede Zeile enthält eine Karte mit eindeutiger ID, Kategorie, gesuchtem Begriff und bis zu fünf verbotenen Wörtern. Die CSV wird beim Build eingebunden.

Es gibt kein Backend und keine Benutzerkonten. Spielstände werden nur im jeweiligen Browser gespeichert.
