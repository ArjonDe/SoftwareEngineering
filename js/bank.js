/* Fragengenerator: erzeugt aus den Faktenbasen in data.js eine stabile Fragenbank (feste IDs) */
(function () {
  const D = window.DATA, U = window.UML, esc = U.esc;
  const CATS = {
    klassen: 'Klassendiagramm', multi: 'Multiplizitäten', agg: 'Aggregation', komp: 'Komposition',
    vererb: 'Vererbung', iface: 'Interfaces', prozesse: 'Prozesse', re: 'Requirements Engineering',
    uml: 'UML-Verhalten & Architektur', grundlagen: 'Grundlagen'
  };

  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, seed) { const r = rng(seed), a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const BANK = [];
  function add(id, cat, q, opts, ex, diag, extra) {
    // opts[0] ist richtig; Optionen werden deterministisch gemischt
    const order = shuffle(opts.map((o, i) => i), hash(id));
    BANK.push(Object.assign({ id, cat, q, opts: order.map(i => opts[i]), a: order.indexOf(0), ex, diag: diag || null }, extra || {}));
  }

  /* ---------- Sprache ---------- */
  const DISP = { UserStory: 'User Story', UserStories: 'User Stories', EMail: 'E-Mail', EMails: 'E-Mails', UseCase: 'Use Case', UseCases: 'Use Cases', OBD2Scanner: 'OBD2-Scanner', MasterStudent: 'Master-Student', EBook: 'E-Book' };
  const disp = s => DISP[s] || s;
  const noun = s => D.N[s] || { s, g: 'n', d: s, p: s };
  const ein = g => g === 'f' ? 'eine' : 'ein';
  const jed = g => g === 'f' ? 'jeder' : 'jedem';
  function quant(m, nn) {
    const p = U.parseMult(m), s = disp(nn.s), pl = disp(nn.p);
    if (p.lo === p.hi) return p.lo === 1 ? { t: `genau ${ein(nn.g)} ${s}`, pl: false } : { t: `genau ${p.lo} ${pl}`, pl: true };
    if (p.hi === Infinity) {
      if (p.lo === 0) return { t: `beliebig viele ${pl} (auch keine)`, pl: true };
      if (p.lo === 1) return { t: `mindestens ${ein(nn.g)} ${s}`, pl: false };
      return { t: `mindestens ${p.lo} ${pl}`, pl: true };
    }
    if (p.lo === 0 && p.hi === 1) return { t: `höchstens ${ein(nn.g)} ${s} (oder keine)`, pl: false };
    if (p.lo === 0) return { t: `höchstens ${p.hi} ${pl} (auch keine)`, pl: true };
    return { t: `${p.lo} bis ${p.hi} ${pl}`, pl: true };
  }
  function sentence(A, B, m) {
    const a = noun(A), q = quant(m, noun(B));
    return `Zu ${jed(a.g)} ${disp(a.d)} gehör${q.pl ? 'en' : 't'} ${q.t}.`;
  }
  function meaning(m) {
    const p = U.parseMult(m);
    if (p.lo === p.hi) return p.lo === 1 ? 'Genau ein Objekt' : `Genau ${p.lo} Objekte`;
    if (p.hi === Infinity) return p.lo === 0 ? 'Beliebig viele Objekte (auch keins)' : p.lo === 1 ? 'Mindestens ein Objekt' : `Mindestens ${p.lo} Objekte`;
    if (p.lo === 0) return p.hi === 1 ? 'Null oder ein Objekt' : `Höchstens ${p.hi} Objekte (auch keins)`;
    return `Mindestens ${p.lo}, höchstens ${p.hi} Objekte`;
  }
  const allowed = (m, k) => { const p = U.parseMult(m); return k >= p.lo && k <= p.hi; };
  const BASE = ['0..*', '1..*', '1', '0..1'];
  const MORE = ['2', '2..*', '0..10', '1..2', '2..5', '3..*', '4..7', '1..15', '2..3', '0..4', '1..3', '11..25'];
  function multDistractors(correct, seed) {
    const n = U.normMult(correct), r = rng(seed);
    const base = shuffle(BASE.filter(x => U.normMult(x) !== n), seed);
    const more = shuffle(MORE.filter(x => U.normMult(x) !== n), seed + 1);
    const out = BASE.some(x => U.normMult(x) === n) ? base.slice(0, 3) : base.slice(0, 2).concat(more.slice(0, 1));
    return out;
  }
  const two = (A, B, t, ma, mb) => ({ classes: [{ id: 'a', name: A }, { id: 'b', name: B }], rels: [{ a: 'a', b: 'b', t, ma, mb }] });
  function vert(child, parent, t, parentKind, op) {
    const P = { id: 'p', name: parent, kind: parentKind, ops: op ? [op] : [] }, C = { id: 'c', name: child };
    const sp = U.boxSize(P), sc = U.boxSize(C), w = Math.max(sp.w, sc.w);
    P.x = 20 + (w - sp.w) / 2; P.y = 16; C.x = 20 + (w - sc.w) / 2; C.y = 16 + sp.h + 90;
    return { classes: [P, C], rels: [{ a: 'c', b: 'p', t }] };
  }
  const code = s => `<code>${esc(s)}</code>`;
  const REL = { assoc: 'Assoziation', agg: 'Aggregation', comp: 'Komposition', gen: 'Generalisierung (Vererbung)', real: 'Realisierung (Interface)' };
  const RELEX = {
    assoc: 'Einfache Linie = Assoziation („kennt“): Partner auf gleicher Ebene.',
    agg: 'Leere Raute am Ganzen = Aggregation („ist Teil von“): Teile können unabhängig existieren.',
    comp: 'Gefüllte Raute am Ganzen = Komposition („exklusives Teil von“): Teile leben und sterben mit dem Ganzen.',
    gen: 'Durchgezogene Linie mit leerem Dreieck an der Oberklasse = Generalisierung („ist ein“).',
    real: 'Gestrichelte Linie mit leerem Dreieck am Interface = Realisierung („implementiert“).'
  };
  function relQ(id, cat, diag, t, extra) {
    const others = shuffle(Object.keys(REL).filter(k => k !== t), hash(id)).slice(0, 3);
    add(id, cat, 'Welche Beziehung zeigt das Diagramm?', [REL[t], ...others.map(k => REL[k])], RELEX[t] + (extra ? ' ' + extra : ''), diag, { kind: 'diagramm' });
  }

  /* ================= MULTIPLIZITÄTEN ================= */
  ['0..1', '1..1', '0..*', '1..*', '2..5', '3..*', '4..7', '*', '1', '0..2', '1..15', '11..25'].forEach(m => {
    const pool = ['0..1', '1', '1..*', '0..*', '2..5', '3..*', '4..7', '0..2', '2..*', '1..5'].filter(x => U.normMult(x) !== U.normMult(m)).map(meaning);
    const ds = shuffle([...new Set(pool)], hash(m)).slice(0, 3);
    const p = U.parseMult(m);
    add('m-def-' + m, 'multi', `Was bedeutet die Multiplizität ${code(m)} am Ende von B?`, [meaning(m), ...ds],
      `${code(m)}: Untergrenze ${p.lo}, Obergrenze ${p.hi === Infinity ? 'offen (*)' : p.hi}. Jedes A ist mit so vielen B verbunden.`, two('A', 'B', 'assoc', '', m), { typ: 1 });
  });
  ['0..1', '1..1', '0..*', '1..*', '2..5', '3..*', '4..7'].forEach(m => {
    [0, 1, 2, 3, 4, 5, 7, 8].forEach(k => {
      const ok = allowed(m, k), p = U.parseMult(m);
      add(`m-range-${m}-${k}`, 'multi', `Darf ein A-Objekt laut Diagramm mit genau ${k} B-Objekt${k === 1 ? '' : 'en'} verbunden sein?`,
        ok ? ['Ja, das ist erlaubt', 'Nein, das ist nicht erlaubt'] : ['Nein, das ist nicht erlaubt', 'Ja, das ist erlaubt'],
        `${code(m)} erlaubt ${p.lo} bis ${p.hi === Infinity ? 'beliebig viele' : p.hi} (Grenzen inklusive). ${k} liegt ${ok ? 'im' : 'außerhalb des'} Bereichs.`, two('A', 'B', 'assoc', '', m), { typ: 'bereich' });
    });
  });
  const ALLF = [...D.ASSOC.map(f => ['assoc', f]), ...D.AGG.map(f => ['agg', f]), ...D.COMP.map(f => ['comp', f])];
  ALLF.forEach(([t, f], i) => {
    const [A, B, ma, mb, why] = f;
    const id1 = `m-sent-${t}-${A}-${B}-b`, id2 = `m-sent-${t}-${A}-${B}-a`;
    add(id1, 'multi', `„${esc(sentence(A, B, mb))}“<br>Welche Multiplikität gehört an das Ende bei <b>${esc(disp(B))}</b>?`,
      [mb, ...multDistractors(mb, hash(id1))], `Die Zahl steht am fernen Ende (bei ${esc(disp(B))}) und sagt, wie viele ${esc(disp(noun(B).p))} zu einem ${esc(disp(A))} gehören. ${esc(why)}`, two(A, B, t, ma, '?'), { typ: 2 });
    add(id2, 'multi', `„${esc(sentence(B, A, ma))}“<br>Welche Multiplikität gehört an das Ende bei <b>${esc(disp(A))}</b>?`,
      [ma, ...multDistractors(ma, hash(id2))], `Gelesen von ${esc(disp(B))} aus: Die Zahl am Ende bei ${esc(disp(A))} zählt die ${esc(disp(noun(A).p))} pro ${esc(disp(B))}. ${esc(why)}`, two(A, B, t, '?', mb), { typ: 2 });
  });
  [...D.ASSOC, ...D.AGG.slice(0, 8)].forEach((f, i) => {
    const [A, B, ma, mb, why] = f, id = `m-read-${A}-${B}`;
    const nA = U.normMult(ma), nB = U.normMult(mb);
    const right = sentence(A, B, mb);
    const wr = [];
    if (nA !== nB) { wr.push(sentence(A, B, ma)); wr.push(sentence(B, A, mb)); }
    const pool = shuffle(['0..1', '1', '0..*', '1..*', '2..5', '3..*'], hash(id));
    for (const x of pool) { if (wr.length >= 3) break; const nx = U.normMult(x); if (nx !== nB) { const s = sentence(A, B, x); if (!wr.includes(s)) wr.push(s); } }
    add(id, 'multi', 'Welche Aussage ist laut Diagramm korrekt?', [right, ...wr.slice(0, 3)],
      `Lies die Multiplizität am fernen Ende: ${code(mb)} bei ${esc(disp(B))} gilt für jedes ${esc(disp(A))}; ${code(ma)} bei ${esc(disp(A))} gilt für jedes ${esc(disp(B))}. Typischer Fehler: die Seiten vertauschen. ${esc(why)}`,
      two(A, B, 'assoc', ma, mb), { typ: 3, kind: 'diagramm' });
  });

  /* ================= KLASSENDIAGRAMM ================= */
  D.ASSOC.forEach(([A, B, ma, mb]) => relQ(`k-rel-assoc-${A}-${B}`, 'klassen', two(A, B, 'assoc', ma, mb), 'assoc'));
  D.AGG.forEach(([A, B, ma, mb, w]) => relQ(`k-rel-agg-${A}-${B}`, 'klassen', two(A, B, 'agg', ma, mb), 'agg', w));
  D.COMP.forEach(([A, B, ma, mb, w]) => relQ(`k-rel-comp-${A}-${B}`, 'klassen', two(A, B, 'comp', ma, mb), 'comp', w));
  D.GEN.forEach(([C, P, w]) => relQ(`k-rel-gen-${C}-${P}`, 'klassen', vert(C, P, 'gen'), 'gen', w));
  D.IFACE.forEach(([I, op, cls]) => relQ(`k-rel-real-${I}`, 'klassen', vert(cls[0], I, 'real', 'interface', op), 'real'));
  const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
  D.ASSOC.forEach(([A, B, ma, mb, why]) => {
    const id = `k-java-${A}-${B}`, many = U.parseMult(mb).hi > 1;
    const one = `private ${B} ${lc(B)};`, lst = `private List<${B}> ${lc(B)}Liste;`;
    add(id, 'klassen', `Wie setzt man das Ende bei ${esc(disp(B))} (Multiplizität ${code(mb)}) in der Java-Klasse ${esc(disp(A))} typischerweise um?`,
      [code(many ? lst : one), code(many ? one : lst), code(`class ${A} extends ${B} { }`), code(`class ${A} implements ${B} { }`)],
      many ? `Obergrenze > 1 → Collection (List/Set). ${U.parseMult(mb).lo > 0 ? 'Die Untergrenze muss im Code geprüft werden.' : ''}` : `Obergrenze 1 → einfaches Attribut${U.parseMult(mb).lo === 0 ? ', das null sein darf (0..1)' : ''}.`,
      two(A, B, 'assoc', ma, mb), { typ: 'java' });
  });
  D.VISCLASSES.forEach(c => {
    [...c.attrs, ...c.ops].forEach((m, j) => {
      const st = m.startsWith('_'), raw = st ? m.slice(1, -1) : m, sym = raw.trim()[0], v = D.VIS[sym];
      const name = raw.replace(/^[+\-#~]\s*/, '').split(/[:(]/)[0].trim();
      const opts = ['public', 'private', 'protected', 'package'];
      add(`k-vis-${c.name}-${j}`, 'klassen', `Welche Sichtbarkeit hat ${code(name)} in der Klasse ${esc(c.name)}?`,
        [v, ...opts.filter(o => o !== v)].map(o => `${o} – ${D.VISTXT[o]}`), `${code(sym)} = ${v}. Merkhilfe: + public, - private, # protected, ~ package.${st ? ' Unterstrichen = statisch (existiert einmal pro Klasse).' : ''}`,
        { classes: [{ id: 'c', name: c.name, attrs: c.attrs, ops: c.ops }], rels: [] }, { typ: 'sichtbarkeit' });
      if (st) add(`k-static-${c.name}-${j}`, 'klassen', `Was bedeutet es, dass ${code(name)} in ${esc(c.name)} unterstrichen ist?`,
        ['Es ist statisch: existiert einmal pro Klasse, nicht pro Objekt', 'Es ist abstrakt', 'Es ist privat', 'Es ist ein Primärschlüssel'], 'Folie „Attributes and Operations“: statische Attribute/Operationen werden unterstrichen.',
        { classes: [{ id: 'c', name: c.name, attrs: c.attrs, ops: c.ops }], rels: [] });
    });
  });
  [...D.ASSOC, ...D.COMP].forEach((f, i) => {
    const [A, B, ma, mb, why] = f, t = i < D.ASSOC.length ? 'assoc' : 'comp', id = `k-fill-${t}-${A}-${B}`;
    const atB = hash(id) % 2 === 0;
    const corr = atB ? mb : ma;
    add(id, 'klassen', `Vervollständige das Klassendiagramm: „${esc(atB ? sentence(A, B, mb) : sentence(B, A, ma))}“ Was gehört an die Stelle <b>?</b>`,
      [corr, ...multDistractors(corr, hash(id))], esc(why), two(A, B, t, atB ? ma : '?', atB ? '?' : mb), { typ: 5, kind: 'diagramm' });
  });
  D.ASSOC.forEach(([A, B, ma, mb, why]) => {
    const p = U.parseMult(mb);
    const kin = p.hi === Infinity ? p.lo + 2 : p.hi, kout = p.lo > 0 ? p.lo - 1 : (p.hi === Infinity ? null : p.hi + 1);
    [[kin, true], [kout, false]].forEach(([k, ok]) => {
      if (k == null) return;
      const art = noun(A).g === 'f' ? 'Eine' : 'Ein';
      const s = `${art} ${disp(A)} kann mit genau ${k} ${k === 1 ? disp(B) : disp(noun(B).p)} verbunden sein.`;
      add(`k-quick-${A}-${B}-${k}`, 'klassen', `Quick-Test: Stimmt die Aussage zum Diagramm?<br>„${esc(s)}“`,
        ok ? ['Stimmt', 'Stimmt nicht'] : ['Stimmt nicht', 'Stimmt'], `Am Ende bei ${esc(disp(B))} steht ${code(mb)}. ${esc(why)}`, two(A, B, 'assoc', ma, mb), { typ: 'quicktest' });
    });
  });
  [
    ['Wie werden Klassennamen gewählt?', 'Kurze Nomen oder Nominalphrasen', 'Verben', 'Ganze Sätze', 'Zahlen'],
    ['Wie werden Operationsnamen gewählt?', 'Verben oder Phrasen, die mit einem Verb beginnen', 'Nomen im Plural', 'Großgeschriebene Nomen', 'Adjektive'],
    ['Welche Schreibweise gilt für Attribute und Operationen?', 'camelCase, erster Buchstabe klein', 'SNAKE_CASE groß', 'Erster Buchstabe groß', 'Leerzeichen erlaubt'],
    ['Sind Zyklen in Vererbungsbeziehungen erlaubt?', 'Nein, nie', 'Ja, bei abstrakten Klassen', 'Ja, bei Interfaces', 'Ja, wenn es nur zwei Klassen sind'],
    ['Wo dürfen abstrakte Operationen stehen?', 'Nur in abstrakten Klassen (oder Interfaces)', 'In jeder Klasse', 'Nur in statischen Klassen', 'Nur in Unterklassen'],
    ['Wie oft darf eine Klasse Teil einer Komposition sein?', 'Höchstens einmal (Teil genau eines Ganzen)', 'Beliebig oft', 'Genau zweimal', 'Nur in Vererbung'],
    ['Wie wird eine abstrakte Klasse dargestellt?', 'Kursiver Name oder {abstract}', 'Unterstrichener Name', 'Doppelter Rahmen', 'Gestrichelter Rahmen'],
    ['Muss ein Klassendiagramm alle Attribute einer Klasse zeigen?', 'Nein, es darf eine beliebige Teilmenge zeigen', 'Ja, immer alle', 'Nur private', 'Nur öffentliche'],
    ['Was ist der Default, wenn keine Multiplizität angegeben ist (Vorlesungsfolie)?', '* (0..*)', '1', '0..1', '1..*'],
    ['Was beschreibt eine Rolle an einem Assoziationsende?', 'Das „Gesicht“, das die ferne Klasse der nahen zeigt', 'Den Datentyp', 'Die Sichtbarkeit', 'Die Vererbungsrichtung'],
    ['Was ist eine Klasse laut UML User Guide?', 'Beschreibung einer Menge von Objekten mit gleichen Attributen, Operationen, Beziehungen und Semantik', 'Ein einzelnes Objekt', 'Eine Datenbanktabelle', 'Ein Prozess'],
    ['Was ist ein Attribut?', 'Eine benannte Eigenschaft mit einem Wertebereich', 'Eine Operation', 'Eine Beziehung', 'Ein Interface'],
    ['Was ist eine Operation?', 'Ein Dienst, den jedes Objekt der Klasse anbietet', 'Ein Attribut', 'Eine Multiplizität', 'Ein Paket'],
    ['Wofür steht ~ vor einem Attribut?', 'package – im selben Paket sichtbar', 'private', 'statisch', 'abstrakt'],
    ['Was ist der Unterschied zwischen Assoziation und Aggregation?', 'Aggregation ist eine Ganzes-Teil-Beziehung, Assoziation verbindet gleichrangige Partner', 'Es gibt keinen', 'Aggregation ist Vererbung', 'Assoziation hat immer eine Raute'],
    ['Mitschrift 01.12.: Welche Beziehung beschreibt „kennt“?', 'Assoziation', 'Aggregation', 'Komposition', 'Vererbung'],
    ['Mitschrift 01.12.: Welche Beziehung beschreibt „exklusives Teil von“?', 'Komposition', 'Aggregation', 'Assoziation', 'Vererbung'],
    ['Mitschrift 01.12.: Welche Beziehung beschreibt „ist ein“?', 'Vererbung (Generalisierung)', 'Aggregation', 'Komposition', 'Assoziation'],
    ['Wozu dienen Klassendiagramme in der frühen Entwurfsphase?', 'Beziehungen und Abhängigkeiten zwischen Klassen erkennen', 'Fehlerfreie Implementierung garantieren', 'Nur visuelle Ästhetik', 'Dokumentation überflüssig machen'],
    ['Welche Diagrammart zeigt die statische Struktur unabhängig von der Zeit?', 'Strukturdiagramm (z. B. Klassendiagramm)', 'Sequenzdiagramm', 'Aktivitätsdiagramm', 'Zustandsdiagramm'],
    ['Welches UML-Element gibt die Anzahl beteiligter Objekte einer Assoziation an?', 'Die Multiplizität (z. B. 1..*, 0..1)', 'Die Pfeilform', 'Die Linienfarbe', 'Der Klassenname'],
    ['Mitschrift 01.12., ②: Bibliothek ◆— Bibliotheksnutzer mit 1..* an der Bibliothek. Was ist falsch?', 'Ein Teil darf nur zu einem Ganzen gehören; Nutzer existieren unabhängig → Assoziation', 'Nichts', 'Die Raute muss beim Nutzer sein', 'Es müsste Vererbung sein']
  ].forEach((r, i) => add('k-rule-' + i, 'klassen', esc(r[0]), r.slice(1).map(esc), 'Folie „Rules and Hints for Class Diagrams“ / UML User Guide.'));

  /* ================= AGGREGATION & KOMPOSITION ================= */
  function akQs(t, f) {
    const [A, B, ma, mb, why] = f, cat = t === 'agg' ? 'agg' : 'komp', isA = t === 'agg', pre = `${cat}-${A}-${B}`;
    const dA = esc(disp(A)), dB = esc(disp(B));
    add(pre + '-typ', cat, `${dA} → ${dB}: Aggregation oder Komposition?`,
      isA ? ['Aggregation', 'Komposition', 'Generalisierung', 'Realisierung'] : ['Komposition', 'Aggregation', 'Generalisierung', 'Realisierung'],
      `${isA ? 'Aggregation' : 'Komposition'}: ${esc(why)}`, null, { kind: 'ak' });
    add(pre + '-life', cat, `Ein ${dA}-Objekt wird gelöscht. Was passiert mit seinen ${esc(disp(noun(B).p))} (laut Modell)?`,
      isA ? ['Sie existieren weiter', 'Sie werden mitgelöscht', 'Das Löschen ist verboten, solange Teile existieren', 'Sie werden zu Unterklassen']
          : ['Sie werden mitgelöscht', 'Sie existieren weiter', 'Das Löschen ist verboten, solange Teile existieren', 'Sie werden zu Unterklassen'],
      isA ? 'Aggregation: keine gemeinsame Lebensdauer. ' + esc(why) : 'Komposition: „coincident lifetime“ – Teile leben und sterben mit dem Ganzen. ' + esc(why), two(A, B, t, ma, mb));
    add(pre + '-not', cat, `Wie zeichnet man die Beziehung ${dA} (Ganzes) – ${dB} (Teil) korrekt?`,
      isA ? [`Leere Raute am Ende von ${dA}`, `Gefüllte Raute am Ende von ${dA}`, `Leere Raute am Ende von ${dB}`, `Leeres Dreieck am Ende von ${dA}`]
          : [`Gefüllte Raute am Ende von ${dA}`, `Leere Raute am Ende von ${dA}`, `Gefüllte Raute am Ende von ${dB}`, `Leeres Dreieck am Ende von ${dA}`],
      'Die Raute sitzt immer am Ganzen. Leer = Aggregation, gefüllt = Komposition.', null);
    const q = m => m ? ` "${m}"` : '';
    const mA = A, mB = B;
    add(pre + '-merm', cat, `Welcher Mermaid-Code beschreibt die Beziehung ${dA} (Ganzes) – ${dB} (Teil)?`,
      [code(`${mA}${q(ma)} ${isA ? 'o--' : '*--'}${q(mb)} ${mB}`), code(`${mA}${q(ma)} ${isA ? '*--' : 'o--'}${q(mb)} ${mB}`), code(`${mB}${q(mb)} ${isA ? 'o--' : '*--'}${q(ma)} ${mA}`), code(`${mA} <|-- ${mB}`)],
      'Mermaid: o-- = Aggregation, *-- = Komposition; das Symbol steht beim Ganzen (links).', two(A, B, t, ma, mb));
    if (!isA) add(pre + '-whole', cat, `Welche Multiplikität ist bei der Komposition ${dA} ◆— ${dB} am Ende von ${dA} korrekt?`,
      [ma, ...['1..*', '2', '0..*'].filter(x => U.normMult(x) !== U.normMult(ma))].slice(0, 4),
      'Ein Teil gehört exklusiv zu höchstens einem Ganzen → am Ganzen steht 1 oder 0..1.', two(A, B, t, '?', mb));
  }
  D.AGG.forEach(f => akQs('agg', f));
  D.COMP.forEach(f => akQs('comp', f));

  /* ================= VERERBUNG ================= */
  D.GEN.forEach(([C, P, why]) => {
    const pre = `v-${C}-${P}`, dC = esc(disp(C)), dP = esc(disp(P));
    add(pre + '-rel', 'vererb', `„${dC} ist ein ${dP}.“ Welche Beziehung modelliert das?`, ['Generalisierung (Vererbung)', 'Aggregation', 'Komposition', 'Realisierung'], esc(why) + ' „is-a-kind-of“ → Generalisierung.', null);
    add(pre + '-arrow', 'vererb', `Wie zeichnet man die Vererbung ${dC} (Unterklasse) → ${dP} (Oberklasse)?`,
      [`Durchgezogene Linie, leeres Dreieck an ${dP}`, `Durchgezogene Linie, leeres Dreieck an ${dC}`, `Gestrichelte Linie, leeres Dreieck an ${dP}`, `Gefüllte Raute an ${dP}`],
      'Das Dreieck zeigt auf die allgemeinere Klasse. Gestrichelt wäre Realisierung (Interface).', vert(C, P, 'gen'));
    add(pre + '-subst', 'vererb', `Welche Aussage über ${dC} und ${dP} ist korrekt?`,
      [`Ein ${dC}-Objekt kann überall verwendet werden, wo ein ${dP} erwartet wird`, `Ein ${dP}-Objekt kann überall verwendet werden, wo ein ${dC} erwartet wird`, `${dC} erbt nur Operationen, keine Attribute von ${dP}`, `${dP} erbt die Attribute von ${dC}`],
      'Substituierbarkeit: Das Kind ist für eine Deklaration des Elternteils einsetzbar, nicht umgekehrt. Das Kind erbt Attribute und Operationen.', vert(C, P, 'gen'));
    add(pre + '-java', 'vererb', `Wie lautet die Java-Deklaration für ${dC} → ${dP}?`,
      [code(`class ${C} extends ${P} { }`), code(`class ${P} extends ${C} { }`), code(`class ${C} implements ${P} { }`), code(`class ${C} { private ${P} ${lc(P)}; }`)],
      'Vererbung → extends. implements gilt nur für Interfaces; ein Attribut wäre eine Assoziation.', vert(C, P, 'gen'));
  });
  D.NOGEN.forEach(([X, Y, why]) => add(`v-no-${X}-${Y}`, 'vererb', `Ist „${esc(X)} erbt von ${esc(Y)}“ eine sinnvolle Modellierung?`,
    ['Nein – es ist keine „ist ein“-Beziehung', 'Ja – Vererbung passt', 'Ja, wenn Y abstrakt ist', 'Ja, wenn beide Attribute haben'], esc(why), null));
  [
    ['Was ist eine abstrakte Klasse?', 'Eine Oberklasse, die nicht instanziiert werden kann', 'Eine Klasse ohne Attribute', 'Eine statische Klasse', 'Ein Interface mit Code'],
    ['Was ist Polymorphie im Sinne der Vorlesung?', 'Die Implementierung einer Operation im Kind überschreibt die der Eltern (gleiche Signatur)', 'Mehrere Klassen gleichen Namens', 'Eine Klasse mit vielen Attributen', 'Zyklische Vererbung'],
    ['Wann haben zwei Operationen dieselbe Signatur?', 'Gleicher Name und gleiche Parameter', 'Gleicher Rückgabetyp', 'Gleiche Sichtbarkeit', 'Gleiche Klasse'],
    ['Wie nennt man Generalisierung umgangssprachlich?', '„is-a-kind-of“ / „ist ein“', '„hat ein“', '„kennt“', '„besteht aus“'],
    ['Was erbt eine Unterklasse?', 'Attribute und Operationen der Oberklasse', 'Nur private Attribute', 'Nichts', 'Nur den Namen'],
    ['Vorlesungsbeispiel: Course ist {abstract}, Lecture und Seminar erben. Was gilt?', 'Es gibt keine direkten Course-Objekte, nur Lecture- und Seminar-Objekte', 'Course-Objekte sind erlaubt', 'Lecture ist abstrakt', 'Seminar erbt von Lecture'],
    ['Was besagt „Composition over Inheritance“?', 'Funktionalität eher durch Objektzusammensetzung als durch starre Hierarchien ergänzen', 'Vererbung ist verboten', 'Jede Klasse braucht Komposition', 'Interfaces durch Klassen ersetzen'],
    ['Wohin zeigt das Dreieck bei einer Generalisierung?', 'Zur Oberklasse (dem allgemeineren Ding)', 'Zur Unterklasse', 'Zum Interface', 'Es gibt kein Dreieck'],
    ['Mitschrift 01.12.: „Kapitel ◁— Unterpunkte“ als Vererbung – korrekt?', 'Nein, ein Unterpunkt ist Teil eines Kapitels → Komposition', 'Ja', 'Ja, aber nur als Interface', 'Nein, es wäre eine Realisierung']
  ].forEach((r, i) => add('v-rule-' + i, 'vererb', esc(r[0]), r.slice(1).map(esc), 'Folien „Inheritance Relationships“ und „On Inheritance“.'));

  /* ================= INTERFACES ================= */
  D.IFACE.forEach(([I, op, cls, hint], i) => {
    const C = cls[0], pre = `i-${I}`, opn = op.replace(/^\+\s*/, '').split('(')[0];
    const dg = vert(C, I, 'real', 'interface', op);
    add(pre + '-not', 'iface', `Wie zeigt man, dass ${esc(C)} das Interface ${esc(I)} realisiert?`,
      [`Gestrichelte Linie von ${esc(C)} zu ${esc(I)}, leeres Dreieck an ${esc(I)}`, `Durchgezogene Linie, leeres Dreieck an ${esc(I)}`, `Gefüllte Raute an ${esc(I)}`, `Gestrichelte Linie, leeres Dreieck an ${esc(C)}`],
      'Realisierung = gestrichelt + leeres Dreieck am Interface. Durchgezogen wäre Vererbung. ' + esc(hint), null);
    add(pre + '-java', 'iface', `Wie lautet die Java-Deklaration?`,
      [code(`class ${C} implements ${I} { … }`), code(`class ${C} extends ${I} { … }`), code(`interface ${C} implements ${I} { … }`), code(`class ${I} implements ${C} { … }`)],
      'Eine Klasse, die ein Interface implementiert, muss Code für dessen Methoden liefern.', dg);
    add(pre + '-must', 'iface', `Was muss ${esc(C)} als Realisierung von ${esc(I)} bereitstellen?`,
      [`Eine Implementierung von ${code(opn + '()')}`, 'Nichts – das Interface liefert den Code', `Private Attribute von ${esc(I)}`, `Eine Unterklasse von ${esc(I)}`],
      'Interfaces haben nur abstrakte, nicht-private Operationen – die realisierende Klasse implementiert sie.', dg);
    add(pre + '-new', 'iface', `Ist ${code('new ' + I + '()')} erlaubt?`,
      ['Nein – ein Interface kann nicht instanziiert werden', 'Ja, immer', 'Ja, wenn es genau eine Operation hat', `Nur innerhalb von ${esc(C)}`],
      'Folie: Ein Interface „cannot be instantiated“. Man instanziiert eine realisierende Klasse: ' + code(`${I} x = new ${C}();`), dg);
    const prov = i % 2 === 0;
    add(pre + '-comp', 'iface', prov ? `Im Komponentendiagramm bietet die Komponente ${esc(C)} die Schnittstelle ${esc(I)} an. Was ist das?` : `Im Komponentendiagramm benötigt eine Komponente „Client“ die Schnittstelle ${esc(I)}. Was ist das?`,
      prov ? ['Provided Interface – als Kreis („Lolli“)', 'Required Interface – als Halbkreis („Socket“)', 'Port – kleines Quadrat', 'Delegate – Abhängigkeitspfeil']
           : ['Required Interface – als Halbkreis („Socket“)', 'Provided Interface – als Kreis („Lolli“)', 'Port – kleines Quadrat', 'Generalisierung'],
      'Provided = angeboten (realisiert), required = benötigt (genutzt). Jede required Interface muss an eine passende provided Interface angeschlossen sein.', null);
  });
  [
    ['Welche Attribute darf ein Interface laut Vorlesung haben?', 'Nur statische, nicht-private Attribute', 'Beliebige private Attribute', 'Keine Operationen', 'Nur Konstruktoren'],
    ['Darf ein Interface private Operationen haben (UML-Regel der Vorlesung)?', 'Nein', 'Ja', 'Nur statische', 'Nur abstrakte private'],
    ['Darf ein Interface in einer Generalisierungsbeziehung stehen (Vorlesungsdefinition)?', 'Nein – Klassen realisieren Interfaces', 'Ja, beliebig', 'Nur als Unterklasse', 'Nur mit Komposition'],
    ['Was bedeutet „Program to an interface, not an implementation“?', 'Abhängigkeit von konkreten Klassen minimieren, gegen Schnittstellen programmieren', 'Alle Klassen final machen', 'Implementierung in den Client kopieren', 'Nur abstrakte Klassen verwenden'],
    ['Was zeichnet ein Java-Interface im Architekturentwurf aus?', 'Es definiert Methodensignaturen ohne konkrete Implementierung', 'Es kann direkt instanziiert werden', 'Es erzwingt eine feste Vererbungshierarchie', 'Es enthält immer implementierte Methoden'],
    ['Wie wird ein Interface im Klassendiagramm gekennzeichnet?', 'Mit dem Stereotyp «interface»', 'Mit kursivem Namen', 'Mit Unterstreichung', 'Mit gefüllter Raute'],
    ['Ein Interface beschreibt im Komponentendiagramm …', 'eine Sammlung von Operationen, die einen Dienst spezifizieren', 'eine Datenbank', 'eine Benutzeroberfläche', 'eine Klasse mit Zustand'],
    ['Wie verhalten sich required und provided Interfaces idealerweise?', 'Jede required wird mit einer passenden provided verbunden', 'Sie sind identisch', 'Provided intern, required extern', 'Required = Datenhaltung, provided = Logik']
  ].forEach((r, i) => add('i-rule-' + i, 'iface', esc(r[0]), r.slice(1).map(esc), 'Folien „Interfaces and Realization“ und „Component Diagrams“.'));

  /* ================= VORLESUNG ================= */
  D.LECTURE.forEach((r, i) => add('l-' + r[0] + '-' + i, r[0], esc(r[1]), r[2].map(esc), esc(r[3]), null));

  const byCat = {}; BANK.forEach(q => (byCat[q.cat] = byCat[q.cat] || []).push(q));
  const byId = {}; BANK.forEach(q => byId[q.id] = q);
  window.BANK = { all: BANK, byCat, byId, CATS, shuffle, hash, rng, sentence, meaning, disp, noun, two, vert, REL, RELEX, allowed };
})();
