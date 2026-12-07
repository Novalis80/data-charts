---
title: 'Phase 3 Step 3: Profile Summary, Aha-Checks, and Top-3 Chart Recommendations'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: '5c2028da0269ae2c93c3dfae3c9491dd37f6a4df'
route: full
route_source: auto
risk: low
review: quick
review_source: pinned
lenses_ran: [quick]
review_loop_iteration: 0
context:
  - AGENTS.md
  - product.md
  - _bmad-output/project-guidelines.md
  - _bmad-output/DESIGN.md
  - src/domain/dataProfiler.ts
  - src/domain/datasetMapper.ts
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** In Phase 3 Step 2, users can upload a CSV/JSON file and map columns to a chart, but the profiled column traits, plain-English Aha-Checks, and Top-3 best-fitting chart recommendations computed by `src/domain/dataProfiler.ts` and `src/domain/datasetMapper.ts` are not surfaced in the UI yet, and users cannot score the main 23-chart gallery directly from their uploaded file.

**Approach:** Add a pure `formatDatasetTraitBadges` helper in `src/domain/dataProfiler.ts`, create a focused `DataProfileInsights` component displaying detected plain-English traits, Aha-Checks, and clickable Top-3 chart recommendation cards (with `68×40px` `ChartMiniSvg` thumbnails) inside `InspectorDrawer`'s right rail when viewing `Your Data`, and add a compact active-file banner in `App.tsx` with a one-click `"Score gallery with my data"` action that applies `deriveFilterStateFromProfile` to FLIP-rank all 23 cards.

**Success signal:** `pnpm test`, `pnpm run typecheck`, and `pnpm run build` pass with zero errors; uploading any CSV/JSON (or clicking a built-in sample) displays plain-English trait badges, Aha-Checks, and clickable Top-3 chart recommendations in `InspectorDrawer`; and clicking `"Score gallery with my data"` updates the Decision Filter Panel and FLIP-reorders all 23 gallery cards from the uploaded file's traits.

## Boundaries & Constraints

**Always:**
- Keep `src/domain/` 100% free of `react` and `echarts` imports; unit-test `formatDatasetTraitBadges` in Vitest (`node` environment) with zero statistics jargon (`cardinality`, `skewness`, `kurtosis`, `IQR`).
- Reuse `recommendChartsForProfile`, `deriveFilterStateFromProfile`, `ChartMiniSvg`, and Tactile Cobalt status tokens from `_bmad-output/DESIGN.md`.
- Keep all data analysis 100% client-side; leave `.tmp` untouched (never modify, stage, or commit it).

**Never:**
- Implement Phase 4 specialized/geospatial charts (`phase === 4`) or URL-state sharing.
- Add backend calls, remote data transmission, Light Mode, or code/JSON-spec export.
- Overwrite the user's gallery filters silently on upload without an explicit click (always let the user trigger `"Score gallery with my data"`).

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| U3-01 | Plain-English trait badges | `formatDatasetTraitBadges(profile)` on `German Sales CSV`, `SaaS Metrics CSV`, and `Team Regions JSON` | Returns concise, jargon-free `TraitBadge[]` (`label`, `tone`: `'neutral' \| 'caution' \| 'warning'`) reflecting category count, time axis regularity, negative values, extreme outliers, and missing values | Handles clean datasets (no warnings) and empty datasets gracefully without `NaN` |
| U3-02 | Aha-Checks display | `DataProfileInsights` with `SaaS Metrics CSV` (has negatives + outlier) vs. clean `Team Regions JSON` | Shows severity-tinted Aha-Check callouts for negatives/outliers; shows a calm emerald `"Clean dataset — no common traps detected"` state when no caution/warning checks exist | Plain English only; never displays raw stack traces or stats jargon |
| U3-03 | Top-3 chart recommendations | `recommendChartsForProfile(profile, availableCharts, 3)` rendered in `DataProfileInsights` | Renders up to 3 clickable cards with `68×40px` `ChartMiniSvg`, status pill, and plain-English reason; marks the currently open chart as `"Viewing now"` (non-redundant click); clicking another card navigates in-place keeping `Your Data` mode | When 0 charts are eligible (e.g. text-only file), shows a calm plain-English notice explaining that a numeric column is needed |
| U3-04 | Score gallery with uploaded data | Click `"Score gallery with my data"` in Inspector or gallery active-file banner | Calls `deriveFilterStateFromProfile(uploadedData.profile)` and applies it to `App.tsx` `filters` (`intent: 'all'`, `categoryBucket`, `timeAxis`, `hasNegativeValues`, `hasOutliers`), triggering live FLIP re-ranking of all 23 cards | Clicking `"Clear"` removes the active-file banner cleanly without crashing |

</frozen-after-approval>

## Code Map

- `src/domain/dataProfiler.ts` -- Add pure `TraitBadge` type and `formatDatasetTraitBadges(profile: DatasetProfile): TraitBadge[]`.
- `src/components/DataProfileInsights.tsx` (new) -- Right-rail advisor card for `Your Data` mode: detected trait pills, Aha-Checks list (with clean-data empty state), clickable Top-3 chart recommendation cards (`68×40px` `ChartMiniSvg`), and `"Score gallery with my data"` button.
- `src/components/InspectorDrawer.tsx` -- Render `DataProfileInsights` at the top of the right rail when `activePreviewMode === 'data' && uploadedData !== null`, passing `availableCharts`, `activeChartId`, `onNavigateChart`, and `onApplyDataToGallery`.
- `src/App.tsx` -- Add `handleApplyUploadedDataToGallery` (`setFilters(deriveFilterStateFromProfile(uploadedData.profile))`), pass `availableCharts` & `onApplyDataToGallery` to `InspectorDrawer`, and render a compact 1-line active-file bar above `DecisionFilterPanel` when `uploadedData` is loaded (`fileName`, `"Score gallery with my data"`, `"Clear"`).
- `src/domain/__tests__/dataProfiler.test.ts` -- Add Vitest tests for `U3-01` (`formatDatasetTraitBadges` across all 3 `SAMPLE_UPLOAD_FILES` and clean/empty profiles, asserting zero stats jargon).

## Tasks & Acceptance

**Execution:**
- [x] `src/domain/dataProfiler.ts`, `src/domain/__tests__/dataProfiler.test.ts` -- Implement pure `formatDatasetTraitBadges(profile)` and unit-test `U3-01` across all 3 built-in sample files and edge cases -- Keeps plain-English trait formatting pure, decoupled, and jargon-free.
- [x] `src/components/DataProfileInsights.tsx` -- Build the Tactile Cobalt insights section (trait badges, Aha-Checks with clean-data fallback, clickable Top-3 recommendation cards with `68×40px` `ChartMiniSvg`, empty-eligibility notice, and `"Score gallery with my data"` action) -- Delivers Phase 3's data-first advisor feedback inside the Inspector right rail.
- [x] `src/components/InspectorDrawer.tsx`, `src/App.tsx` -- Wire `DataProfileInsights` into `InspectorDrawer`'s right rail when viewing uploaded data, and add the compact active-file bar in `App.tsx` with `"Score gallery with my data"` and `"Clear"` -- Completes the end-to-end Phase 3 data-first user journey.

**Acceptance Criteria:**
- AC-01: WHEN a user has a CSV/JSON file loaded and is on the `Your Data` tab in `InspectorDrawer`, the right rail shall display plain-English detected trait badges, Aha-Checks (or a clean-data confirmation), and the Top-3 recommended charts for their file with `68×40px` SVG thumbnails.
- AC-02: WHEN the user clicks one of the Top-3 recommended charts in `DataProfileInsights`, the Inspector shall navigate to that chart in-place while keeping `Your Data` active and auto-mapping the uploaded file.
- AC-03: WHEN the user clicks `"Score gallery with my data"` (in either the Inspector or the gallery active-file bar), the Decision Filter Panel shall update to the profiled dataset's traits and smoothly FLIP-reorder all 23 gallery cards.
- AC-04: WHEN `pnpm test`, `pnpm run typecheck`, and `pnpm run build` are executed, all tests, type checks, and production builds shall pass with zero errors and zero `react`/`echarts` imports in `src/domain/`.

## Implementation Notes

## Plan Change Log

## Review Triage Log

- **Finding 1 (`src/domain/dataProfiler.ts:489-497`)** — Verdict: `low` | Route: `patch` — `formatDatasetTraitBadges` guards `!Number.isFinite(profile.rowCount) || profile.rowCount <= 0 || profile.columnCount <= 0`, omitting `!Number.isFinite(profile.columnCount)` so a malformed profile with `columnCount: NaN` bypasses the empty-profile early return.
- **Finding 2 (`src/App.tsx:106-110`)** — Verdict: `low` | Route: `patch` — The active uploaded dataset banner attaches `aria-label="Active uploaded dataset"` to a generic `<div>` with no landmark role, which assistive technologies ignore; changing it to `<section>` aligns with `DataProfileInsights.tsx`.
- **Finding 3 (`src/components/DataProfileInsights.tsx:218-241`)** — Verdict: `medium` | Route: `patch` — Selecting a Top-3 recommendation via keyboard flips `isCurrent` and swaps `<button>` to `<div aria-current="true">` for the same `key`, unmounting the focused element and dropping keyboard focus to `document.body` outside the modal dialog; keeping a single `<button type="button">` with `aria-current` and a no-op click when `isCurrent` preserves focus.

## Design Notes

- **Right-rail hierarchy in `Your Data` mode:** When `activePreviewMode === 'data' && uploadedData`, show `DataProfileInsights` right at the top of the right rail (above the `Strengths & Limits` / `Do & Don't` / `Common Mistakes` tabs and Semantic Links) so the user immediately sees their file's traits, warnings, and Top-3 chart suggestions alongside the live chart canvas on the left. In `Explore` and `Bad vs. Good` modes, keep the existing Honest Fit Callout at the top as before.
- **No silent filter overwrite:** Uploading a file inside the modal does NOT silently overwrite the gallery's filters; clicking `"Score gallery with my data"` explicitly applies `deriveFilterStateFromProfile(uploadedData.profile)` and shows brief confirmation feedback (`"Applied to gallery"`).

## Verification

**Commands:**
- `pnpm test` -- expected: all Vitest unit tests pass in `node` environment.
- `pnpm run typecheck` -- expected: `tsc --noEmit` exits 0.
- `pnpm run build` -- expected: Vite production build exits 0.

**Manual checks (if no CLI):**
- Open `pnpm run dev`, open any chart -> `Your Data` -> load `SaaS Metrics CSV`, inspect right rail for trait badges (`Negative values`, `Extreme outliers`), Aha-Checks, and Top-3 recommendations (`Line Chart`, etc.), click a Top-3 card to jump in-place, and click `"Score gallery with my data"` to watch the 23-card gallery FLIP-reorder.
