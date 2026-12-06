# Product Specification: Interactive Chart Advisor & Data Profiler

## 1. Vision & Problem Statement
Bestehende Chart-Ratgeber (*Visual Vocabulary*, *Data to Viz*, *Data Visualisation Catalogue*) sind wertvolle Nachschlagewerke, bleiben aber überwiegend statisch. In der Praxis scheitert die Diagrammwahl oft nicht am fehlenden Wissen über Chart-Typen, sondern an Unsicherheit bei der passenden Auswahl, fehlendem Überblick über Alternativen oder konkreten Eigenschaften des Datensets (viele Kategorien, Ausreißer, negative Werte, Zeitlücken).

**Ziel:** Eine schlanke, lokal im Browser laufende Open-Source-Web-App als **bessere, lebendige und ehrliche Alternative zum [Data Visualisation Catalogue](https://datavizcatalogue.com/)**. Das Tool verbindet eine interaktive Chart-Galerie mit einer **geführten Entscheidungs-Leiste** und (in Phase 3) einem **automatischen Daten-Profiler**. Es empfiehlt nicht nur passende Diagramme, sondern begründet transparent in verständlicher Sprache, *warum* bestimmte Charts passen – und warnt aktiv vor typischen Visualisierungsfallen.

## 2. Zielgruppe & Leitprinzipien
* **Primäre Zielgruppe:**
  * **UI/UX-Designer** mit wenig Erfahrung in Datenvisualisierung
  * **Solo-Entwickler**, die schnell herausfinden wollen, welche Diagramme passen und welche Alternativen es gibt
  * **Product Owner (POs)**, die fundierte Visualisierungs-Entscheidungen treffen und im Team begründen wollen
* **Community-Fokus ohne Profit-Druck:** Kostenloses Lern- und Entscheidungswerkzeug für die Community; Qualität und Klarheit gehen vor schnellem Launch.
* **Offline-First & Privacy:** Alle Analysen laufen vollständig clientseitig im Browser. Sensible CSV- oder JSON-Dateien verlassen niemals den Rechner.
* **Ehrliche Kritik statt „Alles geht“:** Charts werden nicht nur empfohlen, sondern bei schlechter Passung aktiv abgewertet und mit konkreten Warnungen versehen (z. B. *„Kreisdiagramm kippt hier: 14 Kategorien mit ähnlichen Werten“*).
* **Alltagssprache statt Statistik-Jargon:** Filter und Hinweise sprechen wie Menschen im Produktalltag (*„Wie viele Kategorien?“*, *„Gibt es negative Werte?“*) statt akademischer Begriffe (*Kardinalität*, *Schiefe*).

## 3. Kernfunktionen & User Journey (Eine Seite, kein Modus-Split)

Alle Fähigkeiten greifen nahtlos auf **einer einzigen Seite** ineinander statt in getrennte App-Modi zu zerfallen:

### 3.1 Gallery-First & Entscheidungs-Leiste (Decision Engine)
* **Einstieg:** Visuell polierte Übersicht aller Chart-Typen mit leichten, gestochen scharfen SVG-Vorschauen.
* **Kommunikatives Ziel wählen:** Vergleich, Entwicklung über Zeit, Anteil am Ganzen (*Part-to-Whole*), Verteilung, Zusammenhang/Korrelation, Fluss/Übergang, Hierarchie.
* **Rahmenbedingungen eingrenzen:** Anzahl der Kategorien (wenige vs. viele), Zeitachse (regelmäßig, unregelmäßig, keine), Vorhandensein negativer Werte oder extremer Ausreißer.
* **Transparentes Live-Scoring:** Beim Filtern verschwinden unpassende Charts nicht still, sondern sortieren und markieren sich live in:
  * **Empfohlen** (passt optimal zu Aussage und Datenstruktur)
  * **Bedingt geeignet** (funktioniert unter Auflagen, z. B. nach Top-N-Gruppierung)
  * **Kippt hier / Nicht empfohlen** (inkl. konkreter Einzeiler-Begründung direkt auf der Karte)

### 3.2 Detail-Inspector & Interaktive Live-Vorschau
* **Strukturierte Wissensbasis:** Klick auf eine Chart-Karte öffnet den Detail-Inspector mit Zweck, Daten-Voraussetzungen, Vorteilen, Nachteilen, typischen Denkfehlern (z. B. 3D-Verzerrung, abgeschnittene Null-Achse, Dual-Axis-Fallen) und klickbaren Verweisen auf bessere Alternativen.
* **Live-Vorschau:** Rendert das gewählte Chart interaktiv mit kuratierten Beispieldaten (in Phase 2 zusätzlich als direkter **„Schlecht vs. Gut“-Vergleich** inkl. Morphing zwischen Varianten).

### 3.3 Clientseitiger Daten-Profiler (Phase 3, direkt im Inspector)
* **Import:** Drag-and-Drop von CSV- oder JSON-Dateien direkt in der bestehenden Vorschau (inkl. robuster Behandlung lokaler Formate wie Semikolon-Trenner, deutsche Dezimalkommas `1.234,50` und Datumsformate).
* **Clientseitige Analyse pro Spalte:** Datentyp-Erkennung, eindeutige Werte, Nullwert-Anteil, Verteilungsmetriken (Min, Max, Median, Quartile, Schiefe, Ausreißer) und Zeitreihen-Checks (Abstände, Lücken, Duplikate).
* **Kontext-Vorschläge & „Aha-Checks“:** Automatische Spalten-Zuordnung und konkrete Warnungen auf Basis der eigenen Daten.

## 4. Architektur & Tech-Stack
* **Frontend:** **Vite + React + TypeScript** + **Tailwind CSS** (mit eigenen Design-Tokens ab Tag 1).
* **Testing:** **Vitest** — insbesondere für 100 % browserfreie Unit-Tests der Regel-/Scoring-Engine und später der Profiling-Logik.
* **Chart-Wissensbasis (Domänenlogik):** Deklarative TypeScript-/JSON-Definitionen pro Chart-Typ (Regeln, Gewichtung, Warnhinweise, Metadaten) — strikt getrennt von UI und Rendering-Library.
* **Einheitliches Tabellen-Schema ab Phase 1:** Auch kuratierte Beispieldatensätze nutzen ein einheitliches Tabellen-Format mit Spalten-Rollen, damit Phase 2 (Direktvergleich am selben Datensatz) und Phase 3 (CSV/JSON-Upload) ohne Umbau der Charts andocken können.
* **Rendering:** **Apache ECharts** (zwingend modular über `echarts/core` mit Tree-Shaking, eigenem ruhigen Custom Theme ab Tag 1, Barrierefreiheits-Modul `aria` und sauber gekapselter React-Wrapper-Komponente mit `ResizeObserver`/`dispose()`). In der Galerie-Übersicht leichte SVG-Vorschauen statt vieler paralleler Live-Instanzen.
* **Daten-Parsing & Profiling (Phase 3):** PapaParse (CSV) + eigene reine TypeScript-Funktionen für Statistik/Profiling.

## 5. Umsetzungsphasen (Echter MVP-Ansatz)

### Phase 1: Interner Grundstein (kein öffentlicher Release)
* **Thin Vertical Slice zuerst:** Aufbau von Regel-Engine, einheitlichem Tabellen-Schema, eigenem ECharts-Theme und einseitiger UI (Galerie + Detail-Inspector) anhand von **3 maximal unterschiedlichen Pilot-Charts** (Balken, Linie, Donut).
* Ausbau auf **8–10 Kern-Charts** (Balken, Linie, Fläche, Gestapelter Balken, Donut, Scatterplot, Histogramm, Box-Plot, Heatmap, Treemap).
* Entscheidungs-Filter mit nachvollziehbarem Live-Scoring (*Empfohlen / Bedingt / Kippt hier*), Dos & Don'ts und direkten Links zu besseren Alternativen.

### Phase 2: Der Aha-Vergleich (Erster öffentlicher Community-Release)
* Kuratierter **„Schlecht vs. Gut“-Direktvergleich** am selben Datensatz (inkl. ECharts `universalTransition` Morphing zwischen Varianten).
* Erste interaktive Datenschalter in der Vorschau (Top-N-Filter, Sortierung, Log-Skala).

### Phase 3: Clientseitiger CSV/JSON-Profiler (Data-First)
* File-Upload direkt im bestehenden Detail-Inspector + automatische Spalten-Analyse.
* Mapping-UI (X-Achse, Y-Achse, Farbe/Gruppe) + automatische Empfehlung der Top-3-Charts und „Aha-Checks“ für das eigene Datenset.

### Phase 4: Erweiterung & Community-Feinschliff
* Weitere spezialisierte Diagramme (Sankey, Alluvial, Lollipop, Slope-Chart, ggf. Violin-Plot via ECharts Custom Series).
* Teilbare URL-States für Filter-Konfigurationen.

## 6. Nicht-Ziele (Out of Scope)
* **Kein Code-Export / kein JSON-Spec-Export** (bewusst gestrichen).
* Kein Backend, keine Nutzerkonten, keine Cloud-Speicherung von Datensätzen.
* Kein vollständiger BI-Dashboard-Builder mit Multi-Widget-Layouts.
* Keine 3D-Charts ohne echte dritte Datendimension.
* Kein Marketing-, SEO- oder Landingpage-Ballast in Phase 1.
