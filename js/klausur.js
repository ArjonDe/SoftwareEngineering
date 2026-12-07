/* Klausurvorbereitung und Klausur Exact */
(function () {
  const App = window.App, S = window.Store, B = window.BANK, DG = window.DG, T = window.TOPICS, K = window.KDATA;
  const esc = DG.esc, $ = App.$, $$ = App.$$, views = App.views;
  const labs = () => (S.s.labs = S.s.labs || {});
  const CAT = { agil: 'prozesse', re: 'stories', uml: 'klassen' };
  const SRC = { agil: 'Moodle-Quiz SE02', re: 'Moodle-Quiz SE03', uml: 'Moodle-Quiz SE04' };

  /* Originalfragen als Quizfragen */
  const MQ = K.MOODLE.map((m, i) => {
    const order = B.shuffle(m.o.map((o, j) => j), B.hash('mo' + i));
    return { id: 'mo-' + i, cat: CAT[m.t], t: m.t, q: esc(m.q), opts: order.map(j => esc(m.o[j])), a: order.indexOf(0), ex: 'Originalfrage aus ' + SRC[m.t] + '.' };
  });
  App.MOODLEQ = MQ;
  const MPOOL = { agil: ['agil'], re: ['re'], story: ['re'], uc: [], cockburn: [], class: ['uml'] };
  const BANKCAT = { agil: 'prozesse', re: 're', story: 'stories', uc: 'stories', cockburn: 'stories', class: 'klassen' };
  const TRAIN = { agil: [['#prozesse', 'Lernseite Prozesse (Manifest-, Scrum-, XP-Trainer)']], re: [['#re', 'Lernseite RE (Anforderungsarten-, Lasten/Pflichten-, Stakeholder-Trainer)']], story: [['#stories', 'Story-Check und INVEST-Trainer']], uc: [['#stories', 'Use-Case-Diagramm und include/extend-Quiz']], cockburn: [['#stories', 'Cockburn-Feld-Trainer mit OBD2-Beispiel']], class: [['#multi', 'Multiplizitäten'], ['#trainer', 'Multiplizitäten-Trainer'], ['#ak', 'Aggregation vs. Komposition'], ['#playground', 'UML-Playground']] };

  /* ---------- Klausurvorbereitung ---------- */
  const CLASSDEMO = { classes: [
    { id: 'b', name: 'Building', x: 20, y: 20 }, { id: 'r', name: 'Room', x: 280, y: 20 }, { id: 'w', name: 'Wall', x: 540, y: 20 }, { id: 'd', name: 'Door', x: 280, y: 160 },
    { id: 'c', name: 'Course', kind: 'abstract', attrs: ['- name: String', '- cp: Int = 6', '# count: Int'], ops: ['+ getName(): String', '~ setName(newName: String)'], x: 20, y: 270 },
    { id: 'l', name: 'Lecture', x: 20, y: 470 }, { id: 's', name: 'Seminar', x: 220, y: 470 },
    { id: 'n', name: 'NamedObject', kind: 'interface', ops: ['+ getName(): String'], x: 460, y: 300 }],
    rels: [{ a: 'b', b: 'r', t: 'comp', ma: '1', mb: '1..*' }, { a: 'r', b: 'w', t: 'agg', ma: '*', mb: '3..*' }, { a: 'r', b: 'd', t: 'assoc', ma: '*', mb: '*' },
      { a: 'l', b: 'c', t: 'gen' }, { a: 's', b: 'c', t: 'gen' }, { a: 'c', b: 'n', t: 'real' }] };

  views.vorbereitung = el => {
    const kv = labs().kv = labs().kv || {};
    const cur = App.kvTab || 'agil';
    const prog = t => { const n = t.check.length, d = t.check.filter((c, i) => kv[t.id + i]).length; return [d, n]; };
    const all = K.PREP.reduce((a, t) => { const [d, n] = prog(t); return [a[0] + d, a[1] + n]; }, [0, 0]);
    el.innerHTML = `<h1>Klausurvorbereitung</h1>
      <p class="lead">Die Klausurthemen laut Ankündigung: <b>Agile Development und Projektmethodik, Requirements Engineering, User Stories, Use-Case-Diagramm, Cockburn-Template und UML-Klassendiagramm</b>. Jedes Thema enthält die Lernziele der Folien, das komplette Kernwissen aus den Vorlesungsunterlagen, typische Fallen, eine Musteraufgabe, die Originalfragen aus Moodle und eine Checkliste.</p>
      <div class="card"><div class="row" style="justify-content:space-between"><b>Dein Stand: ${all[0]} von ${all[1]} Punkten abgehakt</b><a href="#exact">Zur Klausur Exact →</a></div><div class="meter" style="margin-top:8px"><i style="width:${Math.round(100 * all[0] / all[1])}%"></i></div></div>
      <div class="sp"></div>
      <div class="kover">${K.PREP.map(t => { const [d, n] = prog(t); return `<button class="kt${t.id === cur ? ' on' : ''}" data-k="${t.id}"><b>${esc(t.title)}</b><span class="small">${d}/${n} abgehakt</span><span class="meter"><i style="width:${Math.round(100 * d / n)}%"></i></span></button>`; }).join('')}</div>
      <div class="sp"></div><div id="kb"></div>`;
    $$('[data-k]', el).forEach(b => b.onclick = () => { App.kvTab = b.dataset.k; views.vorbereitung(el); $('#kb', el).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    const t = K.PREP.find(x => x.id === cur), box = $('#kb', el);
    const mq = MQ.filter(q => MPOOL[t.id].includes(q.t));
    const bq = (B.byCat[BANKCAT[t.id]] || []).length;
    box.innerHTML = `<h2>${esc(t.title)}</h2><p><span class="pill">${esc(t.src)}</span></p>
      <div class="card"><h3>Lernziele laut Vorlesung</h3><ul class="tight">${t.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
      <div class="sp"></div>
      ${t.diagram ? `<div class="sheet">${DG.uc(T.UC[t.diagram])}</div><p class="small muted">Book-a-Mensa nach V03, Folie 78 (übersetzt).</p>` : ''}
      ${t.id === 'class' ? `${App.diagram(CLASSDEMO, { alt: 'Beispiele der Folien 22 bis 27' })}<p class="small muted">Beispiele der Folien 22–27: Komposition, Aggregation, Assoziation, Attribute mit Sichtbarkeit, abstrakte Klasse mit Generalisierung, Realisierung eines Interfaces.</p>` : ''}
      <div class="kgrid">${t.blocks.map(([h, html]) => `<div class="card"><h3>${esc(h)}</h3>${html}</div>`).join('')}</div>
      <div class="sp"></div>
      <div class="grid2"><div class="card warnc"><h3>Klausurfallen</h3><ul class="tight">${t.traps.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="card"><h3>Checkliste: Das kann ich</h3>${t.check.map((c, i) => `<label class="chk"><input type="checkbox" data-c="${t.id + i}"${kv[t.id + i] ? ' checked' : ''}> ${esc(c)}</label>`).join('')}</div></div>
      <div class="sp"></div>
      <div class="card"><h3>Typische Klausuraufgabe</h3><p>${esc(t.task.q)}</p><details class="sol"><summary>Musterlösung anzeigen</summary><p>${t.task.a}</p></details></div>
      <div class="sp"></div>
      <div class="card"><h3>Üben</h3><div class="row">
        ${mq.length ? `<button class="pri" data-mo>Originalfragen aus Moodle (${mq.length})</button>` : ''}
        ${bq ? `<button data-bq>Übungsfragen zum Thema (${bq})</button>` : ''}
        ${TRAIN[t.id].map(([h, l]) => `<a class="btn" href="${h}">${esc(l)}</a>`).join('')}</div><div class="sp"></div><div id="kq"></div></div>`;
    $$('[data-c]', box).forEach(c => c.onchange = () => { kv[c.dataset.c] = c.checked; S.save(); const y = window.scrollY; views.vorbereitung(el); window.scrollTo(0, y); });
    const mo = $('[data-mo]', box); if (mo) mo.onclick = () => { App.runSession($('#kq', box), B.shuffle(mq.slice(), Date.now() % 1e6), 'Moodle-Originalfragen'); };
    const bb = $('[data-bq]', box); if (bb) bb.onclick = () => { App.quizPreset = { cat: BANKCAT[t.id], autostart: true }; location.hash = 'quiz'; };
  };

  /* ---------- Klausur Exact ---------- */
  const MIN = 90, TOTAL = 100;
  const ex = () => labs().exact;
  const grade = p => K.SCALE.find(([g]) => p >= g)[1];
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const partKey = (ti, p) => `${ti}${p.nr}`;
  const optsOf = o => Object.keys(o).map(k => [k, o[k]]);

  function newExam(v) {
    const pick = (t, n) => B.shuffle(MQ.filter(q => q.t === t), Date.now() % 1e6 + n).slice(0, n).map(q => q.id);
    labs().exact = { v, t0: Date.now(), ans: {}, mc: [...pick('agil', 8), ...pick('re', 8), ...pick('uml', 4)], mca: {}, rub: {}, sub: false };
    S.save();
  }

  function autoPoints(st) {
    const V = K.VARIANTS[st.v]; let mc = 0, cl = 0;
    st.mc.forEach(id => { const q = MQ.find(x => x.id === id); if (q && +st.mca[id] === q.a) mc++; });
    V.tasks.forEach((tk, ti) => tk.parts.forEach(p => {
      if (p.type !== 'classify') return;
      const per = p.pts / p.items.length;
      p.items.forEach((it, j) => { if (st.ans[partKey(ti, p) + '-' + j] === it[1]) cl += per; });
    }));
    return { mc, cl };
  }
  function selfPoints(st) { return Object.keys(st.rub).reduce((a, k) => a + (st.rub[k] ? +k.split('|')[1] : 0), 0); }

  views.exact = el => {
    const st = ex();
    if (!st) return startScreen(el);
    if (!st.sub && Date.now() - st.t0 > MIN * 60000) { st.sub = true; st.late = true; st.sec = MIN * 60; S.save(); }
    if (st.sub) return resultScreen(el, st);
    examScreen(el, st);
  };

  function startScreen(el) {
    const hist = S.s.exams.filter(h => h.t && h.t.startsWith('Exact')).slice().reverse();
    el.innerHTML = `<h1>Klausur Exact</h1>
      <p class="lead">Eine vollständige Probeklausur unter Prüfungsbedingungen: 90 Minuten, 100 Punkte, nur die Klausurthemen. Teil A besteht aus <b>Originalfragen der Moodle-Quizze</b>, die übrigen Aufgaben folgen den Aufgabentypen der Vorlesung: klassifizieren, erklären, formulieren und zeichnen.</p>
      <div class="grid2"><div class="card"><h3>Deckblatt</h3><table class="stack"><tbody>
        <tr><td>Bearbeitungszeit</td><td><b>90 Minuten</b></td></tr><tr><td>Gesamtpunktzahl</td><td><b>100 Punkte</b></td></tr><tr><td>Hilfsmittel</td><td>keine; Papier und Stift für die Diagramme</td></tr><tr><td>Bestanden</td><td>ab 50 Punkten</td></tr></tbody></table>
        <p class="small muted" style="margin-top:8px">Hinweis: Das offizielle Klausurformat steht nicht in den Unterlagen. Aufbau, Punkte und Notenschlüssel sind eine realistische Nachbildung, keine offizielle Vorgabe.</p>
        <h3 style="margin-top:14px">Aufbau</h3><ol class="tight"><li>Multiple Choice: 20 Moodle-Originalfragen (20 P)</li><li>Vorgehensmodelle und agile Entwicklung (12 P)</li><li>Requirements Engineering (18 P)</li><li>User Stories (10 P)</li><li>Use-Case-Diagramm zeichnen (14 P)</li><li>Cockburn-Template ausfüllen (12 P)</li><li>UML-Klassendiagramm zeichnen (14 P)</li></ol>
        <p>Automatisch bewertet werden Multiple Choice und Zuordnungen. Offene Aufgaben und Zeichnungen bewertest du nach der Abgabe selbst mit dem <b>Bewertungsschema</b> und der Musterlösung.</p>
        <div class="row">${Object.keys(K.VARIANTS).map(k => `<button class="${k === 'A' ? 'pri' : ''}" data-v="${k}">${esc(K.VARIANTS[k].title)} starten</button>`).join('')}</div></div>
      <div class="card"><h3>Bisherige Versuche</h3>${hist.length ? `<table class="stack"><thead><tr><th>Datum</th><th>Variante</th><th>Punkte</th><th>Note</th><th>Zeit</th></tr></thead><tbody>${hist.map(h => `<tr><td>${new Date(h.d).toLocaleDateString('de-DE')}</td><td>${esc(h.t.slice(6))}</td><td>${Math.round(h.s * 10) / 10}/${h.n}</td><td>${grade(100 * h.s / h.n)}</td><td>${fmt(h.sec)} min</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Noch kein Versuch.</p>'}
        <h3 style="margin-top:14px">Notenschlüssel (üblich, Richtwert)</h3><p class="small">${K.SCALE.slice(0, -1).map(([g, n]) => `ab ${g} P → ${n}`).join(' · ')} · unter 50 P → 5,0</p></div></div>`;
    $$('[data-v]', el).forEach(b => b.onclick = () => { newExam(b.dataset.v); window.scrollTo(0, 0); views.exact(el); });
  }

  function partHTML(ti, p, st) {
    const k = partKey(ti, p), v = id => esc(st.ans[id] || '');
    let body = '';
    if (p.type === 'open') body = `<textarea data-a="${k}" rows="5" placeholder="Deine Antwort">${v(k)}</textarea>`;
    if (p.type === 'classify') {
      const o = optsOf(p.opts);
      body = `<table class="ktab"><tbody>${p.items.map((it, j) => `<tr><td>${esc(it[0])}</td><td><select data-a="${k}-${j}" aria-label="Zuordnung"><option value="">– wählen –</option>${o.map(([key, l]) => `<option value="${key}"${st.ans[k + '-' + j] === key ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>`;
    }
    if (p.type === 'draw') body = `<p class="small muted">Zeichne auf Papier wie in der echten Klausur. Optional kannst du hier Stichpunkte notieren.</p><textarea data-a="${k}" rows="3" placeholder="Notizen (optional)">${v(k)}</textarea>`;
    if (p.type === 'cockburn') body = `<div class="cock">${K.COCK.map(([f, l]) => `<label>${esc(l)}<textarea data-a="${k}-${f}" rows="${f === 'MSS' || f === 'Ext' ? 5 : 2}">${v(k + '-' + f)}</textarea></label>`).join('')}</div>`;
    return `<div class="kpart"><div class="row" style="justify-content:space-between;align-items:baseline"><b>${p.nr})</b><span class="pill">${p.pts} P</span></div><p>${p.q}</p>${body}</div>`;
  }

  function examScreen(el, st) {
    const V = K.VARIANTS[st.v];
    el.innerHTML = `<div class="exhead"><b>${esc(V.title)}</b><span id="clk" class="mono"></span><button class="pri" id="sub">Abgeben</button></div>
      <h1>Klausur Software Engineering</h1><div class="card"><b>Szenario:</b> ${esc(V.intro)}</div><div class="sp"></div>
      <section class="ktask"><h2>Aufgabe 1: Multiple Choice <span class="pill">20 P</span></h2><p class="small muted">Je Frage genau eine richtige Antwort, 1 Punkt.</p>
      ${st.mc.map((id, i) => { const q = MQ.find(x => x.id === id); return `<div class="mcq"><p><b>${i + 1}.</b> ${q.q}</p>${q.opts.map((o, j) => `<label class="chk"><input type="radio" name="${id}" value="${j}"${+st.mca[id] === j && st.mca[id] != null ? ' checked' : ''}> ${o}</label>`).join('')}</div>`; }).join('')}</section>
      ${V.tasks.map((tk, ti) => `<section class="ktask"><h2>Aufgabe ${ti + 2}: ${esc(tk.title)} <span class="pill">${tk.parts.reduce((a, p) => a + p.pts, 0)} P</span></h2>${tk.parts.map(p => partHTML(ti, p, st)).join('')}</section>`).join('')}
      <div class="row"><button class="pri" id="sub2">Klausur abgeben</button><button class="ghost" id="abort">Abbrechen (verwerfen)</button></div>`;
    let tmr;
    const saveSoon = () => { clearTimeout(tmr); tmr = setTimeout(() => S.save(), 400); };
    $$('[data-a]', el).forEach(i => { i.oninput = i.onchange = () => { st.ans[i.dataset.a] = i.value; saveSoon(); }; });
    $$('.mcq input', el).forEach(r => r.onchange = () => { st.mca[r.name] = +r.value; saveSoon(); });
    const submit = () => {
      const open = st.mc.filter(id => st.mca[id] == null).length;
      if (open && !confirm(`${open} Multiple-Choice-Fragen sind unbeantwortet. Trotzdem abgeben?`)) return;
      st.sub = true; st.sec = Math.round((Date.now() - st.t0) / 1000); S.save(); window.scrollTo(0, 0); views.exact(el);
    };
    $('#sub', el).onclick = $('#sub2', el).onclick = submit;
    $('#abort', el).onclick = () => { if (confirm('Klausur verwerfen? Deine Antworten gehen verloren.')) { delete labs().exact; S.save(); views.exact(el); } };
    const tick = () => {
      const c = $('#clk', el); if (!c || ex() !== st || st.sub) return clearInterval(iv);
      const left = MIN * 60 - (Date.now() - st.t0) / 1000;
      if (left <= 0) { clearInterval(iv); st.sub = true; st.late = true; st.sec = MIN * 60; S.save(); window.scrollTo(0, 0); views.exact(el); return; }
      c.textContent = `noch ${fmt(left)}`; c.classList.toggle('low', left < 600);
    };
    const iv = setInterval(tick, 1000); tick();
  }

  function resultScreen(el, st) {
    const V = K.VARIANTS[st.v], { mc, cl } = autoPoints(st);
    const total = () => Math.round((mc + cl + selfPoints(st)) * 10) / 10;
    const rubBox = (key, rows) => rows.map(([t, p], i) => { const id = `${key}#${i}|${p}`; return `<label class="chk"><input type="checkbox" data-r="${id}"${st.rub[id] ? ' checked' : ''}> ${esc(t)} <span class="pill">${p} P</span></label>`; }).join('');
    const yours = t => t ? `<div class="yours">${esc(t)}</div>` : '<div class="yours muted">keine Antwort</div>';
    const part = (ti, p) => {
      const k = partKey(ti, p);
      let h = `<div class="kpart"><div class="row" style="justify-content:space-between;align-items:baseline"><b>${p.nr})</b><span class="pill">${p.pts} P</span></div><p>${p.q}</p>`;
      if (p.type === 'classify') {
        const o = p.opts;
        h += `<table class="ktab"><tbody>${p.items.map((it, j) => { const a = st.ans[k + '-' + j], ok = a === it[1]; return `<tr><td>${esc(it[0])}</td><td><span class="pill ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${esc(a ? o[a] : 'keine Wahl')}</span>${ok ? '' : `<br><span class="small">Richtig: <b>${esc(o[it[1]])}</b></span>`}</td></tr>`; }).join('')}</tbody></table>`;
      } else if (p.type === 'cockburn') {
        h += `<table class="ktab cmp"><thead><tr><th>Feld</th><th>Deine Antwort</th><th>Musterlösung</th></tr></thead><tbody>${K.COCK.map(([f, l]) => `<tr><td><b>${esc(l)}</b></td><td>${yours(st.ans[k + '-' + f])}</td><td class="pre">${esc(p.sol[f])}</td></tr>`).join('')}</tbody></table>
          <div class="rub"><b>Bewertungsschema</b>${rubBox(k, K.COCK.map(([f, l, pt]) => [l + ' vollständig und korrekt', pt]))}</div>`;
      } else {
        if (p.type === 'open') h += `<div class="cmp2"><div><b>Deine Antwort</b>${yours(st.ans[k])}</div><div><b>Musterlösung</b><div class="solx">${esc(p.sol)}</div></div></div>`;
        if (p.type === 'draw') h += `${st.ans[k] ? `<b>Deine Notizen</b>${yours(st.ans[k])}` : ''}<b>Musterlösung</b>${p.uc ? `<div class="sheet">${DG.uc(K.UCS[p.uc])}</div>` : App.diagram(K.CDS[p.cd], { alt: 'Musterlösung Klassendiagramm' })}`;
        h += `<div class="rub"><b>Bewertungsschema</b> – hake ab, was deine Lösung erfüllt${rubBox(k, p.rub)}</div>`;
      }
      return h + '</div>';
    };
    el.innerHTML = `<h1>Auswertung · ${esc(V.title)}</h1>
      ${st.late ? '<div class="fb bad">Die Zeit ist abgelaufen, die Klausur wurde automatisch abgegeben.</div><div class="sp"></div>' : ''}
      <div class="card exsum"><div><span class="small muted">Gesamt</span><div class="big" id="tot">${total()}</div><span class="small">von ${TOTAL} Punkten</span></div>
        <div><span class="small muted">Note (Richtwert)</span><div class="big" id="gr">${grade(total())}</div></div>
        <div class="small">Automatisch: Multiple Choice <b>${mc}/20</b>, Zuordnungen <b>${Math.round(cl * 10) / 10}</b> P<br>Selbstbewertung: <b id="sp">${selfPoints(st)}</b> P<br>Zeit: ${fmt(st.sec || 0)} min</div></div>
      <p class="small muted">Bewerte jetzt die offenen Aufgaben ehrlich mit den Häkchen. Die Summe aktualisiert sich sofort. Danach speichern.</p>
      <div class="row"><button class="pri" id="exsave">Ergebnis speichern</button><button id="again">Neue Klausur</button></div>
      <section class="ktask"><h2>Aufgabe 1: Multiple Choice <span class="pill">${mc}/20 P</span></h2>
      ${st.mc.map((id, i) => { const q = MQ.find(x => x.id === id), a = st.mca[id], ok = +a === q.a && a != null; return `<div class="mcq"><p><b>${i + 1}.</b> ${q.q} <span class="pill ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'}</span></p>${ok ? '' : `<p class="small">${a != null ? `Deine Antwort: ${q.opts[a]}<br>` : ''}Richtig: <b>${q.opts[q.a]}</b></p>`}</div>`; }).join('')}</section>
      ${V.tasks.map((tk, ti) => `<section class="ktask"><h2>Aufgabe ${ti + 2}: ${esc(tk.title)}</h2>${tk.parts.map(p => part(ti, p)).join('')}</section>`).join('')}
      <div class="row"><button class="pri" id="exsave2">Ergebnis speichern</button></div>`;
    $$('[data-r]', el).forEach(c => c.onchange = () => { st.rub[c.dataset.r] = c.checked; S.save(); $('#tot', el).textContent = total(); $('#gr', el).textContent = grade(total()); $('#sp', el).textContent = selfPoints(st); });
    const save = () => { S.s.exams.push({ d: Date.now(), s: total(), n: TOTAL, sec: st.sec || 0, t: 'Exact ' + st.v }); delete labs().exact; S.save(); window.scrollTo(0, 0); views.exact(el); };
    $("#exsave", el).onclick = $("#exsave2", el).onclick = save;
    $('#again', el).onclick = () => { if (confirm('Ohne Speichern verwerfen und neu beginnen?')) { delete labs().exact; S.save(); views.exact(el); } };
  }
})();
