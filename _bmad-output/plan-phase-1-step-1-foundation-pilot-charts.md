---
title: 'Phase 1 Step 1: Foundation and 3 Pilot Charts'
type: feature
ticket: ''
created: '2026-12-06'
status: built
baseline_revision: '1a457decb4a5717148d1929353a08dff7dc5f543'
route: full
route_source: pinned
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
  - _bmad-output/knowledge-base/charts.schema.json
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The `data-charts` repository currently contains only planning artifacts, the Tactile Cobalt design specification, and the 71-chart knowledge base (`charts.json`), with no runnable application, domain scoring engine, unified dataset schema, or interactive chart rendering.

**Approach:** Scaffold the Vite + React + TypeScript + Tailwind CSS + Vitest application with `pnpm`, implement the decoupled domain layer (knowledge base loader, unified tabular dataset schema, plain-English decision scoring engine), build the modular Apache ECharts (`echarts/core`) Tactile Cobalt theme and wrapper, and deliver the single-page Interactive Chart Advisor UI for the 3 pilot charts (`bar-chart`, `line-chart`, `donut-chart`).

**Success signal:** `pnpm test` passes all browser-free Vitest unit tests for the scoring engine and dataset adapters, `pnpm run build` succeeds with zero TypeScript or bundle errors, and the single-page app renders the 3 pilot charts in the Tactile Cobalt dense 4-column gallery with live FLIP re-ranking and interactive ECharts previews in the slide-over inspector.

## Boundaries & Constraints

**Always:**
- Use `pnpm` for all package management; keep all UI copy, code, types, comments, and commits in English.
- Keep `src/domain/` 100% free of `react` and `echarts` imports so rules and dataset logic run in Vitest (`node` environment) without a browser.
- Import Apache ECharts modularly via `echarts/core` with tree-shaking (`BarChart`, `LineChart`, `PieChart`, `GridComponent`, `TooltipComponent`, `LegendComponent`, `AriaComponent`, `CanvasRenderer`); include `ResizeObserver` and `dispose()` cleanup.
- Pass all chart data through the unified `TabularDataset` schema with explicit column roles (`category`, `time`, `value`, `series`).
- Follow `_bmad-output/DESIGN.md` (Tactile Cobalt dark-first tokens, dense 4-col grid, FLIP `340ms cubic-bezier(0.22, 1, 0.36, 1)` transitions honoring `prefers-reduced-motion`, inline mini SVGs in gallery cards and `68x40px` inspector semantic links).
- Use plain everyday language for all filter controls, statuses, and warnings.

**Never:**
- Import the full `echarts` bundle or mount live ECharts instances in the gallery grid.
- Include the prototype's top `SALLY UX · DESIGN EXPLORER` theme/density switcher bar or a Light Mode toggle.
- Add backend services, remote data transmission, user accounts, or code/JSON-spec export features.
- Implement the remaining 7 Phase 1 core charts (Step 2), Phase 2 bad-vs-good morph comparisons, or Phase 3 CSV/JSON file upload.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| SC-01 | Default filters | `intent: 'all'`, `categoryBucket: 'few'`, `timeAxis: 'none'`, `hasNegativeValues: false`, `hasOutliers: false` | `bar-chart` & `donut-chart` are `recommended`; `line-chart` is `not-recommended` with `no-time-axis` warning | Deterministic tie-breaking by catalog order |
| SC-02 | Donut negative values | `hasNegativeValues: true` on `donut-chart` | `status: 'not-recommended'`; attaches `negative-values` warning from `charts.json` | Fallback plain-English warning if trigger missing |
| SC-03 | Donut too many categories | `categoryBucket: 'medium'` (10) or `'many'` (20) on `donut-chart` | `status: 'not-recommended'` (`> 6`); attaches `too-many-categories` warning | Same rule handles `null` thresholds safely |
| SC-04 | Line chart time axis states | `timeAxis: 'none'` vs `'irregular'` vs `'regular'` on `line-chart` | `'none'` -> `not-recommended` (`no-time-axis`); `'irregular'` -> `conditional` (`irregular-time-gaps`); `'regular'` + `'few'` -> `recommended` | Non-time charts ignore `no-time-axis` |
| SC-05 | Bar chart outliers & many categories | `hasOutliers: true` or `categoryBucket: 'many'` (20) on `bar-chart` | `status: 'conditional'` with `extreme-outliers` or `too-many-categories` warning | Multiple warnings preserved; highest severity wins |
| SC-06 | Intent mismatch | `intent: 'part-to-whole'` on `line-chart` | `status: 'not-recommended'` with plain-English intent mismatch reason | Secondary intent caps at `conditional` |
| SC-07 | Zero recommended charts | Filter combo yielding 0 `recommended` (e.g. `intent: 'part-to-whole'` + `hasNegativeValues: true`) | Calm empty-fit banner with one-click "Reset filters" button; all 3 cards remain visible with honest reasons | Never hides `not-recommended` cards |
| SC-08 | Semantic link navigation | Click pilot link (e.g. `bar-chart` from `donut-chart`) vs non-pilot link (e.g. `treemap`) | Pilot link switches inspector in-place; non-pilot link renders clearly badged informational card ("Planned") without crashing | Unknown `chartId` safely skipped |
| SC-09 | Missing required column role | `buildChartOption(chartId, dataset)` with malformed dataset | Throws descriptive `Error` naming missing column role | Caught cleanly in tests; curated datasets validated |

</frozen-after-approval>

## Code Map

- `_bmad-output/knowledge-base/charts.json` -- Source of truth (71 charts, 9 intents, 3 pilots with `isPilot: true`: `bar-chart`, `line-chart`, `donut-chart`); import directly into `src/domain/knowledgeBase.ts`.
- `_bmad-output/DESIGN.md` -- Binding Tactile Cobalt tokens, typography, spacing, FLIP motion, and component specs.
- `_bmad-output/design-exploration/design-directions.html` -- Reference for SVG geometry, FLIP animation sequence, and inspector drawer layout (exclude `.meta-bar`).
- `AGENTS.md` -- Project policy and conventions; do not violate modular ECharts, domain decoupling, or `pnpm` rules.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html` -- Scaffold Vite + React + TypeScript + Tailwind CSS v4 + Vitest + modular ECharts (`pnpm` scripts: `dev`, `build`, `test`, `typecheck`) -- Establishes runnable toolchain and strict TS/Vitest node config.
- [x] `src/index.css` -- Define Tactile Cobalt CSS custom properties, Tailwind v4 `@theme` tokens, base typography, and reduced-motion utilities -- Centralizes `_bmad-output/DESIGN.md` tokens for both UI and SVG previews.
- [x] `src/domain/types.ts`, `src/domain/dataset.ts`, `src/domain/knowledgeBase.ts` -- Define strict TypeScript types matching `charts.schema.json`, the unified `TabularDataset` schema with column roles, and the browser-free knowledge base loader (`getPilotCharts`, `getChartById`, `getIntents`) -- Decouples domain types and data from React/ECharts.
- [x] `src/domain/scoring.ts` -- Implement pure deterministic `evaluateChart` and `evaluateCatalog` scoring engine driven by `charts.json` rules (`intent`, `categoryBucket`, `timeAxis`, `hasNegativeValues`, `hasOutliers`) -- Powers transparent live ranking and honest warnings.
- [x] `src/data/sampleDatasets.ts` -- Author curated `TabularDataset` fixtures for `bar-chart`, `line-chart`, and `donut-chart` with explicit column roles -- Validates unified tabular contract from Day 1.
- [x] `src/charts/tactileCobaltTheme.ts`, `src/charts/optionBuilders.ts`, `src/charts/EChartCanvas.tsx` -- Register modular `echarts/core` modules and Tactile Cobalt theme, build pure `TabularDataset -> EChartsCoreOption` mappers for the 3 pilots, and encapsulate `ResizeObserver` + `dispose()` + `aria` in `EChartCanvas` -- Keeps ECharts tree-shaken, leak-free, and decoupled from domain rules.
- [x] `src/components/ChartMiniSvg.tsx` -- Implement lightweight inline SVG previews (`viewBox="0 0 240 110"`, unique gradient IDs if needed) for the 3 pilot charts plus a clean generic fallback SVG for non-pilot semantic links -- Enables fast gallery rendering and `68x40px` inspector thumbnails.
- [x] `src/components/DecisionFilterPanel.tsx`, `src/components/ChartCard.tsx`, `src/components/ChartGallery.tsx` -- Build the single-page filter panel (intent chips + 4 plain-English constraints + live `fit / caution / avoid` counters), dense 4-col gallery with FLIP `340ms` re-ranking transitions, and zero-recommended calm banner with reset -- Delivers core gallery-first discovery UX.
- [x] `src/components/InspectorDrawer.tsx`, `src/App.tsx`, `src/main.tsx` -- Build slide-over inspector drawer (`560px` desktop, `Escape` / backdrop close, live `EChartCanvas`, honest callout, Strengths/Watch-out-for, Do/Don't, and semantic link cards with `68x40px` thumbnails) and wire full single-page app -- Completes end-to-end user journey.
- [x] `src/domain/__tests__/scoring.test.ts`, `src/charts/__tests__/optionBuilders.test.ts` -- Add browser-free Vitest unit tests covering all I/O matrix scenarios (SC-01..SC-09), deterministic sorting, and `TabularDataset` option mapping -- Proves rule accuracy and zero browser/DOM dependency.

**Acceptance Criteria:**
- AC-01: WHEN the user loads the app, the system shall display the 3 pilot charts (`Bar Chart`, `Line Chart`, `Donut Chart`) in a Tactile Cobalt dense 4-column responsive gallery using inline SVG previews and no explorer theme/density bar.
- AC-02: WHEN the user changes any intent chip or data constraint (`Categories`, `Time axis`, `Negative values`, `Extreme outliers`), the system shall live-score and smoothly FLIP-reorder cards (`recommended` -> `conditional` -> `not-recommended`) while updating `fit / caution / avoid` counters and card rationales.
- AC-03: WHEN the user clicks or activates a chart card via keyboard (`Enter`/`Space`), the system shall open the slide-over Detail Inspector rendering an interactive modular ECharts preview from `TabularDataset`, honest fit callout, Strengths/Watch-out-for, Do/Don't, and semantic link cards with `68x40px` SVG thumbnails.
- AC-04: WHEN the user clicks a pilot semantic link in the Inspector, the system shall navigate to that chart in-place; WHEN the user presses `Escape` or clicks the backdrop/close button, the Inspector shall close and dispose its ECharts instance cleanly.
- AC-05: WHEN `pnpm test`, `pnpm run typecheck`, and `pnpm run build` are executed, all tests, type checks, and production bundle builds shall pass with zero errors and no full `echarts` bundle import.

## Implementation Notes

## Plan Change Log

## Review Triage Log

### Pass 1 (`quick` lens)
- **Verdict counts:** 0 high, 4 medium, 2 low, 0 false, 0 maybe-false
- `src/components/ChartGallery.tsx:39-72` — **medium / patch** — Verified: `prevRectsRef` stores viewport-relative `getBoundingClientRect()` without `scrollX`/`scrollY`, and `transitionend` listeners are not cleaned up on rapid filter re-runs. Sending patch to implementer.
- `src/components/InspectorDrawer.tsx:74-112` — **medium / patch** — Verified: `chart.relationships.variants` is skipped despite `_bmad-output/DESIGN.md` listing `Variants` alongside the other 3 semantic link channels. Sending patch to implementer.
- `src/components/InspectorDrawer.tsx:49-60,127-132` — **medium / patch** — Verified: modal drawer sets `role="dialog" aria-modal="true"` without initial focus, Tab focus trap, or focus restoration on close. Sending patch to implementer.
- `src/charts/optionBuilders.ts:46` — **medium / patch** — Verified: `buildBarChartOption` unconditionally sets `xAxis.min = 0`, which clips negative values even though `bar-chart` declares `supportsNegativeValues: "yes"`. Sending patch to implementer.
- `src/charts/optionBuilders.ts:74-82,115-129` — **low / patch** — Verified: single-series line branch omits `undefined` check and maps over `dataset.rows` instead of deduplicated `timePoints`. Sending patch to implementer.
- `src/charts/optionBuilders.ts:172,184` — **low / patch** — Verified: `DONUT_CHART_DATASET` has `unit: '%'`, causing tooltip formatter to render `46% (46%)`. Sending patch to implementer.

## Design Notes

- **Category bucket mapping:** `few` -> `4`, `medium` -> `10`, `many` -> `20` (matching `design-directions.html` and cleanly separating Donut's ideal `<= 4` / max `6`, Line's ideal `<= 4` / max `8`, and Bar's ideal `<= 15`).
- **Default filter state:** `intent: 'all'`, `categoryBucket: 'few'`, `timeAxis: 'none'`, `hasNegativeValues: false`, `hasOutliers: false`. On initial load, users immediately see honest contrast (`Bar Chart` & `Donut Chart` fit, while `Line Chart` explains why it needs a time axis) and can toggle `Time axis: Regular` to see `Line Chart` glide to the top via FLIP.
- **FLIP in React:** Capture `getBoundingClientRect()` per card `ref` inside a `useLayoutEffect` triggered by the sorted ID order (or prior to state update), compute `dx/dy`, apply instant inverse transform, force reflow, and transition `transform 340ms cubic-bezier(0.22, 1, 0.36, 1)` unless `prefers-reduced-motion: reduce`.
- **Intent chips in Step 1:** Show `"All"` plus the core communicative intents (`comparison`, `change-over-time`, `part-to-whole`, `distribution`, `correlation`, `ranking`, `deviation`) sourced from `charts.json` intents so users can immediately test both matching and non-matching intents.

## Verification

**Commands:**
- `pnpm test` -- expected: all Vitest unit tests in `src/domain/__tests__/scoring.test.ts` and `src/charts/__tests__/optionBuilders.test.ts` pass in `node` environment.
- `pnpm run typecheck` -- expected: `tsc --noEmit` exits 0 with zero type errors.
- `pnpm run build` -- expected: Vite production build exits 0 and emits tree-shaken modular ECharts chunks.

**Manual checks (if no CLI):**
- Inspect rendered DOM/styles via dev server or preview check: confirm Tactile Cobalt dark palette, absence of explorer switcher bar, FLIP card motion on filter changes, and interactive ECharts tooltip/resize inside the slide-over inspector.
