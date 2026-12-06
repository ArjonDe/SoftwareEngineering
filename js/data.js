/* Fachliche Daten – Grundlage: Wissenslandkarte (Vorlesung 01–04, Moodle-Quizze SE02–SE04, Mitschriften) */
(function () {
  // Nomen: [Name, Genus, Dativ Singular, Plural]
  const N = {};
  const n = (s, g, d, p) => { N[s] = { s, g, d: d || s, p: p || s }; };
  [
    ['Kunde', 'm', 'Kunden', 'Kunden'], ['Bestellung', 'f', 0, 'Bestellungen'], ['Professor', 'm', 0, 'Professoren'],
    ['Vorlesung', 'f', 0, 'Vorlesungen'], ['Kurs', 'm', 0, 'Kurse'], ['Student', 'm', 'Studenten', 'Studenten'],
    ['Person', 'f', 0, 'Personen'], ['Reisepass', 'm', 0, 'Reisepässe'], ['Fahrer', 'm', 0, 'Fahrer'],
    ['Führerschein', 'm', 0, 'Führerscheine'], ['Abteilung', 'f', 0, 'Abteilungen'], ['Mitarbeiter', 'm', 0, 'Mitarbeiter'],
    ['Film', 'm', 0, 'Filme'], ['Regisseur', 'm', 0, 'Regisseure'], ['Schauspieler', 'm', 0, 'Schauspieler'],
    ['Hausarzt', 'm', 0, 'Hausärzte'], ['Patient', 'm', 'Patienten', 'Patienten'], ['Flug', 'm', 0, 'Flüge'],
    ['Pilot', 'm', 'Piloten', 'Piloten'], ['Mannschaft', 'f', 0, 'Mannschaften'], ['Spieler', 'm', 0, 'Spieler'],
    ['Fahrzeug', 'n', 0, 'Fahrzeuge'], ['Fahrzeughalter', 'm', 0, 'Fahrzeughalter'], ['Schachpartie', 'f', 0, 'Schachpartien'],
    ['Konto', 'n', 0, 'Konten'], ['Artikel', 'm', 0, 'Artikel'], ['Teamprojekt', 'n', 0, 'Teamprojekte'],
    ['Hotelzimmer', 'n', 0, 'Hotelzimmer'], ['Gast', 'm', 0, 'Gäste'], ['Bibliotheksnutzer', 'm', 0, 'Bibliotheksnutzer'],
    ['Bibliotheksausweis', 'm', 0, 'Bibliotheksausweise'], ['Buch', 'n', 0, 'Bücher'], ['Abschlussarbeit', 'f', 0, 'Abschlussarbeiten'],
    ['OBD2Scanner', 'm', 0, 'OBD2Scanner'], ['Fehlercode', 'm', 0, 'Fehlercodes'], ['Sprint', 'm', 0, 'Sprints'],
    ['UserStory', 'f', 0, 'UserStories'], ['Ehe', 'f', 0, 'Ehen'], ['Bibliothek', 'f', 0, 'Bibliotheken'],
    ['Auto', 'n', 0, 'Autos'], ['Motor', 'm', 0, 'Motoren'], ['Sportverein', 'm', 0, 'Sportvereine'], ['Mitglied', 'n', 0, 'Mitglieder'],
    ['Playlist', 'f', 0, 'Playlists'], ['Song', 'm', 0, 'Songs'], ['Warenkorb', 'm', 0, 'Warenkörbe'], ['Fuhrpark', 'm', 0, 'Fuhrparks'],
    ['Orchester', 'n', 0, 'Orchester'], ['Musiker', 'm', 0, 'Musiker'], ['Projektteam', 'n', 0, 'Projektteams'],
    ['Computer', 'm', 0, 'Computer'], ['Festplatte', 'f', 0, 'Festplatten'], ['Fotoalbum', 'n', 0, 'Fotoalben'], ['Foto', 'n', 0, 'Fotos'],
    ['Fakultät', 'f', 0, 'Fakultäten'], ['Regal', 'n', 0, 'Regale'], ['Parkhaus', 'n', 0, 'Parkhäuser'], ['Flotte', 'f', 0, 'Flotten'],
    ['Schiff', 'n', 0, 'Schiffe'], ['Band', 'f', 0, 'Bands'], ['Zoo', 'm', 0, 'Zoos'], ['Tier', 'n', 0, 'Tiere'], ['Fahrrad', 'n', 0, 'Fahrräder'],
    ['Reifen', 'm', 0, 'Reifen'], ['Gremium', 'n', 0, 'Gremien'], ['Stundenplan', 'm', 0, 'Stundenpläne'],
    ['Lehrveranstaltung', 'f', 0, 'Lehrveranstaltungen'], ['Speisekarte', 'f', 0, 'Speisekarten'], ['Gericht', 'n', 0, 'Gerichte'],
    ['Lerngruppe', 'f', 0, 'Lerngruppen'], ['Epic', 'n', 0, 'Epics'], ['Raum', 'm', 0, 'Räume'], ['Wand', 'f', 0, 'Wände'],
    ['Verteiler', 'm', 0, 'Verteiler'], ['Kontakt', 'm', 0, 'Kontakte'], ['Werkzeugkasten', 'm', 0, 'Werkzeugkästen'], ['Werkzeug', 'n', 0, 'Werkzeuge'],
    ['Haus', 'n', 0, 'Häuser'], ['Bank', 'f', 0, 'Banken'], ['Bankkonto', 'n', 0, 'Bankkonten'], ['Bestellposition', 'f', 0, 'Bestellpositionen'],
    ['Rechnung', 'f', 0, 'Rechnungen'], ['Rechnungsposition', 'f', 0, 'Rechnungspositionen'], ['Ordner', 'm', 0, 'Ordner'], ['Datei', 'f', 0, 'Dateien'],
    ['Dialog', 'm', 0, 'Dialoge'], ['Schaltfläche', 'f', 0, 'Schaltflächen'], ['Mensch', 'm', 'Menschen', 'Menschen'], ['Herz', 'n', 0, 'Herzen'],
    ['Universität', 'f', 0, 'Universitäten'], ['Firma', 'f', 0, 'Firmen'], ['Schachbrett', 'n', 0, 'Schachbretter'], ['Feld', 'n', 0, 'Felder'],
    ['Tabellenblatt', 'n', 0, 'Tabellenblätter'], ['Zelle', 'f', 0, 'Zellen'], ['Buchung', 'f', 0, 'Buchungen'], ['Rezept', 'n', 0, 'Rezepte'],
    ['Zubereitungsschritt', 'm', 0, 'Zubereitungsschritte'], ['Hotel', 'n', 0, 'Hotels'], ['Kalender', 'm', 0, 'Kalender'], ['Termin', 'm', 0, 'Termine'],
    ['EMail', 'f', 0, 'EMails'], ['Anhang', 'm', 0, 'Anhänge'], ['Präsentation', 'f', 0, 'Präsentationen'], ['Folie', 'f', 0, 'Folien'],
    ['UseCase', 'm', 0, 'UseCases'], ['Szenarioschritt', 'm', 0, 'Szenarioschritte'], ['Projekt', 'n', 0, 'Projekte'], ['Issue', 'n', 0, 'Issues'],
    ['Repository', 'n', 0, 'Repositories'], ['Commit', 'm', 0, 'Commits'], ['Partie', 'f', 0, 'Partien'], ['Spielzug', 'm', 0, 'Spielzüge'],
    ['Formular', 'n', 0, 'Formulare'], ['Eingabefeld', 'n', 0, 'Eingabefelder'], ['Auslesesitzung', 'f', 0, 'Auslesesitzungen'],
    ['Messwert', 'm', 0, 'Messwerte'], ['Vertrag', 'm', 0, 'Verträge'], ['Klausel', 'f', 0, 'Klauseln']
  ].forEach(a => n(a[0], a[1], a[2] || a[0], a[3]));

  // Assoziationen: [A, B, mult am A-Ende, mult am B-Ende, Erklärung]
  const ASSOC = [
    ['Kunde', 'Bestellung', '1', '0..*', 'Ein Kunde kann beliebig viele Bestellungen aufgeben; jede Bestellung stammt von genau einem Kunden.'],
    ['Professor', 'Vorlesung', '1..*', '0..*', 'Ein Professor hält beliebig viele Vorlesungen; jede Vorlesung wird von mindestens einem Professor gehalten.'],
    ['Kurs', 'Student', '0..*', '1..15', 'Vorlesungsbeispiel: Ein Kurs hat 1 bis 15 Teilnehmende; ein Student besucht beliebig viele Kurse.'],
    ['Person', 'Reisepass', '1', '0..1', 'Eine Person hat höchstens einen gültigen Reisepass; ein Pass gehört genau einer Person.'],
    ['Fahrer', 'Führerschein', '1', '0..1', 'Ein Fahrer besitzt höchstens einen Führerschein; ein Führerschein gehört genau einem Fahrer.'],
    ['Abteilung', 'Mitarbeiter', '1', '1..*', 'Jeder Mitarbeiter arbeitet in genau einer Abteilung; eine Abteilung hat mindestens einen Mitarbeiter.'],
    ['Film', 'Regisseur', '0..*', '1..3', 'Quick-Test der Vorlesung: Ein Film hat 1 bis 3 Regisseure; ein Regisseur dreht beliebig viele Filme.'],
    ['Film', 'Schauspieler', '0..*', '2..*', 'Ein Film braucht mindestens zwei Schauspieler; ein Schauspieler spielt in beliebig vielen Filmen.'],
    ['Hausarzt', 'Patient', '0..1', '0..*', 'Ein Patient hat höchstens einen Hausarzt; ein Hausarzt betreut beliebig viele Patienten.'],
    ['Flug', 'Pilot', '0..*', '2..3', 'Ein Flug wird von 2 bis 3 Piloten geflogen; ein Pilot fliegt beliebig viele Flüge.'],
    ['Mannschaft', 'Spieler', '0..1', '11..25', 'Eine Mannschaft hat 11 bis 25 Spieler; ein Spieler spielt in höchstens einer Mannschaft.'],
    ['Fahrzeug', 'Fahrzeughalter', '0..*', '1', 'Ein Fahrzeug hat genau einen Halter; ein Halter kann beliebig viele Fahrzeuge besitzen.'],
    ['Schachpartie', 'Spieler', '0..*', '2', 'Eine Schachpartie hat genau zwei Spieler; ein Spieler spielt beliebig viele Partien.'],
    ['Konto', 'Kunde', '0..*', '1..2', 'Ein Konto gehört einem oder zwei Kunden (Gemeinschaftskonto); ein Kunde hat beliebig viele Konten.'],
    ['Bestellung', 'Artikel', '0..*', '1..*', 'Eine Bestellung enthält mindestens einen Artikel; ein Artikel kann in beliebig vielen Bestellungen vorkommen.'],
    ['Teamprojekt', 'Student', '1', '4..7', 'Praktikum: Ein Teamprojekt hat 4 bis 7 Studierende; jeder Student ist in genau einem Teamprojekt.'],
    ['Ehe', 'Person', '0..1', '2', 'Eine Ehe verbindet genau zwei Personen; eine Person ist in höchstens einer Ehe.'],
    ['Hotelzimmer', 'Gast', '0..1', '0..4', 'In einem Zimmer wohnen 0 bis 4 Gäste; ein Gast wohnt in höchstens einem Zimmer.'],
    ['Bibliotheksnutzer', 'Bibliotheksausweis', '1', '0..1', 'Ein Nutzer hat höchstens einen Ausweis; ein Ausweis gehört genau einem Nutzer.'],
    ['Bibliotheksnutzer', 'Buch', '0..1', '0..10', 'Mitschrift 01.12. (③): Ein Nutzer leiht 0 bis 10 Bücher; ein Buch ist von höchstens einem Nutzer ausgeliehen.'],
    ['Abschlussarbeit', 'Professor', '0..*', '1..2', 'Eine Abschlussarbeit hat ein oder zwei Betreuer; ein Professor betreut beliebig viele Arbeiten.'],
    ['OBD2Scanner', 'Fahrzeug', '0..*', '0..1', 'Team Big Boys: Der Scanner ist mit höchstens einem Fahrzeug verbunden; ein Fahrzeug kann von beliebig vielen Scannern ausgelesen werden.'],
    ['Fahrzeug', 'Fehlercode', '1', '0..*', 'Ein Fahrzeug meldet beliebig viele Fehlercodes (DTCs); ein gemeldeter Code stammt von genau einem Fahrzeug.'],
    ['Sprint', 'UserStory', '0..1', '1..*', 'Ein Sprint enthält mindestens eine User Story; eine Story ist in höchstens einem Sprint eingeplant.']
  ];

  // Aggregationen: [Ganzes, Teil, mult Ganzes, mult Teil, Begründung]
  const AGG = [
    ['Bibliothek', 'Buch', '0..1', '0..*', 'Bücher existieren auch ohne die Bibliothek (Spende, Umzug, Verkauf).'],
    ['Auto', 'Motor', '0..1', '1', 'Ein Motor kann ausgebaut und in ein anderes Auto eingebaut werden – er lebt unabhängig weiter.'],
    ['Sportverein', 'Mitglied', '0..*', '0..*', 'Mitglieder existieren unabhängig vom Verein und können in mehreren Vereinen sein.'],
    ['Playlist', 'Song', '0..*', '0..*', 'Wird die Playlist gelöscht, bleiben die Songs in der Mediathek.'],
    ['Warenkorb', 'Artikel', '0..*', '0..*', 'Artikel existieren im Katalog weiter, wenn ein Warenkorb geleert wird.'],
    ['Fuhrpark', 'Fahrzeug', '0..1', '0..*', 'Fahrzeuge können verkauft oder einem anderen Fuhrpark zugeordnet werden.'],
    ['Orchester', 'Musiker', '0..*', '1..*', 'Musiker existieren ohne das Orchester und spielen oft in mehreren Ensembles.'],
    ['Projektteam', 'Mitarbeiter', '0..*', '1..*', 'Wird das Projektteam aufgelöst, bleiben die Mitarbeiter in der Firma.'],
    ['Computer', 'Festplatte', '0..1', '1..*', 'Eine Festplatte kann ausgebaut und weiterverwendet werden.'],
    ['Fotoalbum', 'Foto', '0..*', '0..*', 'Ein digitales Foto kann in mehreren Alben stecken und bleibt beim Löschen eines Albums erhalten.'],
    ['Fakultät', 'Professor', '1', '1..*', 'Professoren sind eigenständige Personen; sie können die Fakultät wechseln.'],
    ['Regal', 'Buch', '0..1', '0..*', 'Bücher können aus dem Regal genommen werden und existieren weiter.'],
    ['Parkhaus', 'Auto', '0..1', '0..*', 'Autos fahren hinein und hinaus – sie existieren unabhängig vom Parkhaus.'],
    ['Flotte', 'Schiff', '0..1', '1..*', 'Schiffe können einer anderen Flotte zugeteilt werden.'],
    ['Band', 'Musiker', '0..*', '2..*', 'Trennt sich die Band, gibt es die Musiker weiterhin.'],
    ['Zoo', 'Tier', '0..1', '0..*', 'Tiere können an andere Zoos abgegeben werden.'],
    ['Fahrrad', 'Reifen', '0..1', '2', 'Reifen werden gewechselt und können an einem anderen Rad montiert werden.'],
    ['Gremium', 'Mitglied', '0..*', '3..*', 'Mitglieder eines Gremiums existieren auch nach dessen Auflösung.'],
    ['Stundenplan', 'Lehrveranstaltung', '0..*', '0..*', 'Eine Lehrveranstaltung findet unabhängig von einem einzelnen Stundenplan statt.'],
    ['Speisekarte', 'Gericht', '0..*', '1..*', 'Gerichte bleiben im Rezeptbestand, auch wenn die Karte wechselt.'],
    ['Lerngruppe', 'Student', '0..*', '2..5', 'Löst sich die Lerngruppe auf, bleiben die Studierenden eingeschrieben.'],
    ['Epic', 'UserStory', '0..1', '1..*', 'Eine User Story kann in ein anderes Epic verschoben werden.'],
    ['Raum', 'Wand', '1..2', '3..*', 'Vorlesungsbeispiel: Eine Wand kann zu zwei Räumen gehören – also keine exklusive Komposition.'],
    ['Verteiler', 'Kontakt', '0..*', '1..*', 'Kontakte bleiben im Adressbuch, wenn ein Verteiler gelöscht wird.'],
    ['Werkzeugkasten', 'Werkzeug', '0..1', '0..*', 'Werkzeuge kann man herausnehmen und anderswo lagern.'],
    ['Kurs', 'Student', '0..*', '0..*', 'Studierende existieren unabhängig vom Kurs (oft auch als einfache Assoziation modelliert).']
  ];

  // Kompositionen: [Ganzes, Teil, mult Ganzes, mult Teil, Begründung]
  const COMP = [
    ['Haus', 'Raum', '1', '1..*', 'Räume existieren nicht ohne das Haus – reißt man es ab, sind auch die Räume weg.'],
    ['Bank', 'Bankkonto', '1', '0..*', 'Mitschrift 01.12.: Ein Bankkonto ist exklusiver Teil genau einer Bank.'],
    ['Bestellung', 'Bestellposition', '1', '1..*', 'Eine Bestellposition ergibt ohne ihre Bestellung keinen Sinn.'],
    ['Rechnung', 'Rechnungsposition', '1', '1..*', 'Wird die Rechnung storniert und gelöscht, verschwinden ihre Positionen.'],
    ['Ordner', 'Datei', '1', '0..*', 'Löscht man den Ordner, werden die enthaltenen Dateien mitgelöscht.'],
    ['Dialog', 'Schaltfläche', '1', '1..*', 'Schließt man den Dialog, werden seine Schaltflächen zerstört.'],
    ['Mensch', 'Herz', '1', '1', 'Das Herz ist exklusiver Teil genau eines Menschen (Modellsicht ohne Transplantation).'],
    ['Universität', 'Fakultät', '1', '1..*', 'Eine Fakultät existiert nicht ohne ihre Universität.'],
    ['Firma', 'Abteilung', '1', '1..*', 'Wird die Firma aufgelöst, gibt es ihre Abteilungen nicht mehr.'],
    ['Schachbrett', 'Feld', '1', '64', 'Die 64 Felder gehören fest zu genau einem Brett.'],
    ['Tabellenblatt', 'Zelle', '1', '1..*', 'Zellen leben und sterben mit ihrem Tabellenblatt.'],
    ['Konto', 'Buchung', '1', '0..*', 'Eine Buchung gehört exklusiv zu genau einem Konto.'],
    ['Rezept', 'Zubereitungsschritt', '1', '1..*', 'Schritte eines Rezepts haben ohne das Rezept keine Bedeutung.'],
    ['Hotel', 'Hotelzimmer', '1', '1..*', 'Ein Hotelzimmer existiert nur als Teil seines Hotels.'],
    ['Kalender', 'Termin', '1', '0..*', 'Löscht man den Kalender, sind auch seine Termine gelöscht.'],
    ['EMail', 'Anhang', '1', '0..*', 'Ein Anhang wird mit der E-Mail gelöscht.'],
    ['Präsentation', 'Folie', '1', '1..*', 'Folien leben und sterben mit der Präsentation.'],
    ['UseCase', 'Szenarioschritt', '1', '1..*', 'Cockburn-Template: Die Schritte des Main Success Scenario gehören exklusiv zum Use Case.'],
    ['Projekt', 'Issue', '1', '0..*', 'GitLab: Wird ein Projekt gelöscht, werden auch seine Issues gelöscht.'],
    ['Repository', 'Commit', '1', '0..*', 'Commits gehören zu genau einem Repository und verschwinden mit ihm.'],
    ['Partie', 'Spielzug', '1', '0..*', 'Ein Spielzug ist nur innerhalb seiner Partie sinnvoll.'],
    ['Formular', 'Eingabefeld', '1', '1..*', 'Eingabefelder werden mit dem Formular erzeugt und zerstört.'],
    ['Auslesesitzung', 'Messwert', '1', '0..*', 'OBD2-Scanner: Live-Werte werden beim Beenden der Sitzung verworfen (DSGVO, keine Speicherung).'],
    ['Vertrag', 'Klausel', '1', '1..*', 'Eine Vertragsklausel existiert nicht ohne ihren Vertrag.'],
    ['Buch', 'Kapitel', '1', '1..*', 'Kapitel gehören exklusiv zu ihrem Buch. (Mitschrift: „Kapitel ◁— Unterpunkte“ ist Teil-Ganzes, keine Vererbung!)']
  ];
  n('Kapitel', 'n', 'Kapitel', 'Kapitel');

  // Generalisierungen: [Unterklasse, Oberklasse, Begründung]
  const GEN = [
    ['Student', 'Person', 'Ein Student ist eine Person.'], ['Professor', 'Person', 'Ein Professor ist eine Person.'],
    ['Mitarbeiter', 'Person', 'Ein Mitarbeiter ist eine Person.'], ['MasterStudent', 'Student', 'Vorlesungsbeispiel: Master’s Student ist ein Student (mit submitMastersThesis()).'],
    ['Vorlesung', 'Lehrveranstaltung', 'Vorlesungsbeispiel: Lecture ist eine Course (abstrakt).'], ['Seminar', 'Lehrveranstaltung', 'Vorlesungsbeispiel: Seminar ist eine Course (abstrakt).'],
    ['PKW', 'Fahrzeug', 'Ein PKW ist ein Fahrzeug.'], ['LKW', 'Fahrzeug', 'Ein LKW ist ein Fahrzeug.'], ['Motorrad', 'Fahrzeug', 'Ein Motorrad ist ein Fahrzeug.'],
    ['Girokonto', 'Konto', 'Ein Girokonto ist ein Konto.'], ['Sparkonto', 'Konto', 'Ein Sparkonto ist ein Konto.'],
    ['Hund', 'Tier', 'Ein Hund ist ein Tier.'], ['Katze', 'Tier', 'Eine Katze ist ein Tier.'],
    ['Kreis', 'Form', 'Ein Kreis ist eine (geometrische) Form.'], ['Rechteck', 'Form', 'Ein Rechteck ist eine Form.'],
    ['Elektroauto', 'PKW', 'Ein Elektroauto ist ein PKW.'], ['Lehrbuch', 'Buch', 'Ein Lehrbuch ist ein Buch.'],
    ['EBook', 'Medium', 'Ein E-Book ist ein Bibliotheksmedium.'], ['DVD', 'Medium', 'Eine DVD ist ein Medium.'], ['Buch', 'Medium', 'Ein Buch ist ein Medium.'],
    ['Kreditkartenzahlung', 'Zahlung', 'Eine Kreditkartenzahlung ist eine Zahlung.'], ['Barzahlung', 'Zahlung', 'Eine Barzahlung ist eine Zahlung.'],
    ['Admin', 'Benutzer', 'Ein Admin ist ein Benutzer mit mehr Rechten.'], ['Manager', 'Mitarbeiter', 'Ein Manager ist ein Mitarbeiter.'],
    ['Laptop', 'Computer', 'Ein Laptop ist ein Computer.'], ['Hobbyschrauber', 'Nutzer', 'System Vision: Hobbyschrauber und Fahrzeughalter sind Nutzer des OBD2-Scanners.']
  ];
  // Keine Vererbung (Distraktoren für „Passt Vererbung?“)
  const NOGEN = [
    ['Motor', 'Auto', 'Ein Motor ist kein Auto, sondern Teil eines Autos → Aggregation.'],
    ['Unterpunkt', 'Kapitel', 'Ein Unterpunkt ist kein Kapitel, sondern Teil davon → Komposition.'],
    ['Bestellung', 'Kunde', 'Eine Bestellung ist kein Kunde; der Kunde gibt sie auf → Assoziation.'],
    ['Raum', 'Haus', 'Ein Raum ist kein Haus, sondern Teil eines Hauses → Komposition.'],
    ['Seite', 'Buch', 'Eine Seite ist kein Buch → Teil-Ganzes-Beziehung.'],
    ['Reifen', 'Fahrrad', 'Ein Reifen ist kein Fahrrad → Aggregation.']
  ];

  // Interfaces: [Interface, Operation, [implementierende Klassen], Hinweis]
  const IFACE = [
    ['NamedObject', '+ getName(): String', ['Person', 'Course'], 'Vorlesungsbeispiel: Person und Course realisieren NamedObject.'],
    ['UserEventHandler', '+ handleUserEvent(e: Event)', ['ConcreteEventHandler'], 'Vorlesungsbeispiel aus „Class and Component Diagrams“.'],
    ['Comparable', '+ compareTo(o: Object): int', ['Student'], 'Studenten werden z. B. nach Matrikelnummer verglichen.'],
    ['Druckbar', '+ drucken()', ['Rechnung', 'Bericht'], 'Alles, was gedruckt werden kann, stellt drucken() bereit.'],
    ['Zahlungsart', '+ bezahlen(betrag: double): boolean', ['Kreditkarte', 'PayPal'], 'Der Shop programmiert gegen das Interface, nicht gegen PayPal.'],
    ['Speicherbar', '+ speichern(): void', ['Dokument', 'Profil'], 'Gemeinsamer Vertrag für alles Speicherbare.'],
    ['Runnable', '+ run(): void', ['Downloader'], 'Java: ein Thread führt run() aus.'],
    ['ObdLeser', '+ leseFehlercodes(): List<String>', ['ElmAdapter', 'Simulator'], 'OBD2-Scanner: Adapter und Testsimulator bieten dieselbe Leseschnittstelle (nur Lesen!).'],
    ['IContacts', '+ getContacts(): List<Contact>', ['Contacts'], 'Komponentendiagramm der Vorlesung: Contacts bietet IContacts an.'],
    ['ICalendar', '+ getTermine(): List<Termin>', ['CalendarService'], 'Komponentendiagramm der Vorlesung: ICalendar.'],
    ['IRender', '+ render(html: String)', ['Browser'], 'Komponentendiagramm der Vorlesung: der Browser bietet IRender an.'],
    ['Benachrichtigung', '+ senden(text: String)', ['EmailService', 'SmsService'], 'Austauschbare Benachrichtigungswege.'],
    ['Fahrbar', '+ fahren(): void', ['Auto', 'Fahrrad'], 'Auto und Fahrrad haben keine gemeinsame Oberklasse, aber eine gemeinsame Fähigkeit.'],
    ['Schwimmfaehig', '+ schwimmen(): void', ['Ente', 'Boot'], 'Ente und Boot sind nicht verwandt – trotzdem beide schwimmfähig.'],
    ['Messgeraet', '+ messen(): double', ['Thermometer'], 'Ein Messgerät-Vertrag.'],
    ['Exportierbar', '+ exportieren(format: String)', ['Tabelle'], 'Exportfunktion als Vertrag.'],
    ['Authentifizierung', '+ anmelden(user: String): boolean', ['LdapLogin'], 'Login-Verfahren austauschbar.'],
    ['Observer', '+ update(): void', ['Anzeige'], 'Observer-Muster: Beobachter implementieren update().'],
    ['KundeRepository', '+ findById(id: int): Kunde', ['JpaKundeRepository'], 'Program to an interface: der Service kennt nur das Repository-Interface.'],
    ['Logger', '+ log(msg: String)', ['ConsoleLogger', 'FileLogger'], 'Logger-Implementierungen sind austauschbar.']
  ];

  // Beispielklassen mit Sichtbarkeiten (statisch: _name_)
  const VISCLASSES = [
    { name: 'Course', attrs: ['- name: String', '- cp: Int = 6', '# count: Int'], ops: ['+ getName(): String', '~ setName(newName: String)'] },
    { name: 'Konto', attrs: ['- iban: String', '- saldo: double', '_+ zinssatz: double_'], ops: ['+ einzahlen(betrag: double)', '# berechneZinsen(): double', '- pruefeLimit(): boolean'] },
    { name: 'Student', attrs: ['- matrikelNr: int', '# name: String', '~ semester: int'], ops: ['+ enroll(c: Course)', '+ getBirthday(): Date'] },
    { name: 'Fahrzeug', attrs: ['- fin: String', '# kilometerstand: int'], ops: ['+ leseFehlercodes(): List', '- verbindeAdapter()', '~ resetCache()'] },
    { name: 'Bestellung', attrs: ['- nummer: int', '+ datum: Date', '_- zaehler: int_'], ops: ['+ summe(): double', '# validiere(): boolean'] },
    { name: 'Spiel', attrs: ['- punkte: int', '~ level: int'], ops: ['+ starte()', '- speichereStand()', '# naechsterZug()'] }
  ];

  const VIS = { '+': 'public', '-': 'private', '#': 'protected', '~': 'package' };
  const VISTXT = {
    public: 'überall sichtbar (jede Klasse)', private: 'nur innerhalb der eigenen Klasse',
    protected: 'in der Klasse und ihren Unterklassen', package: 'in allen Klassen desselben Pakets'
  };

  // Multiplizitäten-Lernmodul
  const MULTS = [
    {
      m: '0..1', title: 'Null oder eins', def: 'Am Ende darf höchstens ein Objekt hängen – es darf auch keins sein (optional).',
      expl: 'Die Untergrenze 0 macht die Beziehung optional, die Obergrenze 1 verbietet mehrere Partner. In Java: ein einfaches Attribut, das null sein darf.',
      ex: [['Person', 'Reisepass', '1', '0..1', 'Eine Person hat keinen oder einen Reisepass.'], ['Hausarzt', 'Patient', '0..1', '0..*', 'Ein Patient hat höchstens einen Hausarzt.']],
      counter: ['„Ein Kunde hat mehrere Adressen“ – das wäre 1..* oder 0..*, nicht 0..1.', '„Jede Bestellung hat garantiert eine Rechnung“ – Pflicht → 1, nicht 0..1.'],
      exam: ['0..1 ≠ 1: Die 0 bedeutet „darf fehlen“.', 'Lies die Zahl am FERNEN Ende: Sie gilt für jedes Objekt am nahen Ende.']
    },
    {
      m: '1..1', title: 'Genau eins (Kurzform: 1)', def: 'Jedes Objekt am nahen Ende ist mit genau einem Objekt am fernen Ende verbunden.',
      expl: '1..1 wird fast immer als 1 geschrieben. Es ist eine Pflichtbeziehung: nicht keins, nicht zwei.',
      ex: [['Kunde', 'Bestellung', '1', '0..*', 'Jede Bestellung gehört zu genau einem Kunden.'], ['Mensch', 'Herz', '1', '1', 'Ein Mensch hat genau ein Herz.']],
      counter: ['„Ein Konto kann zwei Inhaber haben“ – 1..2, nicht 1.', '„Ein Auto hat vielleicht einen Anhänger“ – 0..1.'],
      exam: ['1 und 1..1 sind identisch.', 'Bei Komposition steht am Ganzen meist 1 (oder 0..1) – ein Teil gehört nie zu mehreren Ganzen.']
    },
    {
      m: '0..*', title: 'Beliebig viele (Kurzform: *)', def: 'Null, eins oder beliebig viele Objekte – keine Einschränkung.',
      expl: '0..* = * ist laut Vorlesungsfolie auch der Default, wenn keine Multiplizität angegeben ist. In Java: eine Collection (List, Set).',
      ex: [['Kunde', 'Bestellung', '1', '0..*', 'Ein Kunde hat beliebig viele Bestellungen – auch keine.'], ['Bibliothek', 'Buch', '0..1', '0..*', 'Eine Bibliothek hat beliebig viele Bücher.']],
      counter: ['„Eine Bestellung enthält mindestens einen Artikel“ – 1..*, nicht 0..*.', '„Ein Schachspiel hat zwei Spieler“ – 2.'],
      exam: ['* und 0..* sind gleich.', 'Typischer Fehler: 0..* schreiben, obwohl der Text „mindestens ein“ sagt.']
    },
    {
      m: '1..*', title: 'Mindestens eins', def: 'Mindestens ein Objekt, nach oben offen.',
      expl: 'Pflichtbeziehung mit beliebig vielen Partnern. Typisch für Ganzes-Teil: ein Haus hat mindestens einen Raum.',
      ex: [['Haus', 'Raum', '1', '1..*', 'Ein Haus besteht aus mindestens einem Raum.'], ['Bestellung', 'Artikel', '0..*', '1..*', 'Eine Bestellung enthält mindestens einen Artikel.']],
      counter: ['„Ein Kunde muss noch nichts bestellt haben“ – 0..*.', '„Ein Kurs hat höchstens 15 Teilnehmende“ – 1..15.'],
      exam: ['Signalwörter: „mindestens ein“, „besteht aus“, „mehrere, aber nicht keine“.']
    },
    {
      m: '2..5', title: 'Zwei bis fünf', def: 'Mindestens zwei und höchstens fünf Objekte.',
      expl: 'Feste Unter- und Obergrenze. 1 und 6 sind verboten.',
      ex: [['Lerngruppe', 'Student', '0..*', '2..5', 'Eine Lerngruppe hat 2 bis 5 Studierende.']],
      counter: ['Eine Gruppe mit 1 Person verletzt 2..5.', 'Eine Gruppe mit 6 Personen verletzt 2..5.'],
      exam: ['Grenzen sind inklusive: 2 und 5 sind erlaubt.']
    },
    {
      m: '3..*', title: 'Mindestens drei', def: 'Drei oder mehr Objekte, nach oben offen.',
      expl: 'Untergrenze 3, keine Obergrenze.',
      ex: [['Raum', 'Wand', '1..2', '3..*', 'Vorlesung: Ein Raum hat mindestens drei Wände.'], ['Gremium', 'Mitglied', '0..*', '3..*', 'Ein Gremium braucht mindestens drei Mitglieder.']],
      counter: ['Ein Raum mit 2 Wänden ist nicht erlaubt.', '„3 bis 10“ wäre 3..10, nicht 3..*.'],
      exam: ['n..* immer als „mindestens n“ lesen.']
    },
    {
      m: '4..7', title: 'Vier bis sieben', def: 'Mindestens vier und höchstens sieben Objekte.',
      expl: 'Beispiel aus dem Praktikum: Ein Teamprojekt hat 4 bis 7 Studierende.',
      ex: [['Teamprojekt', 'Student', '1', '4..7', 'Ein Teamprojekt hat 4 bis 7 Studierende; jeder Student ist in genau einem Teamprojekt.']],
      counter: ['Ein Team mit 3 Personen ist zu klein.', 'Ein Team mit 8 Personen ist zu groß.'],
      exam: ['Prüfe Grenzen immer auf beiden Seiten: < 4 und > 7 sind Verstöße.']
    }
  ];

  // Vorlesungsfragen (Moodle SE02–SE04, bereinigt) + Ergänzungen zu Verhaltensdiagrammen
  // [Kategorie, Frage, [richtig, falsch, falsch, falsch], Erklärung]
  const LECTURE = [
    ['prozesse', 'Welche Phase gehört nicht zum vereinfachten Wasserfallmodell (Sommerville)?', ['Kontinuierliche Kundenbetreuung', 'Integration und System Testing', 'System- und Software-Design', 'Requirements Analysis'], 'Phasen: Requirements Analysis → System & SW Design → Implementation & Unit Testing → Integration & System Testing → Operation & Maintenance.'],
    ['prozesse', 'Was wird Extreme Programming (XP) zugeschrieben?', ['TDD und Information Radiators wurden mit XP populär', 'XP fokussiert auf umfangreiche Dokumentation', 'XP verzichtet auf Tests', 'XP etablierte das Wasserfallmodell'], 'Folie „The Legacy of XP“.'],
    ['prozesse', 'Was besagt das Agile Manifest zu Individuen und Interaktionen?', ['Sie werden über Prozesse und Werkzeuge gestellt', 'Prozesse und Werkzeuge werden darüber gestellt', 'Beide sind gleich wichtig', 'Sie sind weniger wichtig als strikte Prozesse'], 'Die rechte Seite hat auch Wert, die linke aber mehr.'],
    ['prozesse', 'Wann ist ein sequentielles Modell wie Wasserfall sinnvoll?', ['Bei wenigen Unbekannten und stabilen Anforderungen', 'Nur bei kleinen Projekten', 'Bei häufig wechselnden Anforderungen', 'Wenn kontinuierliches Kundenfeedback nötig ist'], 'Best Practice: „Use for projects with few unknowns“.'],
    ['prozesse', 'Wie tragen iterative Prozesse zur Risikominimierung bei?', ['Durch frühe Fehlererkennung und Überprüfung in jeder Iteration', 'Indem Risiken bis Projektende ignoriert werden', 'Durch vollständige Planung ohne Änderungen', 'Durch Fokus nur auf die Implementierung'], '„Risks can be addressed via iterations.“'],
    ['prozesse', 'Was ist der Hauptunterschied zwischen iterativ und inkrementell?', ['Iterativ = Wiederholung aller Aktivitäten, inkrementell = schrittweise Erweiterung', 'Inkrementell = Wiederholung, iterativ = linear', 'Iterativ gibt es nur im Wasserfallmodell', 'Beide Begriffe sind synonym'], 'Inkrementell: Kernprodukt + Features. Iterativ: RE, Design, Implementierung, QS, Deployment wiederholt.'],
    ['prozesse', 'Wer gilt als Urheber des Wasserfallmodells?', ['Winston Royce (1970)', 'Jeff Sutherland', 'Margaret Hamilton', 'Kent Beck'], 'Royce: „Managing the Development of Large Software Systems“, 1970.'],
    ['prozesse', 'Welche Nachteile von Scrum nennt Sommerville?', ['Braucht kontinuierliche Kundenbeteiligung, skaliert schlecht auf große Teams', 'Scrum eliminiert jede Planung', 'Scrum funktioniert nur in homogenen Teams', 'Scrum setzt auf umfangreiche Dokumentation'], 'Weitere: Probleme bei Vertragsverhandlungen, implizites Wissen fehlt in der Wartung, Regulierung braucht Doku.'],
    ['prozesse', 'Was stellt ein Burn-Down-Chart dar?', ['Verbleibende Arbeit im Verhältnis zur Zeit', 'Anzahl abgeschlossener Testfälle', 'Finanziellen Aufwand', 'Teamzusammensetzung'], 'Dient der Prognose des Fertigstellungszeitpunkts.'],
    ['prozesse', 'Was versteht man unter einem Softwareentwicklungsprozess?', ['Eine strukturierte Abfolge von Aktivitäten, die zu einem Softwareprodukt führt', 'Eine Sammlung zufälliger Aktivitäten', 'Nur die Programmierung', 'Ein rein administrativer Prozess'], 'Prozess = Rolle + Aktivität + Artefakt.'],
    ['prozesse', 'Welches Konzept unterstützt die Wahl des Prozesses anhand der Projektsituation?', ['Das Cynefin-Framework', 'Das Wasserfallmodell', 'Das Agile Manifest', 'Extreme Programming'], 'Cynefin ordnet Situationen (einfach, kompliziert, komplex, chaotisch) zu.'],
    ['prozesse', 'Welcher ist ein Vorteil von Scrum?', ['Das Produkt wird in überschaubare Inkremente unterteilt', 'Kein regelmäßiges Kundenfeedback', 'Nur eine große Lieferung', 'Kommunikation nur schriftlich'], 'Weitere Vorteile: instabile Anforderungen einbindbar, Transparenz, Vertrauen.'],
    ['prozesse', 'Was gehört nicht zu den 12 Prinzipien agiler Entwicklung?', ['Umfangreiche und detaillierte Dokumentation', 'Kontinuierliche Lieferung funktionierender Software', 'Reagieren auf Veränderungen', 'Kundenkollaboration'], 'Funktionierende Software > umfassende Dokumentation.'],
    ['prozesse', 'Welche Herausforderung haben agile Methoden in großen Organisationen?', ['Skalierung und fehlender direkter Kundenkontakt', 'Keine – agile Methoden sind universell', 'Zu einfache Teamstrukturen', 'Zu viel Dokumentation'], 'Folie „Challenges for Agile Approaches“.'],
    ['prozesse', 'Welches Merkmal kennzeichnet sequentielle Prozesse?', ['Jede Phase wird abgeschlossen, bevor die nächste beginnt', 'Phasen überlappen sich', 'Kontinuierliche Integration von Kundenfeedback', 'Phasen laufen parallel'], 'Wasserfall: „Phases do not overlap“, dokumentgetrieben.'],
    ['prozesse', 'Welches Modell erweitert Wasserfall um QS-Aktivitäten und parallele Teststufen?', ['V-Modell', 'Lean Development', 'Extreme Programming', 'Scrum'], 'V-Modell: Bundesverteidigungsministerium, seit 1992; V-Modell XT 2004.'],
    ['prozesse', 'Was bedeutet „Fail fast, fail often“?', ['Fehler früh erkennen und als Lernchance nutzen', 'Fehler ignorieren', 'Projekt beim ersten Fehler abbrechen', 'Fehler erst am Ende analysieren'], 'Best Practice Guidelines für agile Projekte.'],
    ['prozesse', 'Wozu dienen Retrospektiven?', ['Reflexion der vergangenen Arbeit zur kontinuierlichen Verbesserung', 'Berichte für das Management', 'Nur Planung der nächsten Phase', 'Strafen für Teammitglieder'], 'Agiles Prinzip: „At regular intervals, the team reflects …“.'],
    ['prozesse', 'Was ist Continuous Integration laut Vorlesung?', ['Neuer Code wird spätestens nach wenigen Stunden integriert; alle Tests müssen grün sein', 'Einmal pro Release wird integriert', 'Nur der Teamleiter darf integrieren', 'Integration ohne Tests'], 'Sonst werden die Änderungen zurückgewiesen.'],
    ['prozesse', 'Welche Rollen gibt es beim Pair Programming?', ['Driver und Navigator', 'Product Owner und Scrum Master', 'Tester und Entwickler', 'Kunde und Lieferant'], 'Driver tippt, Navigator denkt an die Gesamtrichtung; Rollen wechseln regelmäßig.'],
    ['prozesse', 'Was sind die vier XP-Werte laut Vorlesung?', ['Communication, Simplicity, Feedback, Courage', 'Planning, Coding, Testing, Release', 'Speed, Quality, Cost, Scope', 'Respect, Focus, Openness, Commitment'], 'Folie „XP Values“.'],
    ['re', 'Welche Funktion erfüllt die Definition of Done (DoD)?', ['Kriterien, die erfüllt sein müssen, damit eine Story als fertig gilt', 'Technische Architektur', 'Strategische Ziele', 'Grobe Dauerschätzung'], 'DoD-Listen sichern Qualität vor Abschluss einer Story.'],
    ['re', 'Wofür sind Akzeptanzkriterien wichtig?', ['Sie machen Anforderungen testbar und schaffen gemeinsames Verständnis', 'Interne Prozessdokumentation', 'Sie ersetzen das technische Design', 'Marketing'], 'Fehlen sie, leidet die Testbarkeit.'],
    ['re', 'Was umfasst Requirements Engineering primär?', ['Systematische, disziplinierte Spezifikation und Verwaltung von Anforderungen', 'Kundenwünsche ohne Analyse sammeln', 'Informelle Abstimmung', 'Nur technische Funktionen dokumentieren'], 'Ziele: alle relevanten Anforderungen kennen, Konsens, Dokumentation, Management.'],
    ['re', 'Was ist ein Problem einer zu umfangreichen User Story?', ['Sie muss in kleinere, handhabbare Stories aufgeteilt werden', 'Sie wirkt zu technisch', 'Sie erscheint unvollständig', 'Zu viele Akzeptanzkriterien'], 'INVEST: Small.'],
    ['re', 'Folge, wenn der Kundennutzen einer Story unklar ist?', ['Der Mehrwert bleibt unklar, die Priorisierung wird schwierig', 'Die Story wird automatisch zerlegt', 'Die Umsetzung wird leichter', 'Akzeptanzkriterien werden zu detailliert'], 'INVEST: Valuable.'],
    ['re', 'Welches Format wird für User Stories bevorzugt?', ['„Als [Rolle] möchte ich [Funktion], um [Nutzen]“', '„Das System soll …“', '„Die Architektur beinhaltet …“', '„Implementiere X mit Y“'], 'Beispiel Corona-Warn-App E01.02.'],
    ['re', 'Wofür steht INVEST?', ['Independent, Negotiable, Valuable, Estimable, Small, Testable', 'Iterative, New, Visible, Easy, Short, Tested', 'Integrated, Necessary, Verified, Exact, Stable, Timed', 'Important, Negotiated, Validated, Estimated, Specified, Traced'], 'Qualitätskriterien für User Stories.'],
    ['re', 'Welche Rolle spielt die Definition of Ready (DoR)?', ['Sie legt fest, wann eine Story bereit für die Aufnahme in einen Sprint ist', 'Checkliste zur Codeabnahme', 'Endgültiger Projektumfang', 'Nachträgliche Projektbewertung'], 'DoR = vor dem Sprint, DoD = am Ende.'],
    ['re', 'Wie wird ein Epic eingesetzt?', ['Als großes Arbeitspaket, das in mehrere User Stories zerlegt wird', 'Als technische Spezifikation', 'Als Akzeptanzkriterium', 'Als Testfall'], 'Customer Journey → Epics → User Stories.'],
    ['re', 'Wozu dienen Customer Journey Maps?', ['Sie zeigen Berührungspunkte und Schmerzpunkte des Kunden über den Nutzungszyklus', 'Sie definieren technische Schnittstellen', 'Sie optimieren interne Abläufe', 'Budgetüberwachung'], 'Beispiel: Customer Journey OBD2-Scanner (Idee → Installation → Anwendung → Beenden).'],
    ['re', 'Was zeigt an, dass eine Story nicht unabhängig ist?', ['Sie kann wegen externer Abhängigkeiten nicht eigenständig umgesetzt werden', 'Sie ist sehr kurz', 'Sie ist zu technisch', 'Sie hat viele Akzeptanzkriterien'], 'INVEST: Independent.'],
    ['re', 'Welches Dokument beschreibt das System aus Sicht des Auftraggebers (Was? Wofür?)', ['Lastenheft', 'Pflichtenheft', 'Testplan', 'Architekturdokument'], 'Pflichtenheft = Auftragnehmer, Wie? Womit?'],
    ['re', '„Die App muss in Swift geschrieben werden.“ Welche Anforderungsart?', ['Constraint (Randbedingung)', 'Funktionale Anforderung', 'Qualitätsanforderung', 'Projektanforderung'], 'Constraints schränken den Lösungsraum ein.'],
    ['re', '„Jede Codeänderung muss von einem Teammitglied reviewt werden.“ Welche Art?', ['Prozessanforderung', 'Projektanforderung', 'Constraint', 'Funktionale Anforderung'], 'Prozessanforderungen schreiben Aktivitäten der Entwicklungsorganisation vor.'],
    ['re', '„Die Entwicklungskosten dürfen 0,5 Mio. € nicht übersteigen.“ Welche Art?', ['Projektanforderung', 'Prozessanforderung', 'Qualitätsanforderung', 'Constraint'], 'Projektanforderungen: Termine, Budget.'],
    ['re', '„Zwischen Klick und nächstem Bildschirm vergehen < 0,1 s.“ Welche Art?', ['Qualitätsanforderung (Performance)', 'Funktionale Anforderung', 'Constraint', 'Prozessanforderung'], 'Qualitätsanforderungen nach ISO 25010.'],
    ['re', 'Was ist ein Stakeholder?', ['Person oder Organisation mit direktem oder indirektem Einfluss auf die Anforderungen', 'Nur der zahlende Kunde', 'Nur die Entwickler', 'Nur der Nutzer'], 'Auch Betroffene zählen. Der Nutzer ist immer Stakeholder.'],
    ['re', 'Stakeholder mit hoher Macht und hohem Interesse sollte man …', ['eng managen (manage closely)', 'nur beobachten (monitor)', 'nur informieren (keep informed)', 'zufriedenstellen (keep satisfied)'], 'Macht-Interesse-Matrix.'],
    ['re', 'Was bedeutet <<include>> im Use-Case-Diagramm?', ['Der inkludierte Use Case wird immer ausgeführt, wenn der Basis-UC läuft', 'Er wird nur unter Bedingungen ausgeführt', 'Er ersetzt den Basis-UC', 'Er ist ein Akteur'], '<<extend>> = vielleicht, <<include>> = immer.'],
    ['re', 'Was beschreibt die „Failed End Condition“ im Cockburn-Template?', ['Garantien, die im Fehlerfall gelten', 'Die Fehlerursache', 'Den Trigger', 'Die Erweiterungen'], 'Folie „Quality Criteria“: keine Fehlerbeschreibung, sondern Garantien.'],
    ['re', 'Wofür nutzt man Extensions im Cockburn-Template?', ['Um vom Hauptszenario abweichende Abläufe an einem Schritt zu beschreiben', 'Für Qualitätsanforderungen', 'Für die Akteure', 'Für den Trigger'], 'Format: „3a. Bedingung: Aktion“; Sub-Variations für Varianten desselben Schritts.'],
    ['re', 'Welche Prüfung fragt: „Können wir die Anforderung testen?“', ['Verifiability check', 'Validity check', 'Realism check', 'Consistency check'], 'Validierung: Validity, Consistency, Completeness, Realism, Verifiability.'],
    ['re', 'Was ist eine Schwäche von Beobachtungstechniken?', ['Zeitaufwendig, teuer und starker Fokus auf den Ist-Zustand', 'Sie decken kein implizites Wissen auf', 'Sie sind zu billig', 'Sie ignorieren Kultur'], 'Stärke: implizites Wissen und versteckte Probleme werden sichtbar.'],
    ['uml', 'Welche drei Merkmale hat ein Modell nach Stachowiak?', ['Abbildung, Verkürzung, Pragmatik', 'Syntax, Semantik, Pragmatik', 'Klasse, Objekt, Beziehung', 'Struktur, Verhalten, Interaktion'], 'Mapping, Reduction, Pragmatics (1973).'],
    ['uml', 'Wie viele Diagrammtypen kennt UML 2.5?', ['14', '7', '9', '21'], '7 Strukturdiagramme + 7 Verhaltensdiagramme.'],
    ['uml', 'Welches ist ein Strukturdiagramm?', ['Komponentendiagramm', 'Sequenzdiagramm', 'Aktivitätsdiagramm', 'Use-Case-Diagramm'], 'Struktur: Klassen, Komponenten, Objekt, Profil, Kompositionsstruktur, Verteilung, Paket.'],
    ['uml', 'Was unterscheidet synchrone von asynchronen Nachrichten?', ['Synchron wartet auf Antwort, asynchron nicht', 'Synchron ist optional', 'Kein Unterschied', 'Asynchron hat doppelte Linie'], 'Asynchron: offene Pfeilspitze.'],
    ['uml', 'Welche Regel gilt im Sequenzdiagramm?', ['Jede synchrone Nachricht hat genau ein eigenes Return', 'Abstand zwischen Nachrichten bedeutet Zeit', 'Zerstörte Objekte können wiederbelebt werden', 'Inaktive Objekte senden Nachrichten'], 'Folie „Rules for Sequence Diagrams“.'],
    ['uml', 'Was macht ein Fork-Knoten mit einem eingehenden Token?', ['Er erzeugt auf jedem ausgehenden Fluss ein Token', 'Er wählt einen Fluss per Guard', 'Er wartet auf alle Eingänge', 'Er verbraucht das Token'], 'Token-Semantik: Fork → alle Ausgänge.'],
    ['uml', 'Wann gibt ein Join-Knoten ein Token weiter?', ['Wenn auf allen eingehenden Flüssen ein Token angekommen ist', 'Sobald irgendein Token ankommt', 'Nie', 'Wenn der Guard wahr ist'], 'Merge dagegen reicht jedes eingehende Token weiter.'],
    ['uml', 'Was gilt für Guards an einer Verzweigung?', ['Sie sollen sich nicht überlappen und alle Fälle abdecken', 'Sie stehen an eingehenden Kanten', 'Sie dürfen sich überlappen', 'Es darf kein else geben'], 'Nur ausgehende Kanten von Branch-Knoten haben Guards.'],
    ['uml', 'Wie viele Swimlanes darf ein Aktivitätsdiagramm haben?', ['Keine oder mindestens zwei', 'Genau eine', 'Mindestens eine', 'Höchstens zwei'], 'Jede Aktivität gehört zu genau einer Swimlane.'],
    ['uml', 'Wann wird eine Ereignisfolge von einem Zustandsautomaten akzeptiert?', ['Wenn der Endzustand erreicht und die Folge leer ist', 'Wenn irgendein Zustand erreicht ist', 'Wenn die Folge leer ist', 'Wenn der Endzustand erreicht ist, egal was übrig bleibt'], 'Nicht akzeptiert: Folge leer ohne Ende, Ende mit Rest, kein passender Übergang.'],
    ['uml', 'Was bedeutet „workFinished [time >= 17:00] / openDrink()“?', ['Bei Ereignis workFinished und wahrem Guard wird openDrink() ausgeführt', 'openDrink() ist ein Zustand', 'time ist das Ereignis', 'openDrink() wird beim Betreten ausgeführt'], 'Mealy: Ausgabe am Übergang. Moore: entry/do/exit im Zustand.'],
    ['uml', 'Was ist ein „required interface“ im Komponentendiagramm?', ['Eine Schnittstelle, die die Komponente von anderen benötigt', 'Eine angebotene Schnittstelle', 'Eine Datenbank', 'Ein Port'], 'Jede required muss mit einer provided Interface verbunden sein.'],
    ['uml', 'Wozu dienen Ports in hierarchischen Komponentendiagrammen?', ['Explizite Fenster in eine gekapselte Komponente', 'Lebenszyklussteuerung', 'Datenstruktur', 'Dekoration'], 'Delegates verbinden Interfaces mit Ports.'],
    ['uml', 'Was bedeutet „Low Coupling, High Cohesion“?', ['Komponenten intern stark zusammengehörig, extern wenig abhängig', 'Maximale Abhängigkeiten', 'Globale Variablen', 'Weniger Funktionalität'], 'Grundlage langfristiger Wartbarkeit.'],
    ['uml', 'Was garantiert das Singleton-Pattern?', ['Genau eine Instanz mit globalem Zugriffspunkt', 'Automatische Vererbung', 'Isolation von Schnittstellen', 'Mehrere parallele Instanzen'], 'In Multithreading: Synchronisation nötig.'],
    ['uml', 'Was ist der Vorteil von Publish-Subscribe?', ['Entkopplung von Produzenten und Konsumenten über einen Broker', 'Direkte Verbindung aller Komponenten', 'Produzenten kennen alle Konsumenten', 'Feste Verbindungen'], 'Erhöht die Skalierbarkeit.'],
    ['uml', 'Welches Prinzip liegt der Schichtenarchitektur zugrunde?', ['Jede Schicht verbirgt Interna und bietet definierte Schnittstellen', 'Die Präsentation steuert alles direkt', 'Keine Trennung', 'Alle greifen auf alle Daten zu'], 'Layered Architecture.'],
    ['grundlagen', 'Wer prägte 1968 die Definition von Software Engineering auf der NATO-Konferenz?', ['F. L. Bauer', 'Winston Royce', 'Kent Beck', 'Grady Booch'], 'Konferenz in Garmisch-Partenkirchen.'],
    ['grundlagen', 'Was gehört laut Sommerville zu Software?', ['Programme plus Dokumentation, Bibliotheken, Support-Websites und Konfigurationsdaten', 'Nur der Quellcode', 'Nur ausführbare Dateien', 'Nur die Hardware'], 'Software ist mehr als Code.'],
    ['grundlagen', 'Was ist ein software-intensives (cyber-physisches) System?', ['Ein System, in dem Software Design, Bau und Evolution maßgeblich bestimmt', 'Ein reines Softwareprodukt', 'Ein Computer ohne Software', 'Ein Betriebssystem'], 'Mechanik + Elektronik + Software.']
  ];

  // Wissenslandkarte (Knoten + Kanten) für die interaktive Ansicht
  const MAP = {
    nodes: [
      { id: 'se', t: 'Software Engineering', g: 'grundlagen', x: 50, y: 8, d: 'Bauer 1968: ingenieurmäßige Prinzipien, um wirtschaftlich zuverlässige, effiziente Software zu erhalten. Software = Programme + Doku + Bibliotheken + Konfiguration.' },
      { id: 'proc', t: 'Prozesse', g: 'prozesse', x: 18, y: 26, d: 'Prozess = Rolle + Aktivität + Artefakt. Sequentiell (Wasserfall, V-Modell) vs. iterativ/inkrementell vs. agil.' },
      { id: 'wf', t: 'Wasserfall & V-Modell', g: 'prozesse', x: 6, y: 46, d: 'Royce 1970, dokumentgetrieben, keine Überlappung. V-Modell: 4 Teststufen, QS, seit 1992 (BMVg), XT 2004.' },
      { id: 'agile', t: 'Agil: Scrum & XP', g: 'prozesse', x: 26, y: 48, d: 'Manifest 2001 (4 Werte, 12 Prinzipien). Scrum: Inkremente, Retro. XP: TDD, CI, Pair Programming, Planning Poker, Burn-Down.' },
      { id: 're', t: 'Requirements Engineering', g: 're', x: 50, y: 30, d: 'Anforderung = Bedürfnis / Fähigkeit / dokumentierte Repräsentation. Lastenheft (Was?) vs. Pflichtenheft (Wie?).' },
      { id: 'types', t: 'Anforderungsarten', g: 're', x: 40, y: 50, d: 'Funktional · Qualität (ISO 25010) · Constraint · Prozess · Projekt.' },
      { id: 'uc', t: 'Use Cases & Cockburn', g: 're', x: 56, y: 56, d: 'Akteur, Use Case, Systemgrenze, include (immer) / extend (vielleicht). Cockburn: Goal, Trigger, Main Success Scenario, Extensions, Failed End Condition = Garantien.' },
      { id: 'us', t: 'User Stories', g: 're', x: 68, y: 46, d: '„Als … möchte ich …, um …“ + Akzeptanzkriterien. INVEST, DoR, DoD, Epic, Customer Journey.' },
      { id: 'uml', t: 'UML-Modellierung', g: 'uml', x: 80, y: 26, d: 'Stachowiak: Abbildung, Verkürzung, Pragmatik. 14 Diagrammtypen: 7 Struktur, 7 Verhalten.' },
      { id: 'cd', t: 'Klassendiagramm', g: 'uml', x: 76, y: 66, d: 'Klasse, Attribut, Operation, Sichtbarkeit (+ - # ~), Assoziation, Multiplizität, Aggregation, Komposition, Generalisierung, Interface.' },
      { id: 'mult', t: 'Multiplizitäten', g: 'uml', x: 64, y: 82, d: 'Zahl am fernen Ende = Anzahl Partner pro Objekt am nahen Ende. 0..1, 1, *, 1..*, n..m.' },
      { id: 'ak', t: 'Aggregation vs. Komposition', g: 'uml', x: 86, y: 84, d: 'Aggregation: Teil lebt unabhängig (leere Raute). Komposition: gleiche Lebensdauer, Teil exklusiv (gefüllte Raute).' },
      { id: 'beh', t: 'Verhaltensdiagramme', g: 'uml', x: 94, y: 48, d: 'Sequenz (Lebenslinie, sync/async), Aktivität (Token-Semantik), Zustand (Ereignisfolgen, Mealy/Moore).' },
      { id: 'arch', t: 'Architektur & Komponenten', g: 'uml', x: 92, y: 10, d: 'Komponentendiagramm (provided/required, Ports), Low Coupling/High Cohesion, Schichten, Publish-Subscribe, Patterns.' },
      { id: 'git', t: 'GitLab im Praktikum', g: 'werkzeug', x: 30, y: 84, d: 'clone, add, commit, push, fetch, pull, branch, checkout, merge, stash. Team Big Boys: Artefakte als Markdown im Repository.' },
      { id: 'obd', t: 'Projekt OBD2-Scanner', g: 'werkzeug', x: 46, y: 76, d: 'System Vision (Big Picture, Abstract, Kontext, Impact), Customer Journey, Cockburn-UC „Tool installieren & Adapter einstecken“. Read-only + DSGVO.' }
    ],
    edges: [['se', 'proc'], ['se', 're'], ['se', 'uml'], ['proc', 'wf'], ['proc', 'agile'], ['re', 'types'], ['re', 'uc'], ['re', 'us'], ['agile', 'us'], ['uml', 'cd'], ['uml', 'beh'], ['uml', 'arch'], ['cd', 'mult'], ['cd', 'ak'], ['uc', 'uml'], ['agile', 'git'], ['obd', 'uc'], ['obd', 'us'], ['obd', 'git'], ['wf', 're']]
  };

  window.DATA = { N, ASSOC, AGG, COMP, GEN, NOGEN, IFACE, VISCLASSES, VIS, VISTXT, MULTS, LECTURE, MAP };
})();
