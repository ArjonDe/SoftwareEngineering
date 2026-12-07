/* App: Router, gemeinsame Bausteine, Ansichten */
(function () {
  const D = window.DATA, U = window.UML, B = window.BANK, S = window.Store, esc = U.esc;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const views = {};
  const App = { views, $, $$ };
  window.App = App;

  /* ---------- Bausteine ---------- */
  App.diagram = function (model, opt) {
    opt = opt || {};
    const m = JSON.parse(JSON.stringify(model));
    return `<div class="sheet">${U.svg(m, opt)}</div>` + (opt.noMerm ? '' :
      `<details class="merm"${opt.openMerm ? ' open' : ''}><summary>Mermaid-Code anzeigen</summary><pre><code>${esc(U.mermaid(m))}</code></pre><div class="row" style="margin-top:6px"><button class="ghost small" data-copy>Code kopieren</button></div></details>`);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const pre = b.closest('details, .card, div').querySelector('pre');
    if (!pre) return;
    navigator.clipboard && navigator.clipboard.writeText(pre.textContent).then(() => { b.textContent = 'Kopiert'; setTimeout(() => b.textContent = 'Code kopieren', 1400); }, () => { b.textContent = 'Kopieren nicht erlaubt – bitte markieren'; });
  });

  App.question = function (el, q, opt) {
    opt = opt || {};
    const keys = 'ABCD';
    el.innerHTML = `<div class="qbox">
      ${opt.head || ''}
      <div class="qtext">${q.q}</div>
      ${q.diag ? App.diagram(q.diag) : ''}${q.svg ? `<div class="sheet">${typeof q.svg === 'function' ? q.svg() : q.svg}</div>` : ''}
      <div class="opts" role="group">${q.opts.map((o, i) => `<button class="opt" data-i="${i}"><span class="k">${keys[i]}</span><span>${o}</span></button>`).join('')}</div>
      <div class="fbx"></div></div>`;
    let done = false;
    const pick = i => {
      if (done) return; done = true;
      const ok = i === q.a;
      $$('.opt', el).forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
      if (!opt.noStore) S.answer(q.id, ok);
      $('.fbx', el).innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Richtig.' : 'Leider falsch.'}</b> ${q.ex || ''}</div>` +
        (opt.next ? `<div class="row" style="margin-top:12px"><button class="pri" data-next>${opt.nextLabel || 'Nächste Frage'}</button></div>` : '');
      const nb = $('[data-next]', el); if (nb) { nb.onclick = opt.next; nb.focus(); }
      opt.onDone && opt.onDone(ok);
    };
    $$('.opt', el).forEach(b => b.onclick = () => pick(+b.dataset.i));
    el._key = e => {
      if (e.target.matches('input,textarea,select')) return;
      const k = e.key.toUpperCase(), i = keys.indexOf(k) >= 0 ? keys.indexOf(k) : '1234'.indexOf(e.key);
      if (i >= 0 && i < q.opts.length && !done) pick(i);
      else if (e.key === 'Enter' && done && opt.next) opt.next();
    };
    App.keyHandler = el._key;
  };
  document.addEventListener('keydown', e => App.keyHandler && App.keyHandler(e));

  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  function catStats(cat) {
    const qs = cat ? (B.byCat[cat] || []) : B.all;
    let seen = 0, ok = 0, att = 0, cor = 0;
    qs.forEach(q => { const e = S.s.q[q.id]; if (e) { seen++; if (e.l) ok++; att += e.r + e.f; cor += e.r; } });
    return { n: qs.length, seen, ok, att, cor };
  }
  App.catStats = catStats;
  function fmtDate(t) { const d = new Date(t); return d.toLocaleDateString('de-DE') + ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); }

  /* ---------- Übersicht ---------- */
  const HERO = {
    classes: [
      { id: 'v', name: 'Vogel', x: 20, y: 20 }, { id: 'f', name: 'Futter', x: 300, y: 20 },
      { id: 'bi', name: 'Bibliothek', x: 20, y: 110 }, { id: 'bu', name: 'Buch', x: 300, y: 110 },
      { id: 'ba', name: 'Bank', x: 20, y: 200 }, { id: 'bk', name: 'Bankkonto', x: 300, y: 200 },
      { id: 'pe', name: 'Person', kind: 'abstract', x: 160, y: 300 }, { id: 'st', name: 'Student', x: 20, y: 420 },
      { id: 'no', name: 'NamedObject', kind: 'interface', ops: ['+ getName(): String'], x: 300, y: 410 }
    ],
    rels: [
      { a: 'v', b: 'f', t: 'assoc', ma: '*', mb: '*', label: 'frisst' },
      { a: 'bi', b: 'bu', t: 'agg', ma: '0..1', mb: '*' },
      { a: 'ba', b: 'bk', t: 'comp', ma: '1', mb: '0..*' },
      { a: 'st', b: 'pe', t: 'gen' }, { a: 'pe', b: 'no', t: 'real' }
    ]
  };
  views.start = el => {
    const t = catStats(), last = S.s.exams.slice(-1)[0];
    const cats = Object.keys(B.CATS);
    el.innerHTML = `
      <div class="grid2">
        <div>
          <h1>Software Engineering verstehen, nicht auswendig lernen.</h1>
          <p class="lead">Alle Themen aus Vorlesung 01–04, den Moodle-Quizzen SE02–SE04, deinen Mitschriften und euren OBD2-Artefakten: Grundlagen, Prozesse, Requirements Engineering, Use Cases und User Stories, UML-Klassen-, Aktivitäts-, Zustands-, Sequenz- und Komponentendiagramme, Architektur und GitLab – mit ${B.all.length} Fragen, Simulatoren und Trainern.</p>
          ${App.diagram(HERO, { alt: 'Die fünf Beziehungsarten aus der Mitschrift vom 01.12.' })}
          <p class="small muted">Die fünf Beziehungen aus deiner Mitschrift vom 01.12.: Assoziation „kennt“, Aggregation „ist Teil von“, Komposition „exklusives Teil von“, Vererbung „ist ein“, Realisierung „implementiert“.</p>
        </div>
        <div>
          <div class="card">
            <div class="row" style="justify-content:space-between"><h3>Dein Lernstand</h3><span class="pill">${S.mode === 'konto' ? 'im Konto gespeichert' : 'in diesem Browser'}</span></div>
            <div class="row" style="gap:28px;margin:8px 0 14px">
              <div><div class="big">${t.seen}</div><div class="small muted">von ${t.n} Fragen bearbeitet</div></div>
              <div><div class="big">${pct(t.cor, t.att)}%</div><div class="small muted">Trefferquote</div></div>
              <div><div class="big">${last ? pct(last.s, last.n) + '%' : '–'}</div><div class="small muted">letzte Prüfung</div></div>
            </div>
            ${cats.map(c => { const s = catStats(c); return `<div class="stat"><span>${B.CATS[c]}</span><span class="small muted">${s.ok}/${s.n} sicher</span><div class="meter"><i style="width:${pct(s.ok, s.n)}%"></i></div></div>`; }).join('')}
            <div class="sp"></div>
            <div class="row"><a class="btn pri" style="background:var(--teal);color:var(--onteal);text-decoration:none;border-radius:8px;padding:11px 16px;font-weight:600" href="#quiz">Weiterlernen</a><a href="#pruefung">Prüfung simulieren</a></div>
          </div>
        </div>
      </div>
      <hr>
      <h2>Module</h2>
      <div class="grid3">
        ${[
          ['#vorbereitung', 'Klausurvorbereitung', 'Alle Klausurthemen mit Lernzielen, Kernwissen, Fallen, Musteraufgaben, Moodle-Originalfragen und Checkliste.'],
          ['#exact', 'Klausur Exact', 'Probeklausur unter Prüfungsbedingungen: 90 Minuten, 100 Punkte, drei Varianten, mit Bewertungsschema.'],
          ['#karte', 'Wissenslandkarte', 'Alle Themen, Definitionen und Zusammenhänge der Vorlesungen als klickbare Karte.'],
          ['#grundlagen', 'Grundlagen (V01)', 'Software, Software Engineering nach Bauer 1968, Fehlschläge, Lebenszyklus.'],
          ['#prozesse', 'Prozesse (V02)', 'Wasserfall, V-Modell, iterativ vs. inkrementell, Agiles Manifest, 12 Prinzipien, Scrum, XP-Praktiken.'],
          ['#re', 'Requirements Engineering (V03)', 'Anforderungsarten, Lasten-/Pflichtenheft, Stakeholder-Matrix, Erhebung, Dokumentation, Validierung.'],
          ['#stories', 'Use Cases & User Stories (V03)', 'Use-Case-Diagramm, include/extend, Cockburn-Template, INVEST, Story-Check.'],
          ['#verhalten', 'Verhaltensdiagramme (V04)', 'Token-Simulator, Automaten-Tester für Ereignisfolgen, Sequenzdiagramm-Fehlerfinder.'],
          ['#architektur', 'Komponenten & Architektur (V04)', 'Stachowiak, 14 UML-Typen, Komponentendiagramm, Kopplung/Kohäsion, Patterns.'],
          ['#multi', 'Multiplizitäten', '0..1 bis 4..7: Definition, Diagramm, Beispiele, Gegenbeispiele, Klausurhinweise, Live-Explorer.'],
          ['#trainer', 'Multiplizitäten-Trainer', 'Fünf Aufgabentypen inkl. Drag & Drop und Diagramm vervollständigen.'],
          ['#ak', 'Aggregation vs. Komposition', 'Auto → Motor, Bibliothek → Buch, Haus → Räume … mit Begründung.'],
          ['#quiz', 'Quiz-System', `${B.all.length} Fragen in ${cats.length} Kategorien, Wiederholung falscher Antworten.`],
          ['#playground', 'UML-Playground', 'Klassen und Beziehungen selbst zeichnen – mit automatischer Korrektur und Mermaid-Export.'],
          ['#pruefung', 'Prüfungsmodus', 'Zufällige Diagramme, Zeitmessung, gespeicherte Ergebnisse.'],
          ['#git', 'GitLab-Simulator', 'clone, fetch, pull, push, branch, checkout, merge, stash als Animation.']
        ].map(([h, t2, d]) => `<a class="card" href="${h}" style="text-decoration:none;color:inherit"><h3>${t2}</h3><p class="small muted" style="margin:0">${d}</p></a>`).join('')}
      </div>
      <hr>
      ${App.backupHTML()}`;
    App.bindBackup(el);
  };

  App.backupHTML = () => `<div class="card"><h3>Lernstand sichern</h3>
    <p class="small">${S.mode === 'konto' ? 'Dein Lernstand wird automatisch in deinem Claude-Konto gespeichert und beim nächsten Öffnen exakt wiederhergestellt – auch auf anderen Geräten.' : 'Dein Lernstand wird in diesem Browser gespeichert. Ist die Seite in Claude geöffnet und du angemeldet, wird er zusätzlich in deinem Konto gesichert.'} Zusätzlich kannst du ihn als Text sichern und wieder einlesen.</p>
    <div class="row"><button data-exp>Lernstand als Text anzeigen</button><label class="btn" style="display:inline-flex;align-items:center;cursor:pointer">Datei einlesen<input type="file" accept=".json,.txt,application/json" data-imp hidden></label><button class="ghost" data-reset>Alles zurücksetzen</button></div>
    <div data-expout></div></div>`;
  App.bindBackup = el => {
    $('[data-exp]', el).onclick = () => {
      $('[data-expout]', el).innerHTML = `<p class="small muted" style="margin-top:10px">Kopiere den Text und speichere ihn z. B. als <code>lernstand.json</code>. Zum Wiederherstellen Datei einlesen oder Text unten einfügen.</p><pre><code>${esc(S.exportJSON())}</code></pre><div class="row" style="margin-top:8px"><button data-copy>Code kopieren</button></div>
      <textarea placeholder="Gesicherten Lernstand hier einfügen …" data-paste style="margin-top:10px"></textarea><div class="row"><button data-load>Eingefügten Lernstand laden</button></div>`;
      $('[data-load]', el).onclick = () => { try { S.importJSON($('[data-paste]', el).value); render(); } catch (e) { $('[data-paste]', el).value = 'Fehler: ' + e.message; } };
    };
    $('[data-imp]', el).onchange = ev => { const f = ev.target.files[0]; if (!f) return; f.text().then(t => { try { S.importJSON(t); render(); } catch (e) { alertBox(el, e.message); } }); };
    let armed = false;
    $('[data-reset]', el).onclick = ev => { if (!armed) { armed = true; ev.target.textContent = 'Wirklich alles löschen? Nochmal klicken'; return; } S.reset(); render(); };
  };
  function alertBox(el, msg) { const d = document.createElement('div'); d.className = 'fb bad'; d.textContent = msg; el.prepend(d); }

  /* ---------- Wissenslandkarte ---------- */
  views.karte = el => {
    const M = D.MAP;
    el.innerHTML = `<h1>Wissenslandkarte</h1>
      <p class="lead">Aus Vorlesung 01–04, den Moodle-Quizzen SE02–SE04, deinen Mitschriften (10.11., 24.11., 01.12.) und den Team-Artefakten zum OBD2-Scanner. Klicke auf ein Thema.</p>
      <div class="grid2"><div class="sheet map" id="map"><svg aria-hidden="true">${M.edges.map(([a, b]) => { const A = M.nodes.find(n => n.id === a), Bn = M.nodes.find(n => n.id === b); return `<line x1="${A.x}%" y1="${A.y}%" x2="${Bn.x}%" y2="${Bn.y}%" stroke="var(--rule)" stroke-width="2"/>`; }).join('')}</svg>
        ${M.nodes.map(n => `<button class="node" data-g="${n.g}" data-id="${n.id}" style="left:${n.x}%;top:${n.y}%">${esc(n.t)}</button>`).join('')}</div>
      <div class="card" id="mapd"><h3>Thema wählen</h3><p class="muted">Jeder Knoten zeigt Definition, Kernaussagen und den passenden Übungsbereich.</p></div></div>
      <hr>
      <h2>Regeln statt Formeln</h2>
      <p>Software Engineering hat keine Rechenformeln. Klausurrelevant sind diese Notations- und Auswerteregeln:</p>
      <div class="scroll"><table class="stack"><thead><tr><th>Regel</th><th>Inhalt</th><th>Quelle</th></tr></thead><tbody>
        <tr><td>Multiplizität lesen</td><td>Die Zahl am <b>fernen</b> Ende gibt an, mit wie vielen Objekten der fernen Klasse <b>ein</b> Objekt der nahen Klasse verbunden ist. <code>min..max</code>, <code>*</code> = 0..*, <code>1</code> = 1..1.</td><td>V04, Klassendiagramm</td></tr>
        <tr><td>Komposition</td><td>Gefüllte Raute am Ganzen, gleiche Lebensdauer, jede Klasse ist Teil höchstens einer Komposition, am Ganzen steht 1 oder 0..1.</td><td>V04, Mitschrift 01.12.</td></tr>
        <tr><td>Token-Semantik</td><td>Start: 1 Token · Aktion: 1 → 1 · Branch: Token auf wahren Guard · Merge: jedes Token weiter · Fork: Token auf alle Ausgänge · Join: wartet auf alle Eingänge · Ende: verbraucht alles.</td><td>V04, Aktivitätsdiagramm</td></tr>
        <tr><td>Ereignisfolge akzeptiert</td><td>Endzustand erreicht <b>und</b> Folge leer. Sonst nicht akzeptiert (leer ohne Ende · Ende mit Rest · kein passender Übergang).</td><td>V04, Zustandsdiagramm</td></tr>
        <tr><td>Transition</td><td><code>ereignis [guard] / aktion</code> (Mealy) · im Zustand <code>entry / do / exit</code> (Moore)</td><td>V04</td></tr>
        <tr><td>User Story</td><td>„Als [Rolle] möchte ich [Funktion], um [Nutzen]“ + Akzeptanzkriterien · INVEST</td><td>V03, Quiz SE03</td></tr>
        <tr><td>Prozess / Plan</td><td>Prozess = Rolle + Aktivität + Artefakt · Plan = Prozess + Zeit + Geld</td><td>V02</td></tr>
        <tr><td>include / extend</td><td>include: Basis → Inkludierter, immer · extend: Erweiterung → Basis, vielleicht</td><td>V03</td></tr>
      </tbody></table></div>
      <hr>
      <h2>Klausur-Prioritäten</h2>
      <ol><li>Klassendiagramm: Multiplizitäten lesen, Aggregation vs. Komposition, Vererbung, Interfaces, Sichtbarkeit, Java-Übersetzung.</li>
      <li>Verhaltensdiagramme: Token-Semantik, Akzeptanz von Ereignisfolgen, Regeln für Sequenzdiagramme.</li>
      <li>User Stories (Format, INVEST, Akzeptanzkriterien, DoR/DoD, Defekte) und Use Cases (include/extend, Cockburn-Template).</li>
      <li>Anforderungsarten, Lastenheft/Pflichtenheft, Stakeholder-Matrix.</li>
      <li>Prozesse: Wasserfall/V-Modell, iterativ vs. inkrementell, Agiles Manifest, Scrum-Vor- und Nachteile, XP-Praktiken.</li></ol>
      <h3>Korrekturen zu deinen Mitschriften</h3>
      <ul><li><b>01.12., „Kapitel ◁— Unterpunkte“ als Vererbung:</b> Ein Unterpunkt ist kein Kapitel, sondern Teil davon → Komposition. Besser: <i>Lehrbuch ist ein Buch</i>.</li>
      <li><b>01.12., ② Bibliothek ◆— Bibliotheksnutzer mit 1..*:</b> Ein Teil darf zu höchstens einem Ganzen gehören, und Nutzer existieren unabhängig → Assoziation.</li>
      <li><b>01.12., ③ Buch 0..10 — 0..1 Nutzer:</b> Ein Nutzer leiht 0 bis 10 Bücher; ein Buch ist von höchstens einem Nutzer ausgeliehen.</li></ul>`;
    const links = { proc: ['prozesse', 'Quiz Prozesse'], wf: ['prozesse', 'Quiz Prozesse'], agile: ['prozesse', 'Quiz Prozesse'], re: ['re', 'Quiz RE'], types: ['re', 'Quiz RE'], uc: ['stories', 'Quiz Use Cases & Stories'], us: ['stories', 'Quiz Use Cases & Stories'], uml: ['uml', 'Quiz UML'], beh: ['aktivitaet', 'Quiz Verhaltensdiagramme'], arch: ['architektur', 'Quiz Architektur'], cd: ['klassen', 'Quiz Klassendiagramm'], mult: ['multi', 'Quiz Multiplizitäten'], ak: ['agg', 'Quiz Aggregation'], se: ['grundlagen', 'Quiz Grundlagen'] };
    const extra = { mult: '#multi', ak: '#ak', git: '#git', cd: '#playground', obd: '#stories', proc: '#prozesse', wf: '#prozesse', agile: '#prozesse', re: '#re', types: '#re', uc: '#stories', us: '#stories', beh: '#verhalten', arch: '#architektur', uml: '#architektur', se: '#grundlagen' };
    $$('.node', el).forEach(b => b.onclick = () => {
      $$('.node', el).forEach(x => x.classList.toggle('on', x === b));
      const n = D.MAP.nodes.find(x => x.id === b.dataset.id), l = links[n.id];
      $('#mapd', el).innerHTML = `<h3>${esc(n.t)}</h3><p>${esc(n.d)}</p><div class="row">${l ? `<button class="pri" data-q="${l[0]}">${l[1]} üben</button>` : ''}${extra[n.id] ? `<a href="${extra[n.id]}">Zum Modul</a>` : ''}</div>
        <div class="sp"></div><label for="mn">Deine Notiz zu „${esc(n.t)}“</label><textarea id="mn">${esc(S.s.notes[n.t] || '')}</textarea>`;
      const qb = $('[data-q]', el); if (qb) qb.onclick = () => { App.quizPreset = { cat: qb.dataset.q }; location.hash = 'quiz'; };
      $('#mn', el).oninput = e => { S.s.notes[n.t] = e.target.value; S.save(); };
    });
  };

  /* ---------- Multiplizitäten ---------- */
  views.multi = el => {
    let cur = App.multiCur || '0..1';
    el.innerHTML = `<h1>Multiplizitäten</h1><p class="lead">Lies immer vom Objekt am nahen Ende zur Zahl am fernen Ende: „Ein Objekt hier ist mit <i>so vielen</i> Objekten dort verbunden.“</p>
      <div class="mtabs" id="mt">${D.MULTS.map(m => `<button data-m="${m.m}">${m.m}${S.s.multi[m.m] ? ' ✓' : ''}</button>`).join('')}</div><div class="sp"></div><div id="mc"></div>`;
    const show = m => {
      cur = m; App.multiCur = m; S.s.multi[m] = true; S.save();
      $$('#mt button', el).forEach(b => b.classList.toggle('on', b.dataset.m === m));
      const d = D.MULTS.find(x => x.m === m), p = U.parseMult(m);
      $('#mc', el).innerHTML = `<div class="grid2"><div>
          <h2><code style="font-size:inherit">${esc(m)}</code> – ${esc(d.title)}</h2>
          <h3>1. Definition</h3><p>${esc(d.def)}</p>
          <h3>2. Erklärung</h3><p>${esc(d.expl)}</p>
          <h3>3. Grafische Darstellung</h3>${App.diagram(B.two('A', 'B', 'assoc', '1', m))}
          <p class="small muted">Lesart: Jedes A ist mit ${esc(B.meaning(m).toLowerCase())} der Klasse B verbunden.</p>
          <h3>4. Reale Beispiele</h3>
          ${d.ex.map(e => `${App.diagram(B.two(e[0], e[1], 'assoc', e[2], e[3]))}<p>${esc(e[4])}</p>`).join('')}
        </div><div>
          <div class="card"><h3>Live-Explorer</h3><p class="small muted">Wie viele B hängen an einem A? Schiebe den Regler.</p>
            <input type="range" min="0" max="12" value="${Math.min(12, p.lo + 1)}" id="rng" style="width:100%" aria-label="Anzahl verbundener Objekte">
            <div class="objs" id="objs"></div><div id="verd"></div></div>
          <div class="sp"></div>
          <div class="card"><h3>5. Gegenbeispiele</h3><ul class="tight">${d.counter.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
          <div class="sp"></div>
          <div class="card"><h3>6. Klausurhinweise</h3><ul class="tight">${d.exam.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>
          <div class="sp"></div>
          <div class="card"><h3>Kurz prüfen</h3><div id="mq"></div></div>
        </div></div>`;
      const upd = () => {
        const k = +$('#rng', el).value, ok = B.allowed(m, k);
        $('#objs', el).innerHTML = `<div class="obj" style="border-color:var(--teal);color:var(--teal)">A</div><span class="muted">→</span>` + Array.from({ length: k }, (_, i) => `<div class="obj">B${i + 1}</div>`).join('') || '';
        $('#verd', el).innerHTML = `<p><span class="verdict ${ok ? 'ok' : 'bad'}">${k} B: ${ok ? 'erlaubt' : 'nicht erlaubt'}</span> <span class="small muted">${esc(m)} erlaubt ${p.lo} bis ${p.hi === Infinity ? 'beliebig viele' : p.hi}</span></p>`;
      };
      $('#rng', el).oninput = upd; upd();
      const qs = (B.byCat.multi || []).filter(q => q.id.startsWith('m-def-' + m) || q.id.startsWith('m-range-' + m + '-'));
      const run = () => { const q = qs[Math.floor(Math.random() * qs.length)]; App.question($('#mq', el), q, { next: run, nextLabel: 'Noch eine' }); };
      if (qs.length) run();
    };
    $$('#mt button', el).forEach(b => b.onclick = () => show(b.dataset.m));
    show(cur);
  };

  /* ---------- Trainer ---------- */
  views.trainer = el => {
    const tabs = [[1, 'Typ 1: Bedeutung'], [2, 'Typ 2: Text → Multiplizität'], [3, 'Typ 3: Umgekehrt lesen'], [4, 'Typ 4: Drag & Drop'], [5, 'Typ 5: Diagramm vervollständigen']];
    let cur = App.trainerTab || 1;
    el.innerHTML = `<h1>Multiplizitäten-Trainer</h1><p class="lead">Fünf Aufgabentypen, jede Antwort wird gespeichert. Tastatur: A–D wählt, Enter geht weiter.</p>
      <div class="mtabs" id="tt">${tabs.map(t => `<button data-t="${t[0]}" style="font-family:inherit;font-size:15px">${t[1]}</button>`).join('')}</div>
      <p class="small muted" id="tstat"></p><div id="tc"></div>`;
    const stat = () => { const t = S.s.trainer; $('#tstat', el).textContent = `Trainer gesamt: ${t.ok} richtig, ${t.no} falsch`; };
    const show = n => {
      cur = n; App.trainerTab = n;
      $$('#tt button', el).forEach(b => b.classList.toggle('on', +b.dataset.t === n));
      stat();
      if (n === 4) return dragDrop($('#tc', el), stat);
      const qs = B.all.filter(q => q.typ === n);
      const pickQ = () => { const open = qs.filter(q => !(S.s.q[q.id] && S.s.q[q.id].l)); const pool = open.length ? open : qs; return pool[Math.floor(Math.random() * pool.length)]; };
      const run = () => App.question($('#tc', el), pickQ(), { next: run, head: `<span class="pill">${qs.length} Aufgaben dieses Typs</span>`, onDone: ok => { ok ? S.s.trainer.ok++ : S.s.trainer.no++; S.save(); stat(); } });
      run();
    };
    $$('#tt button', el).forEach(b => b.onclick = () => show(+b.dataset.t));
    show(cur);
  };
  function dragDrop(el, stat) {
    const pool = B.shuffle([...D.ASSOC, ...D.AGG, ...D.COMP], Date.now() % 100000);
    const items = [], used = new Set();
    for (const f of pool) {
      const n = U.normMult(f[3]); if (used.has(n)) continue; used.add(n); items.push(f); if (items.length === 5) break;
    }
    const chips = B.shuffle(items.map(f => f[3]), Date.now() % 977);
    el.innerHTML = `<p>Ziehe jede Multiplizität auf die passende Aussage – oder tippe erst eine Multiplizität, dann ein Feld an.</p>
      <div class="chips" id="chips">${chips.map((c, i) => `<span class="chip" draggable="true" data-c="${esc(c)}" data-i="${i}" tabindex="0">${esc(c)}</span>`).join('')}</div><div class="sp"></div>
      ${items.map((f, i) => `<div class="slot"><div>${esc(B.sentence(f[0], f[1], f[3]))}<div class="small muted">Ende bei ${esc(B.disp(f[1]))}</div></div><div class="drop" data-s="${i}" tabindex="0">?</div></div>`).join('')}
      <div class="row"><button class="pri" id="chk">Prüfen</button><button id="neu">Neue Runde</button></div><div id="ddf"></div>`;
    let sel = null;
    const assign = (slot, chip) => {
      const prev = $$('.drop', el).find(d => d.dataset.chip === chip.dataset.i);
      if (prev) { prev.textContent = '?'; delete prev.dataset.chip; }
      if (slot.dataset.chip) { const old = $(`.chip[data-i="${slot.dataset.chip}"]`, el); old && old.classList.remove('used'); }
      slot.textContent = chip.dataset.c; slot.dataset.chip = chip.dataset.i; chip.classList.add('used'); chip.classList.remove('sel'); sel = null;
      slot.classList.remove('ok', 'bad');
    };
    $$('.chip', el).forEach(c => {
      c.ondragstart = e => e.dataTransfer.setData('text/plain', c.dataset.i);
      c.onclick = c.onkeydown = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); $$('.chip', el).forEach(x => x.classList.remove('sel')); sel = c; c.classList.add('sel'); };
    });
    $$('.drop', el).forEach(d => {
      d.ondragover = e => e.preventDefault();
      d.ondrop = e => { e.preventDefault(); const c = $(`.chip[data-i="${e.dataTransfer.getData('text/plain')}"]`, el); c && assign(d, c); };
      d.onclick = d.onkeydown = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (sel) assign(d, sel); };
    });
    $('#chk', el).onclick = () => {
      let ok = 0;
      $$('.drop', el).forEach(d => { const f = items[+d.dataset.s], good = d.dataset.chip != null && U.normMult(d.textContent) === U.normMult(f[3]); d.classList.toggle('ok', good); d.classList.toggle('bad', !good); if (good) ok++; });
      S.s.trainer.ok += ok; S.s.trainer.no += items.length - ok; S.save(); stat();
      $('#ddf', el).innerHTML = `<div class="fb ${ok === items.length ? 'ok' : 'bad'}" style="margin-top:12px"><b>${ok} von ${items.length} richtig.</b> ${items.map(f => `${esc(B.disp(f[0]))}–${esc(B.disp(f[1]))}: <code>${esc(f[3])}</code>`).join(' · ')}</div>`;
    };
    $('#neu', el).onclick = () => dragDrop(el, stat);
  }

  /* ---------- Aggregation vs. Komposition ---------- */
  views.ak = el => {
    const first = [['agg', D.AGG.find(f => f[0] === 'Auto')], ['agg', D.AGG.find(f => f[0] === 'Bibliothek')], ['comp', D.COMP.find(f => f[0] === 'Haus')]];
    const rest = B.shuffle([...D.AGG.map(f => ['agg', f]), ...D.COMP.map(f => ['comp', f])].filter(x => !first.some(y => y[1] === x[1])), Date.now() % 9999);
    const deck = first.concat(rest);
    let i = 0;
    el.innerHTML = `<h1>Aggregation vs. Komposition</h1><p class="lead">Leitfrage: <b>Überlebt das Teil, wenn das Ganze gelöscht wird?</b> Ja → Aggregation (leere Raute). Nein, und es gehört exklusiv zu genau einem Ganzen → Komposition (gefüllte Raute).</p>
      <div class="grid2"><div id="akc"></div><div>
        <div class="card"><h3>Gegenüberstellung</h3><div class="scroll"><table><thead><tr><th></th><th>Aggregation</th><th>Komposition</th></tr></thead><tbody>
          <tr><td>Bedeutung</td><td>„ist Teil von“</td><td>„exklusives Teil von“</td></tr>
          <tr><td>Symbol</td><td>leere Raute ◇ am Ganzen</td><td>gefüllte Raute ◆ am Ganzen</td></tr>
          <tr><td>Lebensdauer</td><td>unabhängig</td><td>gemeinsam (coincident lifetime)</td></tr>
          <tr><td>Teil in mehreren Ganzen?</td><td>möglich</td><td>nein – am Ganzen 1 oder 0..1</td></tr>
          <tr><td>Mermaid</td><td><code>A o-- B</code></td><td><code>A *-- B</code></td></tr>
          <tr><td>Java-Idee</td><td>Teil wird von außen übergeben</td><td>Ganzes erzeugt Teil selbst (<code>new</code>)</td></tr>
        </tbody></table></div></div><div class="sp"></div>
        <div class="card"><h3>Grenzfälle mit Begründung</h3><ul class="tight">
          <li><b>Auto → Motor:</b> meist Aggregation, weil der Motor ausgebaut und weiterverwendet werden kann. Steht in der Aufgabe „wird mit dem Auto verschrottet“, ist Komposition richtig. In der Klausur zählt die Begründung.</li>
          <li><b>Buch → Blatt</b> (Mitschrift 01.12. als Aggregation): vertretbar, wenn Blätter entnommen werden können; Buch → Kapitel ist dagegen Komposition.</li>
          <li><b>Raum → Wand</b> (Vorlesung): Eine Wand trennt zwei Räume, gehört also nicht exklusiv zu einem → Aggregation.</li>
        </ul></div><div class="sp"></div><div class="card"><p class="big" id="aks">0</p><p class="small muted">richtige Entscheidungen insgesamt (${S.s.ak.no} falsch)</p></div></div></div>`;
    const sc = () => { $('#aks', el).textContent = S.s.ak.ok; };
    sc();
    const card = () => {
      const [t, f] = deck[i % deck.length], [A, Bn, ma, mb, why] = f;
      const c = $('#akc', el);
      c.innerHTML = `<div class="card"><span class="pill">Aufgabe ${i + 1} von ${deck.length}</span><h2 style="margin-top:10px">${esc(B.disp(A))} → ${esc(B.disp(Bn))}</h2><p>Aggregation oder Komposition?</p>
        <div class="row"><button class="pri" data-v="agg">Aggregation ◇</button><button class="pri" data-v="comp">Komposition ◆</button></div><div id="akr"></div></div>`;
      $$('[data-v]', c).forEach(b => b.onclick = () => {
        const ok = b.dataset.v === t;
        ok ? S.s.ak.ok++ : S.s.ak.no++; S.answer(`${t === 'agg' ? 'agg' : 'komp'}-${A}-${Bn}-typ`, ok); sc();
        $$('[data-v]', c).forEach(x => x.disabled = true);
        $('#akr', c).innerHTML = `<div class="sp"></div><div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Richtig' : 'Falsch'} – ${t === 'agg' ? 'Aggregation' : 'Komposition'}.</b> ${esc(why)}</div><div class="sp"></div>${App.diagram(B.two(A, Bn, t, ma, mb), { openMerm: true })}<div class="row" style="margin-top:10px"><button class="pri" id="akn">Weiter</button></div>`;
        $('#akn', c).onclick = () => { i++; card(); }; $('#akn', c).focus();
      });
      App.keyHandler = e => { if (e.key === 'a' || e.key === 'A') $('[data-v=agg]', c).click(); if (e.key === 'k' || e.key === 'K') $('[data-v=comp]', c).click(); if (e.key === 'Enter' && $('#akn', c)) $('#akn', c).click(); };
    };
    card();
  };

  /* ---------- Quiz ---------- */
  views.quiz = el => {
    const pre = App.quizPreset || {}; App.quizPreset = null;
    const cats = Object.keys(B.CATS);
    el.innerHTML = `<h1>Quiz-System</h1><p class="lead">${B.all.length} Fragen, erzeugt aus den Vorlesungsinhalten. Falsch beantwortete Fragen landen automatisch in deiner Wiederholungsliste.</p>
      <div class="card"><div class="row">
        <div><label for="qc">Kategorie</label><br><select id="qc"><option value="">Alle Kategorien (${B.all.length})</option>${cats.map(c => `<option value="${c}">${B.CATS[c]} (${B.byCat[c].length})</option>`).join('')}</select></div>
        <div><label for="qm">Auswahl</label><br><select id="qm"><option value="mix">Gemischt, Schwächen zuerst</option><option value="new">Nur unbearbeitete</option><option value="wrong">Nur zuletzt falsche</option><option value="all">Alle zufällig</option></select></div>
        <div><label for="qn">Anzahl</label><br><select id="qn"><option>10</option><option selected>20</option><option>50</option><option value="9999">alle</option></select></div>
        <div style="align-self:flex-end"><button class="pri" id="qs">Quiz starten</button></div></div>
        <p class="small muted" id="qinfo"></p></div><div class="sp"></div><div id="qa"></div>
      <hr><h2>Fragen je Kategorie</h2><div class="grid3">${cats.map(c => { const s = catStats(c); return `<div class="card"><h3>${B.CATS[c]}</h3><div class="meter"><i style="width:${pct(s.ok, s.n)}%"></i></div><p class="small muted" style="margin-top:6px">${s.n} Fragen · ${s.seen} bearbeitet · ${s.ok} zuletzt richtig</p></div>`; }).join('')}</div>`;
    if (pre.cat) $('#qc', el).value = pre.cat;
    if (pre.mode) $('#qm', el).value = pre.mode;
    const info = () => { const c = $('#qc', el).value, s = catStats(c || null); $('#qinfo', el).textContent = `${s.n} Fragen · ${s.seen} bearbeitet · Trefferquote ${pct(s.cor, s.att)} %`; };
    $('#qc', el).onchange = info; info();
    $('#qs', el).onclick = () => {
      const c = $('#qc', el).value, m = $('#qm', el).value, n = +$('#qn', el).value;
      let qs = c ? B.byCat[c].slice() : B.all.slice();
      if (m === 'new') qs = qs.filter(q => !S.s.q[q.id]);
      if (m === 'wrong') qs = qs.filter(q => S.s.q[q.id] && !S.s.q[q.id].l);
      qs = B.shuffle(qs, Date.now() % 1e6);
      if (m === 'mix') { const w = q => { const e = S.s.q[q.id]; return !e ? 1 : e.l ? 2 : 0; }; qs.sort((a, b2) => w(a) - w(b2)); }
      qs = qs.slice(0, n);
      if (!qs.length) { $('#qa', el).innerHTML = `<div class="fb">Keine passenden Fragen – wähle eine andere Auswahl.</div>`; return; }
      runSession($('#qa', el), qs, 'Quiz');
      $('#qa', el).scrollIntoView({ behavior: 'smooth' });
    };
    if (pre.autostart) $('#qs', el).click();
  };
  function runSession(el, qs, label, onEnd) {
    let i = 0, ok = 0; const wrong = [];
    const step = () => {
      if (i >= qs.length) {
        el.innerHTML = `<div class="card"><h2>${label} beendet: ${ok} von ${qs.length} richtig (${pct(ok, qs.length)} %)</h2>${wrong.length ? `<h3>Zum Wiederholen</h3><ul class="tight">${wrong.map(q => `<li>${q.q.replace(/<br>/g, ' ')} <span class="muted">→ ${q.opts[q.a]}</span></li>`).join('')}</ul>` : '<p>Alles richtig – stark.</p>'}<div class="row"><button class="pri" id="again">Neue Runde</button></div></div>`;
        $('#again', el).onclick = () => route(true);
        onEnd && onEnd(ok, qs.length, wrong);
        return;
      }
      const q = qs[i];
      App.question(el, q, {
        head: `<div class="row" style="justify-content:space-between"><span class="pill">${B.CATS[q.cat]}</span><span class="small muted">Frage ${i + 1} von ${qs.length} · ${ok} richtig</span></div><div class="meter"><i style="width:${pct(i, qs.length)}%"></i></div>`,
        onDone: r => { if (r) ok++; else wrong.push(q); }, next: () => { i++; step(); el.scrollIntoView({ block: 'start' }); }, nextLabel: i + 1 < qs.length ? 'Nächste Frage' : 'Auswertung'
      });
    };
    step();
  }
  App.runSession = runSession;

  /* ---------- Prüfungsmodus ---------- */
  views.pruefung = el => {
    const hist = S.s.exams.slice().reverse();
    el.innerHTML = `<h1>Prüfungsmodus</h1><p class="lead">Zwei Varianten: die <b>Gesamtklausur</b> mischt 30 Aufgaben aus allen Vorlesungen (Grundlagen, Prozesse, RE, Use Cases/Stories, alle UML-Diagramme, Architektur), die <b>UML-Klausur</b> 15 Aufgaben nur zu Klassendiagrammen. Die Zeit läuft mit, Ergebnisse werden gespeichert.</p>
      <div class="grid2"><div id="ex"><div class="card"><h3>Bereit?</h3><p>Ohne Hilfsmittel, eine Antwort pro Aufgabe, keine Rückkehr. Plane etwa 20 Minuten ein.</p><div class="row"><button class="pri" id="exa">Gesamtklausur (30)</button><button id="exs">UML-Klausur (15)</button></div></div></div>
      <div class="card"><h3>Bisherige Prüfungen</h3>${hist.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Datum</th><th>Punkte</th><th>Zeit</th></tr></thead><tbody>${hist.map(h => `<tr><td>${fmtDate(h.d)}</td><td>${h.s}/${h.n} (${pct(h.s, h.n)} %)</td><td>${Math.floor(h.sec / 60)}:${String(h.sec % 60).padStart(2, '0')} min</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Noch keine Prüfung abgelegt.</p>'}</div></div>`;
    const pick = (f, n) => B.shuffle(B.all.filter(f), Date.now() % 1e6 + n).slice(0, n);
    const start = qs => {
      const t0 = Date.now(), box = $('#ex', el);
      box.innerHTML = `<p class="small muted" id="clock"></p><div id="exq"></div>`;
      const tick = setInterval(() => { const c = $('#clock', el); if (!c) return clearInterval(tick); const s = Math.round((Date.now() - t0) / 1000); c.textContent = `Laufzeit ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
      runSession($('#exq', el), qs, 'Prüfung', (ok, n) => {
        clearInterval(tick);
        S.s.exams.push({ d: Date.now(), s: ok, n, sec: Math.round((Date.now() - t0) / 1000) }); S.save();
        const note = pct(ok, n) >= 87 ? '1,x' : pct(ok, n) >= 75 ? '2,x' : pct(ok, n) >= 62 ? '3,x' : pct(ok, n) >= 50 ? '4,0' : 'nicht bestanden';
        $('#exq', el).insertAdjacentHTML('afterbegin', `<div class="fb ${ok / n >= .5 ? 'ok' : 'bad'}" style="margin-bottom:12px">Grobe Einordnung: ${note} (Richtwert, keine offizielle Notenskala). Ergebnis gespeichert.</div>`);
      });
    };
    $('#exs', el).onclick = () => start(B.shuffle([
      ...pick(q => q.id.startsWith('k-rel-'), 3),
      ...pick(q => q.typ === 3 || q.typ === 5, 3),
      ...pick(q => (q.cat === 'agg' || q.cat === 'komp') && q.diag, 3),
      ...pick(q => q.cat === 'vererb' && q.diag, 2),
      ...pick(q => q.cat === 'iface' && q.diag, 2),
      ...pick(q => q.typ === 'java' || q.typ === 'sichtbarkeit', 2)
    ], Date.now() % 777));
    $('#exa', el).onclick = () => start(B.shuffle([
      ...pick(q => q.cat === 'grundlagen', 3),
      ...pick(q => q.cat === 'prozesse', 4),
      ...pick(q => q.cat === 're', 4),
      ...pick(q => q.cat === 'stories', 4),
      ...pick(q => q.cat === 'klassen' || q.cat === 'multi', 3),
      ...pick(q => ['agg', 'komp', 'vererb', 'iface'].includes(q.cat), 2),
      ...pick(q => q.cat === 'aktivitaet', 3),
      ...pick(q => q.cat === 'zustand', 3),
      ...pick(q => q.cat === 'sequenz', 2),
      ...pick(q => q.cat === 'architektur' || q.cat === 'uml', 2)
    ], Date.now() % 991));
  };

  /* ---------- Notizen & Fehler ---------- */
  views.notizen = el => {
    const topics = ['Allgemein', ...D.MAP.nodes.map(n => n.t)];
    const wrong = B.all.filter(q => S.s.q[q.id] && !S.s.q[q.id].l);
    const cur = App.noteTopic || 'Allgemein';
    el.innerHTML = `<h1>Notizen &amp; Fehler</h1><div class="grid2"><div class="card"><h3>Notizen</h3>
      <label for="nt">Thema</label><br><select id="nt">${topics.map(t => `<option${t === cur ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select><div class="sp"></div>
      <textarea id="nx" style="min-height:240px" placeholder="Deine Notizen – werden automatisch gespeichert."></textarea>
      <p class="small muted">Notizen mit Inhalt: ${Object.keys(S.s.notes).filter(k => S.s.notes[k]).map(esc).join(', ') || 'noch keine'}</p></div>
      <div class="card"><h3>Falsche Antworten (${wrong.length})</h3>${wrong.length ? `<button class="pri" id="rw">Alle falschen wiederholen</button><div class="sp"></div><ul class="tight">${wrong.slice(0, 60).map(q => `<li><span class="pill bad">${B.CATS[q.cat]}</span> ${q.q.replace(/<br>/g, ' ')}<br><span class="small muted">Richtig: ${q.opts[q.a]}</span></li>`).join('')}</ul>${wrong.length > 60 ? `<p class="small muted">… und ${wrong.length - 60} weitere</p>` : ''}` : '<p class="muted">Keine offenen Fehler.</p>'}</div></div>
      <hr>${App.backupHTML()}`;
    const load = () => { $('#nx', el).value = S.s.notes[$('#nt', el).value] || ''; };
    $('#nt', el).onchange = () => { App.noteTopic = $('#nt', el).value; load(); };
    $('#nx', el).oninput = e => { S.s.notes[$('#nt', el).value] = e.target.value; S.save(); };
    load();
    const rw = $('#rw', el); if (rw) rw.onclick = () => { App.quizPreset = { mode: 'wrong', autostart: true }; location.hash = 'quiz'; };
    App.bindBackup(el);
  };

  /* ---------- Router ---------- */
  function route(force) {
    const name = (location.hash || '#start').slice(1);
    const v = views[name] ? name : 'start';
    App.keyHandler = null;
    $$('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + v));
    const el = $('#view');
    el.innerHTML = '';
    try { views[v](el); } catch (e) { el.innerHTML = `<div class="fb bad">Fehler beim Laden dieses Moduls: ${esc(e.message)}</div>`; console.error(e); }
    if (!force) window.scrollTo(0, 0);
    const on = $('#nav a.on'); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  function render() { route(true); }
  App.render = render;
  window.addEventListener('hashchange', () => route());
  S.on(ev => {
    $('#save').innerHTML = `Lernstand: <b>${S.mode === 'konto' ? 'im Konto' : 'lokal'}</b>`;
    if (ev === 'load') render();
  });
  document.addEventListener('DOMContentLoaded', () => route());
  if (document.readyState !== 'loading') setTimeout(() => route(), 0);
})();
