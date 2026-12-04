# Webgames

Responsive Spielesammlung mit React, TypeScript und Vite. Eine Spielleitung bedient die Spiele für alle Teams.

## Starten
Voraussetzung: Node.js 20 oder neuer.
```bash
npm install
npm run dev
npm run build
```
Der statische Produktionsbuild liegt in `dist/` und kann auf einem Webserver ausgeliefert werden.

## Enthalten
- Dashboard mit modularer Spielebibliothek
- Tabu für unbegrenzt viele Teams
- Einstellbarer 60-Sekunden-Timer, Punktevergabe und erlaubte Überspringungen
- Kategorienfilter und Team-Punktestand
- Speicherung von Teams und Einstellungen im LocalStorage

## Tabu-Karten bearbeiten
Die Begriffsliste liegt in **`src/games/tabu/cards.csv`**. Sie kann direkt in GitHub oder mit Excel/LibreOffice bearbeitet werden.
Spalten: `id,category,word,forbidden1,forbidden2,forbidden3,forbidden4,forbidden5`.
Jede Zeile enthält eine Karte mit eindeutiger ID, Kategorie, gesuchtem Begriff und bis zu fünf verbotenen Wörtern. Die CSV wird beim Build eingebunden.

Es gibt kein Backend und keine Benutzerkonten. Spielstände werden nur im jeweiligen Browser gespeichert.
