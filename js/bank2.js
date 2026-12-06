/* Fragenbank Teil 2: Grundlagen, Prozesse, RE, Use Cases & Stories, Aktivität, Zustand, Sequenz, Architektur, UML-Überblick */
(function () {
  const B = window.BANK, T = window.TOPICS, DG = window.DG, esc = DG.esc;
  Object.assign(B.CATS, {
    grundlagen: 'Grundlagen', prozesse: 'Prozesse', re: 'Requirements Engineering', stories: 'Use Cases & User Stories',
    aktivitaet: 'Aktivitätsdiagramm', zustand: 'Zustandsdiagramm', sequenz: 'Sequenzdiagramm', architektur: 'Komponenten & Architektur', uml: 'UML & Modellierung'
  });
  // Reihenfolge der Kategorien: Vorlesungsreihenfolge
  const ORDER = ['grundlagen', 'prozesse', 're', 'stories', 'klassen', 'multi', 'agg', 'komp', 'vererb', 'iface', 'aktivitaet', 'zustand', 'sequenz', 'architektur', 'uml'];
  const C2 = {}; ORDER.forEach(k => C2[k] = B.CATS[k]); Object.keys(B.CATS).forEach(k => { delete B.CATS[k]; }); Object.assign(B.CATS, C2);

  const seen = new Set(B.all.map(q => q.id));
  function add(id, cat, q, opts, ex, extra) {
    if (seen.has(id)) return; seen.add(id);
    const uniq = []; opts.forEach(o => { if (!uniq.includes(o)) uniq.push(o); });
    if (uniq.length < 2) return;
    const order = B.shuffle(uniq.map((o, i) => i), B.hash(id));
    B.all.push(Object.assign({ id, cat, q, opts: order.map(i => uniq[i]), a: order.indexOf(0), ex, diag: null }, extra || {}));
  }
  const pick = (arr, n, seed, not) => B.shuffle(arr.filter(x => !(not || []).includes(x)), seed).slice(0, n);
  const H = s => B.hash(s);
  const E = esc;

  /* ================= GRUNDLAGEN ================= */
  T.GRUND.forEach(([n, d], i) => {
    add('g2-def-' + i, 'grundlagen', `Welcher Begriff wird so definiert?<br><i>„${E(d)}“</i>`, [n, ...pick(T.GRUND.map(x => x[0]), 3, H('g' + i), [n])].map(E), 'Vorlesung 01.');
    add('g2-rev-' + i, 'grundlagen', `Was versteht man unter „${E(n)}“?`, [d, ...pick(T.GRUND.map(x => x[1]), 3, H('gr' + i), [d])].map(E), 'Vorlesung 01.');
  });
  const LIFE = ['Requirements Elicitation', 'System Modeling', 'Architecture Design', 'Software Design', 'Implementation', 'Unit Testing', 'Integration Testing', 'System Testing', 'Acceptance Testing'];
  LIFE.slice(0, -1).forEach((p, i) => add('g2-life-' + i, 'grundlagen', `Welche Phase folgt im Lebenszyklus der Vorlesung auf <b>${p}</b>?`, [LIFE[i + 1], ...pick(LIFE, 3, H('l' + i), [LIFE[i + 1], p])], 'Gliederung der Vorlesung: ' + LIFE.join(' → ') + '.'));
  [
    ['Wer prägte die Definition „The establishment and use of sound engineering principles …“?', 'F. L. Bauer auf der NATO-Konferenz 1968', 'Margaret Hamilton 1969', 'Winston Royce 1970', 'Kent Beck 1999', 'Bauer, NATO-Konferenz in Garmisch-Partenkirchen 1968.'],
    ['Wo fand die NATO-Konferenz zum Software Engineering 1968 statt?', 'Garmisch-Partenkirchen', 'Genf', 'Bell Labs, New Jersey', 'Snowbird, Utah', 'V01, Folie 23.'],
    ['Wofür ist Margaret Hamilton bekannt?', 'Sie verantwortete die Bordsoftware im Apollo-Programm und machte den Begriff „Software Engineering“ populär', 'Sie erfand das Wasserfallmodell', 'Sie schrieb das Agile Manifest', 'Sie entwickelte die UML', 'V01, Folie 24.'],
    ['Welche Ursache führte 1999 zum Verlust des Mars Climate Orbiter?', 'Ein Einheitenfehler zwischen zwei Softwareteilen', 'Ein Hardwaredefekt am Hauptantrieb', 'Ein Hackerangriff', 'Ein falsches UML-Diagramm', 'V01: Fehlschläge durch Software – hier Einheiten (imperial vs. metrisch).'],
    ['Was war „#gotofail“ (2014)?', 'Ein Sicherheitsfehler in Apples SSL-Code durch eine doppelte goto-Zeile', 'Ein Absturz der Ariane 5', 'Ein Fehler im V-Modell XT', 'Ein Scrum-Fehlschlag', 'V01, Folie 15.'],
    ['Welche Ursachen nennt V01 für gescheiterte Softwareprojekte?', 'Schlechte Anforderungen, Architektur, Codequalität und Tests', 'Nur schlechte Programmierer', 'Ausschließlich zu wenig Budget', 'Zu viele UML-Diagramme', 'Folgen: Verlust von Geld, Zeit oder sogar Leben.'],
    ['Welche Folgen können Fehler im Software Engineering laut V01 haben?', 'Verlust von Geld, Zeit oder sogar Leben', 'Nur Imageschäden', 'Nur längere Kompilierzeiten', 'Keine, solange es Tests gibt', 'V01, Summary.'],
    ['Was gehört laut Definition alles zu „Software“?', 'Programme, Dokumentation, Bibliotheken, Support-Websites und Konfigurationsdaten', 'Nur der Quellcode', 'Nur ausführbare Binärdateien', 'Nur die Benutzeroberfläche', 'V01 nach Sommerville; auch Modelle und Binaries zählen.'],
    ['Wodurch unterscheidet sich professionelle Software von privater Software?', 'Sie ist für andere Personen als den Entwickler gedacht und wird meist im Team entwickelt', 'Sie ist immer kostenpflichtig', 'Sie ist immer Open Source', 'Sie hat keine Dokumentation', 'V01.'],
    ['Welche Bestandteile hat ein software-intensives System?', 'Mechanik, Elektronik und Software', 'Nur Software', 'Nur Hardware', 'Nur Netzwerk und Cloud', 'V01, „Cyber-Physical Systems“.'],
    ['Welche Werkzeuge nutzt das Praktikum laut V01?', 'GitLab für Source Code Management sowie Issue- und Task-Management', 'Nur E-Mail', 'Jira und SVN', 'Keine Werkzeuge', 'V01, Folie „Tools“.'],
    ['Welches Buch empfiehlt V01 für Software Engineering?', 'Sommerville: Software Engineering', 'Knuth: The Art of Computer Programming', 'Gamma et al.: Design Patterns', 'Kernighan & Ritchie: C', 'Außerdem: Scrum Guide, Beck: Extreme Programming, Java von Kopf bis Fuß.']
  ].forEach((r, i) => add('g2-f-' + i, 'grundlagen', E(r[0]), r.slice(1, 5).map(E), E(r[5])));

  /* ================= PROZESSE ================= */
  const PG = T.PRINCIPLES;
  PG.items.forEach(([t, g], i) => {
    add('p2-pg-' + i, 'prozesse', `Zu welcher Gruppe der 12 agilen Prinzipien gehört:<br><i>„${E(t)}“</i>`, [PG.cats[g], ...Object.keys(PG.cats).filter(k => k !== g).map(k => PG.cats[k])], 'V02, Folie 29: Working Software · Responding to Change · Individuals and Interactions · Customer Collaboration.');
    const others = PG.items.filter(x => x[1] !== g).map(x => x[0]);
    add('p2-pgr-' + i, 'prozesse', `Welches Prinzip gehört zur Gruppe <b>${PG.cats[g]}</b>?`, [t, ...pick(others, 3, H('pg' + i))].map(E), 'V02, Folie 29.');
  });
  T.MANIFEST.forEach(([l, r], i) => {
    add('p2-man-' + i, 'prozesse', `Wie gewichtet das Agile Manifest <b>${E(l)}</b> und <b>${E(r)}</b>?`, [`${l} über ${r} – die rechte Seite hat aber auch Wert`, `${r} über ${l}`, 'Beide sind gleich wichtig', `${r} ist wertlos`].map(E), 'Manifest: „while there is value in the items on the right, we value the items on the left more.“');
    add('p2-manr-' + i, 'prozesse', `Welcher Wert steht im Agilen Manifest <b>${E(l)}</b> gegenüber?`, [r, ...T.MANIFEST.filter(x => x[1] !== r).map(x => x[1])].map(E), 'Die vier Wertepaare des Manifests (V02, Folie 28).');
    add('p2-manl-' + i, 'prozesse', `Was bewertet das Agile Manifest höher als <b>${E(r)}</b>?`, [l, ...T.MANIFEST.filter(x => x[0] !== l).map(x => x[0])].map(E), 'V02, Folie 28.');
  });
  [['Welche Aussage über das Agile Manifest stimmt?', 'Die Werte rechts haben auch Wert, die links aber mehr', 'Die Werte rechts sind abzuschaffen', 'Umfangreiche Dokumentation ist ein Grundprinzip', 'Es wurde 1970 von Royce geschrieben'],
    ['Wie viele Personen schrieben das Agile Manifest?', '17 Softwareentwickler', 'Ein Einzelner: Kent Beck', 'Das Bundesverteidigungsministerium', '3 Professoren'],
    ['Was ist Agilität laut V02 im Kern?', 'Ein Projektmanagementansatz, der durch inkrementelle, iterative Arbeitsweise (Sprints) auf Veränderung reagiert', 'Ein Programmierstil ohne Tests', 'Ein dokumentgetriebenes Phasenmodell', 'Ein UML-Diagrammtyp']
  ].forEach((r, i) => add('p2-manx-' + i, 'prozesse', E(r[0]), r.slice(1).map(E), 'V02, Folien 27–28.'));
  T.PRACTICES.forEach(([n, d], i) => {
    add('p2-pr-' + i, 'prozesse', `Welche agile Praktik ist gemeint?<br><i>„${E(d)}“</i>`, [n, ...pick(T.PRACTICES.map(x => x[0]), 3, H('pr' + i), [n])].map(E), 'V02, „Selection of Agile Practices“.');
    add('p2-prr-' + i, 'prozesse', `Was beschreibt die Praktik <b>${E(n)}</b>?`, [d, ...pick(T.PRACTICES.map(x => x[1]), 3, H('prr' + i), [d])].map(E), 'V02.');
  });
  const WF = ['Requirements Analysis', 'System & Software Design', 'Implementation & Unit Testing', 'Integration & System Testing', 'Operation & Maintenance'];
  WF.slice(0, -1).forEach((p, i) => {
    add('p2-wf-' + i, 'prozesse', `Welche Phase folgt im Wasserfallmodell (Sommerville) auf <b>${p}</b>?`, [WF[i + 1], ...pick(WF, 3, H('wf' + i), [WF[i + 1], p])], 'Requirements Analysis → System & SW Design → Implementation & Unit Testing → Integration & System Testing → Operation & Maintenance.', { svg: () => DG.waterfall(-1) });
    add('p2-wfb-' + i, 'prozesse', `Welche Phase steht im Wasserfallmodell direkt vor <b>${WF[i + 1]}</b>?`, [p, ...pick(WF, 3, H('wfb' + i), [WF[i + 1], p])], 'Sommerville-Variante, V02 Folie 11.');
  });
  ['Kontinuierliche Kundenbetreuung', 'Sprint Review', 'Daily Stand-up', 'Retrospektive'].forEach((x, i) => add('p2-wfn-' + i, 'prozesse', 'Welche Phase gehört <b>nicht</b> zum vereinfachten Wasserfallmodell (Sommerville)?', [x, ...pick(WF, 3, H('wfn' + i))], 'Die fünf Phasen sind Requirements Analysis, System & SW Design, Implementation & Unit Testing, Integration & System Testing, Operation & Maintenance.'));
  [['Wer formulierte das Wasserfallmodell und wann?', 'Winston W. Royce, 1970', 'Ken Schwaber, 1995', 'F. L. Bauer, 1968', 'Kent Beck, 1999'],
    ['Wodurch endet im Wasserfallmodell jede Phase?', 'Durch die Freigabe eines oder mehrerer Dokumente (dokumentgetrieben)', 'Durch ein Sprint Review', 'Durch einen automatischen Build', 'Durch Planning Poker'],
    ['Dürfen sich Phasen im Wasserfallmodell überlappen?', 'Nein, die Phasen überlappen nicht', 'Ja, alle Phasen laufen parallel', 'Nur Test und Betrieb', 'Nur in der Variante von Sommerville'],
    ['Wie viele Phasen haben Varianten des Wasserfallmodells typischerweise?', '5 bis 7', 'Genau 2', 'Genau 12', 'Beliebig viele, meist über 20'],
    ['Wofür steht der Leitgedanke sequentieller Prozesse?', '„Thinking before coding“', '„Fail fast, fail often“', '„Embrace change“', '„Code first, plan later“'],
    ['Was ist die größte Schwäche sequentieller Prozesse laut V02?', 'Sie sind bei sich ändernden Anforderungen und Umgebungen oft zu starr', 'Sie haben keine Dokumentation', 'Sie kennen keine Tests', 'Sie funktionieren nur für Hardware']
  ].forEach((r, i) => add('p2-wff-' + i, 'prozesse', E(r[0]), r.slice(1).map(E), 'V02, Folien 11 und 18.'));
  const VL = ['Requirements Elicitation', 'System Modeling', 'Architecture Design', 'Software Design'], VR = ['Acceptance Testing', 'System Testing', 'Integration Testing', 'Unit Testing'];
  VL.forEach((l, i) => {
    add('p2-v-' + i, 'prozesse', `Für welche Teststufe ist <b>${l}</b> im V-Modell die Testbasis?`, [VR[i], ...VR.filter(x => x !== VR[i])], 'Linke Seite = Testbasis der gegenüberliegenden Teststufe.', { svg: () => DG.vmodel(-1) });
    add('p2-vr-' + i, 'prozesse', `Gegen welche Phase prüft im V-Modell <b>${VR[i]}</b>?`, [l, ...VL.filter(x => x !== l)], 'V02, Folie 13.', { svg: () => DG.vmodel(-1) });
  });
  [['Wer entwickelte das V-Modell?', 'Das deutsche Bundesverteidigungsministerium; Pflicht seit 1992', 'Die NASA im Apollo-Programm', 'Kent Beck', 'Die Agile Alliance'],
    ['Wofür steht „XT“ im V-Modell XT (2004)?', 'Extreme Tailoring – Anpassbarkeit, auch über Software hinaus', 'Extended Testing', 'Extreme Teams', 'Cross-Technology'],
    ['Was ergänzt das V-Modell gegenüber dem Wasserfall?', 'Projektbegleitende Tätigkeiten wie Qualitätssicherung, Konfigurations- und Projektmanagement sowie vier Teststufen', 'Sprints und Daily Scrums', 'Pair Programming', 'Nichts – es ist identisch'],
    ['Was brachte das V-Modell 97?', 'Inkrementelle Entwicklung, Einbeziehung von Hardware und objektorientierte Entwicklung', 'Das Agile Manifest', 'Die Abschaffung aller Tests', 'Scrum-Rollen'],
    ['Wie viele Teststufen integriert das V-Modell?', 'Vier', 'Zwei', 'Sieben', 'Keine']
  ].forEach((r, i) => add('p2-vf-' + i, 'prozesse', E(r[0]), r.slice(1).map(E), 'V02, Folie 13.'));
  T.HISTORY.forEach(([y, ev], i) => {
    add('p2-h-' + i, 'prozesse', `Was geschah <b>${y}</b> in der Geschichte der Softwareprozesse?`, [ev, ...pick(T.HISTORY.map(x => x[1]), 3, H('h' + i), [ev])].map(E), 'V02, „Short History of Agile“.');
    add('p2-hr-' + i, 'prozesse', `Wann gilt: <i>${E(ev)}</i>?`, [y, ...pick(T.HISTORY.map(x => x[0]), 3, H('hr' + i), [y])], 'V02, Folie 26.');
  });
  T.SCRUMPC.forEach(([t, k], i) => add('p2-sc-' + i, 'prozesse', `Ist das laut Sommerville ein Vor- oder Nachteil von Scrum?<br><i>„${E(t)}“</i>`, [k === 'V' ? 'Vorteil' : 'Nachteil', k === 'V' ? 'Nachteil' : 'Vorteil', 'Weder noch – betrifft nur das Wasserfallmodell', 'Weder noch – betrifft nur XP'], 'V02, Folie 38 „Scrum Discussion“.'));
  T.RISKS.items.forEach(([t, k], i) => add('p2-ri-' + i, 'prozesse', `Welche Risikoart ist „${E(t)}“?`, [T.RISKS.cats[k], ...Object.keys(T.RISKS.cats).filter(x => x !== k).map(x => T.RISKS.cats[x]), 'Kein Risiko im Sinne der Vorlesung'], 'V02, Folie 23: Projekt-, System- und Engineering-Risiken.'));
  T.XPVALUES.forEach(([n, d], i) => {
    add('p2-xp-' + i, 'prozesse', `Welcher XP-Wert ist gemeint?<br><i>„${E(d)}“</i>`, [n, ...T.XPVALUES.filter(x => x[0] !== n).map(x => x[0])], 'XP-Werte: Communication, Simplicity, Feedback, Courage.');
    add('p2-xpr-' + i, 'prozesse', `Was bedeutet der XP-Wert <b>${n}</b>?`, [d, ...T.XPVALUES.filter(x => x[0] !== n).map(x => x[1])].map(E), 'V02, Folie 42.');
  });
  [['Was ist Extreme Programming laut Vorlesung eher?', 'Eher eine Sammlung von Praktiken als ein vollständiger Prozess', 'Ein vollständiges Phasenmodell', 'Eine Modellierungssprache', 'Ein Teststandard'],
    ['Welche heute gängigen Techniken wurden mit XP populär?', 'TDD und Information Radiators', 'Wasserfall und V-Modell', 'UML und BPMN', 'Lastenheft und Pflichtenheft'],
    ['Wie ist ein inkrementeller Prozess aufgebaut?', 'Ein Kernprodukt wird gebaut und schrittweise um Features erweitert', 'Alle Aktivitäten laufen genau einmal nacheinander', 'Es gibt keine Planung', 'Nur die Tests werden wiederholt'],
    ['Wie ist ein iterativer Prozess aufgebaut?', 'RE, Design, Implementierung, QS und Deployment werden wiederholt und verzahnt durchlaufen', 'Ein Kernprodukt wird nur erweitert, nie überarbeitet', 'Jede Phase endet mit einem Dokument', 'Es gibt genau eine Iteration'],
    ['Wie helfen Iterationen bei Risiken?', 'Probleme werden in jeder Iteration früh erkannt und adressiert', 'Risiken werden bis zum Ende ignoriert', 'Iterationen erhöhen das Risiko immer', 'Gar nicht'],
    ['Was zeigt der „Cone of Uncertainty“?', 'Zu Projektbeginn ist die Schätzunsicherheit am größten und nimmt mit der Zeit ab', 'Die Kosten steigen linear', 'Tests werden mit der Zeit unsicherer', 'Der Kunde wird immer unsicherer'],
    ['Woraus besteht laut V02 ein Prozess?', 'Wer (Rolle) tut was (Aktivität) und erzeugt welches Artefakt', 'Zeit und Geld', 'Code und Tests', 'Nur aus Dokumenten'],
    ['Woraus besteht laut V02 ein Plan?', 'Prozess + Zeit + Geld', 'Rolle + Artefakt', 'Code + Tests', 'Anforderungen + UML'],
    ['Was zeigt ein Burn-Down-Chart?', 'Die verbleibende Arbeit über der Zeit – zur Prognose der Fertigstellung', 'Die Anzahl der Commits pro Tag', 'Die Fehlerdichte pro Klasse', 'Die Stimmung im Team'],
    ['Was besagt Goodharts Gesetz?', 'Wird eine Kennzahl zum Ziel, ist sie keine gute Kennzahl mehr', 'Mehr Entwickler machen ein spätes Projekt später', 'Code wächst exponentiell', 'Jedes Projekt braucht ein Burn-Down-Chart'],
    ['Wann ist ein sequentielles Modell sinnvoll?', 'Bei Projekten mit wenigen Unbekannten und stabilen Anforderungen', 'Wenn sich Anforderungen ständig ändern', 'Wenn der Kunde täglich mitarbeitet', 'Nie'],
    ['Welche Best Practice nennt V02 für agile Projekte?', '„Fail fast, fail often“ und Fokus auf Wert und funktionierende Software', 'Möglichst alles vorab spezifizieren', 'Keine Tests schreiben', 'Kunden möglichst wenig fragen'],
    ['Welche Herausforderung nennt V02 für agile Ansätze?', 'Große, komplexe Projekte und Verträge mit fester Spezifikation', 'Zu kleine Teams', 'Zu viel Kundenkontakt ist verboten', 'Agil kennt keine Herausforderungen'],
    ['Warum sind schnelle Iterationen manchmal technisch schwierig?', 'Wenn Änderungen an Hardware oder Mechanik nötig sind', 'Weil Java keine Iterationen kennt', 'Weil Git das verhindert', 'Weil UML das verbietet'],
    ['Wie lässt sich fehlender direkter Kundenkontakt in agilen Projekten teilweise ausgleichen?', 'Durch einen Product Owner', 'Durch mehr Dokumentation', 'Durch Pair Programming', 'Gar nicht'],
    ['Was ist Scrum laut V02?', 'Der populärste agile Entwicklungsprozess mit Rollen, Artefakten und Meetings', 'Eine Sammlung von Programmierpraktiken ohne Rollen', 'Ein sequentielles Modell', 'Ein UML-Diagramm'],
    ['Wozu dient die Retrospektive?', 'Das Team reflektiert regelmäßig, wie es effektiver werden kann, und passt sich an', 'Zur Abnahme durch den Kunden', 'Zur Schätzung von Stories', 'Zum Schreiben des Pflichtenhefts'],
    ['Welche gute Praxis aus dem Wasserfall sollen agile Teams übernehmen?', 'Solides Risikomanagement und Testen', 'Phasen ohne Überlappung', 'Dokumentfreigaben am Phasenende', 'Keine'],
    ['Welche gute Praxis aus der agilen Welt sollen Wasserfall-Projekte übernehmen?', 'Kommunikation und Prototyping', 'Collective Ownership ohne Tests', 'Auf Planung verzichten', 'Keine'],
    ['Welches Framework hilft laut V02 bei der Wahl des Prozesses?', 'Cynefin-Framework', 'ISO 25010', 'INVEST', 'Cockburn-Template']
  ].forEach((r, i) => add('p2-x-' + i, 'prozesse', E(r[0]), r.slice(1).map(E), 'V02.'));

  /* ================= REQUIREMENTS ENGINEERING ================= */
  const RT = T.REQTYPES;
  RT.items.forEach(([t, k, ex], i) => add('r2-t-' + i, 're', `Welche Anforderungsart ist das?<br><i>„${E(t)}“</i>`, [RT.cats[k], ...pick(Object.keys(RT.cats).filter(x => x !== k).map(x => RT.cats[x]), 3, H('rt' + i))], E(ex) + ' Arten: funktional · Qualität (ISO 25010) · Constraint · Prozess · Projekt.'));
  T.LASTEN.forEach(([t, k, ex], i) => add('r2-l-' + i, 're', `Lastenheft oder Pflichtenheft?<br><i>„${E(t)}“</i>`, [k === 'L' ? 'Lastenheft (User-/Stakeholder-Anforderung)' : 'Pflichtenheft (System-/Software-Anforderung)', k === 'L' ? 'Pflichtenheft (System-/Software-Anforderung)' : 'Lastenheft (User-/Stakeholder-Anforderung)', 'Testkonzept', 'Benutzerhandbuch'], E(ex)));
  T.SOURCES.forEach(([t, k], i) => add('r2-s-' + i, 're', `Welche Art von Anforderungsquelle ist <b>${E(t)}</b>?`, [T.SRCCATS[k], ...Object.keys(T.SRCCATS).filter(x => x !== k).map(x => T.SRCCATS[x]), 'Keine Anforderungsquelle'], 'Quellen: Stakeholder · Dokumente (Gesetze, Normen, Altspezifikationen …) · andere Systeme (Vorgänger, Wettbewerber …).'));
  T.STAKE.items.forEach(([t, k], i) => add('r2-st-' + i, 're', `Wie behandelst du diesen Stakeholder nach der Macht-Interesse-Matrix?<br><i>${E(t)}</i>`, [T.STAKE.cats[k], ...Object.keys(T.STAKE.cats).filter(x => x !== k).map(x => T.STAKE.cats[x])], 'Macht hoch + Interesse hoch = manage closely · Macht hoch + Interesse niedrig = keep satisfied · Macht niedrig + Interesse hoch = keep informed · beides niedrig = monitor.'));
  T.ELICIT.forEach(([n, d], i) => {
    add('r2-e-' + i, 're', `Welcher Begriff der Anforderungserhebung ist gemeint?<br><i>„${E(d)}“</i>`, [n, ...pick(T.ELICIT.map(x => x[0]), 3, H('e' + i), [n])].map(E), 'V03, Interview und Beobachtung.');
    add('r2-er-' + i, 're', `Was kennzeichnet <b>${E(n)}</b>?`, [d, ...pick(T.ELICIT.map(x => x[1]), 3, H('er' + i), [d])].map(E), 'V03.');
  });
  T.VALID.items.forEach(([t, k], i) => add('r2-v-' + i, 're', `Welche Validierungsprüfung passt?<br><i>„${E(t)}“</i>`, [T.VALID.cats[k], ...pick(Object.keys(T.VALID.cats).filter(x => x !== k).map(x => T.VALID.cats[x]), 3, H('v' + i))], 'V03, Folie 96: Validity · Consistency · Completeness · Realism · Verifiability.'));
  T.NLSTYLE.forEach(([t, ok, ex], i) => add('r2-nl-' + i, 're', `Wie ist diese Anforderung sprachlich zu bewerten?<br><i>„${E(t)}“</i>`, [(ok ? 'Gut formuliert: ' : 'Problematisch: ') + ex, ...pick(T.NLSTYLE.filter((x, j) => j !== i).map(x => (x[1] ? 'Gut formuliert: ' : 'Problematisch: ') + x[2]), 3, H('nl' + i))].map(E), 'Stilregeln V03: kurz, eine Aussage pro Satz, aktiv, konsistente Begriffe, shall/should, kein Jargon, Begründung.'));
  [['Was ist eine Anforderung nach IREB/Glinz?', 'Ein Bedürfnis eines Stakeholders, eine Fähigkeit oder Eigenschaft des Systems oder deren dokumentierte Repräsentation', 'Nur eine Zeile im Pflichtenheft', 'Ein Testfall', 'Ein UML-Klassendiagramm'],
    ['Welche Ziele hat Requirements Engineering?', 'Alle relevanten Anforderungen kennen, Konsens erzielen, angemessen dokumentieren, systematisch managen', 'Möglichst viele Anforderungen sammeln', 'Nur das Pflichtenheft schreiben', 'Programmieren beschleunigen'],
    ['Wann ist ein Anforderungsfehler am teuersten?', 'Je später er entdeckt wird', 'Wenn er in der RE-Phase gefunden wird', 'Immer gleich teuer', 'Nur bei Hardwareprojekten'],
    ['Welche drei Formen der Anforderungsdokumentation nennt V03?', 'Natürliche Sprache, strukturierte Vorlagen und Modelle', 'Nur UML', 'Nur User Stories', 'E-Mail, Chat und Telefon'],
    ['Was ist ein Nachteil natürlichsprachlicher Anforderungen?', 'Sie sind vage, mehrdeutig und abhängig vom Hintergrund des Lesers', 'Sie sind nicht ausdrucksstark', 'Niemand kann sie lesen', 'Sie sind zu formal'],
    ['Wofür steht „shall“ in Anforderungen?', 'Verpflichtende Anforderung', 'Wünschenswerte Anforderung', 'Optionale Idee', 'Testfall'],
    ['Wofür steht „should“ in Anforderungen?', 'Wünschenswerte Anforderung', 'Verpflichtende Anforderung', 'Gesetzliche Vorgabe', 'Bug'],
    ['Wie viel Prozent der dokumentierten Anforderungen entsprechen laut Debnath et al. direkt den ursprünglichen Kundenideen?', 'Etwa 35 %', 'Etwa 100 %', 'Etwa 5 %', 'Etwa 80 %'],
    ['Was ist ein Stakeholder?', 'Person oder Organisation mit direktem oder indirektem Einfluss auf die Anforderungen – auch Betroffene', 'Nur der zahlende Kunde', 'Nur der Entwickler', 'Nur die Geschäftsführung'],
    ['Ist der Nutzer eines Systems immer ein Stakeholder?', 'Ja, der Nutzer ist immer Stakeholder', 'Nein, nur wenn er zahlt', 'Nur bei Open Source', 'Nur im Wasserfallmodell'],
    ['Was sollte man für jeden Stakeholder dokumentieren?', 'Name, Rolle, Kontakt, Verfügbarkeit, Wissen, Ziele, Entscheidungsmacht u. a. – laufend aktualisiert', 'Nur den Namen', 'Nur das Gehalt', 'Nichts, das ist Datenschutzverstoß'],
    ['Was ist das Ergebnis von „klassischem“ RE?', 'Eine Anforderungsspezifikation als Basis für Vertrag und Umsetzung', 'Ein Product Backlog', 'Tickets und Change Requests', 'Code-Kommentare'],
    ['Was ist das Ergebnis von „agilem“ RE?', 'Product Backlog, User Stories, Epics', 'Ein Pflichtenheft', 'Manpages', 'Ein V-Modell'],
    ['Welches RE ist typisch für Open-Source-Projekte?', 'Code-basiertes RE (Kommentare, Manpages, Mailinglisten)', 'Klassisches RE mit Lastenheft', 'Kein RE', 'Change-based RE mit Change Control Board'],
    ['Welche Validierungstechnik ist „Sample Development“?', 'Aus den Anforderungen probeweise Zwischenprodukte (Design, Code, Tests, Handbuch) erstellen', 'Visuelle Prüfung von Dokumenten', 'Arbeiten mit einer Zwischenversion des Systems', 'Interview mit dem Kunden'],
    ['Was ist eine „Exploratory Technique“ der Validierung?', 'Praktisches Ausprobieren einer Zwischenversion des Systems', 'Lesen des Lastenhefts', 'Ein Interview', 'Ein Burn-Down-Chart'],
    ['Was ist eine Stärke von Interviews?', 'Aufgaben, Gefühle und Vorlieben der Stakeholder erkennen', 'Sie sind schnell und billig', 'Sie sind immer objektiv', 'Sie decken implizites Wissen am besten auf'],
    ['Was ist eine Schwäche von Beobachtungstechniken?', 'Zeitaufwendig, teuer und möglicherweise verzerrt, weil sich Beobachtete anders verhalten', 'Sie decken kein implizites Wissen auf', 'Sie erfordern keine Interpretation', 'Sie sind auf die Zukunft fokussiert'],
    ['Welche Fehlerquellen nennt V03 für Interviews?', 'Suggestivfragen, hypothetische Fragen und Hemmungen/Verzerrungen', 'Zu viele offene Fragen', 'Zu kurze Interviews', 'Keine'],
    ['Welches Qualitätsmodell nennt V03 für Qualitätsanforderungen?', 'ISO 25010', 'ISO 9001', 'INVEST', 'IEEE 754'],
    ['Wodurch unterscheidet sich ein Constraint von einer Qualitätsanforderung?', 'Er schränkt den Lösungsraum über das Nötige hinaus ein und kommt direkt vom Stakeholder', 'Er beschreibt Performance', 'Er beschreibt eine Funktion', 'Es gibt keinen Unterschied'],
    ['Warum sind Qualitätsanforderungen kritisch?', 'Stakeholder setzen sie oft stillschweigend voraus, Entwickler sehen sie als Zusatzfeature', 'Sie sind immer unwichtig', 'Sie lassen sich nicht dokumentieren', 'Sie gehören ins Pflichtenheft der Konkurrenz'],
    ['Was ist ein Merksatz der RE-Conclusions in V03?', 'Validiere Anforderungen früh und häufig', 'Sammle möglichst viele Details', 'RE ist reine Dokumentationsarbeit', 'Anforderungen werden einfach entdeckt']
  ].forEach((r, i) => add('r2-x-' + i, 're', E(r[0]), r.slice(1).map(E), 'V03.'));

  /* ================= USE CASES & USER STORIES ================= */
  const SD = T.STORIES.defects;
  T.STORIES.items.forEach((st, i) => {
    const html = `<div class="story"><p>${E(st.s)}</p>${st.ac.length ? `<b>Akzeptanzkriterien</b><ol>${st.ac.map(a => `<li>${E(a)}</li>`).join('')}</ol>` : '<p class="small muted">Keine Akzeptanzkriterien angegeben.</p>'}</div>`;
    add('u2-st-' + i, 'stories', 'Wie bewertest du diese User Story?' + html, [SD[st.d], ...pick(Object.keys(SD).filter(k => k !== st.d).map(k => SD[k]), 3, H('st' + i))], E(st.ex));
  });
  T.INVEST.forEach(([l, n, d], i) => {
    add('u2-inv-' + i, 'stories', `Wofür steht das <b>${l}</b> in INVEST?`, [`${n} – ${d}`, ...T.INVEST.filter(x => x[0] !== l).slice(0, 3).map(x => `${x[1]} – ${x[2]}`)], 'INVEST: Independent, Negotiable, Valuable, Estimable, Small, Testable.');
    add('u2-invr-' + i, 'stories', `Welches INVEST-Kriterium verlangt, dass eine Story <i>${d}</i> ist?`, [n, ...pick(T.INVEST.map(x => x[1]), 3, H('inv' + i), [n])], 'INVEST.');
  });
  T.INCEXT.forEach(([a, b, k, ex], i) => {
    const o = [`„${a}“ «include» „${b}“ (Pfeil von ${a} zu ${b})`, `„${b}“ «extend» „${a}“ (Pfeil von ${b} zu ${a})`, `„${a}“ «extend» „${b}“ (Pfeil von ${a} zu ${b})`, `„${b}“ «include» „${a}“ (Pfeil von ${b} zu ${a})`];
    const right = k === 'inc' ? 0 : 1;
    add('u2-ie-' + i, 'stories', `Basis-Use-Case <b>${E(a)}</b>, weiterer Use Case <b>${E(b)}</b>. ${E(ex)}<br>Wie modellierst du die Beziehung?`, [o[right], ...o.filter((x, j) => j !== right)].map(E), 'include: Basis → inkludierter UC, wird immer ausgeführt. extend: Erweiterung → Basis, wird vielleicht ausgeführt.');
  });
  T.COCKBURN.items.forEach(([t, f, ex], i) => add('u2-cb-' + i, 'stories', `In welches Feld des Cockburn-Templates gehört:<br><i>„${E(t)}“</i>`, [f, ...pick(T.COCKBURN.fields.filter(x => x !== f), 3, H('cb' + i))], E(ex)));
  [['Was ist ein Akteur im Use-Case-Diagramm?', 'Eine Rolle einer Person oder eines externen Systems, die mit dem System interagiert', 'Ein Use Case mit Unterfällen', 'Eine Klasse im System', 'Ein Testfall'],
    ['Was stellt das „Subjekt“ im Use-Case-Diagramm dar?', 'Das betrachtete System (Systemgrenze)', 'Den wichtigsten Akteur', 'Einen Use Case', 'Eine Datenbank'],
    ['Wie wird ein Use Case benannt?', 'Mit Verb + Nomen, z. B. „Platz buchen“', 'Nur mit einem Nomen, z. B. „Buchung“', 'Mit dem Namen des Akteurs', 'Mit einer Nummer'],
    ['Was bedeutet eine Assoziation zwischen Akteur und Use Case?', 'Der Akteur interagiert im Rahmen dieses Use Cases mit dem System', 'Der Akteur erbt vom Use Case', 'Der Use Case enthält den Akteur', 'Der Akteur ist Teil des Systems'],
    ['Wozu dient «include»?', 'Gemeinsame Teile mehrerer Use Cases explizit machen; der inkludierte UC läuft immer mit', 'Optionale Erweiterungen zeigen', 'Akteure verbinden', 'Vererbung von Klassen'],
    ['Wozu dient «extend»?', 'Zeigen, dass ein Use Case nur unter bestimmten Umständen zusätzlich ausgeführt wird', 'Gemeinsame Pflichtschritte auslagern', 'Systemgrenzen ziehen', 'Akteure gruppieren'],
    ['In welche Richtung zeigt der «extend»-Pfeil?', 'Vom erweiternden Use Case zum Basis-Use-Case', 'Vom Basis-Use-Case zum erweiternden Use Case', 'Vom Akteur zum Use Case', 'Er hat keine Richtung'],
    ['In welche Richtung zeigt der «include»-Pfeil?', 'Vom Basis-Use-Case zum inkludierten Use Case', 'Vom inkludierten zum Basis-Use-Case', 'Vom Akteur zum System', 'Er hat keine Richtung'],
    ['Was beschreibt die „Failed End Condition“ im Cockburn-Template?', 'Die Garantien bzw. den Zustand der Welt, wenn das Ziel aufgegeben wird – keine Fehlerbeschreibung', 'Eine Liste aller möglichen Fehler', 'Den Stacktrace', 'Die Testfälle'],
    ['Wofür nutzt man „Extensions“, wofür „Sub-Variations“?', 'Extensions ändern den Ablauf, Sub-Variations beschreiben Varianten desselben Use Cases', 'Beide sind dasselbe', 'Extensions für Akteure, Sub-Variations für Systeme', 'Extensions für Qualitätsanforderungen'],
    ['Wo stehen im Cockburn-Template Qualitäts- und Performanceanforderungen?', 'Unter „Related Information“', 'Unter „Trigger“', 'Unter „Actors“', 'Unter „Goal“'],
    ['Wie sollte der Name eines Use Cases im Cockburn-Template formuliert sein?', 'Als Ziel in Form einer kurzen aktiven Verbphrase', 'Als Frage', 'Als Nomen im Plural', 'Als Klassenname'],
    ['Wie ist eine User Story aufgebaut?', '„Als [Rolle] möchte ich [Funktion], um [Nutzen]“ plus Akzeptanzkriterien', '„Das System muss …“', 'Name, Goal, Trigger, Szenario', 'Nur ein Titel'],
    ['Wozu dienen Akzeptanzkriterien?', 'Sie machen die Story testbar und legen fest, wann sie erfüllt ist', 'Sie ersetzen den Nutzen', 'Sie bestimmen das Gehalt', 'Sie sind optional und meist leer'],
    ['Was ist ein Epic?', 'Ein großes Arbeitspaket, das in mehrere User Stories zerlegt wird', 'Ein besonders kleiner Task', 'Ein Testfall', 'Ein Akteur'],
    ['In welcher Reihenfolge verfeinert agiles RE?', 'Customer Journey → Epics → User Stories', 'User Stories → Epics → Customer Journey', 'Pflichtenheft → Lastenheft → Story', 'Use Case → Klasse → Story'],
    ['Was regelt die Definition of Ready (DoR)?', 'Wann eine Story bereit ist, in einen Sprint aufgenommen zu werden', 'Wann ein Release fertig ist', 'Wer Product Owner wird', 'Welche Farbe das Board hat'],
    ['Was regelt die Definition of Done (DoD)?', 'Die Kriterien, wann eine Story bzw. ein Inkrement als fertig gilt', 'Wann eine Story geschätzt werden darf', 'Wie das Team heißt', 'Welche Akteure es gibt'],
    ['Woran erkennt man eine zu große Story?', 'Sie passt nicht in einen Sprint und lässt sich kaum schätzen – eigentlich ein Epic', 'Sie hat drei Akzeptanzkriterien', 'Sie nennt einen Nutzen', 'Sie hat eine Rolle'],
    ['Welche Story-Defekte nennt das Moodle-Quiz SE03 u. a.?', 'Zu groß, kein Nutzen, keine Akzeptanzkriterien, zu technisch, mehrdeutig, abhängig', 'Zu kurz, zu bunt, zu höflich', 'Zu viele Akteure', 'Fehlende UML-Diagramme'],
    ['Was zeigt eine Customer Journey?', 'Die Schritte und Erlebnisse eines Kunden mit dem Produkt aus seiner Sicht', 'Die Klassenstruktur', 'Den Git-Verlauf', 'Die Teststufen'],
    ['Wie beschreibt der Use Case das Szenario?', 'Als Interaktion zwischen System und Kontext an der Systemgrenze', 'Als interne Klassenaufrufe', 'Als SQL-Abfragen', 'Als Zustandsautomat']
  ].forEach((r, i) => add('u2-x-' + i, 'stories', E(r[0]), r.slice(1).map(E), 'V03 und Quiz SE03.'));

  /* ================= AKTIVITÄTSDIAGRAMM ================= */
  const TOK = [['Startknoten', 'erzeugt genau ein Token'], ['Aktion', 'erhält sie ein Token, gibt sie ein Token weiter'], ['Endknoten', 'verbraucht alle Tokens, die er erhält'],
    ['Verzweigung (Branch)', 'legt genau ein Token auf den Ausgang, dessen Guard wahr ist'], ['Zusammenführung (Merge)', 'gibt jedes eingehende Token sofort auf den Ausgang weiter'],
    ['Gabelung (Fork)', 'legt je ein Token auf alle ausgehenden Flüsse'], ['Vereinigung (Join)', 'gibt erst ein Token weiter, wenn auf allen Eingängen eines angekommen ist']];
  TOK.forEach(([n, d], i) => {
    add('a2-tok-' + i, 'aktivitaet', `Wie verarbeitet ein(e) <b>${n}</b> Tokens?`, [d, ...pick(TOK.map(x => x[1]), 3, H('tok' + i), [d])], 'Token-Regeln V04, Folie 53.');
    add('a2-tokr-' + i, 'aktivitaet', `Welcher Knoten ${d}?`, [n, ...pick(TOK.map(x => x[0]), 3, H('tokr' + i), [n])], 'V04, Folie 53.');
  });
  const SHP = [['Startknoten', 'gefüllter Kreis'], ['Endknoten', 'Kreis mit gefülltem Kreis darin (Bullauge)'], ['Aktion', 'Rechteck mit abgerundeten Ecken'], ['Verzweigung/Zusammenführung', 'Raute'],
    ['Gabelung/Vereinigung', 'dicker Balken'], ['Kontrollfluss', 'durchgezogener Pfeil'], ['Swimlane (Verantwortlichkeitsbereich)', 'Rechteck/Streifen mit Namen'], ['Guard', 'Bedingung in eckigen Klammern [ … ]']];
  SHP.forEach(([n, d], i) => {
    add('a2-shp-' + i, 'aktivitaet', `Wie wird ein(e) <b>${n}</b> im Aktivitätsdiagramm dargestellt?`, [d, ...pick(SHP.map(x => x[1]), 3, H('shp' + i), [d])], 'V04, Folien 45–51.');
    add('a2-shpr-' + i, 'aktivitaet', `Welches Element ist ein(e) <i>${d}</i>?`, [n, ...pick(SHP.map(x => x[0]), 3, H('shpr' + i), [n])], 'V04.');
  });
  const ARULES = [
    ['Es gibt genau einen Start- und einen Endknoten.', 'Es darf beliebig viele Startknoten geben.'],
    ['Jede Aktion hat genau einen eingehenden und einen ausgehenden Fluss.', 'Eine Aktion darf drei ausgehende Flüsse haben.'],
    ['Jede Aktion ist vom Startknoten aus erreichbar.', 'Aktionen dürfen unerreichbar sein, wenn sie dokumentiert sind.'],
    ['Der Endknoten ist von jeder Aktion aus erreichbar.', 'Manche Aktionen dürfen in einer Sackgasse enden.'],
    ['Guards an einer Verzweigung sollten sich nicht überlappen.', 'Guards dürfen sich überlappen, dann gehen mehrere Tokens raus.'],
    ['Guards sollten alle Möglichkeiten abdecken, damit der Fluss nicht einfriert.', 'Guards müssen nicht alle Fälle abdecken.'],
    ['Ein Guard darf „else“ heißen.', '„else“ ist als Guard verboten.'],
    ['Verzweigte Pfade müssen irgendwann wieder zusammengeführt werden.', 'Verzweigte Pfade dürfen nie zusammengeführt werden.'],
    ['Gegabelte Pfade müssen irgendwann vereinigt werden.', 'Gegabelte Pfade enden jeweils in eigenen Endknoten.'],
    ['Nur ausgehende Flüsse einer Verzweigung tragen Guards.', 'Jeder Fluss braucht einen Guard.'],
    ['Ein Diagramm hat keine oder mindestens zwei Swimlanes.', 'Ein Diagramm hat genau eine Swimlane.'],
    ['Jede Aktion gehört zu genau einer Swimlane; nur Flüsse kreuzen Swimlanes.', 'Aktionen dürfen sich über zwei Swimlanes erstrecken.'],
    ['Eine Verzweigung hat genau einen Eingang und mindestens zwei Ausgänge.', 'Eine Verzweigung hat mindestens zwei Eingänge und genau einen Ausgang.'],
    ['Eine Vereinigung (Join) hat mindestens zwei Eingänge und genau einen Ausgang.', 'Ein Join hat genau einen Eingang.']
  ];
  ARULES.forEach(([t, f], i) => add('a2-r-' + i, 'aktivitaet', 'Welche Regel gilt für Aktivitätsdiagramme?', [t, f, ...pick(ARULES.filter((x, j) => j !== i).map(x => x[1]), 2, H('ar' + i))], 'Regeln aus V04, Folien 45–51.'));
  Object.values(T.ACT).forEach(A => {
    const tr = A.facts.filter(f => f[1]).map(f => f[0]), fa = A.facts.filter(f => !f[1]).map(f => f[0]);
    tr.forEach((t, i) => add(`a2-d-${A.key}-t${i}`, 'aktivitaet', `Welche Aussage passt zum Diagramm „${E(A.name)}“?`, [t, ...pick(fa, 3, H(A.key + 't' + i))].map(E), 'Token-Semantik anwenden: Fork = parallel, Join wartet auf alle, Branch wählt genau einen Weg.', { svg: () => DG.act(A) }));
    fa.forEach((f, i) => add(`a2-d-${A.key}-f${i}`, 'aktivitaet', `Welche Aussage trifft auf das Diagramm „${E(A.name)}“ <b>nicht</b> zu?`, [f, ...pick(tr, 3, H(A.key + 'f' + i))].map(E), 'Prüfe Gabelung/Vereinigung und Verzweigung/Zusammenführung genau.', { svg: () => DG.act(A) }));
  });
  [2, 3, 4, 5].forEach(n => {
    add('a2-n-fork' + n, 'aktivitaet', `Eine Gabelung mit ${n} ausgehenden Flüssen erhält ein Token. Wie viele Tokens verlassen sie?`, [String(n), '1', String(n + 1), '0'], 'Fork: ein Token auf alle ausgehenden Flüsse.');
    add('a2-n-br' + n, 'aktivitaet', `Eine Verzweigung mit ${n} ausgehenden Flüssen erhält ein Token. Wie viele Tokens verlassen sie?`, ['1', String(n), '0', String(n - 1)], 'Branch: genau ein Token auf den Fluss mit wahrem Guard.');
    for (let k = 1; k < n; k++) add(`a2-n-j${n}-${k}`, 'aktivitaet', `Eine Vereinigung (Join) hat ${n} Eingänge. Bisher ist auf ${k} davon ein Token angekommen. Was passiert?`, ['Nichts – sie wartet, bis auf allen Eingängen ein Token liegt', `Sie gibt ${k} Tokens weiter`, 'Sie gibt sofort ein Token weiter', 'Die Aktivität endet'], 'Join: erst wenn alle Eingänge ein Token haben, entsteht genau ein Token.');
  });
  add('a2-n-merge', 'aktivitaet', 'An einer Zusammenführung kommen nacheinander zwei Tokens an. Was passiert?', ['Jedes Token wird sofort weitergegeben – es entstehen zwei Tokens am Ausgang', 'Die Zusammenführung wartet auf beide und gibt eins weiter', 'Beide Tokens verfallen', 'Nur das erste Token wird weitergegeben'], 'Merge wartet nicht (das ist der Unterschied zum Join).');
  add('a2-n-mj', 'aktivitaet', 'Was ist der Unterschied zwischen Zusammenführung (Merge) und Vereinigung (Join)?', ['Merge gibt jedes Token sofort weiter, Join wartet auf Tokens an allen Eingängen', 'Join gibt jedes Token sofort weiter, Merge wartet', 'Beide sind identisch', 'Merge ist für Swimlanes, Join für Guards'], 'Merge = Raute, Join = Balken.');
  add('a2-n-fb', 'aktivitaet', 'Was ist der Unterschied zwischen Verzweigung (Branch) und Gabelung (Fork)?', ['Branch wählt genau einen Weg per Guard, Fork startet alle Wege parallel', 'Fork wählt einen Weg, Branch alle', 'Beide sind identisch', 'Branch ist nur für Swimlanes'], 'Branch = Raute mit Guards, Fork = Balken.');
  add('a2-n-sem', 'aktivitaet', 'Wodurch sind die möglichen Abläufe eines Aktivitätsdiagramms definiert?', ['Durch die möglichen Token-Flüsse (Token-Semantik)', 'Durch die Reihenfolge der Swimlanes', 'Durch die Länge der Pfeile', 'Durch die Farben'], 'V04, Folie 53.');
  add('a2-n-sw', 'aktivitaet', 'Wozu dienen Swimlanes?', ['Aktivitäten nach Verantwortlichkeiten gruppieren', 'Parallele Abläufe starten', 'Bedingungen prüfen', 'Tokens zählen'], 'V04, Folie 51.');
  add('a2-n-vs', 'aktivitaet', 'Was betonen Aktivitätsdiagramme im Vergleich zu Zustandsdiagrammen?', ['Den Kontrollfluss von Aktivität zu Aktivität', 'Die möglichen Zustände und Übergänge', 'Die Klassenstruktur', 'Die Zeitachse von Nachrichten'], 'V04, Folie 68.');

  /* ================= ZUSTANDSDIAGRAMM ================= */
  const VERD = ['Akzeptiert: Endzustand erreicht und Folge leer', 'Nicht akzeptiert: Folge leer, Endzustand nicht erreicht', 'Nicht akzeptiert: Endzustand erreicht, aber Folge nicht leer', 'Nicht akzeptiert: kein passender Übergang'];
  function outgoing(m, cur) { return m.tr.filter(t => t.a === cur || (m.parent && m.parent[cur] === t.a)); }
  function walk(m, r, maxLen) {
    let cur = m.start.to; const seq = [];
    for (let i = 0; i < maxLen; i++) {
      if (m.finals.some(f => f.id === cur)) break;
      const o = outgoing(m, cur); const t = o[Math.floor(r() * o.length)];
      seq.push(t.ev); cur = t.b;
    }
    return { seq, cur };
  }
  Object.values(T.FSM).forEach(m => {
    const r = B.rng(H('fsm' + m.key)), got = { 0: [], 1: [], 2: [], 3: [] }, keys = new Set();
    for (let tries = 0; tries < 4000 && Object.values(got).some(a => a.length < 6); tries++) {
      const w = walk(m, r, 3 + Math.floor(r() * 5));
      let seq = w.seq.slice();
      const mode = Math.floor(r() * 4);
      if (mode === 1 && seq.length > 1) seq = seq.slice(0, 1 + Math.floor(r() * (seq.length - 1)));
      if (mode === 2) seq.push(m.events[Math.floor(r() * m.events.length)]);
      if (mode === 3) { const k = Math.floor(r() * (seq.length + 1)); seq.splice(k, 0, m.events[Math.floor(r() * m.events.length)]); }
      if (!seq.length) continue;
      const res = DG.runFsm(m, seq), key = seq.join('|');
      if (keys.has(key) || got[res.reason].length >= 6) continue;
      keys.add(key); got[res.reason].push(seq);
    }
    Object.keys(got).forEach(k => got[k].forEach((seq, i) => {
      const res = DG.runFsm(m, seq);
      const names = {}; m.states.forEach(s => names[s.id] = s.name); m.finals.forEach(f => names[f.id] = 'Endzustand');
      const trace = res.path.map(p => names[p]).join(' → ');
      const why = res.reason === 0 ? 'Alle Ereignisse verarbeitet und Endzustand erreicht.' : res.reason === 1 ? 'Alle Ereignisse verarbeitet, aber kein Endzustand erreicht.' : res.reason === 2 ? `Endzustand erreicht, aber „${seq[res.at]}“ bleibt übrig.` : `Im Zustand „${names[res.path[res.path.length - 1]]}“ gibt es keinen Übergang für „${seq[res.at]}“.`;
      add(`z2-${m.key}-${k}-${i}`, 'zustand', `Wird die Ereignisfolge <code>{${E(seq.join(', '))}}</code> vom Zustandsdiagramm „${E(m.name)}“ akzeptiert?`, [VERD[res.reason], ...VERD.filter((x, j) => j !== res.reason)], `Ablauf: ${E(trace)}. ${E(why)}`, { svg: () => DG.fsm(m) });
    }));
  });
  [['Wann wird eine Ereignisfolge akzeptiert?', 'Wenn der Endzustand erreicht ist und die Folge leer ist', 'Sobald ein beliebiger Zustand erreicht ist', 'Wenn mindestens ein Übergang passt', 'Immer, wenn die Folge nicht leer ist'],
    ['Was ist eine Mealy-Ausgabe?', 'Die Ausgabe hängt an der Transition: ereignis [guard] / aktion', 'Die Ausgabe hängt am Zustand: entry / do / exit', 'Ein Startzustand mit Ausgabe', 'Ein Kommentar'],
    ['Was ist eine Moore-Ausgabe?', 'Die Ausgabe hängt am Zustand, z. B. entry / checkin()', 'Die Ausgabe hängt an der Transition', 'Ein Guard', 'Ein Endzustand'],
    ['Was bedeutet die Transition „workFinished [time >= 17:00] / openDrink()“?', 'Wenn workFinished eintritt und time >= 17:00 gilt, dann openDrink() ausführen', 'openDrink() wird immer um 17 Uhr ausgeführt', 'workFinished wird um 17 Uhr ausgelöst', 'Der Guard ist die Aktion'],
    ['Wann wird „exit / checkout()“ ausgeführt?', 'Beim Verlassen des Zustands', 'Beim Betreten des Zustands', 'Dauerhaft, solange der Zustand aktiv ist', 'Nie'],
    ['Wann wird „entry / checkin()“ ausgeführt?', 'Beim Betreten des Zustands', 'Beim Verlassen des Zustands', 'Bei jedem Ereignis', 'Nur im Endzustand'],
    ['Was bedeutet „do / work()“ in einem Zustand?', 'work() läuft, solange der Zustand aktiv ist', 'work() läuft beim Verlassen', 'work() ist ein Guard', 'work() ist ein Ereignis'],
    ['Was ist ein zusammengesetzter (komplexer) Zustand?', 'Ein Zustand mit Unterzuständen, der einen eigenen Startzustand hat', 'Ein Zustand ohne Übergänge', 'Ein Endzustand', 'Zwei Diagramme nebeneinander'],
    ['Wozu dienen zusammengesetzte Zustände?', 'Doppelte Übergänge vermeiden und komplexe Diagramme übersichtlicher machen', 'Mehr Endzustände erzeugen', 'Tokens zählen', 'Klassen darstellen'],
    ['Wie viele Startzustände hat ein Zustandsdiagramm?', 'Genau einen (jeder zusammengesetzte Zustand zusätzlich einen eigenen)', 'Beliebig viele', 'Keinen', 'Zwei'],
    ['Wie wird ein Startzustand dargestellt?', 'Als gefüllter Kreis', 'Als Raute', 'Als Rechteck', 'Als Bullauge'],
    ['Wie wird ein Endzustand dargestellt?', 'Als Bullauge (Kreis mit gefülltem Kreis)', 'Als gefüllter Kreis', 'Als Balken', 'Als Oval'],
    ['Was ist ein Ereignis im Zustandsdiagramm?', 'Das Eintreten eines Reizes, der einen Übergang auslösen kann', 'Ein Zustand', 'Eine Klasse', 'Ein Kommentar'],
    ['Was definiert die Semantik eines Zustandsdiagramms?', 'Die Menge der Ereignisfolgen, die der zugehörige endliche Automat akzeptiert', 'Die Anzahl der Zustände', 'Die Farbe der Zustände', 'Die Reihenfolge der Swimlanes'],
    ['Was betonen Zustandsdiagramme?', 'Mögliche Zustände und die Übergänge zwischen ihnen', 'Den Fluss von Aktivität zu Aktivität', 'Nachrichten zwischen Lebenslinien', 'Klassenbeziehungen'],
    ['Wie viele Gründe für Nicht-Akzeptanz nennt V04?', 'Drei: Folge leer ohne Ende, Ende mit Rest, kein passender Übergang', 'Einen', 'Zwei', 'Fünf']
  ].forEach((r, i) => add('z2-x-' + i, 'zustand', E(r[0]), r.slice(1).map(E), 'V04, Folien 59–66.'));

  /* ================= SEQUENZDIAGRAMM ================= */
  function pairs(msgs) { // ordnet Returns ihren synchronen Nachrichten zu (Stack)
    const st = [], p = {};
    msgs.forEach((m, i) => { if (m.k === 'sync') st.push(i); else if (m.k === 'ret') { const j = st.pop(); if (j != null) p[j] = i; } });
    return p;
  }
  const RX = ['Jede synchrone Nachricht hat genau ein Return', 'Jedes Return gehört zu genau einer synchronen Nachricht', 'Ein zerstörtes Objekt bleibt für immer tot', 'Kein Regelverstoß'];
  Object.values(T.SEQ).forEach(S0 => {
    const v = [];
    v.push({ k: 3, spec: S0, why: 'Jede synchrone Nachricht hat ihr Return, kein Objekt wird zerstört.' });
    const p = pairs(S0.msgs);
    Object.keys(p).forEach(si => { const msgs = S0.msgs.filter((m, i) => i !== p[si]); v.push({ k: 0, spec: Object.assign({}, S0, { msgs }), why: `Zu „${S0.msgs[si].l}“ fehlt das Return.` }); });
    S0.msgs.forEach((m, i) => { if (m.k === 'async') { const msgs = S0.msgs.slice(); msgs.splice(i + 1, 0, { f: m.t, t: m.f, l: '', k: 'ret' }); v.push({ k: 1, spec: Object.assign({}, S0, { msgs }), why: `Auf die asynchrone Nachricht „${m.l}“ folgt ein Return – dazu gibt es keine synchrone Nachricht.` }); } });
    Object.values(p).slice(0, 2).forEach(ri => { const r0 = S0.msgs[ri], msgs = S0.msgs.slice(); msgs.splice(ri + 1, 0, { f: r0.f, t: r0.t, l: '', k: 'ret' }); v.push({ k: 1, spec: Object.assign({}, S0, { msgs }), why: 'Ein Return ist doppelt – das zweite gehört zu keiner synchronen Nachricht.' }); });
    S0.objs.forEach((o, oi) => {
      const idx = S0.msgs.map((m, i) => (m.f === oi || m.t === oi) ? i : -1).filter(i => i >= 0);
      if (idx.length >= 2) { const at = idx[0] + 0.5; v.push({ k: 2, spec: Object.assign({}, S0, { destroy: { o: oi, at } }), why: `„${o}“ wird zerstört und erhält bzw. sendet danach noch Nachrichten.` }); }
    });
    v.forEach((x, i) => add(`s2-${S0.key}-${i}`, 'sequenz', `Welche Regel verletzt dieses Sequenzdiagramm „${E(S0.name)}“?`, [RX[x.k], ...RX.filter((y, j) => j !== x.k)], E(x.why), { svg: () => DG.seq(x.spec) }));
  });
  const SRULES = [
    ['Nur aktive Objekte können Nachrichten senden.', 'Auch inaktive Objekte senden Nachrichten.'],
    ['Jede synchrone Nachricht hat ihr eigenes Return.', 'Synchrone Nachrichten haben kein Return.'],
    ['Jedes Return hat seine eigene synchrone Nachricht.', 'Auf asynchrone Nachrichten folgt immer ein Return.'],
    ['Ein zerstörtes Objekt bleibt für immer tot.', 'Ein zerstörtes Objekt kann neu belebt werden.'],
    ['Der Abstand der Nachrichten im Diagramm bedeutet keine Zeitvorgabe.', 'Doppelter Abstand bedeutet doppelte Dauer.'],
    ['Die Reihenfolge der Nachrichten je Lebenslinie ist wichtig.', 'Die Reihenfolge der Nachrichten spielt keine Rolle.'],
    ['Aktivierungen dürfen beliebig, aber endlich tief geschachtelt werden.', 'Aktivierungen dürfen nicht geschachtelt werden.'],
    ['Die Aktivität eines Objekts beginnt an der Rolle oder mit einer Nachricht.', 'Die Aktivität beginnt immer am unteren Ende der Lebenslinie.']
  ];
  SRULES.forEach(([t, f], i) => add('s2-r-' + i, 'sequenz', 'Welche Regel gilt für Sequenzdiagramme?', [t, f, ...pick(SRULES.filter((x, j) => j !== i).map(x => x[1]), 2, H('sr' + i))], 'V04, Folie 40.'));
  const SN = [['vertikale Achse', 'Zeit – sie läuft von oben nach unten'], ['horizontale Achse', 'Rollen bzw. Objekte der Interaktion'], ['Lebenslinie', 'gestrichelte senkrechte Linie unter dem Objektkopf'],
    ['Aktivierungsbalken', 'schmales Rechteck auf der Lebenslinie, solange eine Operation läuft'], ['synchrone Nachricht', 'durchgezogener Pfeil mit gefüllter Spitze; der Sender wartet'],
    ['asynchrone Nachricht', 'Pfeil mit offener (Strich-)Spitze; der Sender wartet nicht'], ['Return', 'gestrichelter Pfeil zurück zum Aufrufer'], ['Zerstörung', 'Kreuz am Ende der Lebenslinie']];
  SN.forEach(([n, d], i) => {
    add('s2-n-' + i, 'sequenz', `Was ist bzw. zeigt die/der <b>${n}</b> im Sequenzdiagramm?`, [d, ...pick(SN.map(x => x[1]), 3, H('sn' + i), [d])], 'V04, Folie 38.');
    add('s2-nr-' + i, 'sequenz', `Welches Element ist gemeint: <i>${d}</i>?`, [n, ...pick(SN.map(x => x[0]), 3, H('snr' + i), [n])], 'V04.');
  });
  [['Was unterscheidet synchrone von asynchronen Nachrichten grundlegend?', 'Synchrone erwarten eine Rückmeldung (der Sender wartet), asynchrone nicht', 'Es gibt keinen Unterschied', 'Asynchrone werden immer doppelt gezeichnet', 'Synchrone sind optional'],
    ['Wofür nutzt man Sequenzdiagramme im Software Design?', 'Um Interaktionen zwischen Objekten zu modellieren', 'Um Anforderungen zu priorisieren', 'Um Zustände zu zählen', 'Um Teststufen zu planen'],
    ['Wie werden Objekte im Kopf eines Sequenzdiagramms notiert?', 'name: Klasse, unterstrichen', 'Klasse: name, kursiv', 'Nur der Klassenname in «»', 'Als Raute'],
    ['Wozu gehören Sequenzdiagramme?', 'Zu den Interaktionsdiagrammen und damit zu den Verhaltensdiagrammen', 'Zu den Strukturdiagrammen', 'Zu den Prozessmodellen', 'Zu den Use-Case-Diagrammen']
  ].forEach((r, i) => add('s2-x-' + i, 'sequenz', E(r[0]), r.slice(1).map(E), 'V04.'));

  /* ================= KOMPONENTEN & ARCHITEKTUR ================= */
  T.ARCH.forEach(([n, d], i) => {
    add('k2-a-' + i, 'architektur', `Welches Architekturprinzip bzw. Muster ist gemeint?<br><i>„${E(d)}“</i>`, [n, ...pick(T.ARCH.map(x => x[0]), 3, H('ka' + i), [n])].map(E), 'Quiz SE04 und V04.');
    add('k2-ar-' + i, 'architektur', `Was bedeutet <b>${E(n)}</b>?`, [d, ...pick(T.ARCH.map(x => x[1]), 3, H('kar' + i), [d])].map(E), 'Quiz SE04.');
  });
  const CN = [['Komponente', 'austauschbarer Teil eines Systems, der eine Menge von Interfaces realisiert'], ['Interface', 'Sammlung von Operationen, die einen Dienst spezifizieren'],
    ['Provided Interface', 'Interface, das die Komponente als Dienst für andere anbietet (Lolli)'], ['Required Interface', 'Interface, das die Komponente von anderen benötigt (Socket/Halbkreis)'],
    ['Port', 'explizites Fenster in eine gekapselte Komponente'], ['Delegate', 'verbindet angebotene oder benötigte Interfaces mit Ports'], ['Teilkomponente', 'Komponente, die in einer anderen verschachtelt ist']];
  CN.forEach(([n, d], i) => {
    add('k2-c-' + i, 'architektur', `Was ist im Komponentendiagramm ein(e) <b>${n}</b>?`, [d, ...pick(CN.map(x => x[1]), 3, H('kc' + i), [d])], 'V04, Folien 30–35.');
    add('k2-cr-' + i, 'architektur', `Welcher Begriff ist gemeint: <i>${d}</i>?`, [n, ...pick(CN.map(x => x[0]), 3, H('kcr' + i), [n])], 'V04.');
  });
  const CR = [['Komponentennamen sind eindeutig.', 'Mehrere Komponenten dürfen gleich heißen.'], ['Eine Komponente darf beliebig viele required und provided Interfaces haben.', 'Eine Komponente hat genau ein Interface.'],
    ['Jedes required Interface ist mit einem provided Interface verbunden.', 'Required Interfaces bleiben unverbunden.'], ['Jede Komponente ist direkt oder indirekt mit jeder anderen verbunden.', 'Komponenten dürfen isoliert stehen.'],
    ['Teilkomponenten dürfen beliebig tief verschachtelt werden.', 'Verschachtelung ist nur eine Ebene tief erlaubt.'], ['Kommunizieren Teilkomponenten mit einer übergeordneten Komponente, dann über Ports.', 'Teilkomponenten greifen direkt auf alles zu.']];
  CR.forEach(([t, f], i) => add('k2-cru-' + i, 'architektur', 'Welche Regel gilt für Komponentendiagramme?', [t, f, ...pick(CR.filter((x, j) => j !== i).map(x => x[1]), 2, H('cru' + i))], 'V04, Folie 35.'));
  const MAIL = T.COMP.mail;
  [['Welche Komponente bietet im Diagramm das Interface IContacts an?', 'Kontakte', 'E-Mail-Client', 'Browser', 'E-Mail-Viewer'],
    ['Welche Komponente benötigt im Diagramm IContacts?', 'E-Mail-Client', 'Kontakte', 'Browser', 'Kalender-Viewer'],
    ['Welche Komponente bietet im Diagramm IRender an?', 'Browser', 'Kalender-Viewer', 'Kontakte', 'E-Mail-Client'],
    ['Welche Komponente benötigt im Diagramm IRender?', 'Kalender-Viewer', 'Browser', 'Kontakte', 'E-Mail-Viewer'],
    ['Wie ist im Diagramm ein angebotenes Interface dargestellt?', 'Als Kreis („Lolli“) an einer Linie', 'Als Halbkreis („Socket“)', 'Als gestrichelter Pfeil', 'Als Raute'],
    ['Wie ist im Diagramm ein benötigtes Interface dargestellt?', 'Als Halbkreis („Socket“), der den Lolli umgreift', 'Als gefüllter Kreis', 'Als Balken', 'Als Bullauge']
  ].forEach((r, i) => add('k2-m-' + i, 'architektur', E(r[0]), r.slice(1).map(E), 'Komponentendiagramm nach V04, Folie 31.', { svg: () => DG.comp(MAIL) }));
  [['Eine Klasse „Utils“ enthält Datumsformatierung, E-Mail-Versand und PDF-Export.', 'Niedrige Kohäsion – die Teile gehören fachlich nicht zusammen'],
    ['Die Oberfläche greift direkt auf Tabellen der Datenbank zu.', 'Hohe Kopplung – Schichten werden umgangen'],
    ['Das Modul „Fehlercodes“ enthält nur Lesen, Dekodieren und Beschreiben von Codes.', 'Hohe Kohäsion – alles gehört fachlich zusammen'],
    ['Der Scanner spricht den Adapter nur über das Interface IAdapter an, egal ob USB, Bluetooth oder WLAN.', 'Geringe Kopplung – die Implementierung ist austauschbar'],
    ['Jede Änderung im Bezahlmodul erzwingt Änderungen in fünf anderen Modulen.', 'Hohe Kopplung'],
    ['Sensoren veröffentlichen Messwerte an einen Broker, beliebige Dienste abonnieren sie.', 'Publish-Subscribe – Sender und Empfänger sind entkoppelt'],
    ['Präsentation → Logik → Datenhaltung; jede Schicht nutzt nur die darunterliegende.', 'Schichtenarchitektur'],
    ['Es darf genau ein Konfigurationsobjekt im ganzen Programm geben.', 'Singleton']
  ].forEach(([s, a], i) => add('k2-cc-' + i, 'architektur', `Wie bewertest du diese Situation?<br><i>${E(s)}</i>`, [a, ...pick(['Niedrige Kohäsion – die Teile gehören fachlich nicht zusammen', 'Hohe Kopplung – Schichten werden umgangen', 'Hohe Kohäsion – alles gehört fachlich zusammen', 'Geringe Kopplung – die Implementierung ist austauschbar', 'Hohe Kopplung', 'Publish-Subscribe – Sender und Empfänger sind entkoppelt', 'Schichtenarchitektur', 'Singleton'].filter(x => x !== a), 3, H('cc' + i))].map(E), 'Low Coupling, High Cohesion ist das Ziel (Quiz SE04).'));
  [['Welcher Aspekt beeinflusst die langfristige Wartbarkeit maßgeblich?', 'Die Balance aus geringer Kopplung und hoher Kohäsion', 'Die Anzahl der Programmiersprachen', 'Die absolute Anzahl der Codezeilen', 'Der Umfang der UML-Diagramme'],
    ['Was zeichnet ein Interface in Java aus?', 'Es definiert Methodensignaturen ohne konkrete Implementierung', 'Es kann direkt instanziiert werden', 'Es enthält immer eine implementierte Methode', 'Es erzwingt eine feste Vererbungshierarchie'],
    ['Wie hängen Java-Interfaces mit provided/required Interfaces zusammen?', 'Eine Klasse, die das Interface implementiert, bietet es an (provided); eine Klasse, die es nutzt, benötigt es (required)', 'Gar nicht', 'Java kennt nur required Interfaces', 'Provided Interfaces sind abstrakte Klassen'],
    ['Wofür werden Komponentendiagramme hauptsächlich genutzt?', 'Für die Entwicklungssicht, teils auch für die physische Sicht', 'Für die Anforderungserhebung', 'Für Testfälle', 'Für Zeitpläne'],
    ['Worauf muss man beim Singleton in nebenläufigen Programmen achten?', 'Auf Thread-Sicherheit bei der Erzeugung der Instanz', 'Auf möglichst viele Instanzen', 'Auf Vererbung', 'Auf nichts']
  ].forEach((r, i) => add('k2-x-' + i, 'architektur', E(r[0]), r.slice(1).map(E), 'Quiz SE04.'));

  /* ================= UML & MODELLIERUNG ================= */
  const ALLT = [...T.UMLTYPES.S.map(x => [x, 'S']), ...T.UMLTYPES.V.map(x => [x, 'V'])];
  ALLT.forEach(([n, k], i) => add('m2-t-' + i, 'uml', `Ist das <b>${n}</b> ein Struktur- oder ein Verhaltensdiagramm?`, [k === 'S' ? 'Strukturdiagramm' : 'Verhaltensdiagramm', k === 'S' ? 'Verhaltensdiagramm' : 'Strukturdiagramm', 'Kein UML-Diagramm', 'Prozessmodell'], 'UML hat 14 Diagrammtypen: 7 Struktur-, 7 Verhaltensdiagramme (davon 4 Interaktionsdiagramme).'));
  ['Sequenzdiagramm', 'Kommunikationsdiagramm', 'Interaktionsübersichtsdiagramm', 'Timingdiagramm'].forEach((n, i) => add('m2-i-' + i, 'uml', 'Welches dieser Diagramme ist ein Interaktionsdiagramm?', [n, ...pick(['Klassendiagramm', 'Aktivitätsdiagramm', 'Zustandsdiagramm', 'Use-Case-Diagramm', 'Komponentendiagramm', 'Paketdiagramm'], 3, H('mi' + i))], 'Interaktionsdiagramme: Sequenz, Kommunikation, Interaktionsübersicht, Timing.'));
  const STA = [['Abbildung (Mapping)', 'Modelle bilden die Realität ab'], ['Verkürzung (Reduction)', 'Modelle reduzieren die dargestellte Realität auf das Wesentliche'], ['Pragmatik (Pragmatics)', 'Modelle werden für einen bestimmten Zweck erstellt']];
  STA.forEach(([n, d], i) => {
    add('m2-s-' + i, 'uml', `Welches Modellmerkmal nach Stachowiak ist gemeint: <i>${d}</i>?`, [n, ...STA.filter(x => x[0] !== n).map(x => x[0]), 'Generalisierung'], 'Stachowiak 1973: Abbildung, Verkürzung, Pragmatik.');
    add('m2-sr-' + i, 'uml', `Was bedeutet das Modellmerkmal <b>${n}</b>?`, [d, ...STA.filter(x => x[0] !== n).map(x => x[1]), 'Modelle bilden alle Details exakt nach'], 'V04, Folie 12.');
  });
  [['Wer entwickelte die UML?', 'Grady Booch, Ivar Jacobson und James Rumbaugh', 'Kent Beck und Ward Cunningham', 'Winston Royce', 'Ken Schwaber und Jeff Sutherland'],
    ['Was zeigen Strukturdiagramme?', 'Die statische Struktur der Objekte – unabhängig von der Zeit', 'Das dynamische Verhalten über die Zeit', 'Nur Zustände', 'Nur Nachrichten'],
    ['Was zeigen Verhaltensdiagramme?', 'Das dynamische Verhalten: Methoden, Zusammenarbeit, Aktivitäten, Zustandsverläufe', 'Nur Klassen und Attribute', 'Nur Pakete', 'Den Projektplan'],
    ['Was ist System Modeling nach Sommerville?', 'Abstrakte Modelle eines Systems erstellen, jedes aus einer anderen Sicht', 'Das System programmieren', 'Das System testen', 'Den Vertrag verhandeln'],
    ['Wofür kann man UML laut V04 nutzen?', 'Um zu dokumentieren, was das System tun SOLL (Anforderungen) oder tun WIRD/TUT (Architektur, Implementierung)', 'Nur für Datenbanken', 'Nur zum Testen', 'Gar nicht mehr'],
    ['Welche zentrale Fähigkeit trainiert Modellieren laut V04?', 'Abstraktion – das Wesentliche herausarbeiten', 'Schnelles Tippen', 'Auswendiglernen', 'Grafikdesign'],
    ['Was unterscheidet Syntax von Semantik eines Modells?', 'Syntax = Notation/Form, Semantik = Bedeutung', 'Syntax = Bedeutung, Semantik = Form', 'Beides ist dasselbe', 'Semantik gibt es nur in Java'],
    ['Wie viele Diagrammtypen kennt UML?', '14', '7', '9', '23']
  ].forEach((r, i) => add('m2-x-' + i, 'uml', E(r[0]), r.slice(1).map(E), 'V04.'));

  // Indizes neu aufbauen
  Object.keys(B.byCat).forEach(k => delete B.byCat[k]);
  B.all.forEach(q => (B.byCat[q.cat] = B.byCat[q.cat] || []).push(q));
  Object.keys(B.CATS).forEach(k => { if (!B.byCat[k]) B.byCat[k] = []; });
  B.all.forEach(q => B.byId[q.id] = q);
})();
