---
title: 'Phase 3 Step 2: Your Data Tab, Drag-and-Drop Upload, and Column Mapping UI'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: '29c858e755473badc177252464c7895f6ad49fda'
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
  - src/domain/dataParser.ts
  - src/domain/dataProfiler.ts
  - src/domain/datasetMapper.ts
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Phase 3 Step 1 built the pure client-side CSV/JSON parser, column profiler, and auto-mapper, but users have no UI inside ChartCraft to drop a file, try a sample CSV/JSON, remap columns to chart roles, or view their own data live in ECharts.

**Approach:** Lift uploaded file state (`ParsedTable` + `DatasetProfile`) into `App.tsx`, add built-in quick-try sample files (`src/data/sampleUploadFiles.ts`), create a clean `YourDataPanel` component (drag-and-drop / file picker, plain-English error banner, loaded file pill bar, and per-slot column mapping dropdowns), and wire a **`Your Data`** tab into `InspectorDrawer` so uploaded data renders live in `<EChartCanvas>` with full `Sort` / `Top 4` / `Log scale` support.

**Success signal:** `pnpm test`, `pnpm run typecheck`, and `pnpm run build` pass with zero errors; users can drop/pick a CSV or JSON file (or click a quick-try sample) inside the Hybrid Workspace Modal, remap columns via dropdowns with immediate ECharts updates, see calm plain-English guidance if a chart's required column is missing, and keep their uploaded file intact when switching charts.

## Boundaries & Constraints

**Always:**
- Keep 100% of file reading and parsing client-side (`FileReader` / `file.text()` -> `parseUploadedText` -> `profileTable`); files must never leave the browser.
- Guard file size client-side (e.g., max 10 MB with a plain-English error message before parsing) and catch `DataParseError` gracefully without crashing the modal.
- Keep `src/domain/` 100% free of `react` and `echarts` imports.
- Reuse `<EChartCanvas key={chart.id}>`, `transformTabularDataset`, `canUseLogScale`, and `buildChartOption` for uploaded data (zero duplicated ECharts rendering logic).
- Follow `_bmad-output/DESIGN.md` Tactile Cobalt styling and plain everyday English copy; leave `.tmp` untouched (never modify, stage, or commit it).

**Never:**
- Implement Phase 3 Step 3's full Aha-Checks card, Top-3 chart recommendations UI, or gallery-wide "Score gallery with my data" toggle in Step 2 (keep Step 2 focused on Upload + Column Mapping + Live Chart Preview).
- Add backend calls, remote uploads, Light Mode, or code/JSON-spec export.
- Render a broken/blank ECharts canvas or throw an unhandled exception when a required column role is unmapped.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| U2-01 | Built-in sample upload files | `SAMPLE_UPLOAD_FILES` (`German Sales CSV`, `SaaS Metrics CSV`, `Team Regions JSON`) | Every sample parses cleanly via `parseUploadedText`, profiles via `profileTable`, and auto-maps into a valid `TabularDataset` for its target chart | All 3 verified in Vitest without a browser |
| U2-02 | Valid file drop / pick | Drop or select a `.csv` or `.json` file | Calls `parseUploadedText` + `profileTable`, stores `{ table, profile }` in `App` state, auto-suggests `columnMapping` for active chart, and renders live ECharts | Invalid/empty file or file > 10 MB displays plain-English inline error banner without clearing previously valid data or crashing |
| U2-03 | Live column remapping | User changes a role dropdown (e.g., swaps `Value` or optional `Series`/`Group` column) | Updates `columnMapping` immediately, rebuilds `TabularDataset` -> `buildChartOption`, and updates `<EChartCanvas>` live | Optional slots offer `"None"` (`null`); `buildChartOption` errors caught safely with plain-English fallback |
| U2-04 | Incomplete / incompatible mapping | Open `Line Chart` (needs `time` + `value`) while a non-date categorical CSV is loaded | `isMappingComplete` is `false`; displays calm plain-English empty-well message naming the missing required role(s) and keeps dropdowns accessible | Never throws or mounts an empty broken chart |
| U2-05 | Cross-chart persistence | User uploads a file in `Bar Chart`, then clicks a Semantic Link to `Column Chart` or `Dot Plot` | Uploaded `{ table, profile }` stays loaded, `previewMode` stays `'data'`, and `columnMapping` re-suggests synchronously for the newly selected chart | Clicking `"Clear"` removes uploaded file cleanly and returns to empty dropzone |
| U2-06 | Explore transforms on uploaded data | Toggle `Sort`, `Top 4`, or `Log scale` while viewing uploaded data | Applies `transformTabularDataset` and `canUseLogScale` to the mapped uploaded `TabularDataset` identically to `Explore` mode | `Log scale` disabled when uploaded column has `<= 0` values |

</frozen-after-approval>

## Code Map

- `src/data/sampleUploadFiles.ts` (new) -- 3 curated built-in sample CSV/JSON upload payloads (`German Sales CSV`, `SaaS Metrics CSV`, `Team Regions JSON`) for 1-click testing.
- `src/components/YourDataPanel.tsx` (new) -- Dropzone + file picker + quick-try sample pills (empty state), file summary pill bar + Replace/Clear actions, plain-English error banner, and per-slot `<select>` column mapping strip.
- `src/components/InspectorDrawer.tsx` -- Add `uploadedData` / `onUploadData` / `onClearData` props, add **`Your Data`** tab to the left-stage `tablist`, manage per-chart `columnMapping` synchronously on `chartId` / `uploadedData` change, and wire mapped `TabularDataset` into `transformTabularDataset` + `buildChartOption` + `<EChartCanvas>`.
- `src/App.tsx` -- Hold `uploadedData: UploadedDatasetSession | null` state and pass it to `InspectorDrawer`.
- `src/domain/__tests__/datasetMapper.test.ts` -- Add Vitest assertions for `U2-01` (all `SAMPLE_UPLOAD_FILES` parse, profile, auto-map, and render through `buildChartOption`) and manual override/incomplete mapping behavior.

## Tasks & Acceptance

**Execution:**
- [x] `src/data/sampleUploadFiles.ts` -- Create 3 realistic built-in sample files (German `;` CSV with `1.234,50` & `DD.MM.YYYY`, US SaaS CSV with negatives/outliers, JSON array) -- Lets users test client-side upload and mapping in 1 click without hunting for local files.
- [x] `src/components/YourDataPanel.tsx` -- Build the Tactile Cobalt dropzone, accessible file picker (`.csv,.tsv,.txt,.json`, 10 MB guard), quick-try sample pills, file summary bar (`Replace` / `Clear`), inline error banner, and per-slot column mapping `<select>` strip -- Encapsulates upload & mapping UX cleanly outside `InspectorDrawer`.
- [x] `src/App.tsx`, `src/components/InspectorDrawer.tsx` -- Lift `uploadedData` state into `App.tsx`, add **`Your Data`** tab to `InspectorDrawer`, auto-suggest & preserve `previewMode === 'data'` across chart navigation, handle missing required roles calmly, and wire `Sort` / `Top 4` / `Log scale` on mapped uploaded data -- Connects the Step 1 profiler engine to live ECharts rendering.
- [x] `src/domain/__tests__/datasetMapper.test.ts` -- Add Vitest tests covering `U2-01` (all built-in sample upload files round-tripping through `parseUploadedText` -> `profileTable` -> `suggestColumnMapping` -> `buildTabularDatasetFromMapping` -> `buildChartOption`) and manual column remapping -- Verifies end-to-end data flow without a browser.

**Acceptance Criteria:**
- AC-01: WHEN the user opens any of the 23 charts in the Hybrid Workspace Modal, the left stage shall show three mode tabs: `Explore`, `Bad vs. Good`, and `Your Data` (with a subtle active dot when a file is loaded).
- AC-02: WHEN the user drops or selects a CSV/JSON file (or clicks a built-in sample pill) in `Your Data`, the app shall parse and profile it 100% locally, auto-map columns for the active chart, and render it live in `<EChartCanvas>` with working `Sort` / `Top 4` / `Log scale` controls.
- AC-03: WHEN the user changes any column mapping dropdown or navigates to another interactive chart via Semantic Links, the uploaded file shall remain loaded and the chart shall re-map and re-render cleanly (or show a calm missing-column prompt if incompatible).
- AC-04: WHEN an empty, oversized (>10 MB), or malformed file is uploaded, the app shall display a plain-English error message without crashing.
- AC-05: WHEN `pnpm test`, `pnpm run typecheck`, and `pnpm run build` are executed, all tests, type checks, and production builds shall pass with zero errors.

## Implementation Notes

## Plan Change Log

## Review Triage Log

### Pass 1 (`quick` lens)
- **Verdict counts:** 0 high, 1 medium, 2 low, 0 false, 0 maybe-false
- `src/components/YourDataPanel.tsx:346-392` — **medium / patch** — Verified: `<select>` lists all columns regardless of `slot.acceptedTypes`, letting users assign text columns to numeric slots and render blank charts. Sending patch to filter `<option>` entries by `slot.acceptedTypes` (with a clear `"No matching column"` placeholder when none match).
- `src/components/YourDataPanel.tsx:174-181,317-324` — **low / patch** — Verified: `sr-only` `<input type="file">` elements are matched by `InspectorDrawer`'s `FOCUSABLE_SELECTOR`, creating invisible keyboard tab stops. Sending 2-line `tabIndex={-1}` + `aria-hidden="true"` patch.
- `src/components/InspectorDrawer.tsx:744-781` — **low / patch** — Verified: switching between `Explore` and `Your Data` when the target dataset has `<= 4` rows leaves disabled `Top 4` with `aria-pressed={true}` and `All` with `aria-pressed={false}`. Sending patch to derive `effectiveTopN = topNAllowed ? topN : null`.

## Design Notes

- **Synchronous mapping sync on chart or file change:** Track `prevChartId` and `prevUploadFile` in `InspectorDrawer` state so switching charts or loading a new file recomputes `columnMapping = suggestColumnMapping(chartId, uploadedData.profile)` synchronously during render (avoiding a 1-frame stale-mapping flash). If `previewMode === 'data'` and `uploadedData !== null`, keep `previewMode` on `'data'` when jumping between charts!
- **Column dropdown option labels:** Show column label plus a quiet type hint (e.g., `Revenue (number)`, `Date (date)`, `Region (text)`) so non-technical users immediately know which columns fit numeric vs. date vs. category slots.
- **Keep `YourDataPanel` modular:** Export two focused sub-parts (or mode-driven props) from `src/components/YourDataPanel.tsx`: `YourDataDropzone` (when `!uploadedData`, rendered inside the chart well) and `YourDataToolbar` (file pill bar + column mapping dropdowns when `uploadedData` is loaded).

## Verification

**Commands:**
- `pnpm test` -- expected: all Vitest unit tests pass in `node` environment.
- `pnpm run typecheck` -- expected: `tsc --noEmit` exits 0.
- `pnpm run build` -- expected: Vite production build exits 0.

**Manual checks (if no CLI):**
- Open `pnpm run dev`, open `Bar Chart` -> `Your Data` -> click `German Sales CSV`, verify European numbers render cleanly, remap a column, toggle `Sort`/`Log scale`, click a Semantic Link to `Line Chart` and verify the uploaded file stays loaded and auto-maps to `Date` + `Value`.
