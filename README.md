# Amharisch hören

Kleine Lern-Webseite für Amharisch-Grundlagen: nur Hören und Verstehen, ohne Lesen und Schreiben.

- Lautschrift in lateinischen Buchstaben und deutsche Bedeutung
- Aussprache über die Computerstimme des Browsers (vorläufig), später echte Aufnahmen
- Kleines Hörquiz pro Lektion
- Kein Login, der Fortschritt bleibt im Browser

Die Inhalte sind noch nicht von Muttersprachlern geprüft.

## Aufbau

- `index.html`: Seite
- `lessons.js`: alle Wörter und Lektionen. Neue Wörter kommen hier hinein.
- `app.js`: Ablauf (Übersicht, Lernkarte, Quiz, Ergebnis)
- `style.css`: Aussehen

Echte Aufnahmen: Datei z. B. unter `audio/selam.mp3` ablegen und beim Wort in `lessons.js` `audio: "audio/selam.mp3"` eintragen.
