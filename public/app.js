let aufgaben = [];
const form = document.getElementById('pruefung');

function el(tag, attrs = {}, text) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (text !== undefined) e.textContent = text;
  return e;
}

document.getElementById('los').onclick = async () => {
  if (!document.getElementById('name').value.trim()) return alert('Bitte Namen eingeben.');
  const kap = document.getElementById('kapitel').value;
  aufgaben = await (await fetch('/api/fragen?kapitel=' + encodeURIComponent(kap))).json();
  document.getElementById('start').hidden = true;
  form.hidden = false;
  aufgaben.forEach(zeichneAufgabe);
  const b = el('button', { type: 'submit' }, 'Abgeben und auswerten');
  form.appendChild(b);
};

function zeichneAufgabe(a) {
  const s = el('section'); s.id = 'a-' + a.id;
  s.appendChild(el('div', { class: 'meta' }, `${a.id} · ${a.afb} · ${{kprim:'Kprim (4 × richtig/falsch)',mehrfach:'Mehrfachauswahl (Anzahl unbekannt)',zuordnung:'Zuordnung Zitat → Figur',reihenfolge:'Reihenfolge'}[a.typ]}`));
  s.appendChild(el('p', { class: 'f' }, a.frage));
  if (a.typ === 'kprim') {
    const t = el('table');
    a.aussagen.forEach((txt, i) => {
      const tr = el('tr'); const w = el('td', { class: 'w' });
      ['richtig', 'falsch'].forEach(v => {
        const l = el('label', { style: 'display:inline;margin-right:8px' });
        l.append(el('input', { type: 'radio', name: `${a.id}-${i}`, value: v }), ' ' + v);
        w.appendChild(l);
      });
      tr.append(w, el('td', {}, txt)); t.appendChild(tr);
    });
    s.appendChild(t);
  } else if (a.typ === 'mehrfach') {
    a.aussagen.forEach((txt, i) => {
      const l = el('label'); l.append(el('input', { type: 'checkbox', name: `${a.id}-${i}` }), ' ' + txt); s.appendChild(l);
    });
  } else if (a.typ === 'zuordnung') {
    const t = el('table');
    a.zitate.forEach((txt, i) => {
      const sel = el('select', { name: `${a.id}-${i}` });
      sel.appendChild(el('option', { value: '' }, '– wählen –'));
      a.figuren.forEach(f => sel.appendChild(el('option', { value: f }, f)));
      const tr = el('tr'); const td = el('td', { class: 'w' }); td.appendChild(sel);
      tr.append(td, el('td', {}, txt)); t.appendChild(tr);
    });
    s.appendChild(t);
  } else if (a.typ === 'reihenfolge') {
    const box = el('div', { class: 'liste' });
    a.schritte.forEach(st => {
      const r = el('div', { class: 'reihe' }); r.dataset.index = st.index;
      const hoch = el('button', { type: 'button', title: 'nach oben' }, '▲');
      const runter = el('button', { type: 'button', title: 'nach unten' }, '▼');
      hoch.onclick = () => { if (r.previousElementSibling) box.insertBefore(r, r.previousElementSibling); };
      runter.onclick = () => { if (r.nextElementSibling) box.insertBefore(r.nextElementSibling, r); };
      r.append(hoch, runter, el('span', {}, st.text)); box.appendChild(r);
    });
    s.appendChild(box);
  }
  form.appendChild(s);
}

function antwortVon(a) {
  if (a.typ === 'kprim') return a.aussagen.map((_, i) => {
    const c = form.querySelector(`input[name="${a.id}-${i}"]:checked`);
    return c ? c.value === 'richtig' : null;
  });
  if (a.typ === 'mehrfach') return a.aussagen.map((_, i) => form.querySelector(`input[name="${a.id}-${i}"]`).checked);
  if (a.typ === 'zuordnung') return a.zitate.map((_, i) => form.querySelector(`select[name="${a.id}-${i}"]`).value);
  return [...document.querySelectorAll(`#a-${CSS.escape(a.id)} .reihe`)].map(r => Number(r.dataset.index));
}

form.onsubmit = async e => {
  e.preventDefault();
  if (!confirm('Prüfung wirklich abgeben?')) return;
  const antworten = {};
  aufgaben.forEach(a => antworten[a.id] = antwortVon(a));
  const r = await (await fetch('/api/auswerten', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: aufgaben.map(a => a.id), antworten })
  })).json();
  form.querySelectorAll('input,select,button').forEach(x => x.disabled = true);
  r.ergebnisse.forEach(x => {
    const s = document.getElementById('a-' + x.id);
    s.appendChild(el('p', { class: 'punkte' }, `${x.punkte} / ${x.max} Punkte`));
  });
  const box = document.getElementById('ergebnis');
  const name = document.getElementById('name').value.trim();
  box.hidden = false;
  box.innerHTML = '';
  box.append(el('h2', {}, `Ergebnis für ${name}: ${r.punkte} von ${r.max} Punkten (${Math.round(100 * r.punkte / r.max)} %)`));
  box.append(el('p', {}, `Abgegeben am ${new Date().toLocaleString('de-DE')}`));
  document.body.insertBefore(box, form);
  window.scrollTo(0, 0);
};
