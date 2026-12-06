/* GitLab-Simulator: Arbeitsverzeichnis → Staging → lokales Repository → GitLab-Server, mit Animation */
(function () {
  const App = window.App, S = window.Store, esc = window.UML.esc, $ = App.$, $$ = App.$$;
  const FILES = ['SystemVision.md', 'Cockburn_Template.md', 'CustomerJourney.svg', 'UseCaseVerbinden.md', 'README.md', 'Scanner.java'];

  function fresh() {
    return {
      commits: { c1: { id: 'c1', msg: 'Initial commit', p: [], by: 'Team' }, c2: { id: 'c2', msg: 'README ergänzt', p: ['c1'], by: 'Team' } },
      n: 2, remote: { known: ['c1', 'c2'], br: { main: 'c2' } }, cloned: false,
      local: { known: [], br: {}, head: 'main', track: {} }, work: [], staged: [], stash: [], fi: 0,
      ev: {}, log: []
    };
  }
  let G;
  const save = () => { S.s.git.state = G; S.save(); };
  function load() { G = S.s.git.state ? JSON.parse(JSON.stringify(S.s.git.state)) : fresh(); }

  const anc = (id, acc) => { acc = acc || new Set(); if (!id || acc.has(id)) return acc; acc.add(id); (G.commits[id].p || []).forEach(p => anc(p, acc)); return acc; };
  const isAnc = (a, b) => anc(b).has(a); // a ist Vorfahr von b (oder gleich)
  const tip = () => G.local.br[G.local.head];
  const newC = (msg, p, by) => { const id = 'c' + (++G.n); G.commits[id] = { id, msg, p, by: by || 'Du' }; return id; };
  const addKnown = (arr, ids) => { ids.forEach(i => { if (!arr.includes(i)) arr.push(i); }); };

  const MISSIONS = [
    ['clone', 'Projekt klonen', 'Hole dir das Team-Repository von GitLab: git clone.'],
    ['commit', 'Erste Änderung committen', 'Ändere eine Datei, dann git add und git commit.'],
    ['push', 'Commit auf GitLab pushen', 'Bringe deinen Commit mit git push auf den Server.'],
    ['fetch', 'Neues vom Server ansehen, ohne zu mergen', 'Lass eine Kollegin pushen und hole es mit git fetch. Dein main bleibt stehen, nur origin/main bewegt sich.'],
    ['reject', 'Abgelehnten Push lösen', 'Kollegin pusht, du committest – git push wird abgelehnt. Löse es mit git pull und pushe erneut.'],
    ['branch', 'Feature-Branch mergen', 'git checkout -b feature, committen, zurück auf main (git checkout main) und git merge feature.'],
    ['stash', 'Änderungen parken', 'Ändere eine Datei, git stash, dann git stash pop.']
  ];
  function done(k) { if (!S.s.git.done[k]) { S.s.git.done[k] = Date.now(); S.save(); } }

  function run(cmdline) {
    const out = [], o = (t, c) => out.push([t, c || '']);
    let anim = null, expl = '';
    const raw = cmdline.trim(); if (!raw) return;
    G.log.push(['c', '$ ' + raw]);
    S.s.git.cmds++;
    const t = raw.replace(/\s+/g, ' ').match(/"[^"]*"|'[^']*'|\S+/g) || [];
    const need = () => { if (!G.cloned) { o('fatal: kein Git-Repository. Zuerst git clone ausführen.', 'e'); return false; } return true; };
    if (t[0] === 'edit' || t[0] === 'touch') {
      if (!need()) return finish();
      const f = t[1] || FILES[G.fi++ % FILES.length];
      if (!G.work.includes(f)) G.work.push(f);
      o(`${f} geändert.`, 'i'); anim = ['z-work', 'z-work', f];
      expl = `Die Datei ${f} ist jetzt im <b>Arbeitsverzeichnis</b> geändert („modified“). Git kennt die Änderung, hat sie aber noch nicht vorgemerkt.`;
      return finish();
    }
    if (t[0] !== 'git') { o(`Unbekannter Befehl: ${t[0]}. Beispiele: git status, git add ., edit`, 'e'); return finish(); }
    const c = t[1], arg = t.slice(2);
    switch (c) {
      case 'clone':
        if (G.cloned) { o("fatal: Zielpfad 'obd-bigboys' existiert bereits.", 'e'); break; }
        G.cloned = true; G.local.known = G.remote.known.slice(); G.local.br = { main: G.remote.br.main }; G.local.track = Object.assign({}, G.remote.br); G.local.head = 'main';
        o("Klone nach 'obd-bigboys' …"); o(`Empfange Objekte: ${G.remote.known.length} Commits. Fertig.`);
        anim = ['z-remote', 'z-local', 'clone']; done('clone');
        expl = '<b>git clone</b> legt eine vollständige Kopie des Server-Repositorys an: alle Commits, der Branch <code>main</code> und die Remote-Tracking-Branches <code>origin/*</code>. Das Arbeitsverzeichnis enthält die Dateien des letzten Commits.';
        break;
      case 'status':
        if (!need()) break;
        o(`Auf Branch ${G.local.head}`);
        const tr = G.local.track[G.local.head];
        if (tr && tip()) { const ahead = [...anc(tip())].filter(x => !anc(tr).has(x)).length, behind = [...anc(tr)].filter(x => !anc(tip()).has(x)).length; if (ahead || behind) o(`Dein Branch ist ${ahead} Commit(s) vor und ${behind} hinter 'origin/${G.local.head}'.`); else o(`Dein Branch ist auf demselben Stand wie 'origin/${G.local.head}'.`); }
        if (G.staged.length) o('Zum Commit vorgemerkte Änderungen: ' + G.staged.join(', '));
        if (G.work.length) o('Nicht vorgemerkte Änderungen: ' + G.work.join(', '));
        if (!G.staged.length && !G.work.length) o('nichts zu committen, Arbeitsverzeichnis unverändert');
        expl = '<b>git status</b> ändert nichts – es zeigt nur, was in Arbeitsverzeichnis und Staging Area liegt und wie weit dein Branch von origin entfernt ist.';
        break;
      case 'add':
        if (!need()) break;
        if (!G.work.length) { o('Nichts hinzuzufügen – keine geänderten Dateien.', 'i'); break; }
        { const files = arg[0] && arg[0] !== '.' && arg[0] !== '-A' ? G.work.filter(f => f === arg[0]) : G.work.slice();
          if (!files.length) { o(`pathspec '${arg[0]}' passt auf keine Datei`, 'e'); break; }
          G.work = G.work.filter(f => !files.includes(f)); addKnown(G.staged, files); anim = ['z-work', 'z-stage', files.join(', ')]; }
        expl = '<b>git add</b> verschiebt Änderungen in die <b>Staging Area</b> (Index). Dort sammelst du, was in den nächsten Commit soll.';
        break;
      case 'commit': {
        if (!need()) break;
        if (!G.staged.length) { o('nichts zum Commit vorgemerkt (benutze git add)', 'e'); expl = 'Ohne <b>git add</b> ist die Staging Area leer – es gibt nichts zu committen.'; break; }
        const mi = arg.indexOf('-m'), msg = mi >= 0 && arg[mi + 1] ? arg[mi + 1].replace(/^["']|["']$/g, '') : 'Änderungen an ' + G.staged.join(', ');
        const id = newC(msg, tip() ? [tip()] : []);
        G.local.known.push(id); G.local.br[G.local.head] = id;
        o(`[${G.local.head} ${id}] ${msg}`); o(`${G.staged.length} Datei(en) geändert`);
        G.staged = []; anim = ['z-stage', 'z-local', id]; done('commit');
        if (G.local.head !== 'main') G.ev.featureCommit = G.local.head;
        if (G.ev.rejected) G.ev.commitAfterReject = true;
        expl = `<b>git commit</b> speichert die vorgemerkten Änderungen als neuen Commit <code>${id}</code> im <b>lokalen Repository</b>. Der Branch <code>${G.local.head}</code> zeigt jetzt darauf. Auf GitLab ist davon noch nichts angekommen.`;
        break; }
      case 'push': {
        if (!need()) break;
        const br = G.local.head, lt = tip(), rt = G.remote.br[br];
        if (rt && !isAnc(rt, lt)) {
          o(`! [rejected] ${br} -> ${br} (fetch first)`, 'e'); o('error: Updates wurden abgelehnt, weil der Server Commits enthält, die du lokal nicht hast.', 'e'); o('Tipp: erst git pull, dann erneut git push.', 'i');
          G.ev.rejected = true; anim = ['z-local', 'z-remote', 'abgelehnt'];
          expl = '<b>Push abgelehnt:</b> Auf GitLab liegt ein Commit, den dein lokaler Branch nicht enthält. Git überschreibt niemals fremde Arbeit. Lösung: <b>git pull</b> (fetch + merge), dann erneut pushen.';
          break;
        }
        if (rt === lt) { o('Everything up-to-date'); expl = 'Der Server hat bereits denselben Stand.'; break; }
        addKnown(G.remote.known, [...anc(lt)]); G.remote.br[br] = lt; G.local.track[br] = lt;
        o(`To gitlab.nibbler.fh-swf.de:obd-bigboys.git`); o(`   ${rt || '(neu)'}..${lt}  ${br} -> ${br}`);
        anim = ['z-local', 'z-remote', lt];
        if (Object.values(G.commits).some(x => x.by === 'Du' && G.remote.known.includes(x.id))) done('push');
        if (G.ev.rejected && G.ev.pulled) done('reject');
        expl = `<b>git push</b> überträgt deine lokalen Commits auf den <b>GitLab-Server</b>. <code>${br}</code> auf dem Server und <code>origin/${br}</code> bei dir zeigen jetzt auf <code>${lt}</code>. Erst jetzt sieht das Team deine Arbeit.`;
        break; }
      case 'fetch': {
        if (!need()) break;
        const before = G.local.known.length;
        addKnown(G.local.known, G.remote.known); const oldT = Object.assign({}, G.local.track); G.local.track = Object.assign({}, G.remote.br);
        const nw = G.local.known.length - before;
        o(nw ? `Empfange ${nw} neue(n) Commit(s).` : 'Keine neuen Commits.');
        Object.keys(G.local.track).forEach(b => { if (oldT[b] !== G.local.track[b]) o(`   ${oldT[b] || '(neu)'}..${G.local.track[b]}  ${b} -> origin/${b}`); });
        anim = ['z-remote', 'z-local', nw ? nw + ' neu' : 'fetch'];
        if (nw && G.local.br.main !== G.local.track.main) done('fetch');
        expl = '<b>git fetch</b> lädt neue Commits vom Server und bewegt nur die Remote-Tracking-Branches (<code>origin/main</code>). Dein eigener Branch und dein Arbeitsverzeichnis bleiben unverändert – du kannst erst ansehen, dann mergen.';
        break; }
      case 'pull': {
        if (!need()) break;
        addKnown(G.local.known, G.remote.known); G.local.track = Object.assign({}, G.remote.br);
        const r = merge('origin/' + G.local.head, o);
        anim = ['z-remote', 'z-local', 'pull']; G.ev.pulled = true;
        expl = `<b>git pull</b> = <b>git fetch</b> + <b>git merge origin/${G.local.head}</b>. ${r}`;
        break; }
      case 'branch':
        if (!need()) break;
        if (!arg[0]) { o(Object.keys(G.local.br).map(b => (b === G.local.head ? '* ' : '  ') + b).join('\n')); expl = '<b>git branch</b> ohne Namen listet die lokalen Branches; * markiert HEAD.'; break; }
        if (G.local.br[arg[0]]) { o(`fatal: Branch '${arg[0]}' existiert bereits.`, 'e'); break; }
        G.local.br[arg[0]] = tip(); o(`Branch '${arg[0]}' erstellt bei ${tip()}.`); anim = ['z-local', 'z-local', arg[0]];
        expl = `<b>git branch ${esc(arg[0])}</b> erzeugt nur einen neuen Zeiger auf den aktuellen Commit. Du bleibst auf <code>${G.local.head}</code> – zum Wechseln dient checkout/switch.`;
        break;
      case 'checkout': case 'switch': {
        if (!need()) break;
        let name = arg[0], create = false;
        if (name === '-b' || name === '-c') { create = true; name = arg[1]; }
        if (!name) { o('Branchname fehlt.', 'e'); break; }
        if (G.work.length || G.staged.length) { o('error: Deine lokalen Änderungen würden überschrieben. Bitte committe oder nutze git stash.', 'e'); expl = 'Vor dem Branchwechsel müssen offene Änderungen gesichert werden – per <b>commit</b> oder <b>stash</b>. (Vereinfachung des Simulators.)'; break; }
        if (create) { if (G.local.br[name]) { o(`fatal: Branch '${name}' existiert bereits.`, 'e'); break; } G.local.br[name] = tip(); }
        else if (!G.local.br[name]) { if (G.local.track[name]) G.local.br[name] = G.local.track[name]; else { o(`error: Branch '${name}' unbekannt.`, 'e'); break; } }
        G.local.head = name; o(`Zu Branch '${name}' gewechselt${create ? ' (neu)' : ''}.`); anim = ['z-local', 'z-work', name];
        expl = `<b>git ${c}${create ? ' -b' : ''} ${esc(name)}</b> setzt HEAD auf <code>${esc(name)}</code> und lädt dessen Dateistand ins Arbeitsverzeichnis.${create ? ' -b erstellt den Branch vorher.' : ''}`;
        break; }
      case 'merge': {
        if (!need()) break;
        if (!arg[0]) { o('Was soll gemergt werden?', 'e'); break; }
        const r = merge(arg[0], o); if (r) { expl = `<b>git merge ${esc(arg[0])}</b>: ${r}`; anim = ['z-local', 'z-local', 'merge']; }
        break; }
      case 'stash':
        if (!need()) break;
        if (arg[0] === 'pop' || arg[0] === 'apply') {
          const s = G.stash.pop(); if (!s) { o('Kein Stash-Eintrag vorhanden.', 'e'); break; }
          addKnown(G.work, s.work); addKnown(G.staged, s.staged); o('Änderungen wiederhergestellt: ' + [...s.work, ...s.staged].join(', '));
          anim = ['z-stash', 'z-work', 'pop']; if (G.ev.stashed) done('stash');
          expl = '<b>git stash pop</b> holt die geparkten Änderungen zurück ins Arbeitsverzeichnis und entfernt den Eintrag aus dem Stash.';
        } else if (arg[0] === 'list') { o(G.stash.map((s, i) => `stash@{${i}}: ${[...s.work, ...s.staged].join(', ')}`).join('\n') || '(leer)'); }
        else {
          if (!G.work.length && !G.staged.length) { o('Keine lokalen Änderungen zum Speichern.', 'i'); break; }
          G.stash.push({ work: G.work, staged: G.staged }); o('Arbeitsverzeichnis gesichert: ' + [...G.work, ...G.staged].join(', '));
          G.work = []; G.staged = []; G.ev.stashed = true; anim = ['z-work', 'z-stash', 'stash'];
          expl = '<b>git stash</b> parkt unfertige Änderungen auf einem Stapel und räumt das Arbeitsverzeichnis auf – praktisch, um schnell den Branch zu wechseln oder zu pullen.';
        }
        break;
      case 'log':
        if (!need()) break;
        [...anc(tip())].sort((a, b) => +b.slice(1) - +a.slice(1)).forEach(id => o(`${id}  ${G.commits[id].msg}  (${G.commits[id].by})`));
        expl = '<b>git log</b> zeigt die Commit-Historie des aktuellen Branches. Es ändert nichts.';
        break;
      default:
        o(`git: '${c}' wird im Simulator nicht unterstützt.`, 'e');
    }
    return finish();

    function finish() { out.forEach(x => G.log.push([x[1] || '', x[0]])); G.log = G.log.slice(-80); save(); render(anim, expl); }
  }
  function merge(ref, o) {
    const target = ref.startsWith('origin/') ? G.local.track[ref.slice(7)] : G.local.br[ref];
    if (!target) { o(`merge: ${ref} – kein solcher Branch.`, 'e'); return ''; }
    const cur = tip();
    if (isAnc(target, cur)) { o('Already up to date.'); return 'Nichts zu tun – alle Commits sind bereits enthalten.'; }
    if (isAnc(cur, target)) {
      G.local.br[G.local.head] = target; o(`Fast-forward ${cur}..${target}`);
      if (!ref.startsWith('origin/') && G.ev.featureCommit === ref && G.local.head === 'main') done('branch');
      return `Fast-Forward: <code>${G.local.head}</code> wird einfach auf <code>${target}</code> vorgeschoben, weil keine eigenen Commits dazwischenliegen.`;
    }
    const id = newC(`Merge ${ref} into ${G.local.head}`, [cur, target]);
    G.local.known.push(id); G.local.br[G.local.head] = id;
    o(`Merge made by the 'ort' strategy. Neuer Merge-Commit ${id}.`);
    if (!ref.startsWith('origin/') && G.ev.featureCommit === ref && G.local.head === 'main') done('branch');
    return `Beide Seiten haben eigene Commits – Git erzeugt einen <b>Merge-Commit</b> <code>${id}</code> mit zwei Eltern. (Konflikte werden im Simulator nicht nachgestellt.)`;
  }
  function colleague() {
    const rt = G.remote.br.main, id = newC('Kollegin: Customer Journey überarbeitet', [rt], 'Kollegin');
    G.remote.known.push(id); G.remote.br.main = id;
    G.log.push(['i', '— Kollegin hat ' + id + ' auf GitLab gepusht —']); save();
    render(['z-remote', 'z-remote', id], 'Eine Kollegin hat auf <b>GitLab</b> gepusht. Dein lokales Repository weiß davon noch nichts – erst <b>git fetch</b> oder <b>git pull</b> holt den Commit.');
  }

  /* ---------- Darstellung ---------- */
  function graph(known, br, extra, head) {
    const ids = known.slice().sort((a, b) => +a.slice(1) - +b.slice(1));
    if (!ids.length) return '<p class="small muted">leer</p>';
    const lane = {}, order = Object.keys(br).sort((a, b) => a === 'main' ? -1 : b === 'main' ? 1 : 0);
    let L = 0;
    order.forEach(b => { let c = br[b], used = false; while (c && lane[c] == null && known.includes(c)) { lane[c] = L; used = true; c = G.commits[c].p[0]; } if (used) L++; });
    ids.forEach(id => { if (lane[id] == null) lane[id] = L; });
    const X = i => 24 + i * 38, Y = l => 18 + l * 56, pos = {}; ids.forEach((id, i) => pos[id] = [X(i), Y(lane[id])]);
    const W = X(ids.length - 1) + 60, maxL = Math.max(...ids.map(i => lane[i]));
    let s = '';
    ids.forEach(id => G.commits[id].p.forEach(p => { if (pos[p]) s += `<path d="M${pos[p][0]},${pos[p][1]} C${pos[p][0] + 20},${pos[p][1]} ${pos[id][0] - 20},${pos[id][1]} ${pos[id][0]},${pos[id][1]}" fill="none" stroke="var(--mute)" stroke-width="2"/>`; }));
    ids.forEach(id => { const c = G.commits[id]; s += `<circle cx="${pos[id][0]}" cy="${pos[id][1]}" r="9" fill="${c.by === 'Du' ? 'var(--teal)' : c.by === 'Kollegin' ? '#9a4a1a' : 'var(--mute)'}"><title>${esc(id + ': ' + c.msg + ' (' + c.by + ')')}</title></circle>`; });
    const labels = {};
    Object.entries(br).forEach(([b, id]) => { if (pos[id]) (labels[id] = labels[id] || []).push((b === head ? 'HEAD→' : '') + b); });
    Object.entries(extra || {}).forEach(([b, id]) => { if (pos[id]) (labels[id] = labels[id] || []).push('origin/' + b); });
    let H = Y(maxL) + 20;
    Object.entries(labels).forEach(([id, ls]) => ls.forEach((l, k) => { const y = pos[id][1] + 24 + k * 13; H = Math.max(H, y + 6); s += `<text x="${pos[id][0]}" y="${y}" text-anchor="middle" font-size="11.5" font-weight="700" font-family="JetBrains Mono,monospace" fill="${l.startsWith('origin') ? '#9a4a1a' : 'var(--teal)'}">${esc(l)}</text>`; }));
    return `<div class="scroll"><svg width="${Math.max(W, 120)}" height="${H + 4}" role="img" aria-label="Commit-Graph">${s}</svg></div>`;
  }
  let host = null;
  function render(anim, expl) {
    if (!host || !document.body.contains(host)) return;
    const fl = f => `<span class="file">${esc(f)}</span>`;
    $('#z-work', host).innerHTML = `<h4>Arbeitsverzeichnis <span class="pill">${esc(G.local.head)}</span></h4>${G.cloned ? (G.work.map(fl).join('') || '<p class="small muted">keine Änderungen</p>') : '<p class="small muted">noch nicht geklont</p>'}
      <div id="z-stash" style="margin-top:10px;border-top:1px dashed var(--rule);padding-top:6px"><span class="small muted">Stash: ${G.stash.length ? G.stash.map(s => [...s.work, ...s.staged].join(', ')).map(esc).join(' | ') : 'leer'}</span></div>`;
    $('#z-stage', host).innerHTML = `<h4>Staging Area</h4>${G.staged.map(f => `<span class="file st">${esc(f)}</span>`).join('') || '<p class="small muted">leer</p>'}`;
    $('#z-local', host).innerHTML = `<h4>Lokales Repository</h4>${G.cloned ? graph(G.local.known, G.local.br, G.local.track, G.local.head) : '<p class="small muted">nicht vorhanden</p>'}`;
    $('#z-remote', host).innerHTML = `<h4>GitLab-Server <span class="pill" style="background:#f4e6dc;color:#9a4a1a">origin</span></h4>${graph(G.remote.known, G.remote.br, null, null)}`;
    const term = $('#gterm', host);
    term.innerHTML = G.log.map(([c, t]) => `<div class="${c}">${esc(t).replace(/\n/g, '<br>')}</div>`).join('') || '<div class="i">Tippe einen Befehl oder nutze die Knöpfe. Start: git clone</div>';
    term.scrollTop = term.scrollHeight;
    $$('.zone .scroll', host).forEach(d => d.scrollLeft = d.scrollWidth);
    if (expl) $('#gexp', host).innerHTML = `<h3>Was hat sich verändert?</h3><p>${expl}</p>`;
    $('#gmis', host).innerHTML = MISSIONS.map(([k, t, d], i) => { const dn = S.s.git.done[k], cur = !dn && MISSIONS.slice(0, i).every(m => S.s.git.done[m[0]]); return `<div class="mission${dn ? ' done' : ''}${cur ? ' cur' : ''}"><span class="dot"></span><div><b>${esc(t)}</b><div class="small muted">${esc(d)}</div></div></div>`; }).join('');
    $('#gdone', host).textContent = `${Object.keys(S.s.git.done).length} von ${MISSIONS.length} Übungen erledigt · ${S.s.git.cmds} Befehle ausgeführt`;
    if (anim) fly(anim[0], anim[1], anim[2]);
  }
  function fly(from, to, label) {
    const a = document.getElementById(from), b = document.getElementById(to); if (!a || !b) return;
    [a, b].forEach(z => { const zz = z.closest('.zone') || z; zz.classList.remove('flash'); void zz.offsetWidth; zz.classList.add('flash'); });
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const p = document.createElement('div'); p.className = 'packet'; p.textContent = label;
    p.style.left = (ra.left + ra.width / 2 - 30) + 'px'; p.style.top = (ra.top + 30) + 'px';
    document.body.appendChild(p);
    requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transform = `translate(${rb.left - ra.left + (rb.width - ra.width) / 2}px, ${rb.top - ra.top}px)`; }));
    setTimeout(() => { p.style.opacity = '0'; }, 850); setTimeout(() => p.remove(), 1200);
  }

  App.views.git = el => {
    load(); host = el;
    el.innerHTML = `<h1>GitLab-Simulator</h1><p class="lead">So wandert eine Änderung im Praktikum vom Laptop ins Team-Repository: <b>Arbeitsverzeichnis → git add → Staging → git commit → lokales Repository → git push → GitLab</b>. Jeder Befehl wird animiert und erklärt.</p>
      <div class="git">
        <div class="zone" id="z-work"></div><div class="zone" id="z-stage"></div><div class="zone" id="z-local"></div><div class="zone remote" id="z-remote"></div>
      </div>
      <div class="row small muted" style="justify-content:space-around;margin:8px 0 14px"><span>git add →</span><span>git commit →</span><span>git push →</span><span>← git fetch / pull / clone</span></div>
      <div class="grid2"><div>
        <div class="tool">
          <button data-c="git clone">clone</button><button data-c="edit">Datei ändern</button><button data-c="git add .">add</button>
          <button data-c="commit">commit</button><button data-c="git push">push</button><button data-c="git fetch">fetch</button><button data-c="git pull">pull</button>
          <button data-c="git stash">stash</button><button data-c="git stash pop">stash pop</button><button data-c="git status">status</button>
        </div>
        <div class="tool"><input id="gbr" value="feature" aria-label="Branchname" style="width:130px"><button data-c="branch">branch</button><button data-c="checkout">checkout</button><button data-c="checkout -b">checkout -b</button><button data-c="checkout main">checkout main</button><button data-c="merge">merge</button>
          <button id="gcol" style="border-color:#9a4a1a">Kollegin pusht</button><button class="ghost" id="greset">Simulator zurücksetzen</button></div>
        <div class="term" id="gterm" aria-live="polite"></div>
        <form class="cmdrow" id="gform"><input id="gin" placeholder='z. B. git commit -m "Use Case ergänzt"' autocomplete="off" aria-label="Git-Befehl"><button class="pri">Ausführen</button></form>
        <div class="sp"></div><div class="card" id="gexp"><h3>Was hat sich verändert?</h3><p class="muted">Führe einen Befehl aus – hier steht dann, welcher Bereich sich wie verändert hat.</p></div>
      </div><div>
        <div class="card"><h3>Übungen</h3><p class="small muted" id="gdone"></p><div id="gmis"></div></div>
        <div class="sp"></div><div class="card"><h3>Spickzettel</h3><div class="scroll"><table><tbody>
          <tr><td><code>clone</code></td><td>Server-Repo komplett kopieren</td></tr><tr><td><code>add</code></td><td>Arbeitsverzeichnis → Staging</td></tr>
          <tr><td><code>commit</code></td><td>Staging → lokales Repo (neuer Commit)</td></tr><tr><td><code>push</code></td><td>lokale Commits → GitLab</td></tr>
          <tr><td><code>fetch</code></td><td>GitLab → nur origin/* aktualisieren</td></tr><tr><td><code>pull</code></td><td>fetch + merge in den aktuellen Branch</td></tr>
          <tr><td><code>branch x</code></td><td>neuen Zeiger anlegen, nicht wechseln</td></tr><tr><td><code>checkout x</code></td><td>HEAD auf x setzen, Dateien tauschen</td></tr>
          <tr><td><code>merge x</code></td><td>x in aktuellen Branch übernehmen</td></tr><tr><td><code>stash</code></td><td>Änderungen parken / mit pop zurückholen</td></tr>
        </tbody></table></div></div></div></div>`;
    const br = () => ($('#gbr', el).value.trim() || 'feature').replace(/[^\w\-\/.]/g, '');
    let ci = 0;
    $$('[data-c]', el).forEach(b => b.onclick = () => {
      const c = b.dataset.c;
      if (c === 'commit') return run(`git commit -m "Arbeitsstand ${++ci}"`);
      if (c === 'branch' || c === 'checkout' || c === 'checkout -b' || c === 'merge') return run(`git ${c} ${br()}`);
      if (c === 'checkout main') return run('git checkout main');
      run(c);
    });
    $('#gcol', el).onclick = colleague;
    let armed = false;
    $('#greset', el).onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Wirklich zurücksetzen?'; return; } G = fresh(); save(); App.render(); };
    const hist = []; let hi = 0;
    $('#gform', el).onsubmit = e => { e.preventDefault(); const v = $('#gin', el).value; if (!v.trim()) return; hist.push(v); hi = hist.length; $('#gin', el).value = ''; run(v); };
    $('#gin', el).onkeydown = e => { if (e.key === 'ArrowUp' && hi > 0) { $('#gin', el).value = hist[--hi]; e.preventDefault(); } if (e.key === 'ArrowDown' && hi < hist.length) { $('#gin', el).value = hist[++hi] || ''; e.preventDefault(); } };
    render(null, null);
  };
})();
