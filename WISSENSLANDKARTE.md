# Wissenslandkarte Software Engineering (WS 26/27, Prof. Femmer / Weiß)

Quellen: Vorlesung 01–04 (= Combined.pdf, 223 Folien), Moodle-Quizze SE02/SE03/SE04 (je 3 Versuche = Übungen Merged.pdf),
eigene Mitschriften (Adobe Scan, 10.11./24.11./01.12.2026), Team-Artefakte „OBD2-Scanner – Team Big Boys“
(System Vision, Cockburn-Template, Customer Journey).

> Hinweis: Das Fach hat **keine Rechenformeln** im klassischen Sinn. Die „Formeln“ sind hier Notationsregeln
> (Multiplizitäten `min..max`, Token-Regeln im Aktivitätsdiagramm, Akzeptanz von Ereignisfolgen im Zustandsautomaten,
> Satzschablonen für User Stories). Sie stehen unten jeweils als **Regel**.

---

## 0. Gesamtbild – wie die Themen zusammenhängen

```
                 ┌──────────── V-Modell (verified by) ────────────┐
Requirements ──► System-  ──► Architektur ──► Software- ──► Implemen-
Elicitation      Modeling      Design          Design        tierung
   (Kap. 3)      (Kap. 4)     (Komponenten-)  (Klassen-,       │
      │             │          diagramm)       Sequenzdiagr.)   ▼
      ▼             ▼                                       Unit-/Integrations-/
 Use Cases,     UML-Diagramme  ◄──── Aktivitäts-/Zustands-    System-/Abnahmetest
 User Stories   (14 Typen)          diagramme (Verhalten)
      ▲
      └── Prozess (Kap. 2) bestimmt, WIE oft dieser Zyklus durchlaufen wird:
          Wasserfall/V-Modell (einmal, sequentiell) vs. Agil/Scrum/XP (iterativ, inkrementell)
Werkzeug im Praktikum: GitLab (Source Code Management + Issues) → git clone/commit/push/pull/merge
```

---

## 1. Grundlagen (Vorlesung 01)

| Begriff | Definition (Klausurformulierung) |
|---|---|
| Software | Ein oder mehrere Programme **plus** Dokumentation, Bibliotheken, Support-Websites und Konfigurationsdaten, die nötig sind, um sie nutzbar zu machen (Sommerville). |
| Softwareprodukt | Software, die an einen Kunden verkauft werden kann. |
| Professionelle Software | Für andere als den Entwickler gedacht, meist im Team entwickelt. |
| Software-intensives System / Cyber-Physical System | System (Mechanik, Elektronik, Software), bei dem Software Design, Bau, Einsatz und Evolution maßgeblich bestimmt. |
| Software Engineering | „The establishment and use of sound engineering principles in order to obtain economically software that is reliable and runs on real machines efficiently.“ – F. L. Bauer, NATO-Konferenz 1968 (Garmisch-Partenkirchen). |

- Fehlschläge: Mars Climate Orbiter (1999, Einheitenfehler), Apple #gotofail (2014). Ursachen: schlechte Anforderungen, Architektur, Codequalität, Tests → Verlust von Geld, Zeit, Leben.
- Margaret Hamilton: Bordsoftware Apollo, machte den Begriff „Software Engineering“ populär.
- Lebenszyklus (Vorlesungsgliederung): Requirements Elicitation → System Modeling → Architecture Design → Software Design → Implementation → Unit / Integration / System / Acceptance Testing.

## 2. Prozesse (Vorlesung 02, Quiz SE02)

**Regel:** Prozess = Wer (Rolle) + tut was (Aktivität) + erzeugt welches Artefakt. Plan = Prozess + Zeit + Geld.

| Thema | Kernaussagen | Klausurfalle |
|---|---|---|
| Wasserfall (Royce 1970) | Dokumentgetrieben, Phasen überlappen nicht, 5–7 Phasen; Sommerville: Requirements Analysis → System & SW Design → Implementation & Unit Testing → Integration & System Testing → Operation & Maintenance | „Kontinuierliche Kundenbetreuung“ ist **keine** Phase. Sinnvoll bei wenigen Unbekannten / stabilen Anforderungen. |
| V-Modell | Bundesverteidigungsministerium, Pflicht seit 1992; erweitert Wasserfall um QS, Konfigurations-, Projektmanagement; 4 Teststufen; V-Modell 97, V-Modell XT (2004, „extreme tailoring“) | Jede linke Phase ist Testbasis für die rechte Teststufe. |
| Sequentiell | „Thinking before coding“, oft zu starr | |
| Inkrementell | Kernprodukt bauen und um Features erweitern | **Iterativ = Wiederholung aller Aktivitäten; inkrementell = schrittweise Erweiterung.** |
| Iterativ | Alle Aktivitäten (RE, Design, Impl., QS, Deployment) wiederholt durchlaufen → frühe Fehlererkennung, Risikoreduktion | |
| Risiken | Projekt- (Verzug, Budget), System- (Safety/Security, Usability), Engineering-Risiken (Technologie, Test, Performance); Cone of Uncertainty | |
| Historie | 1930er Shewhart PDSA → 1970 Royce → 1995 Scrum (Sutherland/Schwaber) → 1999 XP (Kent Beck) → 2001 Agiles Manifest (17 Entwickler) | |
| Agiles Manifest | Individuen & Interaktionen > Prozesse & Werkzeuge; funktionierende Software > umfassende Dokumentation; Zusammenarbeit mit Kunden > Vertragsverhandlung; Reagieren auf Veränderung > Befolgen eines Plans | Rechte Seite hat **auch** Wert, linke **mehr**. „Umfangreiche Dokumentation“ ist kein Prinzip. |
| 12 Prinzipien | Gruppen: Working Software, Responding to Change, Individuals & Interactions, Customer Collaboration | |
| Scrum | Rollen, Artefakte, Meetings; Vorteile: handhabbare Inkremente, instabile Anforderungen einbindbar, Transparenz, Vertrauen; Nachteile: skaliert nicht (→ SAFe), braucht kontinuierlichen Kundeninput, Probleme bei Vertragsverhandlung, implizites Wissen fehlt in Wartung, Regulierung | Retrospektive = Reflexion zur Verbesserung. |
| XP | Eher Sammlung von Praktiken; Werte: Communication, Simplicity, Feedback, Courage; populär gemacht: TDD, Information Radiators | |
| Agile Praktiken | Short Development Cycle, Small Releases, Continuous Integration (Integration spätestens nach Stunden, alle Tests grün), TDD (Coding + Testing + Refactoring), On-site Customer, Planning Poker, Pair Programming (Driver/Navigator), 40-Stunden-Woche, Cross-funktionale Teams, Collective Ownership, Information Radiators (Kanban), Open Workspace | |
| Metriken | Burn-Down-Chart: verbleibende Arbeit vs. Zeit → Prognose Fertigstellung; Goodhart's Law | |
| Prozesswahl | Cynefin-Framework | |

## 3. Requirements Engineering (Vorlesung 03, Quiz SE03)

**Anforderung (IREB/Glinz):** 1. Bedürfnis eines Stakeholders, 2. Fähigkeit/Eigenschaft, die ein System haben soll, 3. dokumentierte Repräsentation davon.

| Ebene | Dokument | Fragen |
|---|---|---|
| User-/Stakeholder-Anforderung | **Lastenheft** (Auftraggeber) | Was? Wofür? |
| System-/Software-Anforderung | **Pflichtenheft** (Auftragnehmer) | Wie? Womit? |

**Anforderungsarten** (Mitschrift 10.11.): Functional (FR) · Quality (QR, ISO 25010; „nicht-funktional“) · Constraint („muss in Java geschrieben werden“) · Process („Code changes must be reviewed“) · Project („Kosten < 0,5 Mio.“, Releasedatum).

**RE-Ziele:** alle relevanten Anforderungen kennen · Konsens · angemessen dokumentieren · systematisch managen.

**Quellen** (Mitschrift): Stakeholder · Dokumente (Gesetze, Normen, Altspezifikationen) · andere Systeme (Vorgänger, Wettbewerber).
Stakeholder = Person/Organisation mit direktem oder indirektem Einfluss (auch Betroffene). Der Nutzer ist **immer** Stakeholder.
Macht-Interesse-Matrix: hohe Macht+hohes Interesse = manage closely; hohe Macht+niedriges Interesse = keep satisfied; niedrige Macht+hohes Interesse = keep informed; beides niedrig = monitor.

**System Vision** (Mitschrift): Was = Big Picture, Abstract, Rich Context, Focus on Impact; Wie = Problem, Lösung (Kernidee), Wert.

**Erhebung:** Interview (offen / strukturiert / semi-strukturiert; geschlossene/offene Fragen; Fehlerquellen: Suggestiv-, hypothetische Fragen), Beobachtung (Feldbeobachtung, Apprenticing). Ca. 35 % der Anforderungen entsprechen direkt den Kundenideen.

**Dokumentation:** natürliche Sprache (shall = verpflichtend, should = wünschenswert, Aktiv, ein Satz = eine Aussage), strukturierte Vorlagen, Modelle.

**Use-Case-Diagramm:** Subjekt (Systemgrenze), Akteur, Use Case (Verb + Nomen), Assoziation.
- `<<include>>`: Basis-UC → inkludierter UC, wird **immer** ausgeführt.
- `<<extend>>`: Erweiterungs-UC → Basis-UC, wird **vielleicht** ausgeführt. (Pfeilrichtung beachten!)

**Cockburn-Template:** Name (Ziel als aktive Verbphrase), Goal, Actors, Preconditions, Success End Condition, Failed End Condition (= Garantien im Fehlerfall, nicht Fehlerbeschreibung!), Trigger, Main Success Scenario, Extensions (`3a …`), Sub-Variations, Related Information (Qualitätsanforderungen).
Eigene Beispiele: „Geld abheben“ (Mitschrift 24.11.), „Tool installieren & Adapter einstecken“ (OBD2, Team Big Boys).

**Agiles RE:** Customer Journey → Epic (großes Arbeitspaket) → User Story „Als [Rolle] möchte ich [Funktion], um [Nutzen]“ + Akzeptanzkriterien (machen testbar).
INVEST = Independent, Negotiable, Valuable, Estimable, Small, Testable. DoR = Story bereit für Sprint; DoD = Kriterien für „fertig“.
Typische Story-Defekte (Quiz): zu groß, kein Nutzen, keine Akzeptanzkriterien, zu technisch, Jargon, mehrdeutig, abhängig, widersprüchlich, zu starr.

**Validierung:** Validity, Consistency, Completeness, Realism, Verifiability; Techniken: Reviews, Sample Development, Exploratory. Je später ein Fehler entdeckt, desto teurer.

## 4. Modellierung mit UML (Vorlesung 04, Quiz SE04, Mitschrift 01.12.)

**Modell (Stachowiak 1973):** Abbildung (Mapping) · Verkürzung (Reduction) · Pragmatik (Zweck).
**UML:** Booch, Jacobson, Rumbaugh; 14 Diagrammtypen = 7 Struktur (Klassen, Komponenten, Objekt, Profil, Kompositionsstruktur, Verteilung, Paket) + 7 Verhalten (Use Case, Aktivität, Zustand + Interaktion: Sequenz, Kommunikation, Interaktionsübersicht, Timing).

### 4.1 Klassendiagramm
- Klasse: Name / Attribute / Operationen. Sichtbarkeit: `+` public, `-` private, `#` protected, `~` package. Statisch = unterstrichen. Abstrakt = *kursiv* oder `{abstract}`.
- Regeln: Klassen-/Attributnamen = Nomen; Operationen = Verben; camelCase, Attribute/Operationen klein; keine Zyklen in Vererbung; abstrakte Operationen nur in abstrakten Klassen; Interfaces ohne private Member; **jede Klasse ist Teil höchstens einer Komposition**.

| Beziehung | Bedeutung (Mitschrift) | Notation | Beispiel |
|---|---|---|---|
| Assoziation | „kennt“ | Linie | Vogel — Futter |
| Aggregation | „ist Teil von“ (Teile können allein existieren) | leere Raute am Ganzen | Bibliothek ◇— Buch |
| Komposition | „exklusives Teil von“ (gleiche Lebensdauer) | gefüllte Raute am Ganzen | Bank ◆— Bankkonto, Gebäude ◆— Raum |
| Generalisierung | „ist ein“ | Linie + leeres Dreieck an der Oberklasse | Student —▷ Person |
| Realisierung | „implementiert“ | gestrichelt + leeres Dreieck am Interface | Person ┄▷ «interface» NamedObject |

**Multiplizitäts-Regel:** Die Zahl am **fernen Ende** sagt, mit wie vielen Objekten dieser fernen Klasse **ein** Objekt der nahen Klasse verbunden ist.
`0..1` höchstens eins · `1` (=1..1) genau eins · `*` (=0..*) beliebig viele · `1..*` mindestens eins · `2..5` zwei bis fünf · `n..*` mindestens n. Default ohne Angabe: `*` (laut Folie).
Komposition: Multiplizität am Ganzen ist `1` oder `0..1`.

### 4.2 Komponentendiagramm
Komponente = austauschbarer Teil, realisiert Interfaces. Provided Interface (Lolli, angeboten) / Required Interface (Socket, benötigt). Jede required muss mit einer provided verbunden sein. Ports + Delegates bei Verschachtelung. Nutzt man v. a. für die Entwicklungssicht.

### 4.3 Sequenzdiagramm
Vertikal = Zeit, horizontal = Rollen/Lebenslinien. Synchrone Nachricht (gefüllte Spitze, Antwort/Return gestrichelt), asynchrone (offene Spitze, kein Warten). Regeln: jede synchrone Nachricht hat genau ein Return; nur aktive Objekte senden; zerstörtes Objekt bleibt tot; Abstand ≠ Zeit.

### 4.4 Aktivitätsdiagramm
Start (gefüllter Kreis) → Aktionen (abgerundet) → Ende (Bullseye). Verzweigung/Zusammenführung (Raute, Guards `[ ]`, `else`), Gabelung/Vereinigung (Balken, parallel), Swimlanes (0 oder ≥2).
**Token-Regeln:** Start erzeugt 1 Token · Aktion: 1 rein → 1 raus · Branch: 1 Token auf den wahren Guard · Merge: jedes eingehende Token wird weitergereicht · Fork: Token auf **alle** Ausgänge · Join: wartet auf Token an **allen** Eingängen · Ende verbraucht alle.

### 4.5 Zustandsdiagramm
Zustand, Ereignis, Transition `ereignis [guard] / aktion` (Mealy), `entry/ do/ exit/` im Zustand (Moore). Zusammengesetzte Zustände mit eigenem Startzustand.
**Akzeptanz-Regel:** Folge akzeptiert ⇔ Endzustand erreicht **und** Folge leer. Nicht akzeptiert, wenn (1) Folge leer, Ende nicht erreicht; (2) Ende erreicht, Folge nicht leer; (3) kein passender Übergang.

### 4.6 Architektur (Quiz SE04)
Low Coupling / High Cohesion · Schichtenarchitektur (Schicht verbirgt Interna) · Publish-Subscribe (Entkopplung über Broker) · Design Patterns (bewährte Lösungen) · Singleton (genau eine Instanz, Thread-Sicherheit) · Composition over Inheritance · Program to an interface.

## 5. Werkzeuge: GitLab / Git (Praktikum)
Arbeitsverzeichnis → `git add` → Staging Area → `git commit` → lokales Repository → `git push` → GitLab (Remote).
`clone` (Kopie anlegen) · `fetch` (Remote-Stand holen, nichts mergen) · `pull` = fetch + merge · `branch` · `checkout`/`switch` · `merge` · `stash` / `stash pop`.
Team Big Boys: Artefakte (System Vision, Cockburn-Template) liegen als Markdown in eigenen Branches im GitLab-Projekt.

## 6. Klausur-Prioritäten (aus Quizhäufigkeit + Lernzielen)
1. UML-Klassendiagramm: Multiplizitäten lesen, Aggregation vs. Komposition, Vererbung, Interfaces, Sichtbarkeit, Java-Übersetzung.
2. Verhaltensdiagramme: Token-Semantik, Akzeptanz von Ereignisfolgen, Sequenzdiagramm-Regeln.
3. User Stories (Format, INVEST, Akzeptanzkriterien, DoR/DoD, Defekte), Use Cases (include/extend, Cockburn).
4. Anforderungsarten + Lastenheft/Pflichtenheft + Stakeholder.
5. Prozesse: Wasserfall/V-Modell, iterativ vs. inkrementell, Agiles Manifest, Scrum-Vor-/Nachteile, XP-Praktiken.

## 7. Korrekturhinweise zu den eigenen Mitschriften
- Mitschrift 01.12., Vererbung „Kapitel ◁— Unterpunkte“: Ein Unterpunkt **ist kein** Kapitel, sondern **Teil** eines Kapitels → Aggregation/Komposition. Besseres Vererbungsbeispiel: Lehrbuch —▷ Buch.
- Mitschrift 01.12., Bibliotheksbeispiel ②: Komposition Bibliothek ◆— Bibliotheksnutzer mit `1..*` auf der Bibliotheksseite verletzt die Regel „Teil höchstens einer Komposition“. Ein Nutzer existiert unabhängig → Assoziation (oder Aggregation).
- ③: Buch `0..10` — `0..1` Nutzer: Ein Nutzer leiht 0 bis 10 Bücher, ein Buch ist von höchstens einem Nutzer ausgeliehen.
