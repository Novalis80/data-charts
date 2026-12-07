---
title: 'Phase 3 Step 1: Client-Side CSV/JSON Parser, Column Profiler, and Auto-Mapper'
type: feature
ticket: ''
created: '2026-12-07'
status: built
baseline_revision: '673142d48b614c46ab81ef903bef94546241d562'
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
  - _bmad-output/knowledge-base/charts.json
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** ChartCraft currently only visualizes curated sample datasets and has no client-side parsing, column profiling, or role-mapping engine to analyze a user's own CSV or JSON files locally in the browser.

**Approach:** Install `papaparse` via `pnpm` and build three pure, browser-free TypeScript domain modules — `src/domain/dataParser.ts` (CSV/JSON parsing with European number/date normalization), `src/domain/dataProfiler.ts` (per-column type inference, stats, Tukey outliers, time-series checks, and plain-English Aha-Checks), and `src/domain/datasetMapper.ts` (chart role-slot registry, auto-mapping into `TabularDataset`, and Top-3 chart recommendations via the existing scoring engine) — verified thoroughly with Vitest before any Phase 3 UI is added.

**Success signal:** `pnpm test`, `pnpm run typecheck`, and `pnpm run build` pass with zero errors; messy real-world CSV/JSON fixtures (including German `;` delimiters, `1.234,50` decimals, `DD.MM.YYYY` dates, missing values, outliers, and irregular time gaps) parse, profile, auto-map into `TabularDataset`, and round-trip cleanly through `buildChartOption`; and `src/domain/` remains 100% free of `react` and `echarts` imports.

## Boundaries & Constraints

**Always:**
- Keep `src/domain/` 100% free of `react` and `echarts` imports so all parser, profiler, and mapper unit tests run in Vitest (`node` environment) without a browser.
- Use `pnpm` (`pnpm add papaparse` and `pnpm add -D @types/papaparse`) for package management; never use `npm` or `yarn`.
- Write all Aha-Checks, errors, and trait descriptions in plain everyday English (e.g., `"14 categories"`, `"extreme outliers"`, `"irregular time gaps"`) — never statistics jargon (`"cardinality"`, `"skewness"`).
- Guard all plain-object registry lookups (e.g., `CHART_ROLE_SLOTS`) with `Object.hasOwn`.
- Keep all data analysis 100% client-side; leave `.tmp` untouched (never modify, stage, or commit it).

**Never:**
- Modify UI components (`src/components/`, `src/App.tsx`) in Step 1 — UI integration belongs strictly to Phase 3 Steps 2 and 3.
- Add backend endpoints, remote calls, user accounts, or code/JSON-spec export features.
- Mutate input arrays/objects or silently coerce unparseable text into `0` during profiling.

## I/O & Edge-Case Matrix

| ID | Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----|----------|--------------|---------------------------|----------------|
| P3-01 | European CSV parsing | Semicolon-delimited CSV with UTF-8 BOM, German decimals (`1.234,50`, `-42,5`), and `DD.MM.YYYY` dates | Auto-detects `;` delimiter, strips BOM, parses `1234.5` & `-42.5` as finite numbers and `DD.MM.YYYY` as valid dates | Trims whitespace and deduplicates duplicate headers |
| P3-02 | US CSV & currency/percent | Comma-delimited CSV with `$1,250.75`, `45.2%`, quoted commas, and blank cells | Parses `1250.75` and `45.2` cleanly; keeps blank cells as `null` (never coerced to `0`) | Non-numeric IDs (e.g. `"ORD-102"`) remain strings |
| P3-03 | JSON array & wrapped object | Raw JSON `[{...}]` and `{ "data": [{...}] }` | Extracts headers from union of keys across objects and returns normalized `ParsedTable` | Invalid JSON, empty input, or non-tabular JSON throws a clear plain-English `DataParseError` |
| P3-04 | Numeric profiling & outliers | Column with positive/negative numbers, `null`s, and 2 extreme spikes | Infers `'number'`, computes `min`, `max`, `median`, `q1`, `q3`, `nullRate`, `hasNegative: true`, `outlierCount: 2`, and emits plain-English Aha-Checks | Handles single-value or all-null columns without `NaN` |
| P3-05 | Time-series profiling | Regular weekly dates vs. irregular dates with missing gaps & duplicate timestamps | Regular -> `timeRegularity: 'regular'`, `hasGaps: false`; irregular/duplicates -> `timeRegularity: 'irregular'`, `hasGaps: true`, `hasDuplicates: true` + Aha-Check | Bare integers (`2024`, `100`) are inferred as `'number'`, not `'date'` |
| P3-06 | Auto-mapping & `TabularDataset` round-trip | Profiled CSV mapped for `bar-chart`, `line-chart`, `scatterplot`, `bubble-chart`, `bullet-chart` | `suggestColumnMapping` assigns appropriate column keys per chart slot; `buildTabularDatasetFromMapping` produces a valid `TabularDataset` accepted by `buildChartOption` | Missing required slot leaves mapping key `null`; prototype keys (`'toString'`) safely return `[]` |
| P3-07 | Filter derivation & Top-3 recommendations | Profiled time-series dataset vs. high-category categorical dataset with negative values | `deriveFilterStateFromProfile` maps traits to `categoryBucket`, `timeAxis`, `hasNegativeValues`, `hasOutliers`; `recommendChartsForProfile` returns Top-3 ranked `ChartEvaluation[]` (excluding charts whose required roles cannot be satisfied, e.g., `donut-chart` on negatives) | Always returns deterministic order; handles empty/unmappable datasets gracefully |

</frozen-after-approval>

## Code Map

- `package.json` -- Add `papaparse` dependency and `@types/papaparse` devDependency via `pnpm`.
- `src/domain/dataset.ts` -- Reuse `ColumnRole`, `ColumnValueType`, `DatasetColumn`, `DatasetRow`, `TabularDataset`.
- `src/domain/scoring.ts` -- Reuse `evaluateCatalog`, `CATEGORY_BUCKET_COUNTS`, `DEFAULT_FILTER_STATE` (do not break existing scoring behavior).
- `src/domain/dataParser.ts` (new) -- Pure CSV (PapaParse) and JSON parser + `parseLocaleNumber` + `parseFlexibleDate` + `DataParseError`.
- `src/domain/dataProfiler.ts` (new) -- Pure `profileTable` producing `ColumnProfile[]`, `DatasetTraits`, and plain-English `AhaCheck[]`.
- `src/domain/datasetMapper.ts` (new) -- `getChartRoleSlots` for all 23 interactive charts, `suggestColumnMapping`, `buildTabularDatasetFromMapping`, `deriveFilterStateFromProfile`, and `recommendChartsForProfile`.
- `src/domain/__tests__/dataProfiler.test.ts` (new) & `src/domain/__tests__/datasetMapper.test.ts` (new) -- Browser-free Vitest unit tests covering `P3-01` through `P3-07`.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `pnpm-lock.yaml` -- Install `papaparse` and `@types/papaparse` via `pnpm` -- Provides battle-tested RFC-4180 CSV parsing with delimiter auto-detection.
- [x] `src/domain/dataParser.ts` -- Implement `parseLocaleNumber`, `parseFlexibleDate`, `parseCsvText`, `parseJsonText`, `parseUploadedText`, and `DataParseError` -- Handles US/European CSV & JSON files cleanly 100% client-side.
- [x] `src/domain/dataProfiler.ts` -- Implement `profileTable` with column type inference (`string`, `number`, `date`), null rates, Tukey 1.5*IQR outlier stats, time-axis regularity/gap/duplicate checks, and plain-English `AhaCheck[]` -- Extracts actionable dataset insights without statistics jargon.
- [x] `src/domain/datasetMapper.ts` -- Implement `getChartRoleSlots` (for all 23 interactive charts), `suggestColumnMapping`, `buildTabularDatasetFromMapping`, `deriveFilterStateFromProfile`, and `recommendChartsForProfile` -- Connects arbitrary uploaded files directly to ChartCraft's unified `TabularDataset` and existing scoring engine.
- [x] `src/domain/__tests__/dataProfiler.test.ts`, `src/domain/__tests__/datasetMapper.test.ts` -- Add browser-free Vitest unit tests covering `P3-01` through `P3-07` including round-trip validation with `buildChartOption` -- Verifies correctness across messy real-world datasets.

**Acceptance Criteria:**
- AC-01: WHEN `parseUploadedText` receives European CSV (`;`, `1.234,50`, `DD.MM.YYYY`, UTF-8 BOM), US CSV (`,`, `$1,250.75`, `45.2%`), or JSON (array or wrapped `{ data: [...] }`), it shall return a normalized `ParsedTable` or throw a plain-English `DataParseError` on invalid/empty input.
- AC-02: WHEN `profileTable` analyzes a `ParsedTable`, it shall accurately infer column types, null rates, negative values, Tukey extreme outliers, and time-axis regularity/gaps/duplicates, emitting plain-English `AhaCheck` messages free of statistics jargon.
- AC-03: WHEN `suggestColumnMapping` and `buildTabularDatasetFromMapping` run on a profiled dataset for any supported chart, they shall produce a valid `TabularDataset` that renders through `buildChartOption` without errors.
- AC-04: WHEN `recommendChartsForProfile` runs against the 23 available charts, it shall rank and return the Top 3 best-fitting charts matching both the dataset's real traits and required column types.
- AC-05: WHEN `pnpm test`, `pnpm run typecheck`, and `pnpm run build` are executed, all tests, type checks, and production builds shall pass with zero errors and zero `react`/`echarts` imports in `src/domain/`.

## Implementation Notes

## Plan Change Log

## Review Triage Log

### Pass 1 (`quick` lens)
- **Verdict counts:** 1 high, 3 medium, 0 low, 0 false, 0 maybe-false
- `src/domain/dataParser.ts` (`COMMA_THOUSANDS_RE`, `DOT_THOUSANDS_RE`) — **high / patch** — Verified: leading-zero European decimals like `"0,125"` match `COMMA_THOUSANDS_RE` and parse as `125` instead of `0.125`. Sending patch to require non-zero leading digit (`^[1-9]\d{0,2}`).
- `src/domain/dataParser.ts` (`buildDeduplicatedHeaders`) — **medium / patch** — Verified: `['Revenue', 'Revenue (2)', 'Revenue']` generates a colliding `'Revenue (2)'` key. Sending patch to track `usedKeys` set and advance suffix until unique.
- `src/domain/dataParser.ts` (`parseFlexibleDate`) — **medium / patch** — Verified: ISO datetime regex discards non-UTC timezone offsets (`+02:00`), shifting epoch timestamps. Sending patch to apply captured offset sign/hours/minutes to UTC timestamp.
- `src/domain/datasetMapper.ts` (`formatDateCell`) — **medium / patch** — Verified: `iso.slice(0, 16)` truncates non-zero seconds, causing distinct timestamps to collide in line/area `Map` keys. Sending patch to include `:SS` (`iso.slice(0, 19)`) when `getUTCSeconds() !== 0`.

## Design Notes

- **Locale number disambiguation (`parseLocaleNumber`):** Strip optional currency (`$`, `€`, `£`), whitespace, and trailing `%`. If both `.` and `,` appear, whichever comes last is the decimal separator (e.g., `1.234,50` -> `1234.50`; `1,234.50` -> `1234.50`). If only `,` appears with 1–2 digits after it (or not matching `^\d{1,3}(,\d{3})+$`), treat `,` as decimal (`42,5` -> `42.5`); if `,` matches thousands grouping (`1,234,567`), strip commas.
- **Time-axis regularity check:** Parse valid dates to epoch ms, sort ascending, check for duplicate timestamps (`diff === 0`), compute positive step deltas between consecutive unique dates, take median step `m`, and mark `irregular` / `hasGaps: true` if any step deviates by `> 1.5x` from `m` (with tolerance for 28–31 day monthly intervals!).
- **Top-3 recommendation eligibility:** Before ranking with `evaluateCatalog`, check whether the profiled dataset actually has enough columns of the required types for a chart (e.g., `scatterplot` needs >= 2 numeric columns; `line-chart` needs >= 1 date column and >= 1 numeric column) so Top-3 never recommends a chart the user's file physically cannot populate.

## Verification

**Commands:**
- `pnpm test` -- expected: all Vitest unit tests (`dataProfiler.test.ts`, `datasetMapper.test.ts`, `scoring.test.ts`, `datasetTransforms.test.ts`, `optionBuilders.test.ts`) pass in `node` environment.
- `pnpm run typecheck` -- expected: `tsc --noEmit` exits 0.
- `pnpm run build` -- expected: Vite production build exits 0.
