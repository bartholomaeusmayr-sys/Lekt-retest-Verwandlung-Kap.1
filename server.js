const express = require('express');
const path = require('path');
const fragen = require('./fragen');

const app = express();
const PORT = process.env.PORT || 3000;
// Passwort für die Lösungsseite /loesungen (Benutzername beliebig).
// Auf Render als Umgebungsvariable LEHRER_PASSWORT setzen.
const LEHRER_PASSWORT = process.env.LEHRER_PASSWORT || '';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function mischen(liste) {
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Aufgaben ohne Lösungen ausliefern
app.get('/api/fragen', (req, res) => {
  const kapitel = req.query.kapitel; // "I", "II", "III" oder leer = alle
  const auswahl = fragen.filter(f => !kapitel || f.kapitel === kapitel);
  res.json(auswahl.map(f => {
    const basis = { id: f.id, kapitel: f.kapitel, afb: f.afb, typ: f.typ, frage: f.frage };
    if (f.typ === 'kprim' || f.typ === 'mehrfach') return { ...basis, aussagen: f.aussagen };
    if (f.typ === 'zuordnung') return { ...basis, zitate: f.zitate, figuren: f.figuren };
    // Reihenfolge: Schritte gemischt, Index bezieht sich auf die Originalposition
    return { ...basis, schritte: mischen(f.schritte.map((text, index) => ({ index, text }))) };
  }));
});

// Auswertung: antworten = { "I-01": [...], ... }
app.post('/api/auswerten', (req, res) => {
  const antworten = (req.body && req.body.antworten) || {};
  const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids : Object.keys(antworten);
  let punkte = 0, max = 0;
  const ergebnisse = [];
  for (const id of ids) {
    const f = fragen.find(x => x.id === id);
    if (!f) continue;
    const a = antworten[id] || [];
    let p = 0, m = 0;
    if (f.typ === 'kprim') {
      // Kprim: 4 richtig = 2 Punkte, 3 richtig = 1 Punkt, sonst 0
      const richtig = f.loesung.filter((l, i) => a[i] === l).length;
      p = richtig === 4 ? 2 : richtig === 3 ? 1 : 0; m = 2;
    } else if (f.typ === 'mehrfach') {
      // je korrekt angekreuzter bzw. korrekt nicht angekreuzter Aussage 1 Punkt
      p = f.loesung.filter((l, i) => !!a[i] === l).length; m = f.loesung.length;
    } else if (f.typ === 'zuordnung') {
      p = f.loesung.filter((l, i) => a[i] === l).length; m = f.loesung.length;
    } else if (f.typ === 'reihenfolge') {
      // a = Liste der Originalindizes in der gewählten Reihenfolge; je Schritt an richtiger Stelle 1 Punkt
      p = f.schritte.filter((_, i) => a[i] === i).length; m = f.schritte.length;
    }
    punkte += p; max += m;
    ergebnisse.push({ id, punkte: p, max: m });
  }
  res.json({ punkte, max, ergebnisse });
});

// Lösungsseite, nur mit Passwort
app.get('/loesungen', (req, res) => {
  if (!LEHRER_PASSWORT) return res.status(403).send('Lösungsseite deaktiviert (LEHRER_PASSWORT nicht gesetzt).');
  const auth = req.headers.authorization || '';
  const passwort = Buffer.from(auth.replace(/^Basic /, ''), 'base64').toString().split(':').slice(1).join(':');
  if (passwort !== LEHRER_PASSWORT) {
    res.set('WWW-Authenticate', 'Basic realm="Lehrkraft"');
    return res.status(401).send('Passwort erforderlich.');
  }
  res.sendFile(path.join(__dirname, 'Aufgabenpool_mit_Loesungen.html'));
});

app.listen(PORT, () => console.log(`Prüfung läuft auf http://localhost:${PORT}`));
