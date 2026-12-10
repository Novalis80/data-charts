<!-- bmad:context -->
<!-- Verified 2026-12-10 against ChartCompass (Phases 1-3 complete). Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## ChartCompass

Offline-first interactive chart advisor and lightweight client-side file shape scanner for UI/UX designers, solo developers, and POs. Stack: Vite, React 19, TypeScript, Tailwind CSS v4, Vitest, pnpm, `papaparse`, and modular Apache ECharts. Product spec lives in `product.md`, kickoff decisions and phased roadmap in `_bmad-output/project-guidelines.md`.

## Policy

- Work directly on `main`; do not create feature branches unless asked.
- Write all UI copy, code, types, comments, and commit messages in English.
- Keep all data analysis 100% client-side; never add a backend, user accounts, or remote data transmission.
- Do not add code-export or JSON-spec-export features — explicitly out of scope.
- Use `pnpm` for all package management; never use `npm` or `yarn` (except `npx bmad-method` / `npx skills` for BMad tooling).

## Where things are

- Product specification and scope: `product.md`
- Kickoff guidelines, UX principles, and 5-phase roadmap: `_bmad-output/project-guidelines.md`
- Design system (`Tactile Cobalt`): `_bmad-output/DESIGN.md`
- Pure domain logic (knowledge base, scoring, transforms, CSV/JSON parser, profiler, URL state): `src/domain/`
- Modular ECharts wrapper, theme, and option builders: `src/charts/`
- UI components (Compass filter panel, FLIP gallery, Chart Inspector modal, 460px File Shape Scanner drawer): `src/components/`
- BMad configuration and planning outputs: `_bmad/config.toml` and `_bmad-output/`

## Running and verifying

- Unit tests (Node env, browser-free): `pnpm test`
- Typecheck: `pnpm run typecheck`
- Production build: `pnpm run build`
- Dev server: `pnpm run dev`
- Keep `C:/htdocs/charts/.tmp` untouched — never modify, stage, or commit it.

## Conventions that differ from defaults

- Import Apache ECharts modularly from `echarts/core` with tree-shaking; never import the full `echarts` bundle.
- Keep the chart knowledge base and scoring engine strictly decoupled from ECharts and React — import neither inside domain logic so rules stay unit-testable in Vitest without a browser.
- Pass chart data through a single unified tabular schema with column roles from Phase 1 onward; never hardcode raw ECharts series arrays in chart definitions so Phase 2 comparisons and Phase 3 CSV/JSON uploads plug in without rewrites.
- Render lightweight SVG previews in the gallery grid instead of mounting parallel live ECharts instances; reserve full interactive ECharts (with the custom theme, `ResizeObserver`, and `dispose()`) for the detail inspector.
- Write filter labels and warnings in plain everyday language (e.g. "number of categories") rather than statistics jargon (e.g. "cardinality", "skewness").
- Keep `ChartCompass` focused on **guidance**, never a BI workbench or chart-builder: the client-side CSV/JSON scanner lives in a secondary `460px` diagnostic drawer (`FileScannerDrawer.tsx`) that detects shape, patterns, and traps and auto-fills Compass constraints.

<!-- /bmad:context -->
