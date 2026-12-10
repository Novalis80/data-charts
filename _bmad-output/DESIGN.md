---
name: ChartCompass — Tactile Cobalt
description: Dark-first, high-density, calm design system for ChartCompass (Interactive Chart Advisor) using Tailwind CSS, Barlow Condensed brand display type, and a custom Apache ECharts theme.
colors:
  canvas: '#0C111D'
  surface: '#131B2E'
  surface-hover: '#18233B'
  elevated: '#1C2842'
  chart-well: '#0F1626'
  border-subtle: '#243047'
  border-strong: '#364663'
  text-primary: '#F8FAFC'
  text-secondary: '#9FB0C7'
  text-muted: '#64748B'
  accent: '#60A5FA'
  accent-text: '#93C5FD'
  status-recommended: '#34D399'
  status-conditional: '#FBBF24'
  status-not-recommended: '#FB7185'
  chart-series-1: '#60A5FA'
  chart-series-2: '#34D399'
  chart-series-3: '#C084FC'
  chart-series-4: '#FBBF24'
  chart-series-5: '#FB7185'
  chart-series-6: '#38BDF8'
  chart-grid: '#1E293B'
  chart-axis: '#3B4C6B'
typography:
  display:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    fontSize: '24px'
    fontWeight: '650'
    lineHeight: '1.25'
    letterSpacing: '-0.025em'
  heading:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    fontSize: '19px'
    fontWeight: '650'
    lineHeight: '1.3'
    letterSpacing: '-0.02em'
  card-title:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    fontSize: '14.5px'
    fontWeight: '600'
    lineHeight: '1.35'
    letterSpacing: '-0.01em'
  body:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    fontSize: '13px'
    fontWeight: '400'
    lineHeight: '1.45'
  micro:
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    fontSize: '11px'
    fontWeight: '500'
    lineHeight: '1.3'
  mono:
    fontFamily: '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace'
    fontSize: '11.5px'
    fontWeight: '500'
    lineHeight: '1.4'
    letterSpacing: '0.02em'
rounded:
  sm: '6px'
  md: '10px'
  lg: '12px'
  xl: '16px'
  full: '9999px'
  DEFAULT: '10px'
spacing:
  page-max: '1360px'
  page-gutter: '24px'
  grid-gap: '12px'
  card-pad: '12px'
  preview-height: '108px'
  inspector-width: '1120px'
components:
  chart-card:
    background: '{colors.surface}'
    backgroundHover: '{colors.surface-hover}'
    border: '{colors.border-subtle}'
    borderHover: '{colors.border-strong}'
    radius: '{rounded.xl}'
    padding: '{spacing.card-pad}'
  chart-well:
    background: '{colors.chart-well}'
    border: '{colors.border-subtle}'
    radius: '{rounded.lg}'
    height: '{spacing.preview-height}'
  filter-panel:
    background: '{colors.surface}'
    border: '{colors.border-subtle}'
    radius: '{rounded.xl}'
  inspector-modal:
    background: '{colors.surface}'
    border: '{colors.border-strong}'
    width: '{spacing.inspector-width}'
  status-pill:
    radius: '{rounded.full}'
    fontSize: '{typography.micro.fontSize}'
---

# Brand & Style

**Tactile Cobalt** is a dark-first, precision studio aesthetic with soft, inviting geometry. It pairs razor-sharp 1px hairlines and high information density with calm, non-neon colors so the mini chart previews and interactive ECharts canvases remain the unmistakable visual heroes. Built for UI/UX designers, solo developers, and POs who want an honest decision tool rather than a loud marketing dashboard.

# Colors

- **Dark-first canvas & tonal surfaces:** `{colors.canvas}` is the deep midnight-slate base; `{colors.surface}` lifts cards and panels subtly without heavy shadows; `{colors.chart-well}` recesses every mini SVG preview and interactive ECharts canvas slightly darker so data marks pop cleanly without neon glare.
- **Restrained Cobalt accent:** `{colors.accent}` and `{colors.accent-text}` mark active filter chips, focus rings, and interactive semantic links. Never use neon cyan or oversaturated gradients — calm saturation keeps multi-hour reading comfortable.
- **Honest scoring statuses:** `{colors.status-recommended}` (emerald), `{colors.status-conditional}` (amber), and `{colors.status-not-recommended}` (rose) appear strictly as low-opacity tinted pills and concise callouts, never as loud full-card backgrounds.
- **ECharts Custom Theme palette:** The 6 categorical series colors (`{colors.chart-series-1}` through `{colors.chart-series-6}`) are balanced for dark-surface contrast and readability, paired with `{colors.chart-grid}` dashed hairlines and `{colors.chart-axis}` axes.

# Typography

- Uses a crisp geometric sans (`Inter` / system UI) for UI copy and headings, paired with `{typography.mono.fontFamily}` for counts, section eyebrows, and numeric axis ticks.
- Card titles sit at `{typography.card-title.fontSize}` (`{typography.card-title.fontWeight}`) with a maximum 3-line rationale at `{typography.body.fontSize}` so every card stays scannable in a 4-column grid without cutting off important warnings.

# Layout & Spacing

- **Single-page architecture with signature left rail:** Fixed architectural left rail (`172px` wide on desktop `>= 1280px`, hidden below) displaying `CHARTCOMPASS` rotated 90° (`writing-mode: vertical-rl; transform: rotate(180deg)`) in **Barlow Condensed 800** (bundled offline via `@fontsource/barlow-condensed`) with **Split Outline** fill (`CHART` solid `#F8FAFC`, `COMPASS` transparent with `2px` `#F8FAFC` stroke) on a clean dark canvas. Main content flows to the right: calm top header (`CHARTCOMPASS` + quiet `Feedback` button) → two-step Compass decision panel → dense 4-column chart gallery → Hybrid Centered Workspace Modal (`1120px` desktop with `Expand` toggle, full-viewport by default on `<= 900px` mobile) and secondary `460px` File Shape Scanner slide-over drawer.
- **Dense 4-column default:** Desktop (`>= 1120px`) renders 4 columns with `{spacing.grid-gap}` gutters and `{spacing.card-pad}` card padding to minimize vertical scrolling while keeping generous breathing room inside each `{spacing.preview-height}` chart well.
- **Responsive breakpoints:** 4 columns (`>= 1120px`) → 3 columns (`>= 840px`) → 2 columns (`>= 560px`) → 1 column (`< 560px`).

# Elevation & Depth

- Depth comes from **tonal layering** (`{colors.canvas}` → `{colors.surface}` → `{colors.elevated}`) and crisp 1px borders (`{colors.border-subtle}` → `{colors.border-strong}`), not heavy drop shadows.
- Cards lift subtly (`translateY(-2px)`) on hover; `not-recommended` cards dim gently (`opacity: 0.62`, recovering to `0.92` on hover) so they stay readable without competing with recommended charts.

# Shapes

- Soft, friendly corners (`{rounded.xl}` on cards and panels, `{rounded.lg}` on nested chart wells, `{rounded.full}` on intent chips and status pills) soften the technical dark aesthetic without looking playful or childish.

# Components

- **Two-Step Compass Filter Panel:** Prominent bordered panel (`{colors.border-strong}`). Step 1 leads with `"1. What are you trying to show?"` paired with live `fit / caution / avoid` counters on the right, followed by tappable intent chips (`13px`, `7px 14px` padding). Step 2 separated by a subtle hairline leads with `"2. What's true about your data?"` paired with a quiet `"Have a CSV/JSON? Scan its shape →"` button on the right edge, followed by plain-English data constraint controls (category count, time axis, negative values, outliers).
- **File Shape Scanner Drawer (`460px`):** Right-hand diagnostic slide-over drawer (no live chart-builder cockpit) where users can drop a CSV/JSON or sample, toggle columns to check (IDs auto-unchecked), inspect detected shape, patterns, and plain-English Aha-Checks, and click `"Apply to Compass →"` to fill the main gallery constraints.
- **Chart Card (`{components.chart-card}`):** Top recessed `{components.chart-well}` with a crisp lightweight inline SVG preview (never a live ECharts instance in the grid) → Title + primary intent + Status Pill → up to 3-line plain-English rationale.
- **Gallery Re-Ranking Motion (FLIP):** When filters change a card's score or grid position, cards smoothly glide to their new positions using a FLIP layout transition (`340ms cubic-bezier(0.22, 1, 0.36, 1)`) instead of snapping abruptly; respects `prefers-reduced-motion: reduce`.
- **Hybrid Detail Workspace Modal (`{components.inspector-modal}`):** Opens centered on desktop (`max-width: 1120px`, `height: min(86vh, 780px)`) with a 2-column split (pinned left interactive **Apache ECharts** stage with `Explore` / `Bad vs. Good` modes and live data switches; scrollable right decision brief) and an **`Expand` / `Restore`** toggle for full-viewport (`100vw × 100vh`). On mobile (`<= 900px`), opens full-viewport by default and hides the `Expand` button. Always displays the chart's evergreen `summary` right beneath the title in the header, separate from the tinted **Honest Fit Callout** on the right rail explaining why it fits or dropped under current filters. Replaces 4 stacked text boxes with a **Compact Tabbed Brief** (`Do & Don't` using `✓` emerald / `✕` rose contrast rows | `Strengths & Limits` | `Common Mistakes`) above clickable **Semantic Link Cards** (`68×40px` miniature SVG thumbnails).
- **Empty & Keyboard States:** If a filter combination yields zero `recommended` charts, show a calm banner explaining why and offering a one-click "Reset filters" action while still displaying `conditional` / `not-recommended` charts with reasons. Full keyboard support (`Tab`, `Enter`/`Space` to open card, `Escape` to close inspector).

# Do's and Don'ts

- **Do** keep cards lean: mini-chart preview, title, 1 status pill, up to 3-line rationale — save detailed pros/cons and live ECharts for the Inspector.
- **Do** keep UI copy matter-of-fact and direct (no emotional adjectives or audience lists in the header subtitle; e.g. `"Pick a goal and your data constraints to see which charts fit—and which ones break."`).
- **Do** reuse the exact 6-color ECharts palette and `{colors.chart-well}` background across both gallery SVGs and Inspector ECharts so transitions feel seamless.
- **Don't** use neon accents, rainbow per-bar colors, or heavy drop shadows.
- **Don't** hide `not-recommended` charts completely — dim and sort them to the bottom with their honest warning so users actually learn *why* a chart breaks.
- **Don't** add a Light Mode in Phase 1; Dark-First is the committed baseline (Light Mode may be added as a later enhancement if needed).
