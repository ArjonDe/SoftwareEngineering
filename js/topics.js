/* Fachinhalte aus Vorlesung 01–04, Moodle-Quizzen SE02–SE04, Mitschriften und Team-Artefakten (OBD2-Scanner) */
(function () {
  /* ================= DIAGRAMME ================= */
  const ACT = {
    kurs: {
      key: 'kurs', name: 'Einen Kurs besuchen', src: 'V04, Folien 46–54 (übersetzt)',
      w: 640, h: 660, title: 'Einen Kurs besuchen',
      nodes: [
        { id: 's', t: 'start', x: 320, y: 60 }, { id: 'a1', t: 'act', x: 320, y: 115, label: 'Für Kurs anmelden' },
        { id: 'f', t: 'fork', x: 320, y: 175, len: 380 },
        { id: 'a2', t: 'act', x: 170, y: 330, label: 'Kurs besuchen' },
        { id: 'a3', t: 'act', x: 470, y: 235, label: 'Über Prüfung entscheiden' }, { id: 'd', t: 'dec', x: 470, y: 295 },
        { id: 'a4', t: 'act', x: 470, y: 355, label: 'Zur Prüfung anmelden' }, { id: 'a5', t: 'act', x: 470, y: 415, label: 'Für Prüfung lernen' },
        { id: 'a6', t: 'act', x: 470, y: 475, label: 'Prüfung schreiben' }, { id: 'm', t: 'merge', x: 470, y: 535 },
        { id: 'j', t: 'join', x: 320, y: 585, len: 380 }, { id: 'e', t: 'end', x: 320, y: 630 }
      ],
      edges: [
        { a: 's', b: 'a1' }, { a: 'a1', b: 'f' }, { a: 'f', b: 'a2' }, { a: 'f', b: 'a3' }, { a: 'a3', b: 'd' },
        { a: 'd', b: 'a4', g: 'ja' }, { a: 'a4', b: 'a5' }, { a: 'a5', b: 'a6' }, { a: 'a6', b: 'm' },
        { a: 'd', b: 'm', g: 'nein', via: [[590, 295], [590, 535]], gx: 520, gy: 285 },
        { a: 'm', b: 'j' }, { a: 'a2', b: 'j' }, { a: 'j', b: 'e' }
      ],
      facts: [
        ['„Kurs besuchen“ und „Über Prüfung entscheiden“ laufen nach der Gabelung parallel.', true],
        ['„Für Prüfung lernen“ wird nur ausgeführt, wenn der Guard [ja] gilt.', true],
        ['Die Aktivität endet erst, wenn sowohl „Kurs besuchen“ als auch der Prüfungszweig fertig sind.', true],
        ['Nach „Für Kurs anmelden“ entstehen an der Gabelung zwei Tokens.', true],
        ['Die Zusammenführung (Merge) gibt ein Token weiter, sobald eines ankommt.', true],
        ['„Prüfung schreiben“ muss vor „Kurs besuchen“ beginnen.', false],
        ['Man kann „Zur Prüfung anmelden“ und den [nein]-Zweig gleichzeitig durchlaufen.', false],
        ['Die Vereinigung (Join) wartet nur auf den Prüfungszweig.', false],
        ['„Kurs besuchen“ wird nur bei [ja] ausgeführt.', false],
        ['An der Verzweigung entstehen zwei Tokens, eines pro Ausgang.', false]
      ]
    },
    mess: {
      key: 'mess', name: 'Messgerät starten', src: 'V04, Quick Check Folie 55 (nachgebaut)',
      w: 640, h: 650, title: 'Messdaten übertragen',
      nodes: [
        { id: 's', t: 'start', x: 320, y: 50 }, { id: 'a1', t: 'act', x: 320, y: 100, label: 'Messgerät initialisieren' },
        { id: 'f', t: 'fork', x: 320, y: 155, len: 380 },
        { id: 'a2', t: 'act', x: 190, y: 215, label: 'Netzwerkverbindung initialisieren', w: 170 }, { id: 'a3', t: 'act', x: 455, y: 215, label: 'Zertifikate laden' },
        { id: 'j', t: 'join', x: 320, y: 275, len: 380 }, { id: 'a4', t: 'act', x: 320, y: 330, label: 'Am Server registrieren' },
        { id: 'm', t: 'merge', x: 320, y: 390 }, { id: 'a5', t: 'act', x: 320, y: 445, label: 'Messdaten senden' },
        { id: 'd', t: 'dec', x: 320, y: 505 }, { id: 'a6', t: 'act', x: 320, y: 565, label: 'Messgerät deaktivieren' }, { id: 'e', t: 'end', x: 320, y: 620 }
      ],
      edges: [
        { a: 's', b: 'a1' }, { a: 'a1', b: 'f' }, { a: 'f', b: 'a2' }, { a: 'f', b: 'a3' }, { a: 'a2', b: 'j' }, { a: 'a3', b: 'j' },
        { a: 'j', b: 'a4' }, { a: 'a4', b: 'm' }, { a: 'm', b: 'a5' }, { a: 'a5', b: 'd' },
        { a: 'd', b: 'a6', g: 'Empfang bestätigt', gdx: 10 },
        { a: 'd', b: 'm', g: 'nicht bestätigt', via: [[520, 505], [520, 390]], gx: 345, gy: 520 },
        { a: 'a6', b: 'e' }
      ],
      facts: [
        ['„Messgerät initialisieren“ passiert vor „Am Server registrieren“.', true],
        ['„Am Server registrieren“ startet erst, wenn Netzwerk und Zertifikate beide fertig sind.', true],
        ['Netzwerk und Zertifikate dürfen in beliebiger Reihenfolge oder gleichzeitig fertig werden.', true],
        ['Messdaten können mehrfach gesendet werden, bevor das Gerät deaktiviert wird.', true],
        ['„Messgerät deaktivieren“ folgt nur, wenn der Empfang bestätigt wurde.', true],
        ['„Am Server registrieren“ startet, sobald „Zertifikate laden“ fertig ist.', false],
        ['Netzwerkverbindung und Zertifikate müssen gleichzeitig fertig werden.', false],
        ['Das Gerät wird deaktiviert, bevor Messdaten gesendet wurden.', false],
        ['Nach „nicht bestätigt“ endet die Aktivität sofort.', false],
        ['Die Gabelung wählt genau einen der beiden Zweige aus.', false]
      ]
    },
    navi: {
      key: 'navi', name: 'Route berechnen', src: 'V04, Quick Check Folie 56 (nachgebaut)',
      w: 640, h: 600, title: 'Route berechnen',
      nodes: [
        { id: 's', t: 'start', x: 320, y: 50 }, { id: 'f', t: 'fork', x: 320, y: 95, len: 380 },
        { id: 'a1', t: 'act', x: 190, y: 155, label: 'Ziel eingeben' }, { id: 'a2', t: 'act', x: 455, y: 155, label: 'GPS-Koordinaten bestimmen' },
        { id: 'j', t: 'join', x: 320, y: 215, len: 380 }, { id: 'a3', t: 'act', x: 320, y: 270, label: 'Nach dynamischer Route fragen', w: 170 },
        { id: 'd', t: 'dec', x: 320, y: 330 }, { id: 'a4', t: 'act', x: 460, y: 395, label: 'Verkehrsinfos abfragen' },
        { id: 'm', t: 'merge', x: 320, y: 455 }, { id: 'a5', t: 'act', x: 320, y: 510, label: 'Route berechnen' }, { id: 'e', t: 'end', x: 320, y: 565 }
      ],
      edges: [
        { a: 's', b: 'f' }, { a: 'f', b: 'a1' }, { a: 'f', b: 'a2' }, { a: 'a1', b: 'j' }, { a: 'a2', b: 'j' }, { a: 'j', b: 'a3' }, { a: 'a3', b: 'd' },
        { a: 'd', b: 'a4', g: 'ja', via: [[460, 330]], gx: 380, gy: 322 }, { a: 'a4', b: 'm', via: [[460, 455]] },
        { a: 'd', b: 'm', g: 'nein', via: [[180, 330], [180, 455]], gx: 200, gy: 322 },
        { a: 'm', b: 'a5' }, { a: 'a5', b: 'e' }
      ],
      facts: [
        ['Eine Route kann ohne Verkehrsinfos berechnet werden.', true],
        ['Eine Route kann nach dem Abfragen von Verkehrsinfos berechnet werden.', true],
        ['Die Reihenfolge von „Ziel eingeben“ und „GPS-Koordinaten bestimmen“ ist beliebig.', true],
        ['Die Frage nach der dynamischen Route kommt erst, wenn Ziel und GPS-Koordinaten vorliegen.', true],
        ['„Route berechnen“ wird in jedem Durchlauf genau einmal ausgeführt.', true],
        ['Das System kann nach der dynamischen Route fragen, ohne vorher die GPS-Koordinaten zu bestimmen.', false],
        ['Verkehrsinfos werden immer abgefragt.', false],
        ['Erst muss das Ziel eingegeben werden, dann werden die GPS-Koordinaten bestimmt.', false],
        ['„Route berechnen“ wird zweimal ausgeführt, wenn [ja] gewählt wird.', false],
        ['Die Zusammenführung wartet auf beide Zweige ([ja] und [nein]).', false]
      ]
    }
  };

  const FSM = {
    corona: {
      key: 'corona', name: 'Infektionsstatus (Vorlesung)', src: 'V04, Folien 60–65 (übersetzt)',
      w: 760, h: 380,
      start: { x: 40, y: 80, to: 'h' },
      states: [{ id: 'h', name: 'gesund', x: 160, y: 80 }, { id: 'p', name: 'möglicherweise infiziert', x: 470, y: 80, w: 190 },
        { id: 'q', name: 'in Quarantäne', x: 185, y: 270 }, { id: 'k', name: 'im Krankenhaus', x: 470, y: 270 }],
      comps: [{ id: 'inf', name: 'infiziert', x: 90, y: 200, w: 470, h: 130 }],
      parent: { q: 'inf', k: 'inf' },
      finals: [{ id: 'z', x: 690, y: 270 }],
      tr: [
        { a: 'h', b: 'p', ev: 'pos. Antigentest', bend: -22 }, { a: 'p', b: 'h', ev: 'neg. PCR-Test', bend: -22 },
        { a: 'h', b: 'q', ev: 'pos. PCR-Test', lx: 120, ly: 175 }, { a: 'p', b: 'q', ev: 'pos. PCR-Test', lx: 400, ly: 165 },
        { a: 'q', b: 'k', ev: 'starke Symptome', lx: 327, ly: 260 }, { a: 'k', b: 'z', ev: 'genesen', lx: 610, ly: 262 },
        { a: 'inf', b: 'z', ev: 'neg. PCR-Test', via: [[640, 350]], lx: 630, ly: 368 }
      ]
    },
    bestellung: {
      key: 'bestellung', name: 'Onlinebestellung', src: 'eigenes Beispiel',
      w: 760, h: 290,
      start: { x: 40, y: 90, to: 'w' },
      states: [{ id: 'w', name: 'Warenkorb', x: 160, y: 90 }, { id: 'b', name: 'bestellt', x: 400, y: 90 }, { id: 'z', name: 'bezahlt', x: 640, y: 90 }, { id: 'v', name: 'versendet', x: 640, y: 225 }],
      finals: [{ id: 'e', x: 400, y: 225 }],
      tr: [
        { a: 'w', b: 'w', ev: 'Artikel hinzufügen' }, { a: 'w', b: 'b', ev: 'bestellen' }, { a: 'b', b: 'z', ev: 'bezahlen' },
        { a: 'z', b: 'v', ev: 'versenden', lx: 680, ly: 160 }, { a: 'v', b: 'e', ev: 'zustellen' }, { a: 'b', b: 'e', ev: 'stornieren', lx: 440, ly: 160 }
      ]
    },
    pruefung: {
      key: 'pruefung', name: 'Prüfungsanmeldung', src: 'eigenes Beispiel',
      w: 760, h: 290,
      start: { x: 40, y: 90, to: 'n' },
      states: [{ id: 'n', name: 'nicht angemeldet', x: 160, y: 90 }, { id: 'a', name: 'angemeldet', x: 420, y: 90 }, { id: 'g', name: 'geschrieben', x: 640, y: 90 }],
      finals: [{ id: 'e', x: 640, y: 230 }],
      tr: [
        { a: 'n', b: 'a', ev: 'anmelden', bend: -20 }, { a: 'a', b: 'n', ev: 'abmelden', bend: -20 },
        { a: 'a', b: 'g', ev: 'Prüfung schreiben', bend: -20 }, { a: 'g', b: 'a', ev: 'durchgefallen', bend: -20 },
        { a: 'g', b: 'e', ev: 'bestanden', lx: 690, ly: 165 }
      ]
    },
    obd: {
      key: 'obd', name: 'OBD2-Verbindung (Team Big Boys)', src: 'abgeleitet aus Cockburn-Template und System Vision',
      w: 760, h: 290,
      start: { x: 40, y: 90, to: 'g' },
      states: [{ id: 'g', name: 'getrennt', x: 160, y: 90 }, { id: 'r', name: 'Adapter erkannt', x: 420, y: 90 }, { id: 'v', name: 'verbunden', x: 640, y: 90 }],
      finals: [{ id: 'e', x: 640, y: 230 }],
      tr: [
        { a: 'g', b: 'r', ev: 'Adapter einstecken', bend: -20 }, { a: 'r', b: 'g', ev: 'Timeout', bend: -20 },
        { a: 'r', b: 'v', ev: 'verbinden' }, { a: 'v', b: 'v', ev: 'Daten lesen' }, { a: 'v', b: 'e', ev: 'trennen', lx: 680, ly: 165 }
      ]
    }
  };
  // Ereignisse je Automat
  Object.values(FSM).forEach(m => { m.events = Array.from(new Set(m.tr.map(t => t.ev))); });

  const SEQ = {
    vorlesung: { key: 'vorlesung', name: 'Ankündigung einer Vorlesung', objs: ['henning: Dozent', 'swt: Vorlesung', 'daniela: Studentin'],
      msgs: [{ f: 0, t: 1, l: 'createAnnouncement()', k: 'sync' }, { f: 1, t: 0, l: '', k: 'ret' }, { f: 2, t: 1, l: 'enroll()', k: 'sync' }, { f: 1, t: 2, l: '', k: 'ret' }, { f: 1, t: 2, l: 'sendAnnouncement()', k: 'async' }] },
    automat: { key: 'automat', name: 'Geld abheben', objs: ['k: Kunde', 'ga: Geldautomat', 'b: Bank'],
      msgs: [{ f: 0, t: 1, l: 'pinEingeben()', k: 'sync' }, { f: 1, t: 2, l: 'pruefePin()', k: 'sync' }, { f: 2, t: 1, l: 'ok', k: 'ret' }, { f: 1, t: 0, l: '', k: 'ret' }, { f: 0, t: 1, l: 'betragWaehlen()', k: 'sync' }, { f: 1, t: 2, l: 'abbuchen()', k: 'sync' }, { f: 2, t: 1, l: '', k: 'ret' }, { f: 1, t: 0, l: 'Geld', k: 'ret' }] },
    obd: { key: 'obd', name: 'Fehlercodes auslesen (OBD2)', objs: ['n: Nutzer', 's: Scanner', 'f: Fahrzeug'],
      msgs: [{ f: 0, t: 1, l: 'verbinden()', k: 'sync' }, { f: 1, t: 2, l: 'leseFehlercodes()', k: 'sync' }, { f: 2, t: 1, l: 'codes', k: 'ret' }, { f: 1, t: 0, l: '', k: 'ret' }, { f: 1, t: 0, l: 'zeigeHinweis()', k: 'async' }] }
  };
  const SEQRULES = [
    'Jede synchrone Nachricht hat genau ein Return',
    'Jedes Return gehört zu genau einer synchronen Nachricht',
    'Ein zerstörtes Objekt bleibt für immer tot',
    'Kein Regelverstoß'
  ];

  const UC = {
    mensa: { name: 'Book-a-Mensa (angelehnt an V03, Folie 78)', w: 720, h: 420,
      sys: { x: 130, y: 20, w: 460, h: 380, name: 'Book-a-Mensa' },
      actors: [{ id: 'k', name: 'Kunde', x: 60, y: 170 }, { id: 't', name: 'Türsteher', x: 660, y: 250 }],
      ucs: [{ id: 'b', name: 'Platz buchen', x: 260, y: 90 }, { id: 'v', name: 'Berechtigung prüfen', x: 460, y: 170 }, { id: 'e', name: 'Mensa betreten', x: 260, y: 250 },
        { id: 's', name: 'Essen vorbestellen', x: 460, y: 80 }, { id: 'c', name: 'Buchung stornieren', x: 260, y: 340 }],
      links: [{ a: 'k', b: 'b', k: 'assoc' }, { a: 'k', b: 'e', k: 'assoc' }, { a: 'k', b: 'c', k: 'assoc' }, { a: 't', b: 'v', k: 'assoc' },
        { a: 'b', b: 'v', k: 'include', dy: -4 }, { a: 'e', b: 'v', k: 'include', dy: 18 }, { a: 's', b: 'b', k: 'extend', dy: -6 }] },
    obd: { name: 'Tool installieren & Adapter einstecken (Team Big Boys)', w: 760, h: 460,
      sys: { x: 140, y: 20, w: 480, h: 420, name: 'OBD2-Scanner' },
      actors: [{ id: 'n', name: 'Nutzer', x: 60, y: 210 }, { id: 'f', name: 'Fahrzeug', x: 700, y: 300 }],
      ucs: [{ id: 'u1', name: 'Tool herunterladen & starten', x: 380, y: 70, w: 230 }, { id: 'u2', name: 'Datenschutzhinweis zustimmen', x: 380, y: 135, w: 230 },
        { id: 'u3', name: 'Nur-Lesen-Hinweis bestätigen', x: 380, y: 200, w: 230 }, { id: 'u4', name: 'OBD2-Buchse finden', x: 380, y: 265, w: 230 },
        { id: 'u5', name: 'OBD2-Adapter einstecken', x: 380, y: 330, w: 230 }, { id: 'u6', name: 'Zündung einschalten', x: 380, y: 395, w: 230 }],
      links: [{ a: 'n', b: 'u1', k: 'assoc' }, { a: 'n', b: 'u2', k: 'assoc' }, { a: 'n', b: 'u3', k: 'assoc' }, { a: 'n', b: 'u4', k: 'assoc' }, { a: 'n', b: 'u5', k: 'assoc' }, { a: 'n', b: 'u6', k: 'assoc' },
        { a: 'f', b: 'u5', k: 'assoc' }, { a: 'f', b: 'u6', k: 'assoc' }] }
  };

  const COMP = {
    mail: { name: 'E-Mail-Client (V04, Folie 31)', w: 760, h: 300,
      comps: [{ id: 'v', name: 'E-Mail-Viewer', x: 20, y: 110, w: 170, h: 80 }, { id: 'c', name: 'E-Mail-Client', x: 300, y: 40, w: 180, h: 80 },
        { id: 'k', name: 'Kalender-Viewer', x: 300, y: 190, w: 180, h: 80 }, { id: 'o', name: 'Kontakte', x: 590, y: 40, w: 150, h: 80 }, { id: 'b', name: 'Browser', x: 590, y: 190, w: 150, h: 80 }],
      links: [{ prov: 'o', req: 'c', name: 'IContacts', side: 'left' }, { prov: 'b', req: 'k', name: 'IRender', side: 'left' }, { prov: 'k', req: 'v', name: 'ICalendar', side: 'left', dy: 0, rdy: 10 }] }
  };

  /* ================= SORTIER- UND ZUORDNUNGSDATEN ================= */
  const REQTYPES = {
    cats: { F: 'Funktional', Q: 'Qualität', C: 'Randbedingung (Constraint)', P: 'Prozessanforderung', J: 'Projektanforderung' },
    items: [
      ['Wenn ein Nutzer positiv getestet wurde, kann er seine Kontakte per QR-Code warnen.', 'F', 'Beschreibt ein Verhalten/Ergebnis einer Funktion (V03, Corona-App).'],
      ['Nach dem Austausch werden die IDs zwei Wochen gespeichert.', 'F', 'Datenanforderung = funktional (V03).'],
      ['Die Verzögerung zwischen Tastendruck und nächstem Bildschirm beträgt < 0,1 s.', 'Q', 'Performance = Qualitätsanforderung (V03).'],
      ['Die App soll einfach zu bedienen sein.', 'Q', 'Usability (ISO 25010) – allerdings so nicht prüfbar.'],
      ['Die App ist zu 99,999 % der Zeit verfügbar.', 'Q', 'Verfügbarkeit = Qualität (V03).'],
      ['Die App ist DSGVO-konform.', 'Q', 'Laut Folie als Qualitätsanforderung (Security/Privacy) eingeordnet.'],
      ['Die App muss in Swift geschrieben werden.', 'C', 'Schränkt den Lösungsraum ein (V03).'],
      ['Der Quellcode der App ist Open Source.', 'C', 'Constraint aus V03.'],
      ['Das System muss in Java geschrieben werden.', 'C', 'Beispiel aus deiner Mitschrift vom 10.11.'],
      ['Jede Codeänderung muss von mindestens einem Teammitglied reviewt werden.', 'P', 'Schreibt eine Tätigkeit der Entwicklungsorganisation vor (V03).'],
      ['Jeder Change Request muss vom Change Control Board genehmigt werden.', 'P', 'Prozessanforderung (V03).'],
      ['Eine erste Version erscheint am 01.05.', 'J', 'Termin = Projektanforderung (V03).'],
      ['Die Entwicklungskosten dürfen 0,5 Mio. Euro nicht übersteigen.', 'J', 'Budget = Projektanforderung (V03).'],
      ['Der OBD2-Scanner liest Fehlercodes aus dem Fahrzeug aus.', 'F', 'Funktion des Systems (System Vision OBD2).'],
      ['Der OBD2-Scanner darf keine Daten an das Fahrzeug schreiben.', 'C', 'Bewusste Einschränkung des Lösungsraums („nur lesen“).'],
      ['Fehlercodes werden so angezeigt, dass Laien sie ohne Fachwissen verstehen.', 'Q', 'Verständlichkeit/Usability.'],
      ['Der Scanner verbindet sich per USB, Bluetooth oder WLAN mit dem Adapter.', 'C', 'Vorgegebene Schnittstellen begrenzen die Lösung.'],
      ['Das System zeigt nach dem Einstecken „Bereit zum Verbinden“ an.', 'F', 'Sichtbares Systemverhalten.'],
      ['Nach Ablehnung des Datenschutzhinweises kann das Tool nicht genutzt werden.', 'F', 'Verhalten in einer Situation (Cockburn-UC).'],
      ['Die Fehlercodes werden innerhalb von 3 Sekunden angezeigt.', 'Q', 'Antwortzeit = Performance.'],
      ['Das Team arbeitet in zweiwöchigen Sprints.', 'P', 'Vorgabe zur Arbeitsweise der Entwicklung.'],
      ['Alle Artefakte werden im GitLab-Projekt in eigenen Branches abgelegt.', 'P', 'Vorgabe zum Entwicklungsprozess.'],
      ['Die Abgabe des Prototyps erfolgt bis Semesterende.', 'J', 'Termin.'],
      ['Für das Projekt stehen 4 Entwickler zur Verfügung.', 'J', 'Ressourcen = Projektanforderung.'],
      ['Der Kunde kann seine Bestellung stornieren, solange sie nicht bezahlt ist.', 'F', 'Funktion mit Bedingung.'],
      ['Das System verschlüsselt Passwörter mit einem anerkannten Verfahren.', 'Q', 'Sicherheit (ISO 25010).'],
      ['Das System muss auf den Servern der Hochschule betrieben werden.', 'C', 'Vorgabe der Betriebsumgebung.'],
      ['Das System verkraftet 200 gleichzeitige Nutzer ohne Leistungseinbruch.', 'Q', 'Skalierbarkeit/Performance.'],
      ['Das System berechnet die Route zum eingegebenen Ziel.', 'F', 'Kernfunktion.'],
      ['Testfälle werden vor dem Code geschrieben (TDD).', 'P', 'Vorgeschriebene Methode.'],
      ['Der Geldautomat gibt nach korrekter PIN den gewählten Betrag aus.', 'F', 'Funktion (Mitschrift 24.11.).'],
      ['Das System muss die Norm ISO 26262 einhalten.', 'C', 'Norm aus Gesetz/Standard schränkt die Lösung ein.'],
      ['Nach einem Absturz ist das System in höchstens 5 Minuten wieder verfügbar.', 'Q', 'Zuverlässigkeit/Wiederherstellbarkeit.'],
      ['Der Meilenstein „Architektur fertig“ liegt in Kalenderwoche 48.', 'J', 'Termin/Meilenstein.']
    ]
  };

  const LASTEN = [
    ['Die Corona-App soll Kontakte über zufällige IDs verfolgen und zwei Wochen lokal speichern.', 'L', 'Nutzersicht: Was und wofür? (V03)'],
    ['Wenn zwei Geräte mindestens 15 Minuten näher als 2 m sind, tauschen sie per Bluetooth IDs aus.', 'P', 'Technisch, an der Systemschnittstelle beobachtbar: Wie? Womit?'],
    ['Alle 24 Stunden wird eine neue ID erzeugt, alte IDs werden zwei Wochen gespeichert.', 'P', 'Systemanforderung (V03).'],
    ['Ein positiv getesteter Nutzer kann seine Kontakte über ihr erhöhtes Risiko informieren.', 'L', 'Bedürfnis aus Stakeholdersicht.'],
    ['Wir wollen sehen, welcher Fehler hinter einer Warnlampe steckt.', 'L', 'Wunsch des Fahrzeughalters.'],
    ['Der Scanner fragt die Fehlercodes über den OBD2-Modus 03 ab.', 'P', 'Konkrete technische Umsetzung.'],
    ['Die Bibliothek möchte, dass Mitglieder Bücher online vormerken können.', 'L', 'Auftraggeberwunsch.'],
    ['Die Vormerkung wird per REST-Aufruf in der Tabelle „reservierung“ gespeichert.', 'P', 'Wie/womit – Auftragnehmersicht.'],
    ['Kunden sollen ihre Bestellung jederzeit verfolgen können.', 'L', 'Nutzersicht.'],
    ['Der Sendungsstatus wird alle 10 Minuten von der API des Paketdienstes abgerufen.', 'P', 'Technische Lösung.'],
    ['Das Dokument wird vom Auftraggeber erstellt.', 'L', 'Lastenheft = Auftraggeber.'],
    ['Das Dokument wird vom Auftragnehmer erstellt.', 'P', 'Pflichtenheft = Auftragnehmer.'],
    ['Beantwortet die Fragen „Was?“ und „Wofür?“.', 'L', 'V03, Folie 14.'],
    ['Beantwortet die Fragen „Wie?“ und „Womit?“.', 'P', 'V03, Folie 15.'],
    ['Enthält User-/Stakeholder-Anforderungen.', 'L', 'Ebene der Stakeholder.'],
    ['Enthält System- bzw. Software-Anforderungen.', 'P', 'Ebene des Systems.']
  ];

  const SOURCES = [
    ['Fahrzeughalter', 'S'], ['Hobbyschrauber', 'S'], ['Werkstatt, die Fragen zu Codes beantwortet', 'S'], ['Datenschutzbeauftragter', 'S'], ['Product Owner', 'S'], ['Anwohner, die vom Lärm einer neuen Anlage betroffen sind', 'S'],
    ['DSGVO', 'D'], ['ISO-Norm zu Fahrzeugdiagnose', 'D'], ['Handbuch des Vorgängersystems', 'D'], ['Strategiepapier der Geschäftsführung', 'D'], ['Dokumentation der Geschäftsprozesse', 'D'], ['Alte Anforderungsspezifikation', 'D'],
    ['Vorgängerversion der App', 'Y'], ['Konkurrenzprodukt eines anderen Herstellers', 'Y'], ['System mit ähnlichen Funktionen', 'Y'], ['Künftiges Nachbarsystem, mit dem Daten getauscht werden', 'Y']
  ];
  const SRCCATS = { S: 'Stakeholder', D: 'Dokument', Y: 'anderes System' };

  const STAKE = {
    cats: { MC: 'manage closely', KS: 'keep satisfied', KI: 'keep informed', MO: 'monitor' },
    items: [
      ['Auftraggeber, der das Budget freigibt und das Ergebnis täglich nutzt', 'MC'], ['Projektsponsor im Vorstand, der sich kaum für Details interessiert', 'KS'],
      ['Endnutzer ohne Entscheidungsbefugnis, die sehr am Ergebnis interessiert sind', 'KI'], ['Lieferant eines Standardbauteils ohne besonderes Interesse', 'MO'],
      ['Datenschutzaufsicht, die das System verbieten kann, sich aber nur für die DSGVO interessiert', 'KS'], ['Product Owner mit hoher Entscheidungsmacht und großem Interesse', 'MC'],
      ['Hobbyschrauber-Community, die den Scanner unbedingt nutzen will, aber keinen Einfluss hat', 'KI'], ['Zufälliger Website-Besucher', 'MO'],
      ['Geschäftsführung, die das Projekt jederzeit stoppen kann und eng beteiligt ist', 'MC'], ['Betriebsrat mit Vetorecht, aber geringem Interesse an Details', 'KS'],
      ['Studierende, die das Lernsystem täglich nutzen, aber nicht mitentscheiden', 'KI'], ['Reinigungspersonal im Gebäude', 'MO']
    ]
  };

  const PRINCIPLES = {
    cats: { W: 'Working Software', R: 'Responding to Change', I: 'Individuals and Interactions', C: 'Customer Collaboration' },
    items: [
      ['Liefere funktionierende Software regelmäßig, alle paar Wochen bis Monate, kürzere Zeitspannen bevorzugt.', 'W'],
      ['Funktionierende Software ist das wichtigste Fortschrittsmaß.', 'W'],
      ['Agile Prozesse fördern nachhaltige Entwicklung; ein gleichmäßiges Tempo soll auf unbegrenzte Zeit möglich sein.', 'W'],
      ['Ständiges Augenmerk auf technische Exzellenz und gutes Design fördert Agilität.', 'W'],
      ['Einfachheit – die Kunst, die Menge nicht getaner Arbeit zu maximieren – ist essenziell.', 'W'],
      ['Heiße Anforderungsänderungen selbst spät in der Entwicklung willkommen.', 'R'],
      ['In regelmäßigen Abständen reflektiert das Team, wie es effektiver werden kann, und passt sein Verhalten an.', 'R'],
      ['Errichte Projekte rund um motivierte Individuen, gib ihnen Umfeld und Unterstützung und vertraue ihnen.', 'I'],
      ['Die effizienteste Methode der Informationsübermittlung ist das Gespräch von Angesicht zu Angesicht.', 'I'],
      ['Die besten Architekturen, Anforderungen und Entwürfe entstehen durch selbstorganisierte Teams.', 'I'],
      ['Höchste Priorität ist es, den Kunden durch frühe und kontinuierliche Auslieferung wertvoller Software zufriedenzustellen.', 'C'],
      ['Fachexperten und Entwickler müssen während des Projekts täglich zusammenarbeiten.', 'C']
    ]
  };

  const MANIFEST = [
    ['Individuen und Interaktionen', 'Prozesse und Werkzeuge'],
    ['Funktionierende Software', 'umfassende Dokumentation'],
    ['Zusammenarbeit mit dem Kunden', 'Vertragsverhandlung'],
    ['Reagieren auf Veränderung', 'Befolgen eines Plans']
  ];

  const PRACTICES = [
    ['Short Development Cycle', 'Der ganze Zyklus aus Anforderungen, Architektur, Implementierung, Test und Deployment läuft in kurzer Zeit ab.'],
    ['Small Releases', 'Erste Auslieferung schon nach wenigen Monaten, danach neue Versionen täglich bis monatlich.'],
    ['Continuous Integration', 'Neuer Code wird spätestens nach wenigen Stunden integriert; das System wird neu gebaut und alle Tests müssen grün sein, sonst wird die Änderung abgelehnt.'],
    ['Test-Driven Development', 'Coding, Testen (Unit-Tests schreiben) und Design (Refactoring) sind eng verzahnt; der Test entsteht vor dem Code.'],
    ['On-site Customer', 'Ein Kundenvertreter sitzt im offenen Arbeitsbereich der Entwickler und beantwortet Fragen sofort.'],
    ['Planning Poker', 'Alle wählen verdeckt eine Schätzkarte; die höchste und niedrigste Schätzung werden begründet, dann wird neu geschätzt.'],
    ['Pair Programming', 'Zwei Personen teilen sich einen Rechner: Driver tippt, Navigator behält die Richtung im Blick; Rollen wechseln alle paar Minuten.'],
    ['40-Stunden-Woche', 'Niemand macht zwei Wochen hintereinander Überstunden; Überstunden sind ein Zeichen tieferer Probleme.'],
    ['Cross-funktionale Teams', 'Das Team hat alle Fähigkeiten, um in jedem Sprint Wert zu schaffen – bewusst heterogen zusammengesetzt.'],
    ['Collective Ownership', 'Jede Person darf jeden Code im System jederzeit verbessern.'],
    ['Information Radiators', 'Gut sichtbare, ständig aktualisierte Anzeige der wichtigsten Teaminformationen, z. B. ein Kanban-Board.'],
    ['Open Workspace', 'Das Team arbeitet in einem großen Raum ohne oder mit niedrigen Trennwänden.'],
    ['Burn-Down-Chart', 'Grafik der verbleibenden Arbeit über der Zeit, um den Fertigstellungstermin vorherzusagen.']
  ];

  const SCRUMPC = [
    ['Das Produkt wird in handhabbare, verständliche Teile zerlegt.', 'V'], ['Instabile Anforderungen lassen sich leicht einbinden.', 'V'],
    ['Gute Teamkommunikation und Transparenz.', 'V'], ['Kunden sehen Inkremente und verstehen, wie das Produkt funktioniert.', 'V'],
    ['Es entsteht Vertrauen zwischen Kunden und Entwicklern.', 'V'],
    ['Reines Scrum skaliert nicht auf große Teams (dafür gibt es SAFe).', 'N'], ['Problematisch, wenn Verträge verhandelt werden müssen (Kunde zahlt Zeit statt Anforderungen).', 'N'],
    ['Erfordert kontinuierlichen Input des Kunden.', 'N'], ['Implizites Wissen fehlt später in der Wartung langlebiger Systeme.', 'N'],
    ['Für externe Regulierung oder Outsourcing ist trotzdem detaillierte Dokumentation nötig.', 'N']
  ];

  const RISKS = {
    cats: { P: 'Projektrisiko', S: 'Systemrisiko', E: 'Engineering-Risiko' },
    items: [['Das Projekt ist verspätet.', 'P'], ['Das Projekt ist schlecht geplant.', 'P'], ['Das Budget wird überschritten.', 'P'],
      ['Safety- oder Security-Probleme', 'S'], ['Nutzer akzeptieren das System nicht (Usability).', 'S'],
      ['Ungeeignete Technologieentscheidung', 'E'], ['Probleme beim Testen und Validieren', 'E'], ['Performance- und Skalierungsprobleme', 'E']]
  };

  const HISTORY = [['1930er', 'Walter Shewhart (Bell Labs) schlägt Plan-Do-Study-Act-Zyklen vor – Beginn iterativ-inkrementeller Entwicklung'],
    ['1970', 'Winston Royce beschreibt das Wasserfallmodell („Managing the Development of Large Software Systems“)'],
    ['1995', 'Jeff Sutherland und Ken Schwaber stellen Scrum vor'], ['1999', 'Kent Beck veröffentlicht „Extreme Programming Explained: Embrace Change“'],
    ['2001', '17 Softwareentwickler schreiben das Agile Manifest']];

  const XPVALUES = [['Communication', 'Mündliche Kommunikation ist besser als Kommunikation über Dokumente.'], ['Simplicity', 'Verfolge die einfachste Lösung, die funktionieren könnte.'],
    ['Feedback', 'Hole so viel und so oft wie möglich Feedback ein, vor allem vom Kunden.'], ['Courage', 'Sprich ehrlich über Fortschritt und Schätzungen, unterstützt euch gegenseitig.']];

  const STORIES = {
    defects: { ok: 'Gute Story', gross: 'Zu groß (eigentlich ein Epic)', nutzen: 'Nutzen fehlt („um …“)', ak: 'Keine Akzeptanzkriterien', tech: 'Zu technisch / Lösung statt Bedürfnis', vage: 'Mehrdeutig, nicht testbar', abh: 'Abhängig von anderer Story' },
    items: [
      { s: 'Als App-Nutzer möchte ich benachrichtigt werden, wenn eine Kontaktperson eine Infektion meldet, um Maßnahmen gegen die Ausbreitung zu ergreifen.', ac: ['Je nach Benachrichtigungseinstellung sendet die App eine Mitteilung.', 'Die geänderte Risikobewertung wird erst beim Öffnen der App angezeigt.'], d: 'ok', ex: 'Rolle, Funktion, Nutzen und prüfbare Akzeptanzkriterien (Corona-Warn-App, V03).' },
      { s: 'Als App-Nutzer möchte ich die App beim ersten Start in meiner Sprache sehen, um sie bedienen zu können.', ac: ['Die Systemsprache wird erkannt.', 'Ist sie nicht verfügbar, wird Englisch gewählt.'], d: 'ok', ex: 'Vollständige Story aus V03 (E01.06).' },
      { s: 'Als Fahrzeughalter möchte ich die Fehlercodes meines Autos sehen, um gezielt in der Werkstatt nachfragen zu können.', ac: ['Nach dem Verbinden werden alle gespeicherten Fehlercodes aufgelistet.', 'Zu jedem Code wird eine verständliche Beschreibung angezeigt.'], d: 'ok', ex: 'Klar, wertvoll, testbar – passt zur System Vision OBD2.' },
      { s: 'Als Hobbyschrauber möchte ich vor dem Verbinden sehen, wo die OBD2-Buchse in meinem Fahrzeug liegt, um den Adapter schnell einzustecken.', ac: ['Das System zeigt typische Einbauorte (z. B. unter dem Lenkrad, im Fußraum).'], d: 'ok', ex: 'Entspricht der Extension 7.2 im Cockburn-Template.' },
      { s: 'Als Kunde möchte ich den kompletten Onlineshop mit Warenkorb, Bezahlung, Versand und Retouren nutzen, um einzukaufen.', ac: ['Alles funktioniert.'], d: 'gross', ex: 'Umfasst viele Funktionen → Epic, in mehrere Stories zerlegen (INVEST: Small).' },
      { s: 'Als Nutzer möchte ich die gesamte Fahrzeugdiagnose inklusive aller Sensoren, Verlaufsdiagramme und Exportformate, um alles zu wissen.', ac: ['Alle Daten sind sichtbar.'], d: 'gross', ex: 'Viel zu groß für einen Sprint und nicht schätzbar.' },
      { s: 'Als Student möchte ich die komplette Prüfungsverwaltung mit Anmeldung, Noten, Einsicht und Widerspruch nutzen, um mein Studium zu organisieren.', ac: ['Alle Prozesse sind digital.'], d: 'gross', ex: 'Mehrere Features → Epic.' },
      { s: 'Als Nutzer möchte ich einen Button „Exportieren“.', ac: ['Der Button ist sichtbar.'], d: 'nutzen', ex: 'Es fehlt „um …“ – warum braucht der Nutzer das? (INVEST: Valuable)' },
      { s: 'Als Kunde möchte ich meine Bestellhistorie sehen.', ac: ['Die letzten 20 Bestellungen werden mit Datum und Betrag angezeigt.'], d: 'nutzen', ex: 'Ohne Nutzen kann der PO nicht priorisieren.' },
      { s: 'Als Fahrzeughalter möchte ich eine Liste aller Sensorwerte.', ac: ['Alle Werte werden in einer Tabelle angezeigt.'], d: 'nutzen', ex: 'Wofür? Der Nutzen fehlt.' },
      { s: 'Als Kunde möchte ich mein Passwort zurücksetzen können, um wieder auf mein Konto zuzugreifen.', ac: [], d: 'ak', ex: 'Ohne Akzeptanzkriterien ist unklar, wann die Story fertig ist (INVEST: Testable).' },
      { s: 'Als Nutzer möchte ich nach dem Einstecken des Adapters eine Bestätigung sehen, um zu wissen, dass ich verbinden kann.', ac: [], d: 'ak', ex: 'Akzeptanzkriterien fehlen, z. B. „System meldet ‚Bereit zum Verbinden‘“.' },
      { s: 'Als Studentin möchte ich mich für eine Prüfung anmelden, um sie schreiben zu dürfen.', ac: [], d: 'ak', ex: 'Fristen, Bestätigung usw. sind nicht festgelegt.' },
      { s: 'Als Entwickler möchte ich eine PostgreSQL-Tabelle mit Index auf user_id, um Joins zu beschleunigen.', ac: ['Index ist angelegt.'], d: 'tech', ex: 'Beschreibt eine technische Lösung statt eines Nutzerbedürfnisses.' },
      { s: 'Als Nutzer möchte ich, dass der Scanner per REST-Endpoint /api/v2/dtc mit JSON antwortet, um Daten zu bekommen.', ac: ['HTTP 200 mit JSON.'], d: 'tech', ex: 'Implementierungsdetail; Story sollte das Bedürfnis beschreiben.' },
      { s: 'Als System möchte ich einen Singleton für den Datenbankzugriff haben, um Ressourcen zu sparen.', ac: ['Nur eine Instanz existiert.'], d: 'tech', ex: '„System“ ist keine Nutzerrolle, Inhalt ist eine Designentscheidung.' },
      { s: 'Als Nutzer möchte ich, dass die App schnell und benutzerfreundlich ist, um zufrieden zu sein.', ac: ['Die App ist schnell.'], d: 'vage', ex: '„schnell“ und „benutzerfreundlich“ sind nicht messbar.' },
      { s: 'Als Kunde möchte ich ein modernes Design, um mich wohlzufühlen.', ac: ['Das Design wirkt modern.'], d: 'vage', ex: 'Nicht objektiv prüfbar.' },
      { s: 'Als Fahrzeughalter möchte ich ausreichend Informationen zu Fehlern, um gut vorbereitet zu sein.', ac: ['Es gibt genug Infos.'], d: 'vage', ex: '„ausreichend“ ist mehrdeutig.' },
      { s: 'Als Nutzer möchte ich die Fehlercodes exportieren, um sie der Werkstatt zu schicken – erst möglich, wenn Story #12 „Fehlercodes speichern“ fertig ist.', ac: ['Export als PDF.'], d: 'abh', ex: 'Hängt von einer anderen Story ab (INVEST: Independent).' },
      { s: 'Als Kunde möchte ich eine Bewertung abgeben, nachdem Story „Kundenkonto anlegen“ und „Bestellung abschließen“ umgesetzt sind, um anderen zu helfen.', ac: ['Sterne 1–5 wählbar.'], d: 'abh', ex: 'Explizite Abhängigkeit erschwert die freie Planung.' },
      { s: 'Als Studentin möchte ich Noten sehen, sobald Story #7 „Notenimport“ erledigt ist, um meinen Stand zu kennen.', ac: ['Alle Noten erscheinen.'], d: 'abh', ex: 'Abhängigkeit zur Story #7.' }
    ]
  };

  const INVEST = [['I', 'Independent', 'unabhängig von anderen Stories'], ['N', 'Negotiable', 'verhandelbar, kein fester Vertrag'], ['V', 'Valuable', 'liefert Wert für Nutzer/Kunden'],
    ['E', 'Estimable', 'schätzbar'], ['S', 'Small', 'klein genug für einen Sprint'], ['T', 'Testable', 'testbar über Akzeptanzkriterien']];

  const INCEXT = [
    ['Geld abheben', 'PIN prüfen', 'inc', 'Ohne PIN-Prüfung wird nie Geld ausgegeben → immer.'],
    ['Geld abheben', 'Beleg drucken', 'ext', 'Ein Beleg wird nur auf Wunsch gedruckt → vielleicht.'],
    ['Platz buchen', 'Berechtigung prüfen', 'inc', 'Jede Buchung prüft die Berechtigung.'],
    ['Platz buchen', 'Essen vorbestellen', 'ext', 'Optional bei der Buchung.'],
    ['Bestellung aufgeben', 'Kunden anmelden', 'inc', 'Bestellen geht nur angemeldet.'],
    ['Bestellung aufgeben', 'Gutschein einlösen', 'ext', 'Nur wenn ein Gutschein vorliegt.'],
    ['Fehlercodes auslesen', 'Verbindung zum Adapter herstellen', 'inc', 'Ohne Verbindung keine Codes.'],
    ['Fehlercodes auslesen', 'Code-Erklärung anzeigen', 'ext', 'Nur wenn der Nutzer Details anfordert.'],
    ['Buch ausleihen', 'Ausweis prüfen', 'inc', 'Jede Ausleihe prüft den Ausweis.'],
    ['Buch ausleihen', 'Mahngebühr bezahlen', 'ext', 'Nur wenn offene Gebühren bestehen.'],
    ['Überweisung ausführen', 'TAN bestätigen', 'inc', 'Jede Überweisung braucht eine TAN.'],
    ['Überweisung ausführen', 'Als Vorlage speichern', 'ext', 'Optional.'],
    ['Prüfung anmelden', 'Fristen prüfen', 'inc', 'Fristen werden immer geprüft.'],
    ['Prüfung anmelden', 'Nachteilsausgleich beantragen', 'ext', 'Nur unter besonderen Umständen.'],
    ['Flug buchen', 'Sitzplatz reservieren', 'ext', 'Sitzplatzwahl ist optional.'],
    ['Flug buchen', 'Zahlung abwickeln', 'inc', 'Jede Buchung wird bezahlt.']
  ];

  const COCKBURN = {
    fields: ['Name', 'Goal', 'Actors', 'Preconditions', 'Success End Condition', 'Failed End Condition', 'Trigger', 'Main Success Scenario', 'Extensions', 'Sub-Variations', 'Related Information'],
    items: [
      ['Tool installieren & Adapter einstecken', 'Name', 'Ziel als kurze aktive Verbphrase.'],
      ['Der Nutzer hat das Tool gestartet, beide Hinweise bestätigt, den Adapter eingesteckt und die Zündung eingeschaltet.', 'Goal', 'Ausführliche Zielbeschreibung.'],
      ['Nutzer (primär), Fahrzeug (sekundär)', 'Actors', 'Beteiligte Rollen.'],
      ['Nutzer will die Daten seines Fahrzeugs auslesen.', 'Trigger', 'Auslöser des Use Cases.'],
      ['OBD2-Adapter steckt in der Buchse, System zeigt „Bereit zum Verbinden“.', 'Success End Condition', 'Zustand der Welt nach Erfolg.'],
      ['Es wurden keine Daten gelesen oder gespeichert.', 'Failed End Condition', 'Garantie im Fehlerfall – keine Fehlerbeschreibung!'],
      ['1. Nutzer lädt das Tool herunter und startet es. 2. System zeigt den Datenschutzhinweis …', 'Main Success Scenario', 'Nummerierte Schritte vom Trigger zum Ziel.'],
      ['7a. Nutzer findet die OBD2-Buchse nicht: System zeigt typische Einbauorte, weiter mit 7.', 'Extensions', 'Abweichung zu einem Schritt mit Bedingung und Fortsetzung.'],
      ['#5 Buy Goods', 'Name', 'V03, Folie 81.'],
      ['Buyer issues request directly to our company, expects goods shipped and to be billed.', 'Goal', 'V03, Folie 81.'],
      ['Buyer is registered with address etc.', 'Preconditions', 'Was vorher schon gelten muss.'],
      ['Buyer has goods, we have money for the goods.', 'Success End Condition', 'V03.'],
      ['We have not sent the goods, Buyer has not spent the money.', 'Failed End Condition', 'Garantie, nicht Fehler.'],
      ['Purchase request comes in.', 'Trigger', 'V03.'],
      ['3a. The System is out of one of the ordered items: 3a1. Buyer renegotiates the order (continue with step 1).', 'Extensions', 'Ändert den Ablauf.'],
      ['1. The Buyer may use phone or web order form.', 'Sub-Variations', 'Variante desselben Schritts ohne anderen Ablauf.'],
      ['7. The Buyer may pay by cash or credit card.', 'Sub-Variations', 'V03.'],
      ['Performance: The System shall be able to handle 200 menus per day.', 'Related Information', 'Qualitätsanforderungen gehören hierher.'],
      ['Geld abheben', 'Name', 'Mitschrift 24.11.'],
      ['Kunde hat eine gültige Karte und ein gedecktes Konto.', 'Preconditions', 'Mitschrift 24.11.'],
      ['Kunde steckt die Karte in den Automaten.', 'Trigger', 'Auslösendes Ereignis.'],
      ['Kunde hat das Geld, das Konto ist belastet.', 'Success End Condition', 'Erfolgszustand.'],
      ['Konto ist nicht belastet, es wurde kein Geld ausgegeben.', 'Failed End Condition', 'Garantie im Fehlerfall.'],
      ['Kunde (primär), Bank (sekundär)', 'Actors', 'Rollen.'],
      ['3a. PIN dreimal falsch: Automat zieht die Karte ein, Use Case endet.', 'Extensions', 'Abweichung zu Schritt 3.'],
      ['Der Automat gibt das Geld innerhalb von 10 Sekunden aus.', 'Related Information', 'Qualitätsanforderung.'],
      ['Kunde kann mit Karte oder Smartphone (NFC) starten.', 'Sub-Variations', 'Variante ohne anderen Ablauf.']
    ]
  };

  const VALID = {
    cats: { V: 'Validity (Gültigkeit)', K: 'Consistency (Konsistenz)', C: 'Completeness (Vollständigkeit)', R: 'Realism (Realisierbarkeit)', P: 'Verifiability (Prüfbarkeit)' },
    items: [
      ['Spiegelt die Anforderung noch das reale Bedürfnis wider?', 'V'], ['Gibt es widersprüchliche oder doppelte Anforderungen?', 'K'], ['Sind alle Funktionen und Randbedingungen dokumentiert?', 'C'],
      ['Ist es mit Budget und Zeitplan machbar?', 'R'], ['Können wir die Anforderung testen?', 'P'],
      ['Anforderung 4 verlangt „nur lesen“, Anforderung 9 „Fehler löschen“.', 'K'], ['„Die App soll schnell sein.“ – kein Messkriterium.', 'P'],
      ['Der Fahrzeughalter braucht die Exportfunktion seit dem neuen Werkstattportal gar nicht mehr.', 'V'], ['Für den Fall „Adapter nicht gefunden“ wurde nichts festgelegt.', 'C'],
      ['Eine Echtzeitanalyse aller Steuergeräte soll in zwei Wochen fertig sein.', 'R'], ['Dieselbe Anforderung steht in Kapitel 2 und 5 mit anderen Werten.', 'K'], ['Der Wunsch stammt von einem ehemaligen Stakeholder und gilt nicht mehr.', 'V']
    ]
  };

  const ELICIT = [
    ['Offenes Interview', 'Nur Thema oder grober Leitfaden ist vorgegeben.'], ['Strukturiertes Interview', 'Reihenfolge, Wortlaut und mögliche Antworten sind vorgegeben.'],
    ['Halbstrukturiertes Interview', 'Teile sind vorgegeben, Teile offen.'], ['Geschlossene Frage', 'Auswahl aus vorgegebenen Antworten.'], ['Offene Frage', 'Freie Antwort.'],
    ['Qualitatives Interview', 'Offene Interviews mit offenen Fragen, um Hintergründe zu erkunden.'], ['Quantitatives Interview', '(Halb-)strukturierte Interviews mit geschlossenen Fragen, um Mengen zu messen.'],
    ['Feldbeobachtung', 'Der Requirements Engineer beobachtet Stakeholder in der späteren Einsatzumgebung.'], ['Apprenticing', 'Der Requirements Engineer wird von einem erfahrenen Stakeholder in die Tätigkeiten eingelernt.']
  ];

  const NLSTYLE = [
    ['Das System soll die Fehlercodes innerhalb von 3 Sekunden anzeigen.', true, 'Aktiv, ein Satz, eine Aussage, messbar.'],
    ['Die Fehlercodes werden angezeigt und gespeichert und exportiert und gelöscht.', false, 'Mehrere Aussagen in einem Satz.'],
    ['Es wäre schön, wenn man irgendwie die Daten sehen könnte.', false, 'Weder „shall“ noch „should“, vage, passiv.'],
    ['Das System sollte (should) den letzten Verbindungsmodus speichern.', true, '„should“ = wünschenswert – korrekt gekennzeichnet.'],
    ['Das System muss (shall) nach Ablehnung des Datenschutzhinweises die Nutzung sperren.', true, '„shall“ = verpflichtend.'],
    ['Der DTC wird via ELM327 per AT-Cmd über BT ausgelesen.', false, 'Jargon und Abkürzungen ohne Erklärung.'],
    ['Daten werden gespeichert.', false, 'Passiv: Wer speichert? Was genau?'],
    ['Der Nutzer kann den Export starten; das Programm erzeugt dann ein PDF.', false, 'Synonyme (System/Programm) und zwei Aussagen.']
  ];

  const GRUND = [
    ['Software', 'Ein oder mehrere Programme plus Dokumentation, Bibliotheken, Support-Websites und Konfigurationsdaten, die nötig sind, um sie nutzbar zu machen (nach Sommerville).'],
    ['Softwareprodukt', 'Software, die an einen Kunden verkauft werden kann.'],
    ['Professionelle Software', 'Software für andere als den Entwickler, meist im Team entwickelt.'],
    ['Software-intensives System', 'System aus Mechanik, Elektronik und Software, bei dem die Software Design, Bau, Einsatz und Weiterentwicklung maßgeblich bestimmt (Cyber-Physical System).'],
    ['Software Engineering', 'Einsatz solider ingenieurmäßiger Prinzipien, um wirtschaftlich Software zu erhalten, die zuverlässig ist und effizient auf realen Maschinen läuft (F. L. Bauer, NATO-Konferenz 1968).']
  ];

  const UMLTYPES = {
    S: ['Klassendiagramm', 'Komponentendiagramm', 'Objektdiagramm', 'Profildiagramm', 'Kompositionsstrukturdiagramm', 'Verteilungsdiagramm', 'Paketdiagramm'],
    V: ['Use-Case-Diagramm', 'Aktivitätsdiagramm', 'Zustandsdiagramm', 'Sequenzdiagramm', 'Kommunikationsdiagramm', 'Interaktionsübersichtsdiagramm', 'Timingdiagramm']
  };

  const ARCH = [
    ['Low Coupling', 'Komponenten sind untereinander möglichst wenig voneinander abhängig.'],
    ['High Cohesion', 'Die Elemente innerhalb einer Komponente gehören fachlich stark zusammen.'],
    ['Schichtenarchitektur', 'Jede Schicht bietet der darüberliegenden Dienste an und verbirgt ihre Interna; Zugriffe gehen nur nach unten.'],
    ['Publish-Subscribe', 'Sender veröffentlichen Nachrichten an einen Broker, Empfänger abonnieren Themen – Sender und Empfänger kennen sich nicht.'],
    ['Singleton', 'Eine Klasse hat genau eine Instanz und bietet einen globalen Zugriffspunkt; bei Nebenläufigkeit auf Thread-Sicherheit achten.'],
    ['Design Pattern', 'Bewährte, wiederverwendbare Lösung für ein wiederkehrendes Entwurfsproblem.'],
    ['Composition over Inheritance', 'Verhalten lieber durch Zusammensetzen von Objekten wiederverwenden als durch tiefe Vererbung.'],
    ['Program to an interface', 'Gegen Schnittstellen programmieren, nicht gegen konkrete Implementierungen – so bleiben Teile austauschbar.']
  ];

  window.TOPICS = { ACT, FSM, SEQ, SEQRULES, UC, COMP, REQTYPES, LASTEN, SOURCES, SRCCATS, STAKE, PRINCIPLES, MANIFEST, PRACTICES, SCRUMPC, RISKS, HISTORY, XPVALUES, STORIES, INVEST, INCEXT, COCKBURN, VALID, ELICIT, NLSTYLE, GRUND, UMLTYPES, ARCH };
})();
