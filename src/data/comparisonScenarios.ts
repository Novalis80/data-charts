import type { ChartBuildOverrides } from '../charts/optionBuilders';
import type { TabularDataset } from '../domain/dataset';
import type { DatasetTransformOptions } from '../domain/datasetTransforms';

export interface ComparisonVariantSpec {
  chartId: string;
  label: string;
  explanation: string;
  transform?: DatasetTransformOptions;
  overrides?: Omit<ChartBuildOverrides, 'universalTransition' | 'reducedMotion'>;
}

export interface ComparisonScenario {
  id: string;
  chartId: string;
  title: string;
  dataset: TabularDataset;
  bad: ComparisonVariantSpec;
  good: ComparisonVariantSpec;
}

const DONUT_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-donut-10-channels',
  title: 'Website traffic share across 10 channels',
  description:
    'Ten acquisition channels with several close values—too many slices for angle comparison, effortless as sorted bars.',
  columns: [
    { key: 'channel', label: 'Channel', role: 'category', type: 'string' },
    { key: 'share', label: 'Share', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { channel: 'Organic Search', share: 21 },
    { channel: 'Direct', share: 16 },
    { channel: 'Docs & Guides', share: 13 },
    { channel: 'GitHub', share: 11 },
    { channel: 'Newsletter', share: 9 },
    { channel: 'Community Forum', share: 8 },
    { channel: 'Partner Links', share: 7 },
    { channel: 'YouTube', share: 6 },
    { channel: 'Podcasts', share: 5 },
    { channel: 'Events', share: 4 },
  ],
};

const BAR_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-bar-satisfaction-scores',
  title: 'Customer satisfaction by product area (out of 100)',
  description:
    'Five close scores clustered between 81 and 88 where truncating the axis exaggerates tiny gaps.',
  columns: [
    { key: 'area', label: 'Product Area', role: 'category', type: 'string' },
    { key: 'score', label: 'CSAT Score', role: 'value', type: 'number', unit: 'pts' },
  ],
  rows: [
    { area: 'Search & Filters', score: 88 },
    { area: 'Onboarding Flow', score: 86 },
    { area: 'Reporting Views', score: 84 },
    { area: 'Team Permissions', score: 83 },
    { area: 'Billing Portal', score: 81 },
  ],
};

const LINE_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-line-7-modules',
  title: 'Weekly active teams across 7 product modules',
  description:
    'Seven overlapping weekly series where equal visual weight creates spaghetti clutter, while spotlighting two key lines clarifies the story.',
  columns: [
    { key: 'week', label: 'Week', role: 'time', type: 'date' },
    { key: 'module', label: 'Module', role: 'series', type: 'string' },
    { key: 'teams', label: 'Active Teams', role: 'value', type: 'number', unit: 'teams' },
  ],
  rows: [
    // Spotlight 1: Workflows (strong rise)
    { week: 'W01', module: 'Workflows', teams: 180 },
    { week: 'W02', module: 'Workflows', teams: 205 },
    { week: 'W03', module: 'Workflows', teams: 232 },
    { week: 'W04', module: 'Workflows', teams: 268 },
    { week: 'W05', module: 'Workflows', teams: 294 },
    { week: 'W06', module: 'Workflows', teams: 332 },
    // Spotlight 2: Legacy Reports (steady decline)
    { week: 'W01', module: 'Legacy Reports', teams: 270 },
    { week: 'W02', module: 'Legacy Reports', teams: 256 },
    { week: 'W03', module: 'Legacy Reports', teams: 238 },
    { week: 'W04', module: 'Legacy Reports', teams: 219 },
    { week: 'W05', module: 'Legacy Reports', teams: 204 },
    { week: 'W06', module: 'Legacy Reports', teams: 186 },
    // Background context lines (5 overlapping modules)
    { week: 'W01', module: 'Alerts', teams: 215 },
    { week: 'W02', module: 'Alerts', teams: 224 },
    { week: 'W03', module: 'Alerts', teams: 218 },
    { week: 'W04', module: 'Alerts', teams: 230 },
    { week: 'W05', module: 'Alerts', teams: 226 },
    { week: 'W06', module: 'Alerts', teams: 234 },
    { week: 'W01', module: 'Dashboards', teams: 238 },
    { week: 'W02', module: 'Dashboards', teams: 232 },
    { week: 'W03', module: 'Dashboards', teams: 245 },
    { week: 'W04', module: 'Dashboards', teams: 241 },
    { week: 'W05', module: 'Dashboards', teams: 249 },
    { week: 'W06', module: 'Dashboards', teams: 244 },
    { week: 'W01', module: 'Webhooks', teams: 196 },
    { week: 'W02', module: 'Webhooks', teams: 210 },
    { week: 'W03', module: 'Webhooks', teams: 202 },
    { week: 'W04', module: 'Webhooks', teams: 214 },
    { week: 'W05', module: 'Webhooks', teams: 208 },
    { week: 'W06', module: 'Webhooks', teams: 219 },
    { week: 'W01', module: 'Audit Log', teams: 228 },
    { week: 'W02', module: 'Audit Log', teams: 218 },
    { week: 'W03', module: 'Audit Log', teams: 226 },
    { week: 'W04', module: 'Audit Log', teams: 222 },
    { week: 'W05', module: 'Audit Log', teams: 235 },
    { week: 'W06', module: 'Audit Log', teams: 229 },
    { week: 'W01', module: 'Imports', teams: 204 },
    { week: 'W02', module: 'Imports', teams: 216 },
    { week: 'W03', module: 'Imports', teams: 211 },
    { week: 'W04', module: 'Imports', teams: 225 },
    { week: 'W05', module: 'Imports', teams: 219 },
    { week: 'W06', module: 'Imports', teams: 212 },
  ],
};

const AREA_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-area-overlapping-channels',
  title: 'Monthly support volume by channel',
  description:
    'Three crossing time series where opaque filled areas hide each other, while clean lines keep every crossing readable.',
  columns: [
    { key: 'month', label: 'Month', role: 'time', type: 'date' },
    { key: 'channel', label: 'Channel', role: 'series', type: 'string' },
    { key: 'tickets', label: 'Tickets', role: 'value', type: 'number', unit: 'tickets' },
  ],
  rows: [
    { month: 'Jul', channel: 'In-App Chat', tickets: 210 },
    { month: 'Aug', channel: 'In-App Chat', tickets: 245 },
    { month: 'Sep', channel: 'In-App Chat', tickets: 195 },
    { month: 'Oct', channel: 'In-App Chat', tickets: 280 },
    { month: 'Nov', channel: 'In-App Chat', tickets: 260 },
    { month: 'Dec', channel: 'In-App Chat', tickets: 310 },
    { month: 'Jul', channel: 'Email', tickets: 265 },
    { month: 'Aug', channel: 'Email', tickets: 230 },
    { month: 'Sep', channel: 'Email', tickets: 255 },
    { month: 'Oct', channel: 'Email', tickets: 220 },
    { month: 'Nov', channel: 'Email', tickets: 275 },
    { month: 'Dec', channel: 'Email', tickets: 240 },
    { month: 'Jul', channel: 'Community', tickets: 175 },
    { month: 'Aug', channel: 'Community', tickets: 215 },
    { month: 'Sep', channel: 'Community', tickets: 235 },
    { month: 'Oct', channel: 'Community', tickets: 190 },
    { month: 'Nov', channel: 'Community', tickets: 230 },
    { month: 'Dec', channel: 'Community', tickets: 268 },
  ],
};

const STACKED_BAR_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-stacked-bar-squad-effort',
  title: 'Quarterly engineering hours by squad',
  description:
    'Six squads in alphabetical order with close combined totals—sorting by combined total immediately clarifies ranking.',
  columns: [
    { key: 'squad', label: 'Squad', role: 'category', type: 'string' },
    { key: 'workstream', label: 'Workstream', role: 'series', type: 'string' },
    { key: 'hours', label: 'Hours', role: 'value', type: 'number', unit: 'h' },
  ],
  rows: [
    { squad: 'Auth', workstream: 'Features', hours: 72 },
    { squad: 'Auth', workstream: 'Reliability', hours: 44 },
    { squad: 'Auth', workstream: 'Support', hours: 22 },
    { squad: 'Billing', workstream: 'Features', hours: 94 },
    { squad: 'Billing', workstream: 'Reliability', hours: 51 },
    { squad: 'Billing', workstream: 'Support', hours: 29 },
    { squad: 'Core UI', workstream: 'Features', hours: 64 },
    { squad: 'Core UI', workstream: 'Reliability', hours: 32 },
    { squad: 'Core UI', workstream: 'Support', hours: 20 },
    { squad: 'Data', workstream: 'Features', hours: 102 },
    { squad: 'Data', workstream: 'Reliability', hours: 58 },
    { squad: 'Data', workstream: 'Support', hours: 24 },
    { squad: 'Mobile', workstream: 'Features', hours: 82 },
    { squad: 'Mobile', workstream: 'Reliability', hours: 42 },
    { squad: 'Mobile', workstream: 'Support', hours: 26 },
    { squad: 'Search', workstream: 'Features', hours: 68 },
    { squad: 'Search', workstream: 'Reliability', hours: 38 },
    { squad: 'Search', workstream: 'Support', hours: 21 },
  ],
};

const TREEMAP_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-treemap-close-spend',
  title: 'Monthly SaaS spend across 8 tools ($k)',
  description:
    'Eight close values where rectangle aspect ratios hide small differences, while sorted bars make exact gaps obvious.',
  columns: [
    { key: 'team', label: 'Team', role: 'group', type: 'string' },
    { key: 'tool', label: 'Tool', role: 'category', type: 'string' },
    { key: 'spend', label: 'Monthly Spend', role: 'value', type: 'number', unit: '$k' },
  ],
  rows: [
    { team: 'Infra', tool: 'Cloud Hosting', spend: 26 },
    { team: 'Infra', tool: 'Managed DB', spend: 24 },
    { team: 'Infra', tool: 'Log Pipeline', spend: 21 },
    { team: 'Product', tool: 'Analytics Suite', spend: 23 },
    { team: 'Product', tool: 'Design System', spend: 19 },
    { team: 'Product', tool: 'Feature Flags', spend: 17 },
    { team: 'Support', tool: 'Help Desk', spend: 18 },
    { team: 'Support', tool: 'Status Page', spend: 15 },
  ],
};

const HISTOGRAM_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-histogram-bimodal-latency',
  title: 'API response latency: cached vs. database hits (ms)',
  description:
    'A two-peak distribution where 3 giant bins erase the split, while 10 balanced bins expose both clusters clearly.',
  columns: [
    { key: 'latencyMs', label: 'Latency', role: 'value', type: 'number', unit: 'ms' },
  ],
  rows: [
    // Cluster 1: fast cached hits (38–82ms)
    { latencyMs: 38 },
    { latencyMs: 42 },
    { latencyMs: 45 },
    { latencyMs: 47 },
    { latencyMs: 49 },
    { latencyMs: 51 },
    { latencyMs: 52 },
    { latencyMs: 54 },
    { latencyMs: 55 },
    { latencyMs: 57 },
    { latencyMs: 58 },
    { latencyMs: 60 },
    { latencyMs: 61 },
    { latencyMs: 63 },
    { latencyMs: 65 },
    { latencyMs: 67 },
    { latencyMs: 70 },
    { latencyMs: 74 },
    { latencyMs: 78 },
    { latencyMs: 82 },
    // Sparse middle gap (105–135ms)
    { latencyMs: 112 },
    { latencyMs: 128 },
    // Cluster 2: uncached database queries (170–238ms)
    { latencyMs: 172 },
    { latencyMs: 178 },
    { latencyMs: 182 },
    { latencyMs: 186 },
    { latencyMs: 189 },
    { latencyMs: 192 },
    { latencyMs: 195 },
    { latencyMs: 198 },
    { latencyMs: 201 },
    { latencyMs: 204 },
    { latencyMs: 206 },
    { latencyMs: 209 },
    { latencyMs: 212 },
    { latencyMs: 215 },
    { latencyMs: 219 },
    { latencyMs: 224 },
    { latencyMs: 230 },
    { latencyMs: 238 },
  ],
};

const BOX_PLOT_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-boxplot-outlier-whiskers',
  title: 'Checkout API response time by region (ms)',
  description:
    'Regional latency measurements containing isolated spikes—raw min–max whiskers hide outliers, while Tukey 1.5×IQR whiskers flag them.',
  columns: [
    { key: 'region', label: 'Region', role: 'category', type: 'string' },
    { key: 'latencyMs', label: 'Response Time', role: 'value', type: 'number', unit: 'ms' },
  ],
  rows: [
    // EU-West (tight spread, 1 extreme spike)
    { region: 'EU-West', latencyMs: 72 },
    { region: 'EU-West', latencyMs: 78 },
    { region: 'EU-West', latencyMs: 82 },
    { region: 'EU-West', latencyMs: 86 },
    { region: 'EU-West', latencyMs: 90 },
    { region: 'EU-West', latencyMs: 94 },
    { region: 'EU-West', latencyMs: 98 },
    { region: 'EU-West', latencyMs: 102 },
    { region: 'EU-West', latencyMs: 108 },
    { region: 'EU-West', latencyMs: 325 },
    // US-East (tight spread, no outliers)
    { region: 'US-East', latencyMs: 84 },
    { region: 'US-East', latencyMs: 90 },
    { region: 'US-East', latencyMs: 95 },
    { region: 'US-East', latencyMs: 99 },
    { region: 'US-East', latencyMs: 104 },
    { region: 'US-East', latencyMs: 108 },
    { region: 'US-East', latencyMs: 114 },
    { region: 'US-East', latencyMs: 119 },
    { region: 'US-East', latencyMs: 124 },
    { region: 'US-East', latencyMs: 130 },
    // AP-South (moderate spread, 2 extreme spikes)
    { region: 'AP-South', latencyMs: 118 },
    { region: 'AP-South', latencyMs: 124 },
    { region: 'AP-South', latencyMs: 130 },
    { region: 'AP-South', latencyMs: 136 },
    { region: 'AP-South', latencyMs: 142 },
    { region: 'AP-South', latencyMs: 148 },
    { region: 'AP-South', latencyMs: 154 },
    { region: 'AP-South', latencyMs: 162 },
    { region: 'AP-South', latencyMs: 360 },
    { region: 'AP-South', latencyMs: 395 },
  ],
};

const SCATTERPLOT_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-scatterplot-skewed-revenue',
  title: 'Active seats vs. monthly revenue ($)',
  description:
    'Account sizes spanning multiple orders of magnitude—linear scale crushes smaller teams into the corner, while a log scale separates every tier.',
  columns: [
    { key: 'seats', label: 'Active Seats', role: 'numeric-x', type: 'number', unit: 'seats' },
    { key: 'mrr', label: 'Monthly Revenue', role: 'numeric-y', type: 'number', unit: '$' },
    { key: 'plan', label: 'Plan', role: 'group', type: 'string' },
  ],
  rows: [
    { seats: 4, mrr: 45, plan: 'Starter' },
    { seats: 8, mrr: 85, plan: 'Starter' },
    { seats: 14, mrr: 140, plan: 'Starter' },
    { seats: 22, mrr: 210, plan: 'Starter' },
    { seats: 35, mrr: 340, plan: 'Starter' },
    { seats: 55, mrr: 620, plan: 'Growth' },
    { seats: 85, mrr: 980, plan: 'Growth' },
    { seats: 130, mrr: 1650, plan: 'Growth' },
    { seats: 190, mrr: 2450, plan: 'Growth' },
    { seats: 260, mrr: 3800, plan: 'Growth' },
    { seats: 380, mrr: 7400, plan: 'Enterprise' },
    { seats: 520, mrr: 14500, plan: 'Enterprise' },
    { seats: 740, mrr: 29000, plan: 'Enterprise' },
    { seats: 960, mrr: 48000, plan: 'Enterprise' },
  ],
};

const HEATMAP_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-heatmap-spike-washout',
  title: 'Error events by day and time window',
  description:
    'One 240-event outage spike washes out normal activity between 2 and 48 unless the color scale is capped.',
  columns: [
    { key: 'window', label: 'Time Window', role: 'category-x', type: 'string' },
    { key: 'day', label: 'Day', role: 'category-y', type: 'string' },
    { key: 'errors', label: 'Errors', role: 'value', type: 'number', unit: 'events' },
  ],
  rows: [
    { window: '00–04', day: 'Mon', errors: 4 },
    { window: '04–08', day: 'Mon', errors: 12 },
    { window: '08–12', day: 'Mon', errors: 32 },
    { window: '12–16', day: 'Mon', errors: 38 },
    { window: '16–20', day: 'Mon', errors: 19 },
    { window: '20–24', day: 'Mon', errors: 7 },
    { window: '00–04', day: 'Tue', errors: 5 },
    { window: '04–08', day: 'Tue', errors: 16 },
    { window: '08–12', day: 'Tue', errors: 44 },
    { window: '12–16', day: 'Tue', errors: 240 }, // Single incident spike
    { window: '16–20', day: 'Tue', errors: 28 },
    { window: '20–24', day: 'Tue', errors: 9 },
    { window: '00–04', day: 'Wed', errors: 3 },
    { window: '04–08', day: 'Wed', errors: 14 },
    { window: '08–12', day: 'Wed', errors: 39 },
    { window: '12–16', day: 'Wed', errors: 46 },
    { window: '16–20', day: 'Wed', errors: 24 },
    { window: '20–24', day: 'Wed', errors: 8 },
    { window: '00–04', day: 'Thu', errors: 6 },
    { window: '04–08', day: 'Thu', errors: 18 },
    { window: '08–12', day: 'Thu', errors: 42 },
    { window: '12–16', day: 'Thu', errors: 48 },
    { window: '16–20', day: 'Thu', errors: 26 },
    { window: '20–24', day: 'Thu', errors: 10 },
  ],
};

export const COMPARISON_SCENARIOS: Record<string, ComparisonScenario> = {
  'donut-chart': {
    id: 'compare-donut-chart',
    chartId: 'donut-chart',
    title: '10 slices in a donut vs. a sorted bar chart',
    dataset: DONUT_COMPARISON_DATASET,
    bad: {
      chartId: 'donut-chart',
      label: '10-slice donut',
      explanation:
        'Ten slices create nearly identical angles and tiny slivers. Readers have to bounce back and forth between the ring and legend just to rank channels.',
    },
    good: {
      chartId: 'bar-chart',
      label: 'Sorted horizontal bar',
      explanation:
        'Switching the exact same data to sorted horizontal bars puts every channel on one zero baseline, making rank order and small gaps immediately clear.',
      transform: { sortOrder: 'desc', topN: null },
    },
  },
  'bar-chart': {
    id: 'compare-bar-chart',
    chartId: 'bar-chart',
    title: 'Truncated value axis vs. honest zero baseline',
    dataset: BAR_COMPARISON_DATASET,
    bad: {
      chartId: 'bar-chart',
      label: 'Truncated axis (starts at 78)',
      explanation:
        'Starting the axis at 78 turns a modest 7-point gap (88 vs. 81) into a bar that looks more than three times longer, misleading anyone scanning quickly.',
      overrides: { forceAxisMin: 78 },
    },
    good: {
      chartId: 'bar-chart',
      label: 'Honest zero baseline',
      explanation:
        'Anchoring the value axis at zero keeps bar lengths proportional to the real scores so viewers judge the true size of the difference.',
      overrides: { forceAxisMin: 0 },
    },
  },
  'line-chart': {
    id: 'compare-line-chart',
    chartId: 'line-chart',
    title: '7-line spaghetti chart vs. focused spotlight',
    dataset: LINE_COMPARISON_DATASET,
    bad: {
      chartId: 'line-chart',
      label: '7-line spaghetti chart',
      explanation:
        'Giving all seven overlapping lines bright colors turns the chart into tangled spaghetti where neither the rising star nor the declining module stands out.',
    },
    good: {
      chartId: 'line-chart',
      label: 'Spotlight 2 key lines',
      explanation:
        'Highlighting the two focal lines while muting the other five into soft background context preserves full context while making the main shift unmistakable.',
      overrides: { spotlightSeriesCount: 2 },
    },
  },
  'area-chart': {
    id: 'compare-area-chart',
    chartId: 'area-chart',
    title: 'Overlapping opaque areas vs. clean multi-line',
    dataset: AREA_COMPARISON_DATASET,
    bad: {
      chartId: 'area-chart',
      label: 'Overlapping opaque areas',
      explanation:
        'Heavy filled areas overlap and block the series behind them, making crossings hard to read and risking confusion with a stacked total.',
      overrides: { opaqueBlob: true },
    },
    good: {
      chartId: 'line-chart',
      label: 'Clean multi-line chart',
      explanation:
        'Removing the solid fills lets all three series cross cleanly without hiding each other, so every peak and dip stays readable.',
    },
  },
  'stacked-bar-chart': {
    id: 'compare-stacked-bar-chart',
    chartId: 'stacked-bar-chart',
    title: 'Unsorted alphabetical stacks vs. sorted by total',
    dataset: STACKED_BAR_COMPARISON_DATASET,
    bad: {
      chartId: 'stacked-bar-chart',
      label: 'Alphabetical order',
      explanation:
        'Leaving squads in alphabetical order forces readers to mentally compare jagged bar heights across the chart to figure out which team carries the largest load.',
    },
    good: {
      chartId: 'stacked-bar-chart',
      label: 'Sorted by combined total',
      explanation:
        'Sorting categories by their combined total instantly reveals overall workload ranking while keeping the bottom segment aligned on zero.',
      transform: { sortOrder: 'desc', topN: null },
    },
  },
  treemap: {
    id: 'compare-treemap',
    chartId: 'treemap',
    title: 'Close-valued treemap tiles vs. sorted bars',
    dataset: TREEMAP_COMPARISON_DATASET,
    bad: {
      chartId: 'treemap',
      label: 'Similar-sized tiles',
      explanation:
        'When values are close together, rectangles with different aspect ratios make it hard to tell whether a tall narrow tile is bigger than a wide short one.',
    },
    good: {
      chartId: 'bar-chart',
      label: 'Sorted horizontal bar',
      explanation:
        'Flattening the same items onto a shared zero baseline makes even a $1k difference between tools immediately obvious.',
      transform: { sortOrder: 'desc', topN: null },
    },
  },
  histogram: {
    id: 'compare-histogram',
    chartId: 'histogram',
    title: 'Too few giant bins vs. balanced bin intervals',
    dataset: HISTOGRAM_COMPARISON_DATASET,
    bad: {
      chartId: 'histogram',
      label: 'Too few bins (3 buckets)',
      explanation:
        'Lumping all measurements into 3 oversized buckets completely hides the gap between fast cached hits and slow database queries.',
      overrides: { binCountOverride: 3 },
    },
    good: {
      chartId: 'histogram',
      label: 'Balanced bins (10 intervals)',
      explanation:
        'Using 10 evenly spaced intervals clearly reveals the two distinct latency clusters without breaking the chart into noisy single-value spikes.',
      overrides: { binCountOverride: 10 },
    },
  },
  'box-plot': {
    id: 'compare-box-plot',
    chartId: 'box-plot',
    title: 'Raw min–max whiskers vs. Tukey 1.5×IQR outliers',
    dataset: BOX_PLOT_COMPARISON_DATASET,
    bad: {
      chartId: 'box-plot',
      label: 'Raw min–max whiskers',
      explanation:
        'Stretching whiskers all the way to the single highest spike hides true outliers and makes normal region latency look much more erratic than it is.',
      overrides: { rawMinMaxWhiskers: true },
    },
    good: {
      chartId: 'box-plot',
      label: 'Tukey 1.5×IQR + outlier dots',
      explanation:
        'Capping whiskers at 1.5× the middle spread separates typical performance from isolated outage spikes, flagging outliers as distinct dots.',
      overrides: { rawMinMaxWhiskers: false },
    },
  },
  scatterplot: {
    id: 'compare-scatterplot',
    chartId: 'scatterplot',
    title: 'Linear scale crush vs. logarithmic value axis',
    dataset: SCATTERPLOT_COMPARISON_DATASET,
    bad: {
      chartId: 'scatterplot',
      label: 'Linear scale (crushed cluster)',
      explanation:
        'A few huge enterprise accounts stretch the linear revenue axis so far that most starter and growth teams pile into an unreadable sliver near zero.',
      overrides: { logScale: false },
    },
    good: {
      chartId: 'scatterplot',
      label: 'Log scale (spread across tiers)',
      explanation:
        'Switching the revenue axis to a log scale gives every order of magnitude equal breathing room, revealing the steady upward pattern across all plans.',
      overrides: { logScale: true },
    },
  },
  heatmap: {
    id: 'compare-heatmap',
    chartId: 'heatmap',
    title: 'Spike-skewed color ramp vs. capped color scale',
    dataset: HEATMAP_COMPARISON_DATASET,
    bad: {
      chartId: 'heatmap',
      label: 'Uncapped scale (washed out)',
      explanation:
        'A single 240-event outage spike stretches the color ramp so far that all everyday error counts between 3 and 48 collapse into nearly the same dark shade.',
    },
    good: {
      chartId: 'heatmap',
      label: 'Capped scale (readable contrast)',
      explanation:
        'Capping the color scale near the typical upper range restores clear contrast across normal work hours while keeping the spike brightest.',
      overrides: { capVisualMapMax: 55 },
    },
  },
};

export function getComparisonScenario(
  chartId: string,
): ComparisonScenario | undefined {
  return Object.hasOwn(COMPARISON_SCENARIOS, chartId)
    ? COMPARISON_SCENARIOS[chartId]
    : undefined;
}
