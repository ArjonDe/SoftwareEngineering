/* UML-Playground: Klassen & Beziehungen zeichnen, automatische Korrektur, Mermaid-Export */
(function () {
  const App = window.App, U = window.UML, S = window.Store, esc = U.esc, $ = App.$, $$ = App.$$;
  const TN = { assoc: 'Assoziation', agg: 'Aggregation', comp: 'Komposition', gen: 'Vererbung', real: 'Realisierung' };
  const norm = s => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');

  const TASKS = [
    { id: 'frei', t: 'Freies Zeichnen', text: 'Zeichne, was du möchtest. „Prüfen“ kontrolliert die UML-Regeln der Vorlesung.', classes: [], rels: [] },
    { id: 'bib', t: 'Bibliothek (Mitschrift 01.12.)', text: 'Eine Bibliothek hat beliebig viele Bücher; ein Buch gehört zu höchstens einer Bibliothek und existiert auch ohne sie. Eine Bibliothek hat beliebig viele Bibliotheksnutzer, ein Nutzer ist bei mindestens einer Bibliothek angemeldet. Ein Nutzer leiht 0 bis 10 Bücher aus, ein Buch ist von höchstens einem Nutzer ausgeliehen.',
      classes: [['Bibliothek'], ['Buch'], ['Bibliotheksnutzer']],
      rels: [['Bibliothek', 'Buch', 'agg', '0..1', '0..*'], ['Bibliothek', 'Bibliotheksnutzer', 'assoc', '1..*', '0..*'], ['Bibliotheksnutzer', 'Buch', 'assoc', '0..1', '0..10']] },
    { id: 'course', t: 'Vorlesungsbeispiel: Course & Person', text: 'Lehrveranstaltung ist abstrakt; Vorlesung und Seminar sind Lehrveranstaltungen. Student ist eine Person, MasterStudent ist ein Student. Person und Lehrveranstaltung realisieren das Interface NamedObject mit getName().',
      classes: [['Lehrveranstaltung', 'abstract'], ['Vorlesung'], ['Seminar'], ['Person'], ['Student'], ['MasterStudent'], ['NamedObject', 'interface']],
      rels: [['Vorlesung', 'Lehrveranstaltung', 'gen'], ['Seminar', 'Lehrveranstaltung', 'gen'], ['Student', 'Person', 'gen'], ['MasterStudent', 'Student', 'gen'], ['Person', 'NamedObject', 'real'], ['Lehrveranstaltung', 'NamedObject', 'real']] },
    { id: 'haus', t: 'Haus, Raum, Wand', text: 'Ein Haus besteht aus mindestens einem Raum; Räume existieren nicht ohne ihr Haus. Ein Raum hat mindestens drei Wände; eine Wand kann zu ein oder zwei Räumen gehören. Eine Person wohnt in höchstens einem Haus, in einem Haus wohnen beliebig viele Personen.',
      classes: [['Haus'], ['Raum'], ['Wand'], ['Person']],
      rels: [['Haus', 'Raum', 'comp', '1', '1..*'], ['Raum', 'Wand', 'agg', '1..2', '3..*'], ['Haus', 'Person', 'assoc', '0..1', '0..*']] },
    { id: 'shop', t: 'Kunde & Bestellung', text: 'Ein Kunde gibt beliebig viele Bestellungen auf, jede Bestellung gehört zu genau einem Kunden. Eine Bestellung besteht aus mindestens einer Bestellposition, die ohne die Bestellung nicht existiert. Jede Bestellposition verweist auf genau einen Artikel; ein Artikel kann in beliebig vielen Positionen vorkommen. Privatkunde und Firmenkunde sind Kunden.',
      classes: [['Kunde'], ['Bestellung'], ['Bestellposition'], ['Artikel'], ['Privatkunde'], ['Firmenkunde']],
      rels: [['Kunde', 'Bestellung', 'assoc', '1', '0..*'], ['Bestellung', 'Bestellposition', 'comp', '1', '1..*'], ['Bestellposition', 'Artikel', 'assoc', '0..*', '1'], ['Privatkunde', 'Kunde', 'gen'], ['Firmenkunde', 'Kunde', 'gen']] },
    { id: 'obd', t: 'OBD2-Scanner (Team Big Boys)', text: 'Hobbyschrauber und Fahrzeughalter sind Nutzer. Ein OBD2Scanner ist mit höchstens einem Fahrzeug verbunden; ein Fahrzeug kann von beliebig vielen Scannern ausgelesen werden. Ein Fahrzeug meldet beliebig viele Fehlercodes, jeder Code stammt von genau einem Fahrzeug. Eine Auslesesitzung besteht aus beliebig vielen Messwerten, die mit der Sitzung verworfen werden. ElmAdapter realisiert das Interface ObdLeser.',
      classes: [['Nutzer'], ['Hobbyschrauber'], ['Fahrzeughalter'], ['OBD2Scanner'], ['Fahrzeug'], ['Fehlercode'], ['Auslesesitzung'], ['Messwert'], ['ObdLeser', 'interface'], ['ElmAdapter']],
      rels: [['Hobbyschrauber', 'Nutzer', 'gen'], ['Fahrzeughalter', 'Nutzer', 'gen'], ['OBD2Scanner', 'Fahrzeug', 'assoc', '0..*', '0..1'], ['Fahrzeug', 'Fehlercode', 'assoc', '1', '0..*'], ['Auslesesitzung', 'Messwert', 'comp', '1', '0..*'], ['ElmAdapter', 'ObdLeser', 'real']] }
  ];

  let M, sel = null, selRel = null, mode = 'select', relFrom = null, task = 'frei', uid = 1;
  function load() {
    const p = S.s.pg;
    M = p && p.m ? JSON.parse(JSON.stringify(p.m)) : { classes: [], rels: [] };
    task = p && p.task || 'frei';
    uid = 1 + Math.max(0, ...M.classes.map(c => +String(c.id).slice(1) || 0), ...M.rels.map(r => +String(r.id).slice(1) || 0));
  }
  function persist() { S.s.pg = { m: M, task }; S.save(); }
  const nid = p => p + (uid++);

  App.views.playground = el => {
    load(); sel = null; selRel = null; mode = 'select'; relFrom = null;
    el.innerHTML = `<h1>UML-Playground</h1><p class="lead">Klassen anlegen, Beziehungen ziehen, Multiplizitäten vergeben – dann „Prüfen“: Die Korrektur erklärt jeden Fehler anhand der Regeln aus Vorlesung 04.</p>
      <div class="card"><div class="row"><div><label for="ptask">Aufgabe</label><br><select id="ptask">${TASKS.map(t => `<option value="${t.id}">${esc(t.t)}</option>`).join('')}</select></div>
        <div style="align-self:flex-end" class="row"><button id="pseed">Klassen vorgeben</button><button class="ghost" id="pclear">Zeichenfläche leeren</button></div></div>
        <p id="ptext" style="margin-top:10px"></p></div><div class="sp"></div>
      <div class="pg"><div>
        <div class="tool">
          <button data-add="class">+ Klasse</button><button data-add="abstract">+ Abstrakte Klasse</button><button data-add="interface">+ Interface</button>
          <select id="prt" aria-label="Beziehungsart">${Object.keys(TN).map(k => `<option value="${k}">${TN[k]}</option>`).join('')}</select>
          <button id="prel">Beziehung ziehen</button><button class="pri" id="pchk">Prüfen</button>
        </div>
        <p class="small muted" id="phint">Ziehe Klassen mit der Maus oder dem Finger. Klick auf Klasse oder Linie zum Bearbeiten.</p>
        <div class="sheet canvas" id="pcv"></div>
        <details class="merm" open><summary>Mermaid-Code (live)</summary><pre><code id="pmm"></code></pre><div class="row" style="margin-top:6px"><button class="ghost" data-copy>Code kopieren</button></div></details>
      </div><div>
        <div class="card" id="pedit"></div><div class="sp"></div>
        <div class="card"><h3>Korrektur</h3><div id="pres"><p class="muted small">Noch nicht geprüft.</p></div></div>
      </div></div>`;
    $('#ptask', el).value = task;
    const setTask = () => { const t = TASKS.find(x => x.id === task); $('#ptext', el).textContent = t.text; $('#pseed', el).disabled = !t.classes.length; };
    setTask();
    $('#ptask', el).onchange = e => { task = e.target.value; setTask(); persist(); $('#pres', el).innerHTML = '<p class="muted small">Noch nicht geprüft.</p>'; };
    $('#pseed', el).onclick = () => {
      const t = TASKS.find(x => x.id === task);
      M = { classes: [], rels: [] };
      t.classes.forEach(([n, k], i) => M.classes.push({ id: nid('c'), name: n, kind: k || 'class', attrs: [], ops: k === 'interface' ? ['+ getName(): String'] : [], x: 30 + (i % 4) * 230, y: 30 + Math.floor(i / 4) * 200 }));
      if (task === 'obd') { const o = M.classes.find(c => c.name === 'ObdLeser'); o.ops = ['+ leseFehlercodes(): List']; }
      sel = selRel = null; persist(); draw();
    };
    let armed = false;
    $('#pclear', el).onclick = e => { if (!armed && M.classes.length) { armed = true; e.target.textContent = 'Wirklich leeren?'; return; } armed = false; e.target.textContent = 'Zeichenfläche leeren'; M = { classes: [], rels: [] }; sel = selRel = null; persist(); draw(); };
    $$('[data-add]', el).forEach(b => b.onclick = () => {
      const k = b.dataset.add, n = M.classes.length;
      const c = { id: nid('c'), name: k === 'interface' ? 'NeuesInterface' : 'NeueKlasse' + (n + 1), kind: k, attrs: k === 'interface' ? [] : ['- name: String'], ops: k === 'interface' ? ['+ operation(): void'] : ['+ getName(): String'], x: 40 + (n % 4) * 220, y: 40 + Math.floor(n / 4) * 190 };
      M.classes.push(c); sel = c.id; selRel = null; persist(); draw(); editPanel();
      setTimeout(() => { const i = $('#pn', el); i && (i.focus(), i.select()); }, 30);
    });
    $('#prel', el).onclick = () => { mode = mode === 'rel' ? 'select' : 'rel'; relFrom = null; hint(); };
    $('#pchk', el).onclick = () => { S.s.pgChecks++; persist(); showCheck(); };

    function hint() {
      const t = $('#prt', el).value;
      $('#prel', el).classList.toggle('pri', mode === 'rel');
      $('#phint', el).textContent = mode !== 'rel' ? 'Ziehe Klassen mit der Maus oder dem Finger. Klick auf Klasse oder Linie zum Bearbeiten.'
        : !relFrom ? ({ agg: 'Klicke zuerst auf das GANZE (dort sitzt die Raute).', comp: 'Klicke zuerst auf das GANZE (dort sitzt die gefüllte Raute).', gen: 'Klicke zuerst auf die UNTERKLASSE, dann auf die Oberklasse.', real: 'Klicke zuerst auf die implementierende Klasse, dann auf das Interface.' }[t] || 'Klicke auf die erste Klasse.')
          : 'Jetzt die zweite Klasse anklicken. (Esc bricht ab)';
    }
    $('#prt', el).onchange = hint;
    App.keyHandler = e => { if (e.key === 'Escape') { mode = 'select'; relFrom = null; hint(); } if ((e.key === 'Delete') && !e.target.matches('input,textarea,select')) delSel(); };

    function draw() {
      const cv = $('#pcv', el), sl = cv.scrollLeft, st = cv.scrollTop;
      cv.innerHTML = U.svg(JSON.parse(JSON.stringify(M)), { fixed: true, width: 1400, height: 900, sel: sel || relFrom, selRel });
      cv.scrollLeft = sl; cv.scrollTop = st;
      $('#pmm', el).textContent = U.mermaid(M);
      if (!M.classes.length) cv.insertAdjacentHTML('beforeend', '<p class="muted" style="position:absolute;top:20px;left:20px">Leer – „+ Klasse“ oder „Klassen vorgeben“ wählen.</p>');
    }
    function delSel() {
      if (sel) { M.rels = M.rels.filter(r => r.a !== sel && r.b !== sel); M.classes = M.classes.filter(c => c.id !== sel); sel = null; }
      else if (selRel) { M.rels = M.rels.filter(r => r.id !== selRel); selRel = null; }
      persist(); draw(); editPanel();
    }
    function editPanel() {
      const p = $('#pedit', el);
      const c = M.classes.find(x => x.id === sel), r = M.rels.find(x => x.id === selRel);
      if (c) {
        p.innerHTML = `<h3>Klasse bearbeiten</h3><label for="pn">Name</label><input id="pn" value="${esc(c.name)}" style="width:100%">
          <div class="sp" style="height:10px"></div><label for="pk">Art</label><br><select id="pk"><option value="class">Klasse</option><option value="abstract">Abstrakte Klasse</option><option value="interface">Interface</option></select>
          <div class="sp" style="height:10px"></div><label for="pa">Attribute (eine pro Zeile, z. B. <code>- name: String</code>; statisch: <code>_+ x: int_</code>)</label><textarea id="pa">${esc(c.attrs.join('\n'))}</textarea>
          <label for="po">Operationen (z. B. <code>+ getName(): String</code>, abstrakt: <code>{abstract}</code> anhängen)</label><textarea id="po">${esc(c.ops.join('\n'))}</textarea>
          <div class="row"><button class="ghost" id="pdel">Klasse löschen</button></div>`;
        $('#pk', p).value = c.kind || 'class';
        const upd = () => { c.name = $('#pn', p).value.trim(); c.kind = $('#pk', p).value; c.attrs = $('#pa', p).value.split('\n').map(s => s.trim()).filter(Boolean); c.ops = $('#po', p).value.split('\n').map(s => s.trim()).filter(Boolean); persist(); draw(); };
        ['#pn', '#pa', '#po'].forEach(s => $(s, p).oninput = upd); $('#pk', p).onchange = upd;
        $('#pdel', p).onclick = delSel;
      } else if (r) {
        const A = M.classes.find(x => x.id === r.a), Bc = M.classes.find(x => x.id === r.b);
        const noM = r.t === 'gen' || r.t === 'real';
        p.innerHTML = `<h3>Beziehung bearbeiten</h3><p class="small">${esc(A.name)} → ${esc(Bc.name)}</p>
          <label for="rt">Art</label><br><select id="rt">${Object.keys(TN).map(k => `<option value="${k}">${TN[k]}</option>`).join('')}</select>
          <div class="sp" style="height:10px"></div>
          <div class="row"><div><label for="rma">Multiplizität bei ${esc(A.name)}</label><br><input id="rma" value="${esc(r.ma || '')}" size="7" ${noM ? 'disabled' : ''}></div>
          <div><label for="rmb">Multiplizität bei ${esc(Bc.name)}</label><br><input id="rmb" value="${esc(r.mb || '')}" size="7" ${noM ? 'disabled' : ''}></div></div>
          <p class="small muted">${r.t === 'agg' || r.t === 'comp' ? `Die Raute sitzt bei ${esc(A.name)} (Ganzes).` : r.t === 'gen' ? `Das Dreieck zeigt auf ${esc(Bc.name)} (Oberklasse).` : r.t === 'real' ? `Das Dreieck zeigt auf ${esc(Bc.name)} (Interface).` : 'Beispiele: 1, 0..1, *, 1..*, 2..5'}</p>
          <div class="row"><button id="rsw">Richtung tauschen</button><button class="ghost" id="rdel">Beziehung löschen</button></div>`;
        $('#rt', p).value = r.t;
        $('#rt', p).onchange = e => { r.t = e.target.value; if (r.t === 'gen' || r.t === 'real') { r.ma = r.mb = ''; } persist(); draw(); editPanel(); };
        const um = () => { r.ma = $('#rma', p).value.trim(); r.mb = $('#rmb', p).value.trim(); persist(); draw(); };
        $('#rma', p).oninput = um; $('#rmb', p).oninput = um;
        $('#rsw', p).onclick = () => { [r.a, r.b] = [r.b, r.a]; [r.ma, r.mb] = [r.mb, r.ma]; persist(); draw(); editPanel(); };
        $('#rdel', p).onclick = delSel;
      } else {
        p.innerHTML = `<h3>Bearbeiten</h3><p class="muted small">Klicke auf eine Klasse oder Beziehung.</p><p class="small"><b>Legende:</b> Linie = Assoziation · ◇ Aggregation · ◆ Komposition · ▷ durchgezogen = Vererbung · ▷ gestrichelt = Realisierung.</p>`;
      }
    }

    // Zeigerinteraktion
    const cv = $('#pcv', el);
    let drag = null;
    const pt = e => { const s = $('svg', cv), m = s.getScreenCTM().inverse(), p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m); };
    cv.addEventListener('pointerdown', e => {
      const g = e.target.closest('.u-cls'), rl = e.target.closest('.u-rel');
      if (g) {
        const id = g.dataset.id;
        if (mode === 'rel') {
          if (!relFrom) { relFrom = id; draw(); hint(); return; }
          if (relFrom !== id) {
            const t = $('#prt', el).value;
            M.rels.push({ id: nid('r'), a: relFrom, b: id, t, ma: t === 'gen' || t === 'real' ? '' : (t === 'comp' ? '1' : '1'), mb: t === 'gen' || t === 'real' ? '' : '*' });
            selRel = M.rels[M.rels.length - 1].id; sel = null; relFrom = null; mode = 'select'; persist(); draw(); editPanel(); hint();
          }
          return;
        }
        sel = id; selRel = null;
        const c = M.classes.find(x => x.id === id), p = pt(e);
        drag = { c, dx: p.x - c.x, dy: p.y - c.y, moved: false };
        cv.setPointerCapture(e.pointerId);
        draw(); editPanel();
      } else if (rl && mode === 'select') { selRel = rl.dataset.rel; sel = null; draw(); editPanel(); }
      else if (mode === 'select') { sel = selRel = null; draw(); editPanel(); }
    });
    cv.addEventListener('pointermove', e => {
      if (!drag) return;
      const p = pt(e);
      drag.c.x = Math.max(0, Math.min(1250, Math.round(p.x - drag.dx))); drag.c.y = Math.max(0, Math.min(820, Math.round(p.y - drag.dy)));
      drag.moved = true; draw();
    });
    const end = () => { if (drag && drag.moved) persist(); drag = null; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

    function showCheck() {
      const f = check(M), t = TASKS.find(x => x.id === task);
      const tf = t.classes.length ? compare(M, t) : [];
      const all = [...tf, ...f];
      const errs = all.filter(x => x.l === 'e').length;
      $('#pres', el).innerHTML = (all.length ? '' : '<div class="find o">Keine Fehler gefunden – das Diagramm erfüllt alle geprüften Regeln' + (t.classes.length ? ' und entspricht der Musterlösung.' : '.') + '</div>') +
        (errs === 0 && all.length ? '<div class="find o">Keine harten Fehler – nur Hinweise.</div>' : '') +
        all.map(x => `<div class="find ${x.l}"><b>${x.l === 'e' ? 'Fehler' : 'Hinweis'}:</b> ${x.m}</div>`).join('') +
        (t.classes.length ? `<details class="merm"><summary>Musterlösung anzeigen</summary>${App.diagram(solutionModel(t))}</details>` : '');
    }
    draw(); editPanel(); hint();
  };

  /* ---------- Regelprüfung (Vorlesung 04) ---------- */
  function memberName(m) { let s = String(m).trim(); if (s.startsWith('_') && s.endsWith('_')) s = s.slice(1, -1); const vis = /^[+\-#~]/.test(s) ? s[0] : null; s = s.replace(/^[+\-#~]\s*/, ''); return { vis, name: s.split(/[:(\s]/)[0], raw: s }; }
  function check(m) {
    const out = [], E = (x) => out.push({ l: 'e', m: x }), W = (x) => out.push({ l: 'w', m: x });
    const byId = {}; m.classes.forEach(c => byId[c.id] = c);
    const names = {};
    if (!m.classes.length) { W('Die Zeichenfläche ist leer.'); return out; }
    m.classes.forEach(c => {
      const n = c.name || '';
      if (!n) E('Eine Klasse hat keinen Namen.');
      else {
        if (names[norm(n)]) E(`Der Klassenname „${esc(n)}“ kommt doppelt vor – Namen müssen eindeutig sein.`);
        names[norm(n)] = 1;
        if (/^[a-zäöü]/.test(n)) W(`„${esc(n)}“: Klassennamen beginnen mit Großbuchstaben (Nomen).`);
        if (/\s/.test(n)) W(`„${esc(n)}“: Keine Leerzeichen im Klassennamen – CamelCase verwenden.`);
      }
      (c.attrs || []).forEach(a => {
        const p = memberName(a), st = String(a).trim().startsWith('_');
        if (!p.vis) W(`${esc(n)}: Attribut „${esc(p.raw)}“ hat keine Sichtbarkeit (+, -, #, ~).`);
        if (/^[A-ZÄÖÜ]/.test(p.name)) W(`${esc(n)}: Attribut „${esc(p.name)}“ sollte klein beginnen (camelCase).`);
        if (c.kind === 'interface' && p.vis === '-') E(`Interface ${esc(n)}: private Attribute sind nicht erlaubt.`);
        else if (c.kind === 'interface' && !st) W(`Interface ${esc(n)}: Laut Vorlesung hat ein Interface nur statische, nicht-private Attribute (unterstrichen, z. B. <code>_+ MAX: int_</code>).`);
      });
      (c.ops || []).forEach(o => {
        const p = memberName(o);
        if (!p.vis) W(`${esc(n)}: Operation „${esc(p.raw)}“ hat keine Sichtbarkeit.`);
        if (/^[A-ZÄÖÜ]/.test(p.name)) W(`${esc(n)}: Operation „${esc(p.name)}“ sollte mit kleinem Verb beginnen.`);
        if (!/\(/.test(o)) W(`${esc(n)}: „${esc(p.raw)}“ sieht nicht wie eine Operation aus – Klammern () fehlen.`);
        if (c.kind === 'interface' && p.vis === '-') E(`Interface ${esc(n)}: private Operationen sind nicht erlaubt.`);
        if (/\{abstract\}/.test(o) && c.kind === 'class') E(`${esc(n)}: Abstrakte Operation in einer nicht-abstrakten Klasse – abstrakte Operationen leben nur in abstrakten Klassen.`);
      });
    });
    const parentOf = {}, compPart = {}, seen = {};
    m.rels.forEach(r => {
      const A = byId[r.a], Bc = byId[r.b]; if (!A || !Bc) return;
      const nm = `${esc(A.name)} – ${esc(Bc.name)}`;
      const key = [r.a, r.b].sort().join('|'); if (seen[key]) W(`Zwischen ${nm} gibt es mehrere Beziehungen – ist das beabsichtigt?`); seen[key] = 1;
      if (r.t === 'gen' || r.t === 'real') {
        if (r.ma || r.mb) W(`${nm}: ${r.t === 'gen' ? 'Vererbung' : 'Realisierung'} hat keine Multiplizitäten.`);
        if (r.t === 'gen' && (A.kind === 'interface' || Bc.kind === 'interface')) E(`${nm}: Ein Interface steht nicht in einer Generalisierung – eine Klasse <b>realisiert</b> ein Interface (gestrichelte Linie).`);
        if (r.t === 'real' && Bc.kind !== 'interface') E(`${nm}: Realisierung zeigt immer auf ein Interface. ${esc(Bc.name)} ist kein Interface – meinst du Vererbung?`);
        if (r.t === 'real' && A.kind === 'interface') E(`${nm}: Ein Interface kann kein anderes Interface realisieren (Vorlesungsdefinition).`);
        if (r.t === 'gen') (parentOf[r.a] = parentOf[r.a] || []).push(r.b);
      } else {
        [['ma', A], ['mb', Bc]].forEach(([k, C]) => {
          const v = r[k];
          if (!v) W(`${nm}: Multiplizität bei ${esc(C.name)} fehlt (ohne Angabe gilt laut Folie *).`);
          else if (!U.parseMult(v)) E(`${nm}: „${esc(v)}“ ist keine gültige Multiplizität. Form: <code>n</code>, <code>n..m</code> mit n ≤ m oder <code>n..*</code>.`);
        });
        if (r.t === 'comp') {
          (compPart[r.b] = compPart[r.b] || []).push(A.name);
          const p = U.parseMult(r.ma);
          if (p && p.hi > 1) E(`${nm}: Bei einer Komposition gehört ein Teil exklusiv zu einem Ganzen – am Ganzen (${esc(A.name)}) darf nur <code>1</code> oder <code>0..1</code> stehen, nicht <code>${esc(r.ma)}</code>.`);
        }
        if ((r.t === 'agg' || r.t === 'comp') && Bc.kind === 'interface') W(`${nm}: Ein Interface als Teil eines Ganzen ist ungewöhnlich.`);
      }
    });
    Object.keys(compPart).forEach(id => { if (compPart[id].length > 1) E(`${esc(byId[id].name)} ist Teil mehrerer Kompositionen (${compPart[id].map(esc).join(', ')}). Regel: Jede Klasse ist nur Teil höchstens einer Komposition.`); });
    // Zyklen in Vererbung
    const visit = (id, path) => { if (path.includes(id)) return path.concat(id); for (const p of parentOf[id] || []) { const c = visit(p, path.concat(id)); if (c) return c; } return null; };
    for (const id of Object.keys(parentOf)) { const c = visit(id, []); if (c) { E(`Zyklus in der Vererbung: ${c.map(x => esc(byId[x].name)).join(' → ')}. Vererbung darf keine Kreise bilden.`); break; } }
    m.classes.forEach(c => { if (m.classes.length > 1 && !m.rels.some(r => r.a === c.id || r.b === c.id)) W(`${esc(c.name)} ist mit nichts verbunden.`); });
    return out;
  }

  function compare(m, t) {
    const out = [], E = x => out.push({ l: 'e', m: x }), W = x => out.push({ l: 'w', m: x });
    const byN = {}; m.classes.forEach(c => byN[norm(c.name)] = c);
    t.classes.forEach(([n, k]) => {
      const c = byN[norm(n)];
      if (!c) E(`Klasse <b>${esc(n)}</b> fehlt.`);
      else if ((k || 'class') !== (c.kind || 'class')) E(`${esc(n)} sollte ${k === 'interface' ? 'ein Interface (Stereotyp «interface})' : k === 'abstract' ? 'abstrakt sein (kursiv / {abstract})' : 'eine normale Klasse sein'}.`);
    });
    const solN = new Set(t.classes.map(c => norm(c[0])));
    m.classes.forEach(c => { if (!solN.has(norm(c.name))) W(`Klasse „${esc(c.name)}“ kommt in der Aufgabe nicht vor.`); });
    const nameOf = id => { const c = m.classes.find(x => x.id === id); return c ? norm(c.name) : ''; };
    const used = new Set();
    t.rels.forEach(([a, b, ty, ma, mb]) => {
      const A = norm(a), Bn = norm(b);
      const r = m.rels.find(x => (nameOf(x.a) === A && nameOf(x.b) === Bn) || (nameOf(x.a) === Bn && nameOf(x.b) === A));
      const label = `${esc(a)} – ${esc(b)}`;
      if (!r) { if (byN[A] && byN[Bn]) E(`Beziehung ${label} fehlt (erwartet: ${TN[ty]}).`); return; }
      used.add(r.id);
      if (r.t !== ty) {
        const why = { agg: 'Das Teil kann unabhängig existieren → Aggregation.', comp: 'Das Teil lebt und stirbt mit dem Ganzen → Komposition.', gen: '„ist ein“ → Vererbung.', real: 'Eine Klasse implementiert ein Interface → Realisierung.', assoc: 'Gleichrangige Partner („kennt“) → Assoziation.' }[ty];
        E(`${label}: ${TN[r.t]} gezeichnet, erwartet ist <b>${TN[ty]}</b>. ${why}`); return;
      }
      const forward = nameOf(r.a) === A;
      if ((ty === 'agg' || ty === 'comp') && !forward) E(`${label}: Die Raute gehört an das Ganze (${esc(a)}), nicht an ${esc(b)}. Nutze „Richtung tauschen“.`);
      if ((ty === 'gen' || ty === 'real') && !forward) E(`${label}: Das Dreieck muss auf ${esc(b)} zeigen (${ty === 'gen' ? 'Oberklasse' : 'Interface'}).`);
      if (ty !== 'gen' && ty !== 'real') {
        const atA = forward ? r.ma : r.mb, atB = forward ? r.mb : r.ma;
        if (U.normMult(atA) !== U.normMult(ma)) E(`${label}: Am Ende bei <b>${esc(a)}</b> steht <code>${esc(atA || '–')}</code>, erwartet <code>${esc(ma)}</code>. Lies: „Zu einem ${esc(b)} gehören … ${esc(a)}“.`);
        if (U.normMult(atB) !== U.normMult(mb)) E(`${label}: Am Ende bei <b>${esc(b)}</b> steht <code>${esc(atB || '–')}</code>, erwartet <code>${esc(mb)}</code>. Lies: „Zu einem ${esc(a)} gehören … ${esc(b)}“.`);
      }
    });
    m.rels.forEach(r => { if (!used.has(r.id)) { const A = m.classes.find(x => x.id === r.a), Bc = m.classes.find(x => x.id === r.b); if (A && Bc) W(`Beziehung ${esc(A.name)} – ${esc(Bc.name)} ist in der Musterlösung nicht vorgesehen.`); } });
    return out;
  }
  function solutionModel(t) {
    const classes = t.classes.map(([n, k], i) => ({ id: 'c' + i, name: n, kind: k || 'class', x: 20 + (i % 3) * 230, y: 20 + Math.floor(i / 3) * 150 }));
    const id = n => classes.find(c => c.name === n).id;
    return { classes, rels: t.rels.map(([a, b, ty, ma, mb]) => ({ a: id(a), b: id(b), t: ty, ma: ma || '', mb: mb || '' })) };
  }
  App.pgCheck = check;
})();
