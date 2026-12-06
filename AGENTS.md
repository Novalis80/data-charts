<!-- bmad:context -->
<!-- Verified 2026-12-06 against pre-initial-commit (greenfield). Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## data-charts

Offline-first interactive chart advisor and client-side data profiler for UI/UX designers, solo developers, and POs. Stack: Vite, React, TypeScript, Tailwind CSS, Vitest, pnpm, and modular Apache ECharts. Product spec lives in `product.md`, kickoff decisions and phased roadmap in `_bmad-output/project-guidelines.md`.

## Policy

- Work directly on `main`; do not create feature branches unless asked.
- Write all UI copy, code, types, comments, and commit messages in English.
- Keep all data analysis 100% client-side; never add a backend, user accounts, or remote data transmission.
- Do not add code-export or JSON-spec-export features — explicitly out of scope.
- Use `pnpm` for all package management; never use `npm` or `yarn` (except `npx bmad-method` / `npx skills` for BMad tooling).

## Where things are

- Product specification and scope: `product.md`
- Kickoff guidelines, UX principles, and 4-phase roadmap: `_bmad-output/project-guidelines.md`
- BMad configuration and planning outputs: `_bmad/config.toml` and `_bmad-output/`

## Running and verifying

- TODO (greenfield): Once Vite + React + TypeScript + Vitest are scaffolded with `pnpm`, verify and document any non-obvious test, typecheck, or build caveats here on the first `bmad-project-context` refresh.

## Conventions that differ from defaults

- Import Apache ECharts modularly from `echarts/core` with tree-shaking; never import the full `echarts` bundle.
- Keep the chart knowledge base and scoring engine strictly decoupled from ECharts and React — import neither inside domain logic so rules stay unit-testable in Vitest without a browser.
- Pass chart data through a single unified tabular schema with column roles from Phase 1 onward; never hardcode raw ECharts series arrays in chart definitions so Phase 2 comparisons and Phase 3 CSV/JSON uploads plug in without rewrites.
- Render lightweight SVG previews in the gallery grid instead of mounting parallel live ECharts instances; reserve full interactive ECharts (with the custom theme, `ResizeObserver`, and `dispose()`) for the detail inspector.
- Write filter labels and warnings in plain everyday language (e.g. "number of categories") rather than statistics jargon (e.g. "cardinality", "skewness").

<!-- /bmad:context -->
