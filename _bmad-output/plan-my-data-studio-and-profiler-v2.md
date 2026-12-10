---
title: 'My Data Studio & Profiler v2 — Joint BA + UX Plan'
authors:
  - Mary (Business Analyst)
  - Sally (UX Designer)
created: '2026-12-10'
status: built
---

# My Data Studio & Profiler v2 — Joint BA + UX Plan

## 1. Problem Analysis (📊 Mary — Business Analyst)

### Why the current "My Data" flow under-delivers
1. **The "Dot Plot Trap" (penalty-only ranking):**
   - `evaluateCatalog()` in `src/domain/scoring.ts` only penalizes charts when a dataset has outliers, negative values, or many categories.
   - Real-world datasets almost always trigger at least one IQR outlier or 12+ categories, which downgrades Bar, Line, Column, and Area charts to `conditional`.
   - **Dot Plot** tolerates outliers, negatives, many categories, and optional dates with zero warnings, so it sits alone at `recommended` and wins #1 on almost every upload.
2. **Missing structural & statistical signals:**
   - `src/domain/dataProfiler.ts` currently profiles column types, IQR outliers, and date gaps, but does not detect:
     - **Row granularity** (`aggregated` summary table vs. `raw-repeated` event/transaction rows that need grouping).
     - **Numeric correlations** (Pearson `r` between numeric pairs → Scatterplot / Bubble).
     - **Time-series trend** (directional change across ordered dates → Line / Area).
     - **Distribution scale** (`>= 20` numeric rows → Histogram / Box Plot).
     - **2D categorical matrices** (2 categorical columns + 1 numeric → Heatmap / Grouped Bar / Stacked Bar).
     - **Top-N concentration** (e.g. top 3 categories = 78% of total → Bar / Treemap).
3. **No row aggregation:**
   - When a category or date repeats across rows, charts plot unaggregated raw rows instead of grouping by `Sum`, `Average`, or `Count`.
4. **Backwards UX entry point:**
   - `Your Data` is currently tucked inside `InspectorDrawer` as a third tab next to `Explore` and `Bad vs. Good`, forcing a chart-first frame with no room to ask the user what question they want to answer.

---

## 2. Profiler v2 & Recommender v2 Specification (📊 Mary)

All domain logic remains **100% client-side** in `src/domain/` with zero React or ECharts imports and full Vitest coverage.

### 2.1 New Statistical Signals (`src/domain/dataProfiler.ts`)
Extend `DatasetProfile` with:
- `rowGranularity: 'aggregated' | 'raw-repeated'` (detects repeated keys in the primary category or date column).
- `insights: DataInsight[]` — plain-English, jargon-free findings distinct from `ahaChecks` warnings:
  - **Strong numeric correlation:** Pair of numeric columns with `n >= 5` and `|r| >= 0.45` (e.g. *"Ad Spend and Revenue move strongly together (positive link)"*).
  - **Time trend:** Net % change from start to end of ordered date axis (e.g. *"Revenue grew +42% across 12 periods"*).
  - **Raw rows needing grouping:** Repeated category/date values detected (e.g. *"240 rows across 6 regions — summarized by Sum"*).
  - **High concentration:** Top 2–3 categories represent `>= 70%` of total (e.g. *"Top 3 categories make up 81% of Total Sales"*).
  - **Large distribution:** `>= 20` numeric observations suited for distribution views (Histogram / Box Plot).

### 2.2 Auto-Aggregation (`src/domain/datasetMapper.ts`)
- Add `AggregationMode = 'sum' | 'avg' | 'count' | 'raw'`.
- Add `getDefaultAggregation(chartId, profile)`:
  - Returns `'raw'` for row-level charts (`scatterplot`, `bubble-chart`, `histogram`, `box-plot`, `violin-plot`, `strip-plot`).
  - Returns `'sum'` when `rowGranularity === 'raw-repeated'` for category/time charts (`bar-chart`, `column-chart`, `line-chart`, `area-chart`, `donut-chart`, `treemap`, `heatmap`, etc.).
  - Returns `'raw'` when rows are already unique per category/date.
- Apply grouping cleanly inside `buildTabularDatasetFromMapping(..., aggregation)` before passing `TabularDataset` to `optionBuilders.ts`.

### 2.3 Structural-Fit + Goal-Aware Recommender (`recommendChartsForProfile` v2)
Replace the penalty-only sort with a **composite fit score**:
- **User Goal (`intent`)**: When the user picks a goal (`Compare`, `Trend`, `Relationship`, `Distribution`, `Part of a whole`, `Ranking`), primary-intent charts receive a strong positive bonus; when set to `Auto`, inferred data shapes drive the score.
- **Structural Fit Bonuses:**
  - Ordered date axis + numeric value → strong boost to `Line Chart` / `Area Chart` (outliers surface as a helpful tip instead of letting Dot Plot steal #1).
  - 2+ numeric columns with `|r| >= 0.45` (or `>= 15` rows) → strong boost to `Scatterplot` / `Bubble Chart`.
  - `>= 20` numeric rows → strong boost to `Histogram` / `Box Plot`.
  - 2 low-cardinality string columns + 1 numeric → boost to `Heatmap` / `Grouped Bar` / `Stacked Bar`.
  - Clean 3–12 categories (raw or aggregated) → boost to `Bar Chart` / `Column Chart`.
  - `Dot Plot` only receives a structural boost when comparing `>= 8` categories with tight precision or extreme outliers — never as a default fallback.
- **Top-3 Diversity:** Avoid filling all 3 slots with near-duplicate chart types when distinct lenses (e.g. Trend + Relationship + Distribution) genuinely fit the dataset.

---

## 3. UX & UI Architecture (🎨 Sally — UX Designer)

### 3.1 Dedicated `MyDataModal` (Same Tactile Cobalt Modal Shell)
- Opened from the top-right **"My Data"** header button, the active-file banner, or the new **"Insert my data"** button inside any chart's Inspector.
- Uses the same Hybrid Centered Workspace Modal chrome as `InspectorDrawer` (`1120px` desktop with `Expand`/`Restore`, full-viewport mobile, `Escape` & backdrop dismiss).

### 3.2 Two-State Progressive Layout inside `MyDataModal`
1. **Empty State (No file loaded yet):**
   - Centered, generous **CSV / JSON Dropzone** (10 MB client-side guard + privacy reassurance) with the 3 quick-try sample files.
   - Compact **"What do you want to see?"** goal pills (`Auto-detect`, `Compare`, `Trend over time`, `Relationship`, `Distribution`, `Part of a whole`). Pre-filled automatically when opened via `"Insert my data"` from a chart!
2. **Active Studio State (File loaded):**
   - **Top Studio Bar:** File name, row/column count, `Replace file` / `Clear`, and interactive **Goal Picker pills** that live-update the Top-3 recommendations.
   - **Left Canvas Stage (`1fr`):**
     - Active chart title, fit pill, **Aggregation selector (`Sum` / `Avg` / `Count` / `Raw`)** when repeated rows exist, and column-mapping dropdowns (`YourDataToolbar`).
     - Live interactive `EChartCanvas`.
     - Bottom action bar: **"Open full chart guide →"** (opens `InspectorDrawer` for that chart's `Strengths & Limits` / `Do & Don't` / `Common Mistakes`) and **"Score gallery with my data"**.
   - **Right Advisor Rail (`380px`):**
     - **Key Insights:** Plain-English statistical findings + detected trait badges.
     - **Aha-Checks:** Severity-tinted warnings (or clean-data confirmation).
     - **Top 3 Charts for Your Data:** Clickable `68×40px` `ChartMiniSvg` cards that switch the live preview on the left **in-place**, with a specific 1-line reason explaining *why* that chart fits.

### 3.3 Simplified `InspectorDrawer` (Chart Details)
- **Remove `"Your Data"` from the segmented mode switcher** (leaving only `Explore` and `Bad vs. Good` when a comparison scenario exists).
- **Add an `"Insert my data"` button** beside the mode switcher in the canvas header:
  - Opens `MyDataModal` carrying over the current chart's `primaryIntent` (as preset goal) and `chart.id` (as preferred initial preview chart if compatible with the uploaded data).
  - If a file is already loaded, clicking `"Insert my data"` opens `MyDataModal` directly on that chart with the user's data mapped.

---

## 4. Phased Delivery Plan

- **Step 1 — Profiler v2 & Recommender v2 (Domain + Tests):**
  - `src/domain/dataProfiler.ts`: add `rowGranularity`, statistical detectors (correlation, trend, concentration, distribution), and `insights: DataInsight[]`.
  - `src/domain/datasetMapper.ts`: add `AggregationMode` + `buildTabularDatasetFromMapping` grouping + structural-fit `recommendChartsForProfile` v2.
  - `src/domain/__tests__/`: add comprehensive Vitest suites proving Dot Plot no longer hijacks time-series, correlated numeric, raw transaction, or distribution datasets.
- **Step 2 — `MyDataModal` Studio UI & `InspectorDrawer` Refactor:**
  - Create `src/components/MyDataModal.tsx` and update `src/components/DataProfileInsights.tsx` (add Key Insights section + Goal Picker integration) and `src/components/YourDataPanel.tsx` (add Aggregation toggle).
  - Refactor `src/components/InspectorDrawer.tsx` (remove `data` tab from segmented switcher, add `"Insert my data"` button with context handoff).
  - Wire `src/App.tsx` so header `"My Data"`, gallery banner, and `"Insert my data"` all open `MyDataModal` cleanly.
