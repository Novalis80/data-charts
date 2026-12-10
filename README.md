# ChartCompass

**Offline-first interactive chart advisor and data visualization guide** for UI/UX designers, solo developers, and product owners.

Pick a communicative goal and your data constraints to see which charts fit—and which ones break—with honest plain-English trade-offs instead of "everything works."

## What's Inside

- **31 Interactive Charts:** Covering Comparison, Ranking, Change Over Time, Part-to-Whole, Distribution, Correlation, Deviation, and Flow — rendered with lightweight SVG previews in the gallery and modular **Apache ECharts** (`echarts/core`) in the Chart Inspector.
- **Curated `Bad vs. Good` Comparisons:** Side-by-side interactive examples on the same dataset (with `universalTransition` morphing) showing *why* a chart misleads and how a better choice fixes it.
- **100% Client-Side File Shape Scanner:** Optional `460px` diagnostic drawer for CSV/JSON files (including European decimals `1.234,50`, semicolon delimiters, and `DD.MM.YYYY` dates). Automatically filters out ID/code columns, flags data traps (*Aha-Checks*), and auto-fills Compass constraints—without ever transmitting your data off your device.
- **Shareable URL State:** Copy a direct link to any filter combination and open chart verdict (`?goal=...&categories=...&chart=...`).
- **Privacy-First:** Zero backend, zero user accounts, locally bundled fonts, and no cookies.

## Tech Stack

- **Vite 6** + **React 19** + **TypeScript**
- **Tailwind CSS v4** (`Tactile Cobalt` dark-first design tokens)
- **Apache ECharts** (modular `echarts/core` imports with tree-shaking)
- **PapaParse** (client-side CSV parsing)
- **Vitest** (browser-free Node unit tests for scoring, transforms, parser, profiler, URL state, and ECharts option builders)
- **pnpm**

## Local Development

```bash
pnpm install
pnpm run dev
```

### Verification Commands

```bash
pnpm test           # Run all Vitest unit tests (Node env)
pnpm run typecheck  # TypeScript strict check (tsc --noEmit)
pnpm run build      # Production build to dist/
```

## Feedback & Issues

Found a bug, want to suggest a chart, or disagree with a scoring rule?  
Open an issue via the in-app **Feedback** button or directly in [GitHub Issues](https://github.com/Novalis80/data-charts/issues).

## License

[MIT](./LICENSE) © 2026 Benjamin Bellersen
