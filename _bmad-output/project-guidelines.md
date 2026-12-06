# Project Guidelines & Kickoff Decisions — Interactive Chart Advisor

> **Stand:** 2026-12-06  
> **Ursprung:** Gemeinsamer Kickoff-Roundtable (Mary, John, Sofia, Sally, Winston, Amelia, Smithy) auf Basis von [product.md](../product.md).  
> **Zweck:** Verbindliche Grundlage und Leitplanke für alle weiteren Spezifikationen, UX-Entwürfe, Architektur-Entscheidungen und Tickets.

---

## 1. Mission & Zielgruppe

- **Mission:** Ein kostenloses, offline-fähiges Community-Werkzeug zum **Lernen und Entscheiden** bei der Diagrammwahl — als **bessere, lebendige und ehrliche Alternative zu [datavizcatalogue.com](https://datavizcatalogue.com/)**.
- **Kein Profit-Druck:** Fokus auf Qualität, Verständlichkeit und echten Nutzen statt künstlicher Monetarisierungs- oder Wachstums-Metriken.
- **Primäre Zielgruppe:**
  - **UI/UX-Designer** mit wenig Erfahrung in Datenvisualisierung
  - **Solo-Entwickler**, die nicht genau wissen, welche Diagramme passen und welche Alternativen es überhaupt gibt
  - **Product Owner (POs)**, die fundierte Visualisierungs-Entscheidungen treffen und kommunizieren wollen
- **Leitprinzipien:**
  - **Privacy- & Offline-First:** Alles läuft 100 % clientseitig im Browser; Daten verlassen niemals den Rechner.
  - **Ehrliche Kritik statt „Alles geht“:** Diagramme werden bei schlechter Passung aktiv abgewertet und mit klaren, praxisnahen Warnungen versehen.
  - **Verständliche Sprache statt Statistik-Jargon:** Filter und Erklärungen nutzen Alltagssprache (*„Wie viele Kategorien?“*, *„Gibt es negative Werte?“*) statt Fachbegriffe wie *Kardinalität* oder *Schiefe*.

---

## 2. UX & Produkt-Grundsatz: Eine einzige Seite (kein Modus-Split)

Die ursprünglich drei getrennten Modi (*Decision Engine*, *Daten-Profiler*, *Kompendium*) werden **nicht** in separate App-Bereiche oder Tabs aufgeteilt, sondern zu **einer zusammenhängenden User Journey auf einer Seite** verschmolzen:

1. **Gallery-First Einstieg:** Direkt beim Öffnen erscheint eine visuell polierte Galerie der Chart-Typen (leichte, gestochen scharfe SVG-Vorschauen auf den Karten für optimale Scroll-Performance).
2. **Entscheidungs-Leiste oben:** Intuitive Ziel-Chips (*Vergleichen*, *Verlauf über Zeit*, *Anteil am Ganzen*, *Verteilung*, *Zusammenhang*, …) plus wenige greifbare Rahmenbedingungen.
3. **Live-Neubewertung statt hartem Ausblenden:** Beim Filtern verschwinden Charts nicht spurlos, sondern sortieren und markieren sich live in:
   - **Empfohlen**
   - **Bedingt geeignet**
   - **Kippt hier / Nicht empfohlen** — jeweils mit einer ehrlichen Einzeiler-Begründung direkt auf der Karte.
4. **Detail-Inspector (Slide-Over / Split-View):** Klick auf eine Karte öffnet die voll interaktive ECharts-Vorschau, Anatomie, Dos & Don'ts sowie direkte Links zu besseren Alternativen. In Phase 3 dockt hier nahtlos der eigene CSV/JSON-Upload an — ohne Modus-Wechsel.

---

## 3. Bewusste Nicht-Ziele & Streichungen

- **Kein Code-Export / kein JSON-Spec-Export:** Komplett gestrichen (für UI/UX-Designer und POs ohnehin irrelevant; vermeidet unnötige Zwänge bei der Wahl der Chart-Library).
- **Kein Backend, keine Nutzerkonten, keine Cloud-Datenspeicherung.**
- **Kein BI-Dashboard-Builder** mit Multi-Widget-Layouts.
- **Keine 3D-Charts** ohne echte dritte Datendimension.
- **Kein Marketing-/SEO-/Landingpage-Ballast in Phase 1** (Phase 1 bleibt rein intern).

---

## 4. Tech-Stack & Architektur-Leitplanken

- **Frontend-Fundament:** **Vite + React + TypeScript**
- **Styling:** **Tailwind CSS** + eigene Design-Tokens (saubere, ruhige Design-Sprache ab Tag 1, auch wenn Phase 1 intern bleibt)
- **Testing:** **Vitest** (insbesondere für 100 % browserfreie Unit-Tests der Regel-/Scoring-Engine und später der Profiling-Logik)
- **Chart-Rendering:** **Apache ECharts**
  - **Zwingend modular** über `echarts/core` mit Tree-Shaking (kein Voll-Import).
  - **Eigenes Custom Theme** ab Tag 1 (weg vom Standard-Enterprise-Look hin zu einer modernen, designer-tauglichen Optik; inkl. Barrierefreiheit / `aria`-Modul).
  - **Gekapselte React-Wrapper-Komponente** mit sauberem `ResizeObserver` und `dispose()` gegen Memory-Leaks.
  - **Galerie-Performance:** In der Karten-Übersicht keine 15 parallelen Live-ECharts-Instanzen, sondern leichte SVG-Vorschauen; volles interaktives ECharts im Detail-Inspector.
- **Strikte Domänentrennung (Architektur-Pflicht):**
  - Die **Chart-Wissensbasis** (Metadaten, Regeln, Gewichtungen, Warnungen, Dos & Don'ts) ist rein deklaratives TypeScript/JSON und kennt **kein ECharts**.
  - **Einheitliches Tabellen-Schema ab Phase 1:** Auch feste Beispieldatensätze werden über ein simples, einheitliches Tabellen-Format mit Spalten-Rollen an die Charts übergeben (keine hart verdrahteten ECharts-Datenarrays). Dadurch docken Phase 2 (Direktvergleich am selben Datensatz) und Phase 3 (CSV/JSON-Upload) ohne Umbau der Charts an.

---

## 5. Phasen-Plan (Echter MVP-Ansatz)

### Phase 1 — Interner Grundstein (kein öffentlicher Release)
- **Umsetzungsstart (Thin Vertical Slice):** Erst Fundament (Regel-Engine, Tabellen-Schema, eigenes ECharts-Theme, einseitige Galerie + Detail-Inspector) mit **3 maximal unterschiedlichen Charts** (z. B. *Balken, Linie, Donut*) sauber durchbauen und testen.
- Danach Ausbau auf **8–10 Kern-Charts** (Balken, Linie, Fläche, Gestapelter Balken, Donut, Scatterplot, Histogramm, Box-Plot, Heatmap, Treemap).
- Entscheidungs-Filter mit transparentem Scoring (*Empfohlen / Bedingt / Kippt hier*) und ehrlichen Begründungen.
- Detail-Inspector mit einer polierten, interaktiven ECharts-Vorschau, Dos & Don'ts und direkten Links zu besseren Alternativen.

### Phase 2 — Der Aha-Vergleich (Erster öffentlicher Community-Release)
- **„Schlecht vs. Gut“-Direktvergleich** am selben kuratierten Beispieldatensatz (inkl. ECharts `universalTransition` Morphing zwischen Chart-Varianten).
- Erste interaktive Datenschalter in der Vorschau (z. B. Top-N-Gruppierung, Sortierung, Log-Skala).
- Dieses Feature bildet das zentrale Alleinstellungsmerkmal gegenüber statischen Katalogen.

### Phase 3 — Eigene Daten (Data-First Profiler)
- Clientseitiger **CSV/JSON-Upload** (inkl. sauberer Behandlung lokaler Formate wie Semikolon-Trenner, deutsche Dezimalkommas `1.234,50`, Datumsformate) direkt im bestehenden Detail-Inspector.
- Automatische Spalten-Analyse (Typ, Kardinalität, Nullwerte, Verteilung/Ausreißer, Zeitlücken) + Mapping-UI.
- Automatische **„Aha-Checks“** und Top-3-Empfehlungen auf Basis des realen Datensets.

### Phase 4 — Breite & Feinschliff
- Weitere spezialisierte Diagramme (Sankey, Alluvial, Lollipop, Slope-Chart, ggf. Violin-Plot via ECharts Custom Series).
- Teilbare URL-States für Filter-Konfigurationen.

---

## 6. Noch offene Entscheidungen vor dem ersten Code

1. **Visuelle Richtung (mit Sally / UX):** Eher redaktionell-hell (Magazin/Referenzwerk) oder technisches Studio-UI mit Dark-Mode-Option? (Festlegung von Farbpalette, Typografie und ECharts Custom Theme).
2. **Konkrete Regeln für das Scoring:** Testbare Schwellenwerte und Ausnahmen pro Chart-Typ (z. B. ab wann genau ein Donut „Bedingt“ vs. „Nicht empfohlen“ ist).
