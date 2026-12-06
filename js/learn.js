/* Lernseiten und Trainer: Grundlagen, Prozesse, RE, Use Cases & Stories, Verhaltensdiagramme, Architektur */
(function () {
  const App = window.App, S = window.Store, B = window.BANK, T = window.TOPICS, DG = window.DG, esc = DG.esc, $ = App.$, $$ = App.$$;
  const views = App.views;
  S.s.labs = S.s.labs || {};
  const labs = () => (S.s.labs = S.s.labs || {});

  /* ---------- gemeinsame Bausteine ---------- */
  const sheet = svg => `<div class="sheet">${svg}</div>`;
  const quizBtn = (cat, label) => `<button class="pri" data-quiz="${cat}">${label || 'Quiz zu diesem Thema'} (${(B.byCat[cat] || []).length} Fragen)</button>`;
  function bindQuiz(el) { $$('[data-quiz]', el).forEach(b => b.onclick = () => { App.quizPreset = { cat: b.dataset.quiz, autostart: true }; location.hash = 'quiz'; }); }
  function miniQuiz(box, filter, n, label) {
    const qs = B.shuffle(B.all.filter(filter), Date.now() % 1e6).slice(0, n);
    if (!qs.length) { box.innerHTML = '<div class="fb">Keine Fragen gefunden.</div>'; return; }
    App.runSession(box, qs, label);
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  App.miniQuiz = miniQuiz;
  function tabs(el, key, list, render) {
    const cur = App[key] || list[0][0];
    el.innerHTML = `<div class="mtabs ttabs" role="tablist">${list.map(([k, l]) => `<button role="tab" data-t="${k}" aria-selected="${k === cur}" class="${k === cur ? 'on' : ''}">${l}</button>`).join('')}</div><div class="sp"></div><div class="tbody"></div>`;
    $$('[data-t]', el).forEach(b => b.onclick = () => { App[key] = b.dataset.t; tabs(el, key, list, render); });
    render($('.tbody', el), cur);
  }

  /* Sortier-/Zuordnungstrainer: eine Karte nach der anderen */
  App.sorter = function (el, cfg) {
    const st = labs()[cfg.id] = labs()[cfg.id] || { ok: 0, no: 0, best: 0 };
    let order = B.shuffle(cfg.items.map((x, i) => i), Date.now() % 1e6), i = 0, ok = 0;
    const optsFor = it => typeof cfg.opts === 'function' ? cfg.opts(it) : Object.keys(cfg.opts).map(k => [k, cfg.opts[k]]);
    const draw = () => {
      if (i >= order.length) {
        st.best = Math.max(st.best || 0, Math.round(100 * ok / order.length)); S.save();
        el.innerHTML = `<div class="card sorter"><h3>${esc(cfg.title)}: ${ok} von ${order.length} richtig</h3><div class="meter"><i style="width:${Math.round(100 * ok / order.length)}%"></i></div><p class="small muted" style="margin-top:8px">Bestwert: ${st.best} % · insgesamt ${st.ok} richtig, ${st.no} falsch</p><button class="pri" data-r>Noch eine Runde</button></div>`;
        $('[data-r]', el).onclick = () => { order = B.shuffle(order, Date.now() % 1e6); i = 0; ok = 0; draw(); };
        return;
      }
      const it = cfg.items[order[i]], opts = optsFor(it);
      el.innerHTML = `<div class="card sorter">
        <div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(cfg.title)}</h3><span class="small muted">Karte ${i + 1} von ${order.length} · ${ok} richtig</span></div>
        <div class="meter" style="margin:8px 0 12px"><i style="width:${Math.round(100 * i / order.length)}%"></i></div>
        ${cfg.ask ? `<p class="small muted" style="margin:0 0 6px">${cfg.ask}</p>` : ''}
        <div class="sitem">${it.html || esc(it.t)}</div>
        <div class="sopts">${opts.map(([k, l], j) => `<button class="opt" data-k="${esc(k)}"><span class="k">${j + 1}</span><span>${esc(l)}</span></button>`).join('')}</div>
        <div class="fbx"></div></div>`;
      let done = false;
      const pickK = k => {
        if (done) return; done = true;
        const good = k === it.k; if (good) { ok++; st.ok++; } else st.no++; S.save();
        $$('.sopts .opt', el).forEach(b => { b.disabled = true; if (b.dataset.k === it.k) b.classList.add('ok'); else if (b.dataset.k === k) b.classList.add('bad'); });
        const lab = (opts.find(o => o[0] === it.k) || [, it.k])[1];
        $('.fbx', el).innerHTML = `<div class="fb ${good ? 'ok' : 'bad'}"><b>${good ? 'Richtig.' : 'Richtig wäre: ' + esc(lab) + '.'}</b> ${it.ex ? esc(it.ex) : ''}</div><div class="row" style="margin-top:10px"><button class="pri" data-n>${i + 1 < order.length ? 'Nächste Karte' : 'Auswertung'}</button></div>`;
        const nb = $('[data-n]', el); nb.onclick = () => { i++; draw(); }; nb.focus({ preventScroll: true });
      };
      $$('.sopts .opt', el).forEach(b => b.onclick = () => { App.keyHandler = keys; pickK(b.dataset.k); });
      const keys = e => { if (e.target.matches('input,textarea,select')) return; const n = parseInt(e.key, 10); if (n >= 1 && n <= opts.length && !done) pickK(opts[n - 1][0]); else if (e.key === 'Enter' && done) { i++; draw(); } };
    };
    draw();
  };
  // Distraktoren aus einer Namensliste
  const fourOf = (all, right, seed) => B.shuffle([right, ...B.shuffle(all.filter(x => x !== right), seed).slice(0, 3)], seed + 7).map(x => [x, x]);

  /* ================= GRUNDLAGEN (V01) ================= */
  views.grundlagen = el => {
    el.innerHTML = `<h1>Grundlagen</h1><p class="lead">Vorlesung 01: Was ist Software, was ist Software Engineering, und warum geht so viel schief?</p>
      <div class="grid2"><div>
        <h2>Begriffe</h2>
        ${T.GRUND.map(([n, d]) => `<div class="card defc"><h3>${esc(n)}</h3><p style="margin:0">${esc(d)}</p></div>`).join('')}
      </div><div>
        <h2>Warum Software Engineering?</h2>
        <div class="card"><h3>Was schiefgehen kann</h3><ul class="tight">
          <li><b>Mars Climate Orbiter (23.09.1999):</b> Verlust der Sonde durch einen Einheitenfehler zwischen zwei Softwareteilen.</li>
          <li><b>#gotofail (21.02.2014):</b> Eine doppelte <code>goto fail;</code>-Zeile hebelte Apples SSL-Zertifikatsprüfung aus.</li></ul>
          <p>Ursachen laut V01: schlechte <b>Anforderungen</b>, schlechte <b>Architektur</b>, schlechte <b>Codequalität</b>, schlechtes <b>Testen</b> – mit Folgen für Geld, Zeit oder sogar Leben.</p></div>
        <div class="sp"></div>
        <div class="card"><h3>Die Antwort: Software Engineering</h3><p>„The establishment and use of sound engineering principles in order to obtain economically software that is reliable and runs on real machines efficiently.“ – <b>F. L. Bauer</b>, NATO-Konferenz 1968 in Garmisch-Partenkirchen.</p>
          <p><b>Margaret Hamilton</b> verantwortete die Bordsoftware des Apollo-Programms – ohne Ausbildung in Software Engineering – und machte den Begriff populär.</p></div>
        <div class="sp"></div>
        <div class="card"><h3>Aufbau der Vorlesung = Lebenszyklus</h3>
          <div class="chain">${['Requirements Elicitation', 'System Modeling', 'Architecture Design', 'Software Design', 'Implementation', 'Unit Testing', 'Integration Testing', 'System Testing', 'Acceptance Testing'].map((p, i) => `<span class="pill">${i + 1}. ${p}</span>`).join('<span class="arr">→</span>')}</div>
          <p class="small muted" style="margin-top:8px">Jede Phase wird durch eine Teststufe verifiziert (V-Modell, siehe <a href="#prozesse">Prozesse</a>). Im Praktikum baut ihr ein echtes System über den ganzen Lebenszyklus – mit GitLab für Code, Issues und Tasks.</p></div>
      </div></div>
      <hr><div class="row">${quizBtn('grundlagen')}<button data-mq>Kurzer Check (8 Fragen)</button></div><div class="sp"></div><div id="mq"></div>`;
    bindQuiz(el);
    $('[data-mq]', el).onclick = () => miniQuiz($('#mq', el), q => q.cat === 'grundlagen', 8, 'Grundlagen-Check');
  };

  /* ================= PROZESSE (V02) ================= */
  views.prozesse = el => {
    let vh = 0;
    el.innerHTML = `<h1>Prozesse</h1><p class="lead">Vorlesung 02: sequentiell, iterativ, inkrementell, agil. Merke: <b>Prozess = Wer (Rolle) + tut was (Aktivität) + erzeugt welches Artefakt</b>. <b>Plan = Prozess + Zeit + Geld</b>.</p>
      <h2>1. Sequentielle Prozesse</h2>
      <div class="grid2"><div>${sheet(DG.waterfall(-1))}</div><div class="card"><h3>Wasserfallmodell</h3><ul class="tight">
        <li>Erstes Prozessmodell, aus der Praxis: <b>Winston W. Royce, 1970</b>.</li><li><b>Dokumentgetrieben:</b> Jede Phase endet mit der Freigabe von Dokumenten.</li>
        <li>Phasen <b>überlappen nicht</b>; Varianten haben 5–7 Phasen, hier die vereinfachte nach <b>Sommerville</b>.</li>
        <li>Sinnvoll bei <b>wenigen Unbekannten</b> und stabilen Anforderungen.</li></ul>
        <p class="fb bad small"><b>Klausurfalle:</b> „Kontinuierliche Kundenbetreuung“ ist <b>keine</b> Wasserfall-Phase.</p></div></div>
      <div class="sp"></div>
      <div class="grid2"><div><div id="vm"></div><div class="row" id="vmb">${['Requirements Elicitation ↔ Acceptance Testing', 'System Modeling ↔ System Testing', 'Architecture Design ↔ Integration Testing', 'Software Design ↔ Unit Testing'].map((t, i) => `<button class="small" data-v="${i}">${t}</button>`).join('')}</div></div>
        <div class="card"><h3>V-Modell</h3><ul class="tight"><li>Vom <b>Bundesverteidigungsministerium</b> entwickelt, Pflicht seit <b>1992</b>.</li>
        <li>Erweitert den Wasserfall um projektbegleitende Tätigkeiten: <b>Qualitätssicherung, Konfigurations- und Projektmanagement</b>.</li>
        <li><b>1997:</b> V-Modell 97 – inkrementell, Hardware, objektorientiert. <b>2004:</b> V-Modell XT (<b>eXtreme Tailoring</b>) – anpassbar, auch über Software hinaus.</li>
        <li><b>Vier Teststufen:</b> Jede linke Phase ist <b>Testbasis</b> der gegenüberliegenden Teststufe. Klicke auf ein Paar.</li></ul></div></div>
      <div class="sp"></div>
      <div class="card"><h3>Was kann bei sequentiellen Prozessen schiefgehen – und wann merkt man es?</h3><p>Missverstandene Stakeholder, nicht umsetzbare oder fehlende Anforderungen, unmögliche Architektur, Bugs im Code – oft erst beim Abnahmetest, also Jahre später. Stakeholder wissen am Anfang oft nicht, was sie wollen. <b>Sequentielle Prozesse betonen „thinking before coding“, sind aber bei sich ändernden Anforderungen oft zu starr. Risiken lassen sich über Iterationen adressieren.</b></p></div>

      <h2 style="margin-top:28px">2. Iterativ vs. inkrementell</h2>
      <div class="grid2"><div class="card"><h3>Inkrementell</h3><p>Produkt in <b>Inkrementen</b> bauen: mit einem <b>Kernprodukt</b> starten und es um Features <b>erweitern</b>.</p></div>
        <div class="card"><h3>Iterativ</h3><p>Produkt in <b>Iterationen</b> bauen: RE und Risikoanalyse, Architektur und Design, Implementierung, Qualitätssicherung und Deployment werden <b>verzahnt und wiederholt</b>.</p></div></div>
      <p class="fb small" style="margin-top:10px"><b>Merksatz:</b> Iterativ = Wiederholung aller Aktivitäten. Inkrementell = schrittweise Erweiterung. Agile Prozesse sind beides.</p>
      <div class="grid2"><div><h3>Risiken in SE-Projekten</h3><div id="risk"></div></div>
        <div class="card"><h3>Cone of Uncertainty</h3>${coneSvg()}<p class="small muted">Am Projektanfang ist die Unsicherheit von Schätzungen am größten – Iterationen helfen, sie früh zu senken.</p></div></div>

      <h2 style="margin-top:28px">3. Kurze Geschichte</h2>
      <div class="timeline">${T.HISTORY.map(([y, t]) => `<div class="tl"><b>${y}</b><span>${esc(t)}</span></div>`).join('')}</div>

      <h2 style="margin-top:28px">4. Das Agile Manifest</h2>
      <div class="grid2"><div class="card manifest">${T.MANIFEST.map(([l, r]) => `<div class="mrow"><b>${esc(l)}</b><span>über</span><span class="muted">${esc(r)}</span></div>`).join('')}
        <p class="small" style="margin-top:10px">„Obwohl wir die Werte auf der rechten Seite wichtig finden, schätzen wir die Werte auf der linken Seite höher ein.“ Rechts hat also <b>auch</b> Wert.</p></div>
        <div><h3>Manifest-Puzzle</h3><div id="man"></div></div></div>
      <h3 style="margin-top:20px">Die 12 Prinzipien in vier Gruppen</h3><div id="pri"></div>

      <h2 style="margin-top:28px">5. Scrum</h2>
      <div class="grid2"><div class="card"><h3>Überblick</h3><p>Scrum ist der populärste agile Prozess und besteht aus <b>Rollen, Artefakten und Meetings</b> (V02, Summary). Nach dem Scrum Guide (Literaturtipp aus V01):</p>
        <ul class="tight"><li><b>Rollen:</b> Product Owner (Wert, Backlog), Scrum Master (Prozess, Hindernisse), Entwicklungsteam (cross-funktional).</li>
        <li><b>Artefakte:</b> Product Backlog, Sprint Backlog, Inkrement.</li><li><b>Meetings:</b> Sprint Planning, Daily Scrum, Sprint Review, Retrospektive (Reflexion zur Verbesserung).</li></ul>
        <p class="small muted">Skalierung auf große Teams: z. B. SAFe.</p></div>
        <div><h3>Vorteil oder Nachteil? (Sommerville)</h3><div id="scr"></div></div></div>

      <h2 style="margin-top:28px">6. Extreme Programming und agile Praktiken</h2>
      <p>XP ist <b>eher eine Sammlung von Praktiken</b> als ein vollständiger Prozess (Kent Beck, 1999). Mit XP wurden u. a. <b>TDD</b> und <b>Information Radiators</b> populär.</p>
      <div class="grid3">${T.XPVALUES.map(([n, d]) => `<div class="card"><h3>${n}</h3><p class="small" style="margin:0">${esc(d)}</p></div>`).join('')}</div>
      <div class="sp"></div>
      <div class="grid2"><div><h3>Praktiken erkennen</h3><div id="prc"></div></div>
        <div class="card"><h3>Burn-Down-Chart und Goodharts Gesetz</h3>${burnSvg()}<p class="small">Verbleibende Arbeit (senkrecht) über der Zeit (waagrecht) – nützlich, um die Fertigstellung vorherzusagen.</p>
          <p class="small"><b>Goodharts Gesetz:</b> „Wird eine Kennzahl zum Ziel, ist sie keine gute Kennzahl mehr.“</p></div></div>

      <h2 style="margin-top:28px">7. Wann was? Best Practices</h2>
      <div class="grid2"><div class="card"><h3>Wasserfall</h3><ul class="tight"><li>Für Projekte mit wenigen Unbekannten</li><li>Fehlerfälle absichern</li><li>Gute agile Praktiken übernehmen: Kommunikation, Prototyping</li></ul></div>
        <div class="card"><h3>Agil</h3><ul class="tight"><li>Fail fast, fail often</li><li>Vertrauen aufbauen und vertrauen</li><li>Viele Fragen stellen, häufig</li><li>Ein Prozess, keine Religion</li><li>Fokus auf Wert, funktionierende Software liefern</li><li>Gute Wasserfall-Praktiken übernehmen: Risikomanagement, Testen</li></ul></div></div>
      <div class="card" style="margin-top:14px"><h3>Herausforderungen für agile Ansätze</h3><p class="small" style="margin:0">Große, komplexe Projekte (→ Scaled Agile) · nicht-agile Vorgaben von Kunden oder Gesetzen · Sicherheitsnormen · Kunden bestehen auf Verträgen und Spezifikationen · große hierarchische Organisationen · in cross-funktionalen Teams hat jeder einen anderen Vorgesetzten · kein direkter Kundenkontakt (teilweise durch einen Product Owner lösbar) · schnelle Iterationen technisch schwierig, z. B. bei Hardware oder Mechanik. Wichtig sind generell Change Management, Vertrauen und Training. Die Prozesswahl unterstützt z. B. das <b>Cynefin-Framework</b>.</p></div>
      <hr><div class="row">${quizBtn('prozesse')}<button data-mq>Kurzer Check (10 Fragen)</button></div><div class="sp"></div><div id="mq"></div>`;
    const drawV = () => { $('#vm', el).innerHTML = sheet(DG.vmodel(vh)); $$('#vmb button', el).forEach(b => b.classList.toggle('on', +b.dataset.v === vh)); };
    $$('#vmb button', el).forEach(b => b.onclick = () => { vh = +b.dataset.v; drawV(); }); drawV();
    App.sorter($('#risk', el), { id: 'risk', title: 'Risiko zuordnen', items: T.RISKS.items.map(([t, k]) => ({ t, k })), opts: T.RISKS.cats });
    App.sorter($('#man', el), { id: 'manifest', title: 'Was steht gegenüber?', ask: 'Welcher Wert steht rechts (niedriger gewichtet) gegenüber?', items: T.MANIFEST.map(([l, r]) => ({ t: l + ' über …', k: r, ex: `${l} über ${r}.` })), opts: () => T.MANIFEST.map(x => [x[1], x[1]]) });
    App.sorter($('#pri', el), { id: 'principles', title: 'Prinzip einer Gruppe zuordnen', items: T.PRINCIPLES.items.map(([t, k]) => ({ t, k })), opts: T.PRINCIPLES.cats });
    App.sorter($('#scr', el), { id: 'scrum', title: 'Scrum: Vor- oder Nachteil', items: T.SCRUMPC.map(([t, k]) => ({ t, k })), opts: { V: 'Vorteil', N: 'Nachteil' } });
    App.sorter($('#prc', el), { id: 'practices', title: 'Welche Praktik ist das?', items: T.PRACTICES.map(([n, d], i) => ({ t: d, k: n, seed: i })), opts: it => fourOf(T.PRACTICES.map(x => x[0]), it.k, 11 + it.seed) });
    bindQuiz(el);
    $('[data-mq]', el).onclick = () => miniQuiz($('#mq', el), q => q.cat === 'prozesse', 10, 'Prozesse-Check');
  };
  function coneSvg() {
    return DG.wrap(360, 170, id => `<path d="M20,20 L340,82 L340,88 L20,150 z" style="fill:var(--teal2);stroke:var(--teal)"/><line x1="20" y1="85" x2="345" y2="85" class="u-line dash"/>
      <text class="dg-g" x="24" y="14">Schätzung 4× zu hoch</text><text class="dg-g" x="24" y="166">Schätzung 4× zu niedrig</text><text class="dg-g" x="250" y="78">Zeit →</text>`, 'Cone of Uncertainty');
  }
  function burnSvg() {
    const pts = [40, 38, 35, 35, 30, 26, 24, 18, 13, 9, 4];
    return DG.wrap(380, 200, id => `<line x1="40" y1="170" x2="370" y2="170" class="u-line" marker-end="url(#${id}f)"/><line x1="40" y1="170" x2="40" y2="10" class="u-line" marker-end="url(#${id}f)"/>
      <text class="dg-g" x="300" y="190">Sprint-Tage</text><text class="dg-g" x="44" y="16">Restarbeit</text>
      <path d="M40,${170 - 40 * 3.5} L340,170" class="u-line dash"/><path d="M${pts.map((p, i) => `${40 + i * 30},${170 - p * 3.5}`).join(' L')}" style="fill:none;stroke:var(--teal);stroke-width:2.5"/>
      ${pts.map((p, i) => `<circle cx="${40 + i * 30}" cy="${170 - p * 3.5}" r="3" style="fill:var(--teal)"/>`).join('')}<text class="dg-g" x="230" y="120">ideal</text><text class="dg-g" x="140" y="58" style="fill:var(--teal)">tatsächlich</text>`, 'Burn-Down-Chart');
  }

  /* ================= REQUIREMENTS ENGINEERING (V03) ================= */
  views.re = el => {
    el.innerHTML = `<h1>Requirements Engineering</h1><p class="lead">Vorlesung 03 und Quiz SE03: Was sind Anforderungen, welche Arten gibt es, woher kommen sie, wie erhebt, dokumentiert und validiert man sie?</p>
      <div class="grid2"><div class="card"><h3>Was ist eine Anforderung? (IREB/Glinz)</h3><ol class="tight"><li>Ein <b>Bedürfnis</b>, das ein Stakeholder wahrnimmt.</li><li>Eine <b>Fähigkeit oder Eigenschaft</b>, die ein System haben soll.</li><li>Eine <b>dokumentierte Repräsentation</b> von 1. oder 2.</li></ol>
        <p class="small">„The most important property of a program is whether it accomplishes the intention of its user.“ – Tony Hoare</p></div>
        <div class="card"><h3>Was ist Requirements Engineering?</h3><p>Systematischer, disziplinierter Ansatz zur Spezifikation und zum Management von Anforderungen mit vier Zielen:</p><ul class="tight"><li>alle relevanten Anforderungen <b>kennen</b></li><li><b>Konsens</b> unter den Stakeholdern erzielen</li><li>angemessen <b>dokumentieren</b></li><li>systematisch <b>managen</b></li></ul></div></div>

      <h2 style="margin-top:28px">1. Ebenen: Lastenheft und Pflichtenheft</h2>
      <div class="grid2"><div class="scroll"><table class="stack"><thead><tr><th></th><th>Lastenheft</th><th>Pflichtenheft</th></tr></thead><tbody>
        <tr><td>Ebene</td><td>User-/Stakeholder-Anforderungen</td><td>System-/Software-Anforderungen</td></tr><tr><td>Sicht</td><td>Nutzer bzw. Auftraggeber</td><td>technisch, Auftragnehmer</td></tr>
        <tr><td>Fragen</td><td><b>Was? Wofür?</b></td><td><b>Wie? Womit?</b></td></tr><tr><td>Beispiel</td><td>Die Corona-App soll Kontakte über zufällige IDs verfolgen.</td><td>Sind zwei Geräte ≥ 15 min näher als 2 m, tauschen sie per Bluetooth IDs aus.</td></tr></tbody></table></div>
        <div id="lp"></div></div>

      <h2 style="margin-top:28px">2. Anforderungsarten</h2>
      <div class="grid2"><div class="scroll"><table class="stack"><thead><tr><th>Art</th><th>Bedeutung</th><th>Beispiel</th></tr></thead><tbody>
        <tr><td><b>Funktional</b></td><td>Ergebnis oder Verhalten einer Funktion, inkl. Daten und Interaktion mit der Umgebung</td><td>Positiv Getestete können Kontakte per QR-Code warnen.</td></tr>
        <tr><td><b>Qualität</b></td><td>Qualitätsaspekt, der nicht durch Funktionen abgedeckt ist: Performance, Verfügbarkeit, Sicherheit, Zuverlässigkeit … (ISO 25010). Oft „nicht-funktional“ genannt.</td><td>Antwortzeit &lt; 0,1 s · 99,999 % verfügbar · DSGVO-konform</td></tr>
        <tr><td><b>Constraint</b></td><td>Schränkt den Lösungsraum über das Nötige hinaus ein; kommt direkt vom Stakeholder</td><td>Die App muss in Swift geschrieben werden.</td></tr>
        <tr><td><b>Prozess</b></td><td>Schreibt Tätigkeiten der Entwicklungsorganisation vor</td><td>Jede Codeänderung wird reviewt.</td></tr>
        <tr><td><b>Projekt</b></td><td>Bedingungen für den Projekterfolg: Termine, Kosten, Ressourcen</td><td>Release am 01.05. · Kosten ≤ 0,5 Mio. €</td></tr></tbody></table></div>
        <div id="rt"></div></div>
      <p class="fb small"><b>Achtung:</b> Stakeholder setzen Qualitätsanforderungen oft stillschweigend voraus, während Entwickler sie als Zusatzfeatures sehen.</p>

      <h2 style="margin-top:28px">3. Quellen und Stakeholder</h2>
      <div class="grid2"><div class="card"><h3>Anforderungsquellen</h3><ul class="tight"><li><b>Stakeholder:</b> Person/Organisation mit direktem oder indirektem Einfluss – auch Betroffene. <b>Der Nutzer ist immer Stakeholder.</b></li>
        <li><b>Dokumente:</b> Gesetze, Normen, Altspezifikationen, Handbücher, Strategie- und Marketingpapiere, Prozessdokumentation.</li><li><b>Andere Systeme:</b> Vorgänger, Wettbewerber, Systeme mit ähnlichen Funktionen, künftige Nachbarsysteme.</li></ul>
        <p class="small">Pro Stakeholder dokumentieren: Name, Rolle, Kontakt, Verfügbarkeit, Wissen, Ziele, Entscheidungsmacht, Motivation, Beziehungen, Rechte und Pflichten – laufend aktualisieren.</p></div>
        <div id="src"></div></div>
      <div class="sp"></div>
      <div class="grid2"><div class="matrix"><div class="ax-y">Macht / Einfluss ↑</div><div class="cell">keep satisfied<small>hohe Macht, wenig Interesse</small></div><div class="cell hot">manage closely<small>hohe Macht, hohes Interesse</small></div><div class="cell">monitor<small>wenig Macht, wenig Interesse</small></div><div class="cell">keep informed<small>wenig Macht, hohes Interesse</small></div><div class="ax-x">Interesse →</div></div>
        <div id="stk"></div></div>

      <h2 style="margin-top:28px">4. Erhebung</h2>
      <div class="grid2"><div class="card"><h3>Interview</h3><ul class="tight"><li><b>Arten:</b> offen (nur Thema) · strukturiert (Reihenfolge, Wortlaut, Antworten vorgegeben) · halbstrukturiert</li><li><b>Fragen:</b> geschlossen (Auswahl) · offen (freie Antwort)</li>
        <li><b>Qualitativ</b> = offene Interviews mit offenen Fragen (Hintergründe erkunden) · <b>quantitativ</b> = (halb-)strukturiert mit geschlossenen Fragen (Mengen messen)</li>
        <li><b>Fehlerquellen:</b> Suggestivfragen, hypothetische Fragen, Hemmungen und Verzerrung</li><li><b>Stärken:</b> Aufgaben, Gefühle, Vorlieben und Probleme mit dem Ist-System erkennen</li><li><b>Schwächen:</b> zeitaufwendig, subjektiv, Fokus auf Trivialitäten, Politik, abhängig vom Interviewer</li></ul></div>
        <div class="card"><h3>Beobachtung</h3><ul class="tight"><li><b>Feldbeobachtung:</b> Stakeholder in der späteren Einsatzumgebung beobachten.</li><li><b>Apprenticing:</b> sich von einem erfahrenen Stakeholder einlernen lassen.</li>
        <li><b>Stärken:</b> implizites Wissen, versteckte Probleme, kulturelle Aspekte, Kontext</li><li><b>Schwächen:</b> teuer, Beobachtete verhalten sich anders, Daten vs. Interpretation, starker Fokus auf das Ist-System</li></ul>
        <p class="small">In der Praxis werden Techniken kombiniert. Nur etwa <b>35 %</b> der dokumentierten Anforderungen entsprechen direkt den ursprünglichen Kundenideen, der Rest sind Verfeinerungen oder neue Ideen (Debnath et al. 2021).</p></div></div>
      <div class="sp"></div><div id="eli"></div>

      <h2 style="margin-top:28px">5. Dokumentation</h2>
      <div class="grid2"><div class="card"><h3>Formen</h3><ol class="tight"><li><b>Natürliche Sprache</b> – ausdrucksstark, intuitiv, universell, aber vage und mehrdeutig</li><li><b>Strukturiert</b> – Vorlagen für Dokument- oder Satzstruktur (z. B. Function, Description, Pre-/Postcondition, Rationale)</li><li><b>Modelle</b> – z. B. Use-Case-Diagramme</li></ol>
        <h3>Stilregeln</h3><p class="small" style="margin:0">ein bis zwei kurze Sätze · eine Aussage pro Satz · Aktiv („Das System …“) · keine Synonyme · <b>shall</b> = verpflichtend, <b>should</b> = wünschenswert · Hervorhebungen · kein Jargon und keine Abkürzungen · Begründung angeben</p></div>
        <div id="nl"></div></div>
      <div class="card" style="margin-top:14px"><h3>Vier Arten, RE zu betreiben</h3><div class="scroll"><table class="stack"><thead><tr><th>Art</th><th>Ergebnis</th><th>Typisch für</th></tr></thead><tbody>
        <tr><td>Klassisch</td><td>Anforderungsspezifikation (Dokument)</td><td>Kunde-Lieferant-Beziehungen, Vertrag</td></tr><tr><td>Agil</td><td>Product Backlog, User Stories, Epics</td><td>Inhouse-Entwicklung, Sprint Planning</td></tr>
        <tr><td>Change-based</td><td>Issues, Tickets, Change Requests</td><td>Langlebige Systeme in Wartung</td></tr><tr><td>Code-based</td><td>Kommentare, Manpages, Mailinglisten</td><td>Open-Source-Projekte</td></tr></tbody></table></div></div>

      <h2 style="margin-top:28px">6. Validierung</h2>
      <div class="grid2"><div class="card"><h3>Worauf prüfen?</h3><ul class="tight"><li><b>Validity:</b> spiegeln sie (noch) echte Bedürfnisse?</li><li><b>Consistency:</b> Widersprüche oder Dopplungen?</li><li><b>Completeness:</b> alle Funktionen und Randbedingungen dokumentiert?</li><li><b>Realism:</b> machbar in Budget und Zeit?</li><li><b>Verifiability:</b> testbar?</li></ul>
        <p><b>Techniken:</b> Reviews · Sample Development (probeweise Design, Code, Tests oder Handbuch erzeugen) · explorative Techniken (Zwischenversion ausprobieren).</p><p class="fb bad small">Je später ein Anforderungsproblem entdeckt wird, desto teurer wird es.</p></div>
        <div id="val"></div></div>
      <hr><div class="row">${quizBtn('re')}<button data-mq>Kurzer Check (10 Fragen)</button></div><div class="sp"></div><div id="mq"></div>`;
    App.sorter($('#lp', el), { id: 'lasten', title: 'Lastenheft oder Pflichtenheft?', items: T.LASTEN.map(([t, k, ex]) => ({ t, k, ex })), opts: { L: 'Lastenheft', P: 'Pflichtenheft' } });
    App.sorter($('#rt', el), { id: 'reqtypes', title: 'Anforderungsart bestimmen', items: T.REQTYPES.items.map(([t, k, ex]) => ({ t, k, ex })), opts: T.REQTYPES.cats });
    App.sorter($('#src', el), { id: 'sources', title: 'Quelle zuordnen', items: T.SOURCES.map(([t, k]) => ({ t, k })), opts: T.SRCCATS });
    App.sorter($('#stk', el), { id: 'stake', title: 'Stakeholder einordnen', items: T.STAKE.items.map(([t, k]) => ({ t, k })), opts: T.STAKE.cats });
    App.sorter($('#eli', el), { id: 'elicit', title: 'Erhebungsbegriff erkennen', items: T.ELICIT.map(([n, d], i) => ({ t: d, k: n, seed: i })), opts: it => fourOf(T.ELICIT.map(x => x[0]), it.k, 21 + it.seed) });
    App.sorter($('#nl', el), { id: 'nlstyle', title: 'Gut formuliert?', items: T.NLSTYLE.map(([t, ok, ex]) => ({ t, k: ok ? 'g' : 'b', ex })), opts: { g: 'Gut formuliert', b: 'Problematisch' } });
    App.sorter($('#val', el), { id: 'valid', title: 'Validierungsprüfung', items: T.VALID.items.map(([t, k]) => ({ t, k })), opts: T.VALID.cats });
    bindQuiz(el);
    $('[data-mq]', el).onclick = () => miniQuiz($('#mq', el), q => q.cat === 're', 10, 'RE-Check');
  };

  /* ================= USE CASES & USER STORIES (V03) ================= */
  views.stories = el => {
    let ucKey = 'mensa';
    el.innerHTML = `<h1>Use Cases &amp; User Stories</h1><p class="lead">Klassisch mit Use-Case-Diagramm und Cockburn-Template, agil mit Customer Journey, Epics und User Stories – mit euren Team-Artefakten zum OBD2-Scanner.</p>
      <h2>1. Use-Case-Diagramm</h2>
      <div class="grid2"><div><div class="row" id="ucb"><button data-uc="mensa">Book-a-Mensa</button><button data-uc="obd">OBD2: Tool installieren</button></div><div class="sp"></div><div id="ucd"></div></div>
        <div class="card"><h3>Elemente</h3><ul class="tight"><li><b>Subjekt</b> (Rahmen): das betrachtete System = Systemgrenze</li><li><b>Akteur</b> (Strichmännchen): Rolle einer Person oder eines externen Systems</li><li><b>Use Case</b> (Ellipse): Verhalten, benannt mit <b>Verb + Nomen</b></li><li><b>Assoziation</b> (Linie): Akteur interagiert im Rahmen des Use Cases</li></ul>
        <h3>include und extend</h3><div class="scroll"><table class="stack"><tbody><tr><td><b>«include»</b></td><td>Pfeil vom <b>Basis</b>-UC zum <b>inkludierten</b> UC. Wird <b>immer</b> mit ausgeführt. Zweck: gemeinsame Teile explizit machen.</td></tr>
        <tr><td><b>«extend»</b></td><td>Pfeil vom <b>erweiternden</b> UC zum <b>Basis</b>-UC. Wird <b>vielleicht</b> ausgeführt. Zweck: Fälle unter bestimmten Umständen.</td></tr></tbody></table></div>
        <p class="fb small">Eselsbrücke: Der Pfeil zeigt immer vom UC, der „etwas weiß“, zum anderen. Die Basis weiß, dass sie etwas inkludiert; die Erweiterung weiß, wen sie erweitert.</p></div></div>
      <div class="row" style="margin-top:12px"><button class="pri" data-ie>include/extend-Trainer starten (8 Fälle)</button></div><div class="sp"></div><div id="ie"></div>

      <h2 style="margin-top:28px">2. Cockburn-Template</h2>
      <div class="grid2"><div class="scroll"><table class="stack"><thead><tr><th>Feld</th><th>Inhalt</th></tr></thead><tbody>
        ${[['Name', 'Ziel als kurze aktive Verbphrase, mit Nummer'], ['Goal', 'ausführliche Zielbeschreibung'], ['Actors', 'Rollen der Beteiligten'], ['Preconditions', 'was vorher schon gilt'], ['Success End Condition', 'Zustand der Welt nach Erfolg'], ['Failed End Condition', '<b>Garantien</b> im Fehlerfall – keine Fehlerbeschreibung!'], ['Trigger', 'Auslöser, auch zeitlich'], ['Main Success Scenario', 'nummerierte Schritte vom Trigger zum Ziel – Interaktion an der Systemgrenze'], ['Extensions', '<code>3a</code> Bedingung: Aktion, mit Fortsetzung – <b>ändern den Ablauf</b>'], ['Sub-Variations', 'Varianten desselben Schritts'], ['Related Information', 'Qualitäts-/Performanceanforderungen (ISO 25010), offene Punkte']].map(([f, d]) => `<tr><td><b>${f}</b></td><td>${d}</td></tr>`).join('')}</tbody></table></div>
        <div id="cb"></div></div>
      <details class="card" style="margin-top:12px"><summary><b>Euer Cockburn-Template „Tool installieren &amp; Adapter einstecken“ ansehen</b></summary>
        <div class="scroll"><table class="stack"><tbody><tr><td>Name</td><td>Tool installieren &amp; Adapter einstecken</td></tr><tr><td>Goal</td><td>Nutzer hat das Tool gestartet, beide Hinweise bestätigt, den Adapter eingesteckt und die Zündung eingeschaltet. Das System ist bereit zum Verbinden.</td></tr>
        <tr><td>Actors</td><td>Nutzer (primär), Fahrzeug (sekundär)</td></tr><tr><td>Success End Conditions</td><td>Tool installiert und gestartet · Datenschutz- und Nur-Lesen-Hinweis bestätigt · Adapter steckt · Zündung an · System zeigt „Bereit zum Verbinden“</td></tr>
        <tr><td>Failed End Conditions</td><td>… · <b>Es wurden keine Daten gelesen oder gespeichert</b> (das ist eine echte Garantie)</td></tr><tr><td>Trigger</td><td>Nutzer will die Daten seines Fahrzeugs auslesen</td></tr>
        <tr><td>Main Success Scenario</td><td>1 Tool laden und starten · 2 System zeigt Datenschutzhinweis · 3 Nutzer stimmt zu · 4 System zeigt Nur-Lesen-Hinweis · 5 Nutzer bestätigt · 6 System zeigt, wo die Buchse ist · 7 Nutzer findet die Buchse · 8 steckt den Adapter ein · 9 schaltet die Zündung ein · 10 System meldet „Bereit zum Verbinden“</td></tr>
        <tr><td>Extensions</td><td>3a Nutzer lehnt ab → Hinweis, weiter mit 2 · 7a Buchse nicht gefunden → typische Einbauorte, weiter mit 7 · 9a Unsicher bei Zündung → Hinweis „Motor muss nicht laufen“</td></tr></tbody></table></div>
        <p class="small muted">Verbesserungstipp: Fehlerbeschreibungen wie „Tool lässt sich nicht starten“ gehören eher in die Extensions. Die Failed End Condition beschreibt, was trotz Fehler garantiert ist.</p></details>

      <h2 style="margin-top:28px">3. Agiles RE: Customer Journey → Epic → User Story</h2>
      <div class="grid3"><div class="card"><h3>Customer Journey</h3><p class="small" style="margin:0">Die Schritte des Kunden mit dem Produkt aus seiner Sicht. Daraus leiten sich Epics ab (Team Big Boys: Customer_Journey_BigBoys.svg).</p></div>
        <div class="card"><h3>Epic</h3><p class="small" style="margin:0">Großes Arbeitspaket, z. B. „Onboarding und Installation“ oder „Benachrichtigung über Testergebnisse“ (Corona-Warn-App).</p></div>
        <div class="card"><h3>User Story</h3><p class="small" style="margin:0"><b>Als</b> [Rolle] <b>möchte ich</b> [Funktion], <b>um</b> [Nutzen] + <b>Akzeptanzkriterien</b>, die die Story testbar machen.</p></div></div>
      <div class="sp"></div>
      <div class="grid2"><div class="card"><h3>INVEST</h3><div class="invest">${T.INVEST.map(([l, n, d]) => `<div><b>${l}</b><span>${n}</span><small>${d}</small></div>`).join('')}</div>
        <p class="small" style="margin-top:10px"><b>Definition of Ready (DoR):</b> wann eine Story bereit für den Sprint ist. <b>Definition of Done (DoD):</b> wann sie fertig ist.</p></div>
        <div><h3>Story-Check: Was ist mit dieser Story los?</h3><div id="stc"></div></div></div>
      <hr><div class="row">${quizBtn('stories')}<button data-mq>Kurzer Check (10 Fragen)</button></div><div class="sp"></div><div id="mq"></div>`;
    const drawUC = () => { $('#ucd', el).innerHTML = sheet(DG.uc(T.UC[ucKey])) + `<p class="small muted">${esc(T.UC[ucKey].name)}</p>`; $$('#ucb button', el).forEach(b => b.classList.toggle('on', b.dataset.uc === ucKey)); };
    $$('#ucb button', el).forEach(b => b.onclick = () => { ucKey = b.dataset.uc; drawUC(); }); drawUC();
    $('[data-ie]', el).onclick = () => miniQuiz($('#ie', el), q => q.id.startsWith('u2-ie-'), 8, 'include/extend-Trainer');
    App.sorter($('#cb', el), { id: 'cockburn', title: 'In welches Feld gehört das?', items: T.COCKBURN.items.map(([t, k, ex]) => ({ t, k, ex })), opts: () => T.COCKBURN.fields.map(f => [f, f]) });
    const SD = T.STORIES.defects;
    App.sorter($('#stc', el), { id: 'stories', title: 'User Story bewerten', items: T.STORIES.items.map(st => ({ html: `<div class="story"><p>${esc(st.s)}</p>${st.ac.length ? `<b class="small">Akzeptanzkriterien</b><ol class="small">${st.ac.map(a => `<li>${esc(a)}</li>`).join('')}</ol>` : '<p class="small muted">Keine Akzeptanzkriterien.</p>'}</div>`, k: st.d, ex: st.ex })), opts: SD });
    bindQuiz(el);
    $('[data-mq]', el).onclick = () => miniQuiz($('#mq', el), q => q.cat === 'stories', 10, 'Use-Case- und Story-Check');
  };

  /* ================= VERHALTENSDIAGRAMME (V04) ================= */
  views.verhalten = el => {
    el.innerHTML = `<h1>Verhaltensdiagramme</h1><p class="lead">Vorlesung 04: Aktivitäts-, Zustands- und Sequenzdiagramm – mit Simulator, Automaten-Tester und Fehlerfinder.</p><div id="vt"></div>`;
    tabs($('#vt', el), 'verhTab', [['akt', 'Aktivitätsdiagramm'], ['zus', 'Zustandsdiagramm'], ['seq', 'Sequenzdiagramm']], (box, t) => (t === 'akt' ? actTab : t === 'zus' ? fsmTab : seqTab)(box));
  };

  function actTab(box) {
    box.innerHTML = `<div class="grid2"><div class="card"><h3>Notation</h3><div class="scroll"><table class="stack"><tbody>
      <tr><td>Startknoten</td><td>gefüllter Kreis – genau einer</td></tr><tr><td>Endknoten</td><td>Bullauge – genau einer</td></tr><tr><td>Aktion</td><td>Rechteck mit runden Ecken, genau ein Ein- und ein Ausgang</td></tr>
      <tr><td>Verzweigung / Zusammenführung</td><td>Raute; Guards <code>[bedingung]</code> nur an Ausgängen der Verzweigung, eins darf <code>[else]</code> sein</td></tr>
      <tr><td>Gabelung / Vereinigung</td><td>dicker Balken – parallele Abläufe</td></tr><tr><td>Swimlanes</td><td>keine oder mindestens zwei; jede Aktion in genau einer; nur Flüsse kreuzen</td></tr></tbody></table></div>
      <p class="small">Weitere Regeln: jede Aktion vom Start erreichbar, Ende von jeder Aktion erreichbar, Guards überlappen nicht und decken alle Fälle ab, verzweigte Pfade werden zusammengeführt, gegabelte vereinigt.</p></div>
      <div class="card"><h3>Token-Regeln (Klausur!)</h3><div class="scroll"><table class="stack"><tbody>
      <tr><td>Start</td><td>erzeugt genau <b>1</b> Token</td></tr><tr><td>Aktion</td><td>1 Token rein → 1 Token raus</td></tr><tr><td>Verzweigung</td><td>1 Token auf den Ausgang mit <b>wahrem Guard</b></td></tr>
      <tr><td>Zusammenführung</td><td>jedes ankommende Token wird <b>sofort</b> weitergegeben</td></tr><tr><td>Gabelung</td><td>1 Token auf <b>alle</b> Ausgänge</td></tr><tr><td>Vereinigung</td><td>wartet, bis auf <b>allen</b> Eingängen ein Token liegt, dann 1 Token raus</td></tr><tr><td>Ende</td><td>verbraucht alle Tokens („Senke“)</td></tr></tbody></table></div></div></div>
      <h2 style="margin-top:24px">Token-Simulator</h2><p>Klicke auf einen hervorgehobenen Knoten, um ihn zu „feuern“. Bei einer Verzweigung wählst du den Guard. Das Protokoll erklärt jede Regel.</p>
      <div class="row" id="ab">${Object.values(T.ACT).map(a => `<button data-a="${a.key}">${esc(a.name)}</button>`).join('')}</div><div class="sp"></div><div id="sim"></div>
      <hr><div class="row">${quizBtn('aktivitaet')}<button data-mq>Diagramm-Aussagen prüfen (8 Fragen)</button></div><div class="sp"></div><div id="mq"></div>`;
    const go = k => { App.actKey = k; $$('#ab button', box).forEach(b => b.classList.toggle('on', b.dataset.a === k)); tokenSim($('#sim', box), T.ACT[k]); };
    $$('#ab button', box).forEach(b => b.onclick = () => go(b.dataset.a)); go(App.actKey || 'kurs');
    bindQuiz(box);
    $('[data-mq]', box).onclick = () => miniQuiz($('#mq', box), q => q.id.startsWith('a2-d-'), 8, 'Aktivitätsdiagramme lesen');
  }

  function tokenSim(el, A) {
    const N = {}; A.nodes.forEach(n => N[n.id] = n);
    const inE = id => A.edges.map((e, i) => [e, i]).filter(([e]) => e.b === id).map(x => x[1]);
    const outE = id => A.edges.map((e, i) => [e, i]).filter(([e]) => e.a === id).map(x => x[1]);
    let tok, startReady, log, pending, fired;
    const reset = () => { tok = {}; startReady = true; log = ['Start: Klicke auf den Startknoten – er erzeugt genau ein Token.']; pending = null; fired = 0; draw(); };
    const enabled = () => {
      const on = {};
      A.nodes.forEach(n => {
        if (n.t === 'start') { if (startReady) on[n.id] = true; return; }
        const ins = inE(n.id);
        if (n.t === 'join') { if (ins.length && ins.every(i => tok[i] > 0)) on[n.id] = true; }
        else if (ins.some(i => tok[i] > 0)) on[n.id] = true;
      });
      return on;
    };
    const total = () => Object.values(tok).reduce((a, b) => a + b, 0);
    const name = n => n.label ? '„' + n.label + '“' : { start: 'Startknoten', end: 'Endknoten', dec: 'Verzweigung', merge: 'Zusammenführung', fork: 'Gabelung', join: 'Vereinigung' }[n.t];
    function fire(id, choice) {
      const n = N[id], ins = inE(id), outs = outE(id);
      if (n.t === 'dec' && choice == null) { pending = id; draw(); return; }
      if (n.t === 'start') startReady = false;
      else if (n.t === 'join') ins.forEach(i => tok[i]--);
      else { const i = ins.find(i => tok[i] > 0); tok[i]--; }
      let msg = '';
      if (n.t === 'start') { outs.forEach(i => tok[i] = (tok[i] || 0) + 1); msg = 'Startknoten erzeugt genau 1 Token.'; }
      else if (n.t === 'act') { tok[outs[0]] = (tok[outs[0]] || 0) + 1; msg = `Aktion ${name(n)}: 1 Token rein → 1 Token raus.`; }
      else if (n.t === 'merge') { tok[outs[0]] = (tok[outs[0]] || 0) + 1; msg = 'Zusammenführung: Das ankommende Token wird sofort weitergegeben – sie wartet nicht.'; }
      else if (n.t === 'fork') { outs.forEach(i => tok[i] = (tok[i] || 0) + 1); msg = `Gabelung: 1 Token rein → je 1 Token auf alle ${outs.length} Ausgänge. Diese Zweige laufen jetzt parallel.`; }
      else if (n.t === 'join') { tok[outs[0]] = (tok[outs[0]] || 0) + 1; msg = `Vereinigung: Auf allen ${ins.length} Eingängen lag ein Token → genau 1 Token raus.`; }
      else if (n.t === 'dec') { tok[choice] = (tok[choice] || 0) + 1; msg = `Verzweigung: Guard [${A.edges[choice].g}] ist wahr → genau 1 Token auf diesen Ausgang.`; pending = null; }
      else if (n.t === 'end') { msg = 'Endknoten verbraucht das Token.'; }
      fired++; log.push(msg);
      if (n.t === 'end' && total() === 0) log.push(`Fertig: Die Aktivität ist nach ${fired} Schritten beendet. „Neu starten“, um einen anderen Weg zu probieren.`);
      draw();
    }
    function draw() {
      const on = pending ? {} : enabled(), waitJoin = A.nodes.filter(n => n.t === 'join' && inE(n.id).some(i => tok[i] > 0) && !on[n.id]);
      el.innerHTML = `<div class="grid2"><div class="sheet sim">${DG.act(A, { tok, on, clickable: true, hot: pending ? { [pending]: true } : {} })}</div>
        <div class="card"><h3>${esc(A.name)}</h3><p class="small muted">${esc(A.src)}</p>
          ${pending ? `<p><b>Welcher Guard ist wahr?</b></p><div class="row">${outE(pending).map(i => `<button class="pri" data-g="${i}">[${esc(A.edges[i].g)}]</button>`).join('')}</div>` : ''}
          ${waitJoin.length ? `<p class="fb small">Die Vereinigung wartet noch: ${waitJoin.map(j => inE(j.id).filter(i => tok[i] > 0).length + ' von ' + inE(j.id).length).join(', ')} Eingängen haben ein Token.</p>` : ''}
          <ol class="log">${log.map(l => `<li>${esc(l)}</li>`).join('')}</ol>
          <div class="row"><button data-step ${pending || !Object.keys(on).length ? 'disabled' : ''}>Nächster Schritt</button><button class="ghost" data-reset>Neu starten</button></div>
          <p class="small muted">Tokens im Umlauf: ${total() + (startReady ? 1 : 0)}</p></div></div>`;
      $$('[data-node]', el).forEach(g => { g.onclick = () => fire(g.dataset.node); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(g.dataset.node); } }; });
      $$('[data-g]', el).forEach(b => b.onclick = () => fire(pending, +b.dataset.g));
      $('[data-reset]', el).onclick = reset;
      const st = $('[data-step]', el); if (st) st.onclick = () => { const k = Object.keys(on)[0]; if (k) fire(k); };
      const lg = $('.log', el); lg.scrollTop = lg.scrollHeight;
    }
    reset();
  }

  function fsmTab(box) {
    box.innerHTML = `<div class="grid2"><div class="card"><h3>Notation</h3><ul class="tight"><li><b>Zustand</b> (abgerundetes Rechteck/Oval): eine Bedingung oder Situation</li><li><b>Ereignis:</b> ein Reiz, der einen Übergang auslösen kann</li><li><b>Transition</b> (Pfeil) zwischen zwei Zuständen</li>
      <li>genau ein <b>Startzustand</b> (gefüllter Kreis) und ein <b>Endzustand</b> (Bullauge)</li><li><b>Zusammengesetzter Zustand:</b> hat Unterzustände und einen eigenen Startzustand – vermeidet doppelte Übergänge</li></ul>
      <h3>Ausgaben</h3><p class="small"><b>Mealy</b> (an der Transition): <code>ereignis [guard] / aktion</code><br><b>Moore</b> (im Zustand): <code>entry / …</code> beim Betreten · <code>do / …</code> solange aktiv · <code>exit / …</code> beim Verlassen</p>
      ${sheet(DG.fsm({ w: 560, h: 150, start: { x: 30, y: 70, to: 'w' }, states: [{ id: 'w', name: 'working', x: 170, y: 70, w: 200, inner: ['entry / checkin()', 'do / work()', 'exit / checkout()'] }], finals: [{ id: 'e', x: 520, y: 70 }], tr: [{ a: 'w', b: 'e', ev: 'workFinished [time >= 17:00] / openDrink()', lx: 400, ly: 58 }] }))}
      <p class="small muted">Wenn workFinished eintritt UND time ≥ 17:00 gilt, DANN openDrink() ausführen.</p></div>
      <div class="card"><h3>Wann wird eine Ereignisfolge akzeptiert?</h3><ol class="tight"><li>Starte im Startzustand.</li><li>Nimm das erste Ereignis der Folge. Passt ein ausgehender Übergang, nimm ihn und streiche das Ereignis.</li><li>Ist der <b>Endzustand erreicht und die Folge leer</b> → <b>akzeptiert</b>.</li></ol>
      <p><b>Nicht akzeptiert</b>, wenn</p><ol class="tight"><li>die Folge leer ist, aber der Endzustand nicht erreicht,</li><li>der Endzustand erreicht ist, aber noch Ereignisse übrig sind,</li><li>für das aktuelle Ereignis kein Übergang passt.</li></ol></div></div>
      <h2 style="margin-top:24px">Automaten-Tester</h2><p>Baue eine Ereignisfolge aus den Buttons und sieh live, wo der Automat steht. Oder lass dir eine Folge geben und sag vorher, ob sie akzeptiert wird.</p>
      <div class="row" id="mb">${Object.values(T.FSM).map(m => `<button data-m="${m.key}">${esc(m.name)}</button>`).join('')}</div><div class="sp"></div><div id="ft"></div>
      <hr><div class="row">${quizBtn('zustand')}<button data-mq>Ereignisfolgen prüfen (10 Fragen)</button></div><div class="sp"></div><div id="mq"></div>`;
    const go = k => { App.fsmKey = k; $$('#mb button', box).forEach(b => b.classList.toggle('on', b.dataset.m === k)); fsmLab($('#ft', box), T.FSM[k]); };
    $$('#mb button', box).forEach(b => b.onclick = () => go(b.dataset.m)); go(App.fsmKey || 'corona');
    bindQuiz(box);
    $('[data-mq]', box).onclick = () => miniQuiz($('#mq', box), q => /^z2-[a-z]+-\d-\d+$/.test(q.id), 10, 'Ereignisfolgen');
  }

  const VTXT = ['Akzeptiert', 'Nicht akzeptiert: Folge leer, Endzustand nicht erreicht', 'Nicht akzeptiert: Endzustand erreicht, Folge nicht leer', 'Nicht akzeptiert: kein passender Übergang'];
  function fsmLab(el, m) {
    let seq = [], quiz = null;
    const names = {}; m.states.forEach(s => names[s.id] = s.name); m.finals.forEach(f => names[f.id] = 'Endzustand');
    function draw() {
      const r = DG.runFsm(m, seq), cur = r.path[r.path.length - 1];
      const hide = quiz && !quiz.done;
      el.innerHTML = `<div class="grid2"><div class="sheet">${DG.fsm(m, { cur: hide ? null : cur })}</div><div class="card">
        <h3>${esc(m.name)}</h3><p class="small muted">${esc(m.src)}</p>
        ${quiz ? '' : `<p class="small"><b>Ereignis anhängen:</b></p><div class="row">${m.events.map(e => `<button class="small" data-e="${esc(e)}">${esc(e)}</button>`).join('')}</div>`}
        <p style="margin-top:12px"><b>Folge:</b> <code>{${esc(seq.join(', '))}}</code></p>
        ${hide ? `<p><b>Wird diese Folge akzeptiert?</b></p><div class="opts">${VTXT.map((t, i) => `<button class="opt" data-v="${i}"><span class="k">${i + 1}</span><span>${t}</span></button>`).join('')}</div>`
          : `<p><b>Ablauf:</b> ${esc(r.path.map(p => names[p]).join(' → '))}</p><p class="verdict ${r.ok ? 'ok' : 'bad'}">${VTXT[r.reason]}</p>
          ${r.reason === 3 ? `<p class="small">Im Zustand „${esc(names[cur])}“ gibt es keinen Übergang für „${esc(seq[r.at])}“.</p>` : r.reason === 2 ? `<p class="small">Nach Erreichen des Endzustands bleibt „${esc(seq.slice(r.at).join(', '))}“ übrig.</p>` : ''}`}
        ${quiz && quiz.done ? `<div class="fb ${quiz.ok ? 'ok' : 'bad'}">${quiz.ok ? 'Richtig vorhergesagt.' : 'Leider falsch.'} Score: ${labs().fsm.ok} richtig, ${labs().fsm.no} falsch.</div>` : ''}
        <div class="row" style="margin-top:12px">${quiz ? '<button class="pri" data-q>Nächste Folge</button><button class="ghost" data-free>Selbst bauen</button>' : '<button data-back>Letztes Ereignis entfernen</button><button class="ghost" data-clr>Leeren</button><button class="pri" data-q>Vorhersage-Modus</button>'}</div></div></div>`;
      $$('[data-e]', el).forEach(b => b.onclick = () => { seq.push(b.dataset.e); draw(); });
      const on = (s, f) => { const b = $(s, el); if (b) b.onclick = f; };
      on('[data-back]', () => { seq.pop(); draw(); }); on('[data-clr]', () => { seq = []; draw(); });
      on('[data-free]', () => { quiz = null; seq = []; draw(); });
      on('[data-q]', () => { seq = randomSeq(m); quiz = { done: false }; draw(); });
      $$('[data-v]', el).forEach(b => b.onclick = () => { const st = labs().fsm = labs().fsm || { ok: 0, no: 0 }; quiz.done = true; quiz.ok = +b.dataset.v === r.reason; quiz.ok ? st.ok++ : st.no++; S.save(); draw(); });
      if (hide) App.keyHandler = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 4) { const b = $(`[data-v="${n - 1}"]`, el); b && b.click(); } };
    }
    draw();
  }
  function randomSeq(m) {
    const r = Math.random, target = Math.floor(r() * 4);
    for (let t = 0; t < 200; t++) {
      let cur = m.start.to; const seq = [];
      const len = 2 + Math.floor(r() * 5);
      for (let i = 0; i < len; i++) { if (m.finals.some(f => f.id === cur)) break; const o = m.tr.filter(x => x.a === cur || (m.parent && m.parent[cur] === x.a)); const x = o[Math.floor(r() * o.length)]; seq.push(x.ev); cur = x.b; }
      if (target === 1 && seq.length > 1) seq.pop();
      if (target === 2) seq.push(m.events[Math.floor(r() * m.events.length)]);
      if (target === 3) seq.splice(Math.floor(r() * seq.length), 0, m.events[Math.floor(r() * m.events.length)]);
      if (seq.length && DG.runFsm(m, seq).reason === target) return seq;
    }
    return [m.events[0]];
  }

  function seqTab(box) {
    const ex = T.SEQ.vorlesung;
    box.innerHTML = `<div class="grid2"><div>${sheet(DG.seq(ex))}<p class="small muted">Beispiel nach V04, Folie 39 (übersetzt). Durchgezogen mit gefüllter Spitze = synchron, gestrichelt = Return, offene Spitze = asynchron.</p></div>
      <div class="card"><h3>Notation</h3><ul class="tight"><li><b>Senkrecht = Zeit</b> (läuft nach unten), <b>waagrecht = Rollen/Objekte</b></li><li>Kopf: <code><u>name: Klasse</u></code>, darunter die gestrichelte <b>Lebenslinie</b></li><li><b>Aktivierungsbalken:</b> solange eine Operation läuft</li>
        <li><b>Synchrone Nachricht:</b> gefüllte Spitze, Sender wartet auf das <b>Return</b> (gestrichelt)</li><li><b>Asynchrone Nachricht:</b> offene Strichspitze, Sender wartet nicht</li><li><b>Zerstörung:</b> Kreuz am Ende der Lebenslinie</li></ul>
        <h3>Regeln</h3><ul class="tight"><li>Aktivität beginnt an der Rolle oder mit einer Nachricht</li><li>Nur aktive Objekte senden Nachrichten</li><li>Jede synchrone Nachricht hat ihr eigenes Return – und jedes Return seine eigene synchrone Nachricht</li><li>Aktivierungen beliebig, aber endlich tief schachtelbar</li><li>Ein zerstörtes Objekt bleibt für immer tot</li><li>Reihenfolge je Lebenslinie zählt, Abstände bedeuten keine Zeitvorgaben</li></ul></div></div>
      <h2 style="margin-top:24px">Fehlerfinder</h2><p>Jedes Diagramm verletzt höchstens eine Regel. Welche?</p><div class="row"><button class="pri" data-ff>Fehlerfinder starten (8 Diagramme)</button>${quizBtn('sequenz')}</div><div class="sp"></div><div id="ff"></div>`;
    bindQuiz(box);
    $('[data-ff]', box).onclick = () => miniQuiz($('#ff', box), q => q.cat === 'sequenz' && !!q.svg, 8, 'Fehlerfinder');
  }

  /* ================= KOMPONENTEN, ARCHITEKTUR, UML-ÜBERBLICK (V04) ================= */
  views.architektur = el => {
    el.innerHTML = `<h1>Komponenten, Architektur &amp; UML-Überblick</h1><p class="lead">Vorlesung 04 und Quiz SE04: Modellbegriff, die 14 UML-Diagrammtypen, Komponentendiagramme und Architekturprinzipien.</p>
      <h2>1. Modelle und UML</h2>
      <div class="grid2"><div class="card"><h3>Modell nach Stachowiak (1973)</h3><ul class="tight"><li><b>Abbildung:</b> Modelle bilden die Realität ab.</li><li><b>Verkürzung:</b> Modelle reduzieren die Realität auf das Wesentliche.</li><li><b>Pragmatik:</b> Modelle werden für einen bestimmten Zweck gebaut.</li></ul>
        <p class="small"><b>System Modeling</b> (Sommerville): abstrakte Modelle aus verschiedenen Sichten – im RE, im Design und zur Dokumentation. <b>Syntax</b> = Form, <b>Semantik</b> = Bedeutung. UML von <b>Booch, Jacobson, Rumbaugh</b>. Modellieren heißt <b>Abstraktion</b> trainieren.</p></div>
        <div class="card"><h3>14 Diagrammtypen</h3><div class="grid2" style="gap:12px"><div><b>Struktur</b> (statisch)<ul class="tight small">${T.UMLTYPES.S.map(x => `<li>${x}</li>`).join('')}</ul></div><div><b>Verhalten</b> (dynamisch)<ul class="tight small">${T.UMLTYPES.V.map((x, i) => `<li>${x}${i >= 3 ? ' <span class="muted">(Interaktion)</span>' : ''}</li>`).join('')}</ul></div></div></div></div>
      <div class="sp"></div><div id="ut"></div>
      <h2 style="margin-top:28px">2. Komponentendiagramm</h2>
      <div class="grid2"><div>${sheet(DG.comp(T.COMP.mail))}<p class="small muted">${esc(T.COMP.mail.name)}: Lolli = angebotenes (provided) Interface, Halbkreis = benötigtes (required) Interface.</p></div>
        <div class="card"><h3>Begriffe</h3><ul class="tight"><li><b>Komponente:</b> austauschbarer Systemteil, der Interfaces realisiert</li><li><b>Provided Interface:</b> Dienst, den die Komponente anbietet</li><li><b>Required Interface:</b> Dienst, den sie von anderen braucht</li><li><b>Port:</b> Fenster in eine gekapselte Komponente; <b>Delegate</b> verbindet Interfaces mit Ports</li></ul>
        <h3>Regeln</h3><ul class="tight small"><li>Komponentennamen sind eindeutig</li><li>beliebig viele required/provided Interfaces</li><li><b>jedes required Interface ist mit einem provided verbunden</b></li><li>jede Komponente direkt oder indirekt mit jeder anderen verbunden</li><li>Teilkomponenten beliebig tief verschachtelbar, nach außen über Ports</li></ul>
        <p class="small">Java: Eine Klasse, die ein Interface <code>implements</code>, bietet es an (provided); wer es nutzt, benötigt es (required). Komponentendiagramme beschreiben v. a. die <b>Entwicklungssicht</b>.</p></div></div>
      <h2 style="margin-top:28px">3. Architekturprinzipien (Quiz SE04)</h2>
      <div class="grid3">${T.ARCH.map(([n, d]) => `<div class="card"><h3>${esc(n)}</h3><p class="small" style="margin:0">${esc(d)}</p></div>`).join('')}</div>
      <div class="sp"></div><div class="grid2"><div class="card"><h3>Kopplung und Kohäsion</h3>${couplingSvg()}<p class="small">Links: viele Abhängigkeiten zwischen Modulen (hohe Kopplung). Rechts: Module sind intern stark verbunden, untereinander lose (<b>Low Coupling, High Cohesion</b>) – das verbessert die langfristige Wartbarkeit.</p></div>
        <div><h3>Prinzip erkennen</h3><div id="ar"></div></div></div>
      <hr><div class="row">${quizBtn('architektur')}${quizBtn('uml', 'Quiz UML & Modellierung')}</div>`;
    App.sorter($('#ut', el), { id: 'umltypes', title: 'Struktur oder Verhalten?', items: [...T.UMLTYPES.S.map(t => ({ t, k: 'S' })), ...T.UMLTYPES.V.map(t => ({ t, k: 'V' }))], opts: { S: 'Strukturdiagramm', V: 'Verhaltensdiagramm' } });
    App.sorter($('#ar', el), { id: 'arch', title: 'Welches Prinzip?', items: T.ARCH.map(([n, d], i) => ({ t: d, k: n, seed: i })), opts: it => fourOf(T.ARCH.map(x => x[0]), it.k, 31 + it.seed) });
    bindQuiz(el);
  };
  function couplingSvg() {
    const box = (x, y, l) => `<rect x="${x}" y="${y}" width="70" height="46" rx="6" class="u-box"/><text class="dg-t" x="${x + 35}" y="${y + 24}" dominant-baseline="middle">${l}</text>`;
    const dot = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="4" style="fill:var(--teal)"/>`;
    return DG.wrap(520, 200, id => {
      let s = `<text class="dg-tt" x="20" y="18">hohe Kopplung</text><text class="dg-tt" x="290" y="18">Low Coupling, High Cohesion</text>`;
      s += box(20, 40, 'A') + box(150, 40, 'B') + box(20, 130, 'C') + box(150, 130, 'D');
      [[90, 55, 150, 55], [90, 75, 150, 145], [55, 86, 55, 130], [185, 86, 185, 130], [90, 150, 150, 70], [90, 165, 150, 165], [70, 86, 160, 130]].forEach(l => s += `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" class="u-line"/>`);
      s += `<rect x="290" y="40" width="100" height="136" rx="8" class="u-box"/><rect x="410" y="40" width="100" height="136" rx="8" class="u-box"/>`;
      [[320, 70], [360, 80], [330, 120], [365, 150], [440, 70], [480, 90], [450, 140], [485, 150]].forEach(p => s += dot(p[0], p[1]));
      [[320, 70, 360, 80], [360, 80, 330, 120], [330, 120, 365, 150], [320, 70, 330, 120], [440, 70, 480, 90], [480, 90, 450, 140], [450, 140, 485, 150], [440, 70, 450, 140]].forEach(l => s += `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" style="stroke:var(--teal);stroke-width:1.5"/>`);
      s += `<line x1="390" y1="108" x2="410" y2="108" class="u-line"/>`;
      return s;
    }, 'Kopplung und Kohäsion im Vergleich');
  }
})();
