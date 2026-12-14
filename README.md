# Digitale Prüfung zu Franz Kafka, „Die Verwandlung“

Node-App (Express) mit 60 Aufgaben (je 20 pro Kapitel). Die Lösungen bleiben auf dem Server, der Browser bekommt nur die Aufgaben.

## Dateien
- `server.js` – Webserver: liefert Aufgaben aus, wertet aus, zeigt die Lösungsseite
- `fragen.js` – alle Aufgaben mit Lösungen (aus dem Aufgabenpool übernommen)
- `public/` – Oberfläche für die Schülerinnen und Schüler (`index.html`, `app.js`, `style.css`)
- `Aufgabenpool_mit_Loesungen.html` – vollständiger Pool mit Lösungen und Textbelegen
- `package.json` – Abhängigkeiten und Startbefehl

## Auf GitHub hochladen
1. Auf github.com ein neues Repository anlegen.
2. „Add file“ → „Upload files“, den **Inhalt** des Zip-Ordners (alle Dateien und den Ordner `public`) hineinziehen, „Commit changes“.

## Auf Render veröffentlichen
1. Auf render.com „New“ → „Web Service“, das Repository wählen.
2. Runtime: Node · Build Command: `npm install` · Start Command: `npm start`
3. Unter „Environment“ die Variable `LEHRER_PASSWORT` setzen (für die Lösungsseite).
4. Nach dem Deploy ist die Prüfung unter `https://<name>.onrender.com` erreichbar,
   die Lösungen unter `https://<name>.onrender.com/loesungen` (Benutzername beliebig, Passwort = `LEHRER_PASSWORT`).

## Bewertung
- Kprim: 4 richtig = 2 Punkte, 3 richtig = 1 Punkt, sonst 0
- Mehrfachauswahl: 1 Punkt je korrekt angekreuzter bzw. korrekt nicht angekreuzter Aussage
- Zuordnung: 1 Punkt je richtig zugeordnetem Zitat
- Reihenfolge: 1 Punkt je Schritt an der richtigen Stelle

Das Ergebnis erscheint nach der Abgabe auf dem Bildschirm; es wird nicht gespeichert.

## Lokal testen
`npm install` und `npm start`, dann http://localhost:3000 öffnen.
