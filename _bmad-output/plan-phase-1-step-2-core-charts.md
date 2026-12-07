---
title: 'Phase 1 Step 2: Expand to All 10 Core Charts'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: 'd4730be8cfca0e038442380690e0d354247d30f3'
route: full
route_source: auto
risk: medium
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - AGENTS.md
  - product.md
  - _bmad-output/project-guidelines.md
  - _bmad-output/DESIGN.md
  - _bmad-output/knowledge-base/charts.json
  - _bmad-output/design-exploration/design-directions.html
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The `data-charts` gallery currently renders only the 3 Phase 1 pilot charts (`bar-chart`, `line-chart`, `donut-chart`), leaving the remaining 7 Phase 1 core charts (`area-chart`, `stacked-bar-chart`, `treemap`, `histogram`, `box-plot`, `scatterplot`, `heatmap`) unavailable for live scoring, gallery exploration, and interactive ECharts inspection.

**Approach:** Extend the unified `TabularDataset` column roles, scoring engine (`idealCategories.min` and single-series bucket handling), curated sample datasets, modular `echarts/core` registrations and option builders (including pure-TS histogram binning and Tukey box-plot quartiles), inline mini SVGs, and gallery/inspector wiring so all 10 Phase 1 core charts work end-to-end.

**Success signal:** `pnpm test`, `pnpm run typecheck`, and `pnpm run build` pass with zero errors, all 10 Phase 1 core charts render in the Tactile Cobalt dense 4-column gallery with live FLIP re-ranking, and clicking any of the 10 cards or core semantic links opens a working interactive modular ECharts preview in the slide-over inspector.

## Boundaries & Constraints

**Always:**
- Keep `src/domain/` 100% free of `react` and `echarts` imports; all domain and option-builder unit tests must run in Vitest (`node` environment) without a browser.
- Import new Apache ECharts modules strictly from `echarts/core` / `echarts/charts` / `echarts/components` (`ScatterChart`, `BoxplotChart`, `HeatmapChart`, `TreemapChart`, `VisualMapComponent`); never import the full `echarts` bundle.
- Pass all 10 charts' data through the unified `TabularDataset` schema with explicit column roles; compute histogram bins and box-plot quartiles + outliers in pure TypeScript from raw tabular rows so Phase 3 CSV/JSON uploads plug in without rewrites.
- Match `_bmad-output/DESIGN.md` Tactile Cobalt palette (`--c1`..`--c6`, `--chart-grid`, `--chart-axis`) and `_bmad-output/design-exploration/design-directions.html` inline SVG geometry for all 10 charts.
- Leave `.tmp` untouched (do not modify, stage, or commit it).

**Never:**
- Mount live ECharts instances in the gallery grid or add a Light Mode / explorer switcher bar.
- Implement Phase 2 bad-vs-good morphing comparisons, interactive data toggles (Top-N/log-scale), Phase 3 CSV/JSON uploads, or Phase 4 extended/specialized charts.
- Add code-export, JSON-spec-export, or any backend/remote requests.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| S2-01 | Phase 1 core catalog | `getPhase1CoreCharts()` | Returns all 10 charts (`phase === 1`): `bar-chart`, `line-chart`, `area-chart`, `donut-chart`, `stacked-bar-chart`, `treemap`, `histogram`, `box-plot`, `scatterplot`, `heatmap` | `getPilotCharts()` remains intact returning 3 pilots |
| S2-02 | Treemap too few categories | `treemap` with `categoryBucket: 'few'` vs `'medium'` | `'few'` (4 < min 8) -> `conditional` with `too-few-categories` warning; `'medium'` (10) -> `recommended` | Safe when `idealCategories.min` is `null` |
| S2-03 | Single-series bucket handling | `area-chart` (`timeAxis: 'regular'`) & `histogram` with `categoryBucket: 'few'` vs `'medium'` | `'few'` -> `recommended` (not false-penalized by 4 > 3); `'medium'` -> `not-recommended` with `too-many-series` | Preserves `bar-chart` / `donut-chart` category thresholds unchanged |
| S2-04 | Negative values across core charts | `hasNegativeValues: true` on `treemap`, `area-chart`, `stacked-bar-chart`, `histogram`, `box-plot`, `scatterplot`, `heatmap` | `treemap` -> `not-recommended`; `area-chart` & `stacked-bar-chart` -> `conditional` (`limited`); `histogram`, `box-plot`, `scatterplot`, `heatmap` -> `recommended` | Uses chart-specific `negative-values` warning when present |
| S2-05 | Histogram binning | `buildChartOption('histogram', HISTOGRAM_DATASET)` and single-value / uniform edge dataset | Bins raw numeric `value` rows into contiguous bars with readable range labels and `aria: { enabled: true }` | Uniform min===max dataset produces 1 valid bin without `NaN` or division by zero |
| S2-06 | Box plot quartiles & outliers | `buildChartOption('box-plot', BOX_PLOT_DATASET)` | Computes `[min, Q1, median, Q3, max]` per `category` via Tukey 1.5*IQR fences and emits outlier points in companion `scatter` series | Empty/single-point group handled without `NaN` |
| S2-07 | Scatterplot, Heatmap, Area, Stacked Bar, Treemap builders | `buildChartOption(id, dataset)` for each of the 5 remaining new core charts | Returns valid `EChartsCoreOption` with `aria: { enabled: true }` and expected series types (`scatter`, `heatmap` + `visualMap`, `line` with `areaStyle`, stacked `bar`, `treemap`) | Missing required column role throws descriptive `Error` naming the role |
| S2-08 | Semantic link interactivity | Inspector open on any Phase 1 core chart | Links targeting any of the 10 Phase 1 core charts render as clickable buttons navigating in-place; links targeting Phase 2+ charts render as badged `Planned` cards | Unknown `chartId` safely skipped |

</frozen-after-approval>

## Code Map

- `src/domain/dataset.ts` -- Extend `ColumnRole` union with `'numeric-x' | 'numeric-y' | 'category-x' | 'category-y' | 'group'`; reuse `getColumnByRole` / `requireColumnByRole`.
- `src/domain/knowledgeBase.ts` -- Add `getPhase1CoreCharts()` (`phase === 1`) alongside existing `getPilotCharts()`.
- `src/domain/scoring.ts` -- Add `idealCategories.min` (`too-few-categories`) check and single-series `few`-bucket guard for `supportsMultipleSeries === false` charts whose `warnings` use `too-many-series`.
- `src/data/sampleDatasets.ts` -- Add 7 curated `TabularDataset` fixtures (`area-chart`, `stacked-bar-chart`, `treemap`, `histogram`, `box-plot`, `scatterplot`, `heatmap`), register all 10 in `CORE_SAMPLE_DATASETS`, and export `hasInteractiveChart(chartId)`.
- `src/charts/tactileCobaltTheme.ts` -- Register `ScatterChart`, `BoxplotChart`, `HeatmapChart`, `TreemapChart`, and `VisualMapComponent` via `echarts.use(...)`.
- `src/charts/optionBuilders.ts` -- Add pure builders for all 7 new core charts (with pure-TS histogram binning and Tukey box-plot stats) and wire them in `buildChartOption`.
- `src/components/ChartMiniSvg.tsx` -- Add inline SVGs for `box-plot`, `scatterplot`, and `heatmap` matching `_bmad-output/design-exploration/design-directions.html` (`area-chart`, `stacked-bar-chart`, `treemap`, `histogram` already exist).
- `src/App.tsx`, `src/components/InspectorDrawer.tsx`, `src/components/ChartGallery.tsx` -- Switch gallery to `getPhase1CoreCharts()`, switch semantic link clickability from `target.isPilot` to `hasInteractiveChart(target.id)`, and generalize empty-banner copy.

## Tasks & Acceptance

**Execution:**
- [x] `src/domain/dataset.ts`, `src/domain/knowledgeBase.ts`, `src/domain/scoring.ts` -- Extend `ColumnRole`, add `getPhase1CoreCharts()`, add `too-few-categories` (`idealCategories.min`) rule, and handle single-series `few`-bucket scoring -- Enables accurate scoring and typed tabular schemas for all 10 Phase 1 core charts.
- [x] `src/data/sampleDatasets.ts` -- Add curated `TabularDataset` fixtures for `area-chart`, `stacked-bar-chart`, `treemap`, `histogram`, `box-plot`, `scatterplot`, and `heatmap` plus `hasInteractiveChart(chartId)` -- Supplies realistic raw tabular data for every core chart without hardcoded ECharts arrays.
- [x] `src/charts/tactileCobaltTheme.ts`, `src/charts/optionBuilders.ts` -- Register modular ECharts chart/component modules (`ScatterChart`, `BoxplotChart`, `HeatmapChart`, `TreemapChart`, `VisualMapComponent`) and implement the 7 pure `TabularDataset -> EChartsCoreOption` builders (including pure-TS binning and Tukey quartile/outlier math) -- Delivers tree-shaken interactive previews for all 10 core charts.
- [x] `src/components/ChartMiniSvg.tsx`, `src/components/ChartGallery.tsx`, `src/components/InspectorDrawer.tsx`, `src/App.tsx` -- Add `box-plot`, `scatterplot`, and `heatmap` SVGs, render all 10 core charts in the gallery, enable in-place inspector navigation across all 10 core semantic links, and update empty-banner copy -- Completes the 10-chart user journey.
- [x] `src/domain/__tests__/scoring.test.ts`, `src/charts/__tests__/optionBuilders.test.ts` -- Add browser-free Vitest unit tests covering `S2-01` through `S2-08` (including uniform-data histogram and box-plot outlier edge cases) -- Verifies scoring rules and all 10 option builders without a browser.

**Acceptance Criteria:**
- AC-01: WHEN the user loads the app, the system shall render all 10 Phase 1 core charts in the Tactile Cobalt dense 4-column gallery (`All (10)`) with bespoke inline SVG previews for every card.
- AC-02: WHEN the user selects any intent chip or toggles `Categories`, `Time axis`, `Negative values`, or `Extreme outliers`, the system shall accurately re-score and FLIP-reorder all 10 cards (including `treemap` `too-few-categories`, `area-chart`/`histogram` single-series rules, and `limited` vs `no` negative-value rules).
- AC-03: WHEN the user opens any of the 10 charts in the slide-over Inspector or clicks a semantic link targeting any of the 10 core charts, the system shall render its interactive modular ECharts preview from `TabularDataset` without errors and keep Phase 2+ links badged `Planned`.
- AC-04: WHEN `pnpm test`, `pnpm run typecheck`, and `pnpm run build` are executed, all tests, type checks, and modular ECharts production chunks shall succeed with zero errors.

## Implementation Notes

## Plan Change Log

## Review Triage Log

### Pass 1 (`quick` lens)
- **Verdict counts:** 0 high, 2 medium, 2 low, 0 false, 0 maybe-false
- `src/charts/optionBuilders.ts:630-637` — **medium / patch** — Verified: `buildHistogramOption` hardcodes `xAxis.axisLabel.interval: 0`, which causes 11-char bin range labels to collide on narrow viewports or 8–12 bins. Sending patch to switch to `hideOverlap: true`.
- `src/charts/optionBuilders.ts:943` — **medium / patch** — Verified: `buildHeatmapOption` coerces `null` cells to `0` via `toNumber`, plotting synthetic zero tiles and pulling `visualMap.min` down to `0` on sparse matrices (and `buildTreemapOption` coerces `null` to `0`). Sending patch to use `toFiniteNumber` and skip missing cells.
- `src/domain/dataset.ts:1-10` — **low / rejected** — Verified: `charts.json` uses `"numeric-value"` string descriptors for `histogram`/`box-plot` while `ColumnRole` uses `'value'`. No current caller passes `charts.json` role strings to `validateDatasetRoles` (Phase 3 profiler will map/normalize roles); adding alias roles now adds public surface without current defect.
- `src/data/sampleDatasets.ts:415-420`, `src/charts/optionBuilders.ts:1041` — **low / patch** — Verified: `in` / bracket indexing on plain objects matches `Object.prototype` keys (`toString`, `constructor`). Sending trivial `Object.hasOwn` guard patch.

## Design Notes

- **Single-series vs category count rule:** For charts where `dataRequirements.supportsMultipleSeries === false` and `decisionRules.warnings` contains `too-many-series` (not `too-many-categories`) — specifically `area-chart` and `histogram` (`idealCategories.max === 1`, `notRecommendedCategoriesAbove === 3`) — map `few -> 1`, `medium -> 4`, `many -> 8` so the default `'few'` bucket evaluates cleanly as `recommended` while `'medium'`/`'many'` trigger `too-many-series`.
- **Box Plot Tukey fences:** Sort numeric values per category, compute linear-interpolated Q1 (25th), median (50th), Q3 (75th), `IQR = Q3 - Q1`, lower/upper whisker bounds = min/max observations within `[Q1 - 1.5*IQR, Q3 + 1.5*IQR]`, and emit values outside the fences as `[categoryIndex, value]` scatter points in Tactile Cobalt `--c4` (`#FBBF24`).
- **Keep repeating vs consolidate in `optionBuilders.ts`:** Keep one clean builder function per chart type in `src/charts/optionBuilders.ts` (dispatched via a `Record<string, OptionBuilder>` registry) so Phase 1 stays simple and easy to inspect without premature abstraction.

## Verification

**Commands:**
- `pnpm test` -- expected: all Vitest unit tests in `src/domain/__tests__/scoring.test.ts` and `src/charts/__tests__/optionBuilders.test.ts` pass in `node` environment.
- `pnpm run typecheck` -- expected: `tsc --noEmit` exits 0.
- `pnpm run build` -- expected: Vite production build exits 0 with modular `echarts` chunking.

**Manual checks (if no CLI):**
- Inspect all 10 cards in `pnpm run dev`: verify 4-col Tactile Cobalt grid, bespoke SVGs for all 10 charts, FLIP motion across all 10 cards, and interactive ECharts tooltips/legends/visualMap in the Inspector for each of the 7 newly added charts.
