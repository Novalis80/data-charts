# Chart Knowledge Base — Master Taxonomy & Source Reconciliation

> **Prepared by:** Mary (Business Analyst)  
> **Date:** 2026-12-06  
> **Single Source of Truth:** [charts.json](./charts.json)  
> **JSON Schema:** [charts.schema.json](./charts.schema.json)

---

## 1. Executive Summary

Across all five reference sources — **The Data Visualisation Catalogue**, **Financial Times Visual Vocabulary**, **From Data to Viz**, **The Graphic Continuum**, and **Andrew Abela's Chart Chooser** — we deduplicated, normalized, and structured **71 distinct visualizations** into a single machine-readable English knowledge base (`charts.json`):

- **64 Data Charts** (`domainClass: "data"`) across **8 communicative intents**
- **7 Geospatial Charts** (`domainClass: "spatial"`) cleanly isolated in their own class
- **496 verified semantic links** across 4 typed relationship channels (`variants`, `betterAlternativeWhen`, `oftenConfusedWith`, `scalesBetterTo`) — 100% referentially verified
- **98 plain-English decision warning rules** (`decisionRules.warnings`) ready to power both the Phase 1 Scoring Engine and the Phase 3 Data Profiler

---

## 2. Breakdown by Intent & Roadmap Tier

| Intent (`primaryIntent`) | Domain Class | Count | Phase 1 Core (`isPilot` marked `*`) |
| --- | --- | ---: | --- |
| `comparison` | `data` | 11 | `bar-chart`* |
| `ranking` | `data` | 5 | — *(Phase 2+: ordered-bar, dot-plot, lollipop, slope, bump)* |
| `change-over-time` | `data` | 11 | `line-chart`*, `area-chart` |
| `part-to-whole` | `data` | 11 | `donut-chart`*, `stacked-bar-chart`, `treemap` |
| `distribution` | `data` | 9 | `histogram`, `box-plot` |
| `correlation` | `data` | 9 | `scatterplot`, `heatmap` |
| `deviation` | `data` | 4 | — *(Phase 2+: diverging-bar, diverging-stacked-bar, waterfall, surplus-deficit)* |
| `flow` | `data` | 4 | — *(Phase 2+: funnel; Phase 4: sankey, chord, arc)* |
| `spatial` | `spatial` | 7 | — *(Phase 4: choropleth, proportional-symbol, dot-density, flow, cartogram, hexbin-tile, contour)* |
| **Total** | | **71** | **10 Core (3 Pilots) · 25 Extended · 36 Specialized** |

---

## 3. Complete Deduplicated Inventory (71 Charts)

### Data Charts (`domainClass: "data"`, 64 charts)
- **Comparison (11):** Bar Chart *(Pilot)*, Column Chart, Grouped Bar Chart, Bullet Chart, Radar Chart, Radial Bar Chart, Nightingale Rose Chart, Pictogram Chart, Unit Chart, Gauge Chart, Proportional Area Chart
- **Ranking (5):** Ordered Bar Chart, Lollipop Chart, Dot Plot (Cleveland / Dumbbell), Slope Chart, Bump Chart
- **Change over Time (11):** Line Chart *(Pilot)*, Area Chart, Stacked Area Chart, Streamgraph, Sparkline, Calendar Heatmap, Gantt Chart, Candlestick Chart (OHLC), Horizon Chart, Fan Chart, Spiral Plot
- **Part-to-Whole & Hierarchy (11):** Donut Chart *(Pilot)*, Pie Chart, Stacked Bar Chart, Treemap, Sunburst Chart, Waffle Chart, Marimekko Chart, Circle Packing, Dendrogram, Voronoi Treemap, Hemicycle Chart (Parliament / Arc)
- **Distribution (9):** Histogram, Box Plot, Violin Plot, Density Plot (KDE), Ridgeline Plot, Beeswarm Plot, Strip Plot (Barcode), Population Pyramid, Error Bar / Range Chart
- **Correlation & Relationship (9):** Scatterplot, Bubble Chart, Heatmap, Connected Scatterplot, Parallel Coordinates Plot, Correlation Matrix (Correlogram), 2D Density / Hexbin Plot, Network Graph, Venn Diagram
- **Deviation (4):** Diverging Bar Chart, Diverging Stacked Bar Chart (Likert), Waterfall Chart, Surplus / Deficit Line Chart
- **Flow & Transition (4):** Sankey Diagram (Alluvial / Parallel Sets), Chord Diagram, Arc Diagram, Funnel Chart

### Spatial / Geospatial Charts (`domainClass: "spatial"`, 7 charts)
- **Spatial (7):** Choropleth Map, Proportional Symbol Map (Bubble Map), Dot Density Map, Flow Map (Connection Map), Cartogram, Hexbin / Tile Grid Map, Contour / Isopleth Map

---

## 4. Deliberate Exclusions & Deduplication Notes

Every item present in the 5 reference sources that was **intentionally excluded or merged** is documented here so nothing was silently dropped:

| Source Item | Disposition | Reason |
| --- | --- | --- |
| **Brainstorm, Illustration Diagram, Flow Chart, Timetable, Cause-Effect, Word Tree** | Excluded | Conceptual/process/text diagrams, not quantitative data visualizations. |
| **3D Area Chart / 3D Surface** | Excluded | Explicitly out of scope per `product.md` & `AGENTS.md` (3D distortion without a true 3rd spatial dimension). |
| **Chernoff Faces, Tally Chart, Stem & Leaf Plot** | Excluded | Novelty/handwritten-classroom methods irrelevant for modern UI/UX, developer, and PO workflows. |
| **Kagi Chart, Point & Figure Chart** | Excluded | Hyper-niche technical trading charts; financial OHLC coverage is already handled by `candlestick-chart`. |
| **Word Cloud** | Excluded | Text-frequency gimmick that distorts length/area perception; a sorted horizontal bar chart is strictly better for term counts. |
| **Multi-set / Paired Bar, 100% Stacked Bar, Alluvial / Parallel Sets, Dumbbell / Cleveland Dot, Spine Chart, Barcode / Rug Plot, OHLC** | Merged as Aliases | Represented as searchable `aliases` on their canonical chart entry to keep the catalog crisp without duplicate cards. |

---

## 5. JSON Structure Highlights (`charts.json`)

Each chart object in `charts.json` serves both editorial guidance and automated scoring without coupling to ECharts or React:

- **Identity & Discovery:** `id`, `name`, `aliases[]`, `domainClass` (`data` | `spatial`), `primaryIntent`, `secondaryIntents[]`, `sources[]`
- **Roadmap & Engineering Metadata:** `tier` (`core` | `extended` | `specialized`), `phase` (`1`–`4`), `isPilot`, `echartsSupport` (`native` | `custom-series` | `geo-extension`)
- **Plain-Language Editorial Content:** `summary`, `whenToUse[]`, `pros[]`, `cons[]`, `dos[]`, `donts[]`, `commonMistakes[]`
- **Data Requirements:** `requiredColumnRoles[]`, `minDimensions`, `minMetrics`, `maxMetrics`, `requiresTimeAxis`, `supportsNegativeValues`, `supportsHierarchy`, `supportsMultipleSeries`
- **Decision / Scoring Rules:** `idealCategories { min, max }`, `cautionCategoriesMax`, `notRecommendedCategoriesAbove`, `handlesOutliersWell`, `handlesLargeDatasets`, and `warnings[]` (`trigger`, `severity`, plain-English `message`, optional `suggestChartId`)
- **Typed Semantic Graph (`relationships`):** `variants[]`, `betterAlternativeWhen[]`, `oftenConfusedWith[]`, `scalesBetterTo[]`
