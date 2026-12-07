---
title: 'Phase 2 Step 2: Add All 13 Extended Charts (23 Interactive Charts)'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: '9758e4f97f65288d5c85f639990df18b20788149'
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

**Problem:** ChartCraft currently displays only the 10 Phase 1 core charts, leaving the **Ranking**, **Deviation**, and **Flow** intents empty and keeping all 13 Phase 2 extended charts (`column-chart`, `grouped-bar-chart`, `bullet-chart`, `radar-chart`, `ordered-bar-chart`, `dot-plot`, `stacked-area-chart`, `pie-chart`, `bubble-chart`, `diverging-bar-chart`, `diverging-stacked-bar-chart`, `waterfall-chart`, `funnel-chart`) locked as non-interactive `Planned` links.

**Approach:** Extend `ColumnRole` (`target`, `size`), add `getAvailableCharts()` (`phase <= 2`, 23 charts) and the `Flow` intent chip, register modular `RadarChart` and `FunnelChart` from `echarts/charts`, author curated `TabularDataset` fixtures, pure ECharts option builders, bespoke inline SVGs, `Explore` controls, and single-dataset `Bad vs. Good` comparison scenarios for all 13 Phase 2 extended charts.

**Success signal:** `pnpm test`, `pnpm run typecheck`, and `pnpm run build` pass with zero errors; the gallery renders all **23 interactive charts** (`All (23)`) across all 8 data intents (including `Ranking`, `Deviation`, and `Flow`) with bespoke inline SVGs; and every one of the 23 charts renders both `Explore` and `Bad vs. Good` interactive modular ECharts previews in the Hybrid Workspace Modal.

## Boundaries & Constraints

**Always:**
- Keep `src/domain/` 100% free of `react` and `echarts` imports; all domain and option-builder unit tests run in Vitest (`node` environment) without a browser.
- Import `RadarChart` and `FunnelChart` modularly from `echarts/charts` via `echarts.use(...)`; never import the full `echarts` bundle or mount live ECharts instances in the gallery grid.
- Pass every chart's data through the unified `TabularDataset` schema (including `bullet-chart` `target`, `bubble-chart` area-scaled `size`, `waterfall-chart` running-total assist bars, and `diverging-stacked-bar-chart` centered baseline).
- Guard all plain-object registry lookups (`AVAILABLE_SAMPLE_DATASETS`, `OPTION_BUILDERS`, `COMPARISON_SCENARIOS`, `SUPPORTED_CONTROLS_BY_CHART`) with `Object.hasOwn`.
- Follow `_bmad-output/DESIGN.md` Tactile Cobalt dark palette and ChartCraft branding; leave `.tmp` untouched (never modify, stage, or commit it).

**Never:**
- Add Phase 3 CSV/JSON file upload or Phase 4 specialized/geospatial charts (`phase === 4`).
- Add Light Mode, explorer theme/density switchers, code/JSON-spec export, or backend calls.
- Encode bubble chart sizes by raw radius instead of square-root area scaling.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| E2-01 | 23-chart catalog loader | `getAvailableCharts()` | Returns all 23 charts (`phase <= 2`), including all 10 Phase 1 core charts and all 13 Phase 2 extended charts; `getPhase1CoreCharts()` (10) and `getPilotCharts()` (3) remain intact | Preserves catalog order from `charts.json` |
| E2-02 | Newly populated intents | `evaluateCatalog(getAvailableCharts(), { ...DEFAULT_FILTER_STATE, intent })` for `'ranking'`, `'deviation'`, `'flow'` | Each intent yields >= 1 `recommended` chart (`ordered-bar-chart`/`dot-plot` for `ranking`, `diverging-bar-chart`/`waterfall-chart` for `deviation`, `funnel-chart` for `flow`) | Non-matching charts remain visible as `not-recommended` |
| E2-03 | Radar & Pie negative/outlier rules | `radar-chart` with `hasOutliers: true` or `hasNegativeValues: true`; `pie-chart` with `categoryBucket: 'medium'` | `radar-chart` -> `not-recommended` on both outliers (`handlesOutliersWell: 'no'`) and negative values (`supportsNegativeValues: 'no'`); `pie-chart` -> `not-recommended` (`10 > 5`) | Uses configured warnings from `charts.json` |
| E2-04 | All 23 sample datasets & option builders | `hasInteractiveChart(id)`, `getSampleDatasetForChart(id)`, `buildChartOption(id, dataset)` for all 23 charts | Every chart returns `hasInteractiveChart === true`, a valid `TabularDataset`, and an `EChartsCoreOption` with `aria: { enabled: true }` | Missing required column role (`target`, `size`, `series`, etc.) throws descriptive `Error`; prototype keys (`'toString'`) safely rejected |
| E2-05 | Bubble chart area scaling | `buildChartOption('bubble-chart', BUBBLE_CHART_DATASET)` | Produces `scatter` series whose `symbolSize` callback scales proportionally to `Math.sqrt(size)` (clamped to readable min/max px) and handles `size <= 0` safely without `NaN` | Zero/negative sizes clamp cleanly to minimum dot size |
| E2-06 | Waterfall running-total assist | `buildChartOption('waterfall-chart', WATERFALL_CHART_DATASET)` | Produces stacked transparent `Assist` bar + delta bar series encoding positive gains (emerald), negative drops (rose), and running cumulative offsets accurately | Handles both positive and negative cumulative steps without `NaN` |
| E2-07 | Bullet chart target marker | `buildChartOption('bullet-chart', BULLET_CHART_DATASET)` | Produces horizontal actual `bar` series plus target marker `scatter` series positioned at each category's `target` value | Missing `target` role throws descriptive `Error` |
| E2-08 | All 23 Bad vs. Good comparison scenarios | `getComparisonScenario(id)` + `buildComparisonOption(scenario, 'bad' \| 'good')` for all 23 charts | Every chart has a single-dataset `ComparisonScenario` producing valid `bad` and `good` options with `universalTransition: { enabled: true }` and `aria: { enabled: true }` | `reducedMotion: true` zeroes `animationDuration` and `animationDurationUpdate` |

</frozen-after-approval>

## Code Map

- `src/domain/dataset.ts` -- Extend `ColumnRole` with `'target' | 'size'`.
- `src/domain/knowledgeBase.ts` -- Add `getAvailableCharts()` (`phase <= 2`, 23 charts).
- `src/domain/datasetTransforms.ts` -- Add `SUPPORTED_CONTROLS_BY_CHART` entries for all 13 Phase 2 charts.
- `src/data/sampleDatasets.ts` -- Add 13 curated `TabularDataset` fixtures, export `AVAILABLE_SAMPLE_DATASETS` (all 23), update `getSampleDatasetForChart` and `hasInteractiveChart` (with `Object.hasOwn`).
- `src/data/comparisonScenarios.ts` -- Add 13 curated single-dataset `ComparisonScenario` entries so all 23 interactive charts support `Bad vs. Good` morphing.
- `src/charts/tactileCobaltTheme.ts` -- Register `RadarChart` and `FunnelChart` from `echarts/charts` via `echarts.use(...)`.
- `src/charts/optionBuilders.ts` -- Add 13 pure `TabularDataset -> EChartsCoreOption` builders (`column-chart`, `grouped-bar-chart`, `bullet-chart`, `radar-chart`, `ordered-bar-chart`, `dot-plot`, `stacked-area-chart`, `pie-chart`, `bubble-chart`, `diverging-bar-chart`, `diverging-stacked-bar-chart`, `waterfall-chart`, `funnel-chart`) and register in `OPTION_BUILDERS`.
- `src/components/ChartMiniSvg.tsx` -- Add bespoke inline SVGs (`viewBox="0 0 240 110"`) for all new Phase 2 charts (`grouped-bar-chart`, `bullet-chart`, `radar-chart`, `ordered-bar-chart`, `stacked-area-chart`, `pie-chart`, `bubble-chart`, `diverging-bar-chart`, `diverging-stacked-bar-chart`, `waterfall-chart`, `funnel-chart`).
- `src/components/DecisionFilterPanel.tsx`, `src/App.tsx` -- Add `'flow'` to visible intent chips and switch `App.tsx` to `getAvailableCharts()` (`All (23)`).

## Tasks & Acceptance

**Execution:**
- [x] `src/domain/dataset.ts`, `src/domain/knowledgeBase.ts`, `src/domain/datasetTransforms.ts` -- Extend `ColumnRole` (`target`, `size`), add `getAvailableCharts()` (`phase <= 2`), and register `Explore` control capabilities for all 13 Phase 2 charts -- Keeps domain layer decoupled and typed for all 23 charts.
- [x] `src/data/sampleDatasets.ts` -- Add curated `TabularDataset` fixtures for all 13 Phase 2 extended charts and wire `AVAILABLE_SAMPLE_DATASETS` into `getSampleDatasetForChart` and `hasInteractiveChart` -- Supplies raw tabular data and activates in-place semantic links for all 23 charts.
- [x] `src/data/comparisonScenarios.ts` -- Add curated single-dataset `ComparisonScenario` definitions for all 13 Phase 2 extended charts -- Gives every interactive chart an authentic Bad vs. Good morph comparison.
- [x] `src/charts/tactileCobaltTheme.ts`, `src/charts/optionBuilders.ts` -- Register `RadarChart` and `FunnelChart` modularly and implement all 13 pure ECharts option builders (including area-scaled bubbles, waterfall assist math, bullet target markers, and centered diverging stacks) -- Powers interactive previews and `universalTransition` morphing for all 23 charts.
- [x] `src/components/ChartMiniSvg.tsx`, `src/components/DecisionFilterPanel.tsx`, `src/App.tsx` -- Add bespoke inline SVGs for all new Phase 2 charts, expose the `Flow` intent chip, and switch the gallery to all 23 interactive charts (`All (23)`) -- Completes the 23-chart ChartCraft experience.
- [x] `src/domain/__tests__/scoring.test.ts`, `src/charts/__tests__/optionBuilders.test.ts` -- Add browser-free Vitest unit tests covering `E2-01` through `E2-08` -- Proves scoring, option builders, and Bad vs. Good scenarios across all 23 charts.

**Acceptance Criteria:**
- AC-01: WHEN the user loads ChartCraft, the gallery shall display all **23 interactive charts** (`All (23)`) with bespoke inline SVG previews and all 8 data intent chips (`Comparison`, `Ranking`, `Change over time`, `Part of a whole`, `Distribution`, `Relationship`, `Deviation`, `Flow`).
- AC-02: WHEN the user filters by `Ranking`, `Deviation`, or `Flow`, or toggles constraints (`Categories`, `Time axis`, `Negative values`, `Extreme outliers`), all 23 cards shall live-score and FLIP-reorder accurately.
- AC-03: WHEN the user opens any of the 23 charts (or clicks a semantic link to any of the 23 charts), the Hybrid Workspace Modal shall render both `Explore` and `Bad vs. Good` interactive modular ECharts previews without errors.
- AC-04: WHEN `pnpm test`, `pnpm run typecheck`, and `pnpm run build` are executed, all tests, type checks, and modular ECharts chunks shall succeed with zero errors and zero `react`/`echarts` imports in `src/domain/`.

## Implementation Notes

## Plan Change Log

## Review Triage Log

### Pass 1 (`quick` lens)
- **Verdict counts:** 2 high, 2 medium, 1 low, 0 false, 0 maybe-false
- `src/charts/optionBuilders.ts:1448-1474` — **high / patch** — Verified: `buildBulletChartOption` sets `barGap: '-100%'` on `series[0]` instead of the last bar series, causing benchmark track and actual bars to render side-by-side instead of overlapping centered on the target marker. Sending patch to use single `Actual` bar with `showBackground: true` (native full-width centered track) + `target` scatter marker.
- `src/domain/datasetTransforms.ts:34` — **high / patch** — Verified: `dot-plot` has `topN: true`, which sums non-additive CSAT scores into `"Other: 311 pts"`, blowing out the 0–100 axis. Sending 1-line patch to set `topN: false` for `'dot-plot'`.
- `src/charts/optionBuilders.ts:1193-1221` — **medium / patch** — Verified: trailing space on right neutral half (`"${neutralName} "`) decouples it from the legend item `"Neutral"`. Sending 1-line patch to use exact `name: neutralName` on both halves.
- `src/charts/optionBuilders.ts:1325-1353` — **medium / patch** — Verified: negative cumulative waterfall steps stack positive `bar` upward from `0` instead of downward from negative `assist`. Sending sign-aware assist/delta patch + negative cumulative waterfall test.
- `src/data/comparisonScenarios.ts:2462-2467` — **low / patch** — Verified: `diverging-stacked-bar-chart.bad` copy says `"Left-aligned stacked bars"` while `stacked-bar-chart` renders vertical bottom-aligned columns. Sending 2-line copy patch.

## Design Notes

- **Bubble Chart area scaling:** Scale bubble diameter via `minPx + ((Math.sqrt(Math.max(0, s)) - sqrtMin) / span) * (maxPx - minPx)` (e.g., `10px` to `40px`) so visual circle *area* is proportional to the `size` metric.
- **Waterfall Chart cumulative assist:** Track `running = 0`; for each positive delta `d >= 0`, `assist = running`, `bar = d`, `running += d`; for negative `d < 0`, `running += d`, `assist = running`, `bar = Math.abs(d)`; color positive bars emerald (`#34D399`), negative bars rose (`#FB7185`), and the first/total anchor bar cobalt (`#60A5FA`).
- **Keep repeating per-chart builders in `optionBuilders.ts`:** Follow the established Phase 1 Step 2 pattern — one crisp builder function per chart type registered in `OPTION_BUILDERS` so every chart's ECharts config stays transparent and easy to debug.

## Verification

**Commands:**
- `pnpm test` -- expected: all Vitest unit tests (`scoring.test.ts`, `datasetTransforms.test.ts`, `optionBuilders.test.ts`) pass in `node` environment.
- `pnpm run typecheck` -- expected: `tsc --noEmit` exits 0.
- `pnpm run build` -- expected: Vite production build exits 0 with modular `echarts` chunking.

**Manual checks (if no CLI):**
- Inspect `All (23)` gallery in `pnpm run dev`, filter by `Ranking`, `Deviation`, and `Flow`, and open `Bullet Chart`, `Radar Chart`, `Bubble Chart`, `Waterfall Chart`, `Diverging Stacked Bar Chart`, and `Funnel Chart` in both `Explore` and `Bad vs. Good` modes.
