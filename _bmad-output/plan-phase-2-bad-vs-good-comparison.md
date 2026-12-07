---
title: 'Phase 2: Bad vs. Good Comparison and Interactive Preview Controls'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: '7cb5a3ce52c87cad8b084f9aa7b807141ff443c0'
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
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The slide-over Detail Inspector currently shows only a static curated sample per chart, so users read about visualization pitfalls ("don't use a donut for 10 categories", "don't truncate a bar axis") without experiencing how the same dataset breaks in a bad chart and becomes clear in a good one, or testing simple data adjustments live.

**Approach:** Add a pure, browser-free `TabularDataset` transform layer (`sort`, `topN`, `canUseLogScale`), register Apache ECharts `UniversalTransition` modularly, author curated "Bad vs. Good" single-dataset comparison scenarios for all 10 Phase 1 core charts, and add an `Explore` / `Bad vs. Good` mode bar plus interactive data controls (`Sort`, `Top-N`, `Log scale`) inside `InspectorDrawer`.

**Success signal:** `pnpm test`, `pnpm run typecheck`, and `pnpm run build` pass with zero errors, every one of the 10 core charts supports both `Explore` (with live data controls where applicable) and `Bad vs. Good` comparison morphing via `universalTransition` on a single `TabularDataset`, and `src/domain/` remains 100% free of `react` and `echarts` imports.

## Boundaries & Constraints

**Always:**
- Keep `src/domain/` (including `src/domain/datasetTransforms.ts`) 100% free of `react` and `echarts` imports and covered by browser-free Vitest unit tests (`node` environment).
- Import `UniversalTransition` modularly from `echarts/features` via `echarts.use(...)`; never import the full `echarts` bundle.
- Drive both `Bad` and `Good` variants of every comparison scenario from a single shared `TabularDataset` (never hardcoded ECharts series arrays).
- Keep the same `EChartCanvas` instance mounted when toggling between `Bad` and `Good` (or changing `Explore` controls) so ECharts `universalTransition` morphs smoothly; honor `prefers-reduced-motion: reduce` by setting animation durations to `0`.
- Follow `_bmad-output/DESIGN.md` Tactile Cobalt tokens and plain everyday English copy; leave `.tmp` untouched (never modify, stage, or commit it).

**Never:**
- Add a Light Mode toggle, explorer theme/density bar, live ECharts instances in the gallery grid, code/JSON-spec export, or backend calls.
- Implement Phase 3 CSV/JSON file uploads or Phase 2/4 additional chart types beyond the 10 Phase 1 core charts.
- Allow `log` scale on datasets containing zero or negative values (must be guarded by `canUseLogScale`).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| P2-01 | Sort transform (`desc` / `asc`) | `transformTabularDataset(BAR_CHART_DATASET, { sortOrder: 'asc', topN: null })` | Returns new `TabularDataset` with rows sorted ascending by `value` without mutating input | `sortOrder: 'none'` returns unchanged row order |
| P2-02 | Top-N grouping with `"Other"` | `transformTabularDataset(datasetWith10Rows, { sortOrder: 'none', topN: 4 })` | Keeps top 4 categories by value and aggregates remaining 6 rows into one `"Other"` row with summed value | No-op when `topN === null`, `rows.length <= topN`, or dataset lacks `category`+`value` |
| P2-03 | Stacked-bar sort by category total | `transformTabularDataset(STACKED_BAR_CHART_DATASET, { sortOrder: 'desc', topN: null })` | Reorders rows so categories appear in descending order of combined series total | Preserves all series rows per category |
| P2-04 | Log-scale safety guard | `canUseLogScale(positiveDataset)` vs `canUseLogScale(zeroOrNegativeDataset)` | Returns `true` only when finite numeric values exist and all are strictly `> 0`; returns `false` when any value `<= 0` or empty | `buildChartOption` ignores `logScale: true` if `!canUseLogScale(dataset)` |
| P2-05 | All 10 core charts have Bad vs. Good scenarios | `getComparisonScenario(chartId)` for all 10 `getPhase1CoreCharts()` | Every chart returns a scenario with a single `TabularDataset`, plain-English `bad`/`good` labels and explanations, and valid `buildComparisonOption(scenario, 'bad')` and `buildComparisonOption(scenario, 'good')` options | Unknown/prototype keys (e.g. `'toString'`) return `undefined` via `Object.hasOwn` |
| P2-06 | Universal transition morphing config | `buildComparisonOption(donutScenario, 'bad')` vs `'good'` | Both options set `universalTransition: { enabled: true }` with matching `seriesGroupId` and `aria: { enabled: true }`; `'bad'` builds `pie` (10 slices) and `'good'` builds sorted horizontal `bar` from the exact same `TabularDataset` | When `reducedMotion: true`, `animationDuration` and `animationDurationUpdate` are `0` |
| P2-07 | Bar truncated axis vs. honest zero | `buildComparisonOption(barScenario, 'bad')` vs `'good'` | `'bad'` sets truncated `xAxis.min` (> 0); `'good'` sets `xAxis.min: 0` | Does not mutate scenario dataset |
| P2-08 | Heatmap uncapped outlier vs. capped scale | `buildComparisonOption(heatmapScenario, 'bad')` vs `'good'` | `'bad'` uses full raw `maxVal` (skewed by spike); `'good'` caps `visualMap.max` so typical cells retain readable color contrast | Handles datasets without spikes cleanly |

</frozen-after-approval>

## Code Map

- `src/domain/datasetTransforms.ts` (new) -- Pure browser-free `transformTabularDataset`, `canUseLogScale`, and `getSupportedControlsForChart` helpers.
- `src/data/comparisonScenarios.ts` (new) -- Curated single-dataset `ComparisonScenario` definitions for all 10 Phase 1 core charts, guarded with `Object.hasOwn`.
- `src/charts/tactileCobaltTheme.ts` -- Import `UniversalTransition` from `echarts/features` and register in `echarts.use(...)`.
- `src/charts/optionBuilders.ts` -- Add optional `ChartBuildOverrides` (`logScale`, `forceAxisMin`, `binCountOverride`, `rawMinMaxWhiskers`, `capVisualMapMax`, `spotlightSeriesCount`, `opaqueBlob`, `universalTransition`, `reducedMotion`) to `buildChartOption` and export `buildComparisonOption`.
- `src/charts/EChartCanvas.tsx` -- Keep existing instance alive across option updates (`setOption(option, { notMerge: true })`) so `universalTransition` morphs without remounting.
- `src/components/InspectorDrawer.tsx` -- Add `Explore` / `Bad vs. Good` mode tabs, interactive `Explore` controls (`Sort`, `Top-N`, `Log scale` shown per chart capability with disabled-state explanation when `<= 0`), and `Bad` / `Good` toggle + plain-English explanation callout.

## Tasks & Acceptance

**Execution:**
- [x] `src/domain/datasetTransforms.ts` -- Implement pure `transformTabularDataset` (`sortOrder`, `topN` with `"Other"` aggregation, stacked-bar total sorting), `canUseLogScale`, and `getSupportedPreviewControls` -- Keeps data transformations decoupled, testable without a browser, and ready for Phase 3.
- [x] `src/data/comparisonScenarios.ts` -- Author curated single-dataset `ComparisonScenario` entries for all 10 Phase 1 core charts (`donut-chart`, `bar-chart`, `line-chart`, `area-chart`, `stacked-bar-chart`, `treemap`, `histogram`, `box-plot`, `scatterplot`, `heatmap`) with `Object.hasOwn` lookup -- Provides authentic visualization traps and fixes on shared `TabularDataset`s.
- [x] `src/charts/tactileCobaltTheme.ts`, `src/charts/optionBuilders.ts` -- Register `UniversalTransition` from `echarts/features`, support `ChartBuildOverrides` (including `logScale` guard and reduced-motion durations), and implement `buildComparisonOption` -- Enables smooth ECharts morphing between Bad and Good variants and live `Explore` switches.
- [x] `src/components/InspectorDrawer.tsx` -- Add `Explore` vs. `Bad vs. Good` segmented bar, per-chart interactive controls (`Sort`, `Top-N`, `Log scale`) in `Explore` mode, and `Bad` / `Good` toggle with honest trap/fix callout in `Bad vs. Good` mode while keeping `EChartCanvas` mounted per `chart.id` -- Delivers the Phase 2 Aha comparison UX.
- [x] `src/domain/__tests__/datasetTransforms.test.ts`, `src/charts/__tests__/optionBuilders.test.ts` -- Add browser-free Vitest unit tests covering `P2-01` through `P2-08` -- Proves transform correctness, log-scale safety, and all 10 Bad vs. Good morph options.

**Acceptance Criteria:**
- AC-01: WHEN the user opens any of the 10 core charts in the slide-over Inspector, the system shall offer `Explore` and `Bad vs. Good` modes without leaving the page.
- AC-02: WHEN the user toggles `Bad` vs. `Good` in `Bad vs. Good` mode, the system shall morph the ECharts canvas on the same `TabularDataset` via `universalTransition` (or snap cleanly when `prefers-reduced-motion: reduce` is active) and display a plain-English callout explaining what breaks in `Bad` or why `Good` works.
- AC-03: WHEN the user adjusts `Sort`, `Top-N`, or `Log scale` in `Explore` mode, the system shall transform the `TabularDataset` and update the live ECharts canvas immediately, disabling `Log scale` whenever the dataset contains zero or negative values.
- AC-04: WHEN `pnpm test`, `pnpm run typecheck`, and `pnpm run build` are executed, all tests, type checks, and modular ECharts builds shall pass with zero errors and zero `react`/`echarts` imports in `src/domain/`.

## Implementation Notes

## Plan Change Log

## Review Triage Log

### Pass 1 (`quick` lens)
- **Verdict counts:** 1 high, 2 medium, 2 low, 0 false, 0 maybe-false
- `src/charts/tactileCobaltTheme.ts:69-106` — **high / patch** — Verified: ECharts reads `logAxis` (not `valueAxis`) for `type: 'log'`, causing default light-theme gridlines/axes when `Log scale` is active or in `scatterplot` Good comparison. Sending patch to mirror `valueAxis` into `logAxis`.
- `src/charts/optionBuilders.ts:636-671` — **medium / patch** — Verified: ECharts treemap defaults `sort: true` (`'desc'`), overriding `Explore` mode's `Sort` control. Sending patch to set `sort: null` so `transformTabularDataset` order is preserved.
- `src/charts/optionBuilders.ts:88-90` — **medium / patch** — Verified: `buildBarChartOption` uses `toNumber`, turning `null` cells into `0` even when `canUseLogScale` skips `null` and enables a `log` axis. Sending patch to preserve `null` via `toFiniteNumber`.
- `src/domain/datasetTransforms.ts:170-198` — **low / patch** — Verified: `0 < topN < 1` yields `Math.floor(topN) === 0`, collapsing all rows into `"Other"`. Sending 1-line `limit >= 1` guard patch.
- `src/components/InspectorDrawer.tsx:83-91` — **low / patch** — Verified: resetting preview state in `useEffect([chartId])` renders one frame with stale mode/controls on in-place semantic link navigation. Sending patch to reset synchronously on `chartId` change.

## Design Notes

- **Morphing between different chart types (`donut -> bar`, `treemap -> bar`, `area -> line`):** Both `Bad` and `Good` options assign the same `dataGroupId` / `universalTransition: { enabled: true, divideShape: 'clone' }` on their primary series and keep `key={chart.id}` on `<EChartCanvas>` so ECharts animates individual marks seamlessly across chart types.
- **Per-chart `Explore` control visibility (`getSupportedPreviewControls`):**
  - `bar-chart`, `donut-chart`, `treemap`: `sort` + `topN` (`All` / `Top 4`) + (`bar-chart` also `logScale`).
  - `stacked-bar-chart`: `sort` (by combined category total).
  - `line-chart`, `area-chart`, `scatterplot`: `logScale` (y-axis for line/area/scatter).
  - `histogram`, `box-plot`, `heatmap`: no misleading sort/topN controls (keeps UI clean and honest).
- **Reduced motion:** Read `window.matchMedia('(prefers-reduced-motion: reduce)').matches` in `InspectorDrawer` and pass `reducedMotion` into `buildChartOption` / `buildComparisonOption` (`animationDuration: 0`, `animationDurationUpdate: 0`).

## Verification

**Commands:**
- `pnpm test` -- expected: all Vitest unit tests (`scoring.test.ts`, `datasetTransforms.test.ts`, `optionBuilders.test.ts`) pass in `node` environment.
- `pnpm run typecheck` -- expected: `tsc --noEmit` exits 0.
- `pnpm run build` -- expected: Vite production build exits 0 with modular `echarts` chunking.

**Manual checks (if no CLI):**
- Open `pnpm run dev`, inspect `Donut Chart`, `Bar Chart`, `Line Chart`, `Treemap`, and `Heatmap`: verify `Bad` <-> `Good` morph animation, plain-English trap/fix callouts, and `Explore` controls (`Sort`, `Top-N`, `Log scale`).
