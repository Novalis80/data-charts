import type { ChartBuildOverrides } from '../charts/optionBuilders';
import type { TabularDataset } from '../domain/dataset';
import type { DatasetTransformOptions } from '../domain/datasetTransforms';
import {
  BUMP_CHART_DATASET,
  CANDLESTICK_CHART_DATASET,
  GAUGE_CHART_DATASET,
  POPULATION_PYRAMID_DATASET,
  SANKEY_DIAGRAM_DATASET,
  SLOPE_CHART_DATASET,
  STREAMGRAPH_DATASET,
  SUNBURST_CHART_DATASET,
} from './sampleDatasets';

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

const COLUMN_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-column-long-labels',
  title: 'Support tickets across 12 product areas',
  description:
    'Twelve long category names that collide on a horizontal axis in vertical columns, but read effortlessly as horizontal bars.',
  columns: [
    { key: 'area', label: 'Product Area', role: 'category', type: 'string' },
    { key: 'tickets', label: 'Tickets', role: 'value', type: 'number', unit: 'tickets' },
  ],
  rows: [
    { area: 'Billing & Invoices', tickets: 164 },
    { area: 'SSO & Permissions', tickets: 142 },
    { area: 'CSV Data Import', tickets: 128 },
    { area: 'Workspace Roles', tickets: 112 },
    { area: 'Webhook Retries', tickets: 96 },
    { area: 'Mobile Offline Sync', tickets: 84 },
    { area: 'Audit Log Export', tickets: 73 },
    { area: 'Custom Branding', tickets: 65 },
    { area: 'API Rate Limits', tickets: 58 },
    { area: 'Slack Notifications', tickets: 49 },
    { area: 'Saved Dashboards', tickets: 41 },
    { area: 'Email Digests', tickets: 32 },
  ],
};

const GROUPED_BAR_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-grouped-bar-truncated',
  title: 'Quarterly feature adoption by plan (%)',
  description:
    'Close adoption percentages across plans where truncating the axis exaggerates modest differences.',
  columns: [
    { key: 'quarter', label: 'Quarter', role: 'category', type: 'string' },
    { key: 'plan', label: 'Plan', role: 'series', type: 'string' },
    { key: 'adoption', label: 'Adoption', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { quarter: 'Q1', plan: 'Starter', adoption: 72 },
    { quarter: 'Q1', plan: 'Growth', adoption: 78 },
    { quarter: 'Q1', plan: 'Enterprise', adoption: 82 },
    { quarter: 'Q2', plan: 'Starter', adoption: 74 },
    { quarter: 'Q2', plan: 'Growth', adoption: 80 },
    { quarter: 'Q2', plan: 'Enterprise', adoption: 85 },
    { quarter: 'Q3', plan: 'Starter', adoption: 76 },
    { quarter: 'Q3', plan: 'Growth', adoption: 83 },
    { quarter: 'Q3', plan: 'Enterprise', adoption: 87 },
    { quarter: 'Q4', plan: 'Starter', adoption: 79 },
    { quarter: 'Q4', plan: 'Growth', adoption: 85 },
    { quarter: 'Q4', plan: 'Enterprise', adoption: 90 },
  ],
};

const BULLET_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-bullet-target-context',
  title: 'Q4 team KPIs with attainment targets (%)',
  description:
    'Without target markers, a 74% score looks decent—adding bullet targets reveals which KPIs actually missed goal.',
  columns: [
    { key: 'kpi', label: 'KPI', role: 'category', type: 'string' },
    { key: 'actual', label: 'Actual', role: 'value', type: 'number', unit: '%' },
    { key: 'target', label: 'Target', role: 'target', type: 'number', unit: '%' },
  ],
  rows: [
    { kpi: 'Trial Activation', actual: 86, target: 80 },
    { kpi: '30-Day Retention', actual: 74, target: 84 },
    { kpi: 'Self-Serve Revenue', actual: 94, target: 90 },
    { kpi: 'Support SLA Met', actual: 88, target: 95 },
    { kpi: 'Feature Adoption', actual: 69, target: 75 },
  ],
};

const RADAR_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-radar-spiderweb',
  title: 'Component quality audit across 5 teams (0–100)',
  description:
    'Five overlapping polygons turn into an unreadable spiderweb unless you spotlight 2 focal profiles.',
  columns: [
    { key: 'metric', label: 'Metric', role: 'category', type: 'string' },
    { key: 'team', label: 'Team', role: 'series', type: 'string' },
    { key: 'score', label: 'Score', role: 'value', type: 'number', unit: 'pts' },
  ],
  rows: [
    { metric: 'Accessibility', team: 'Core UI', score: 94 },
    { metric: 'Performance', team: 'Core UI', score: 90 },
    { metric: 'Consistency', team: 'Core UI', score: 92 },
    { metric: 'Docs', team: 'Core UI', score: 86 },
    { metric: 'Tests', team: 'Core UI', score: 89 },
    { metric: 'Mobile', team: 'Core UI', score: 85 },
    { metric: 'Accessibility', team: 'Legacy App', score: 54 },
    { metric: 'Performance', team: 'Legacy App', score: 66 },
    { metric: 'Consistency', team: 'Legacy App', score: 48 },
    { metric: 'Docs', team: 'Legacy App', score: 44 },
    { metric: 'Tests', team: 'Legacy App', score: 52 },
    { metric: 'Mobile', team: 'Legacy App', score: 58 },
    { metric: 'Accessibility', team: 'Billing', score: 74 },
    { metric: 'Performance', team: 'Billing', score: 78 },
    { metric: 'Consistency', team: 'Billing', score: 72 },
    { metric: 'Docs', team: 'Billing', score: 65 },
    { metric: 'Tests', team: 'Billing', score: 80 },
    { metric: 'Mobile', team: 'Billing', score: 70 },
    { metric: 'Accessibility', team: 'Analytics', score: 68 },
    { metric: 'Performance', team: 'Analytics', score: 72 },
    { metric: 'Consistency', team: 'Analytics', score: 76 },
    { metric: 'Docs', team: 'Analytics', score: 70 },
    { metric: 'Tests', team: 'Analytics', score: 64 },
    { metric: 'Mobile', team: 'Analytics', score: 62 },
    { metric: 'Accessibility', team: 'Growth', score: 80 },
    { metric: 'Performance', team: 'Growth', score: 82 },
    { metric: 'Consistency', team: 'Growth', score: 70 },
    { metric: 'Docs', team: 'Growth', score: 62 },
    { metric: 'Tests', team: 'Growth', score: 71 },
    { metric: 'Mobile', team: 'Growth', score: 79 },
  ],
};

const ORDERED_BAR_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-ordered-bar-alphabetical',
  title: 'Top feature requests by customer votes',
  description:
    'Alphabetical order hides which requests lead demand, while sorting descending makes rank position effortless.',
  columns: [
    { key: 'feature', label: 'Feature', role: 'category', type: 'string' },
    { key: 'votes', label: 'Votes', role: 'value', type: 'number', unit: 'votes' },
  ],
  rows: [
    { feature: 'Audit Log Export', votes: 158 },
    { feature: 'CSV / JSON Profiler', votes: 342 },
    { feature: 'Custom Color Tokens', votes: 92 },
    { feature: 'Keyboard Shortcuts', votes: 278 },
    { feature: 'Role-Based Views', votes: 126 },
    { feature: 'Saved Filter Presets', votes: 231 },
    { feature: 'Slack Digest Alerts', votes: 194 },
  ],
};

const DOT_PLOT_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-dot-plot-narrow-range',
  title: 'Reliability score by microservice (out of 100)',
  description:
    'Scores tightly clustered between 86 and 97—truncating bars distorts bar lengths, whereas a dot plot honestly encodes position.',
  columns: [
    { key: 'service', label: 'Service', role: 'category', type: 'string' },
    { key: 'score', label: 'Reliability', role: 'value', type: 'number', unit: 'pts' },
  ],
  rows: [
    { service: 'Auth Gateway', score: 97 },
    { service: 'Search Index', score: 95 },
    { service: 'Chart Engine', score: 93 },
    { service: 'Billing Sync', score: 91 },
    { service: 'Notification Queue', score: 89 },
    { service: 'Webhook Worker', score: 87 },
    { service: 'Export Pipeline', score: 86 },
  ],
};

const STACKED_AREA_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-stacked-area-wobbly-middle',
  title: 'Monthly active projects across 4 product lines',
  description:
    'Fluctuating stacked layers wobble the baseline of upper series, making individual trends hard to read until unstacked as lines.',
  columns: [
    { key: 'month', label: 'Month', role: 'time', type: 'date' },
    { key: 'product', label: 'Product Line', role: 'series', type: 'string' },
    { key: 'projects', label: 'Projects', role: 'value', type: 'number', unit: 'projects' },
  ],
  rows: [
    { month: 'Jul', product: 'Core Docs', projects: 210 },
    { month: 'Aug', product: 'Core Docs', projects: 320 },
    { month: 'Sep', product: 'Core Docs', projects: 190 },
    { month: 'Oct', product: 'Core Docs', projects: 340 },
    { month: 'Nov', product: 'Core Docs', projects: 230 },
    { month: 'Dec', product: 'Core Docs', projects: 360 },
    { month: 'Jul', product: 'Boards', projects: 160 },
    { month: 'Aug', product: 'Boards', projects: 165 },
    { month: 'Sep', product: 'Boards', projects: 170 },
    { month: 'Oct', product: 'Boards', projects: 176 },
    { month: 'Nov', product: 'Boards', projects: 182 },
    { month: 'Dec', product: 'Boards', projects: 190 },
    { month: 'Jul', product: 'Automations', projects: 110 },
    { month: 'Aug', product: 'Automations', projects: 135 },
    { month: 'Sep', product: 'Automations', projects: 162 },
    { month: 'Oct', product: 'Automations', projects: 194 },
    { month: 'Nov', product: 'Automations', projects: 228 },
    { month: 'Dec', product: 'Automations', projects: 265 },
    { month: 'Jul', product: 'Insights', projects: 145 },
    { month: 'Aug', product: 'Insights', projects: 132 },
    { month: 'Sep', product: 'Insights', projects: 120 },
    { month: 'Oct', product: 'Insights', projects: 108 },
    { month: 'Nov', product: 'Insights', projects: 96 },
    { month: 'Dec', product: 'Insights', projects: 84 },
  ],
};

const PIE_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-pie-9-close-slices',
  title: 'Budget allocation across 9 categories (%)',
  description:
    'Nine similarly sized slices make angle judgment nearly impossible, whereas sorted horizontal bars show exact rank instantly.',
  columns: [
    { key: 'category', label: 'Category', role: 'category', type: 'string' },
    { key: 'share', label: 'Share', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { category: 'Engineering', share: 18 },
    { category: 'Cloud Infra', share: 15 },
    { category: 'Design & UX', share: 13 },
    { category: 'Customer Support', share: 12 },
    { category: 'Security & Ops', share: 11 },
    { category: 'Docs & DevRel', share: 10 },
    { category: 'QA & Tooling', share: 8 },
    { category: 'Research', share: 7 },
    { category: 'Community Events', share: 6 },
  ],
};

const BUBBLE_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-bubble-skewed-y',
  title: 'Adoption vs. ARR sized by active teams',
  description:
    'Skewed revenue values crush smaller segments near zero on a linear axis, while a log Y-axis separates every tier cleanly.',
  columns: [
    { key: 'segment', label: 'Segment', role: 'category', type: 'string' },
    { key: 'adoptionPct', label: 'Adoption', role: 'numeric-x', type: 'number', unit: '%' },
    { key: 'arr', label: 'Annual Revenue', role: 'numeric-y', type: 'number', unit: '$k' },
    { key: 'teams', label: 'Active Teams', role: 'size', type: 'number', unit: 'teams' },
    { key: 'tier', label: 'Tier', role: 'group', type: 'string' },
  ],
  rows: [
    { segment: 'Solo Builders', adoptionPct: 28, arr: 12, teams: 460, tier: 'Starter' },
    { segment: 'Small Studios', adoptionPct: 42, arr: 28, teams: 290, tier: 'Starter' },
    { segment: 'Seed Startups', adoptionPct: 54, arr: 64, teams: 210, tier: 'Starter' },
    { segment: 'Mid-Market SaaS', adoptionPct: 65, arr: 240, teams: 320, tier: 'Growth' },
    { segment: 'Product Agencies', adoptionPct: 72, arr: 410, teams: 175, tier: 'Growth' },
    { segment: 'Fintech Teams', adoptionPct: 81, arr: 980, teams: 140, tier: 'Enterprise' },
    { segment: 'Global Retail', adoptionPct: 89, arr: 2800, teams: 95, tier: 'Enterprise' },
  ],
};

const DIVERGING_BAR_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-diverging-bar-unsorted',
  title: 'Quarter-over-quarter NPS shift by team',
  description:
    'Unsorted alphabetical rows mix positive and negative bars randomly, while sorting splits winners and drops cleanly.',
  columns: [
    { key: 'team', label: 'Team', role: 'category', type: 'string' },
    { key: 'delta', label: 'NPS Change', role: 'value', type: 'number', unit: 'pts' },
  ],
  rows: [
    { team: 'Billing Portal', delta: -11 },
    { team: 'Chart Advisor', delta: 14 },
    { team: 'Docs & Guides', delta: 3 },
    { team: 'Legacy Export', delta: -16 },
    { team: 'Mobile Sync', delta: -5 },
    { team: 'Onboarding', delta: 18 },
    { team: 'Search & Filters', delta: 7 },
  ],
};

const DIVERGING_STACKED_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-diverging-stacked-alignment',
  title: 'Team survey sentiment by workflow (%)',
  description:
    'Bottom-aligned stacked columns scatter neutral and negative segments across different heights, while a centered diverging stack aligns sentiment at 0%.',
  columns: [
    { key: 'workflow', label: 'Workflow', role: 'category', type: 'string' },
    { key: 'sentiment', label: 'Sentiment', role: 'series', type: 'string' },
    { key: 'share', label: 'Share', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { workflow: 'Local Dev', sentiment: 'Strongly Disagree', share: 4 },
    { workflow: 'Local Dev', sentiment: 'Disagree', share: 8 },
    { workflow: 'Local Dev', sentiment: 'Neutral', share: 14 },
    { workflow: 'Local Dev', sentiment: 'Agree', share: 42 },
    { workflow: 'Local Dev', sentiment: 'Strongly Agree', share: 32 },
    { workflow: 'CI Pipeline', sentiment: 'Strongly Disagree', share: 12 },
    { workflow: 'CI Pipeline', sentiment: 'Disagree', share: 20 },
    { workflow: 'CI Pipeline', sentiment: 'Neutral', share: 18 },
    { workflow: 'CI Pipeline', sentiment: 'Agree', share: 32 },
    { workflow: 'CI Pipeline', sentiment: 'Strongly Agree', share: 18 },
    { workflow: 'Docs & Specs', sentiment: 'Strongly Disagree', share: 18 },
    { workflow: 'Docs & Specs', sentiment: 'Disagree', share: 24 },
    { workflow: 'Docs & Specs', sentiment: 'Neutral', share: 20 },
    { workflow: 'Docs & Specs', sentiment: 'Agree', share: 26 },
    { workflow: 'Docs & Specs', sentiment: 'Strongly Agree', share: 12 },
    { workflow: 'Code Review', sentiment: 'Strongly Disagree', share: 6 },
    { workflow: 'Code Review', sentiment: 'Disagree', share: 12 },
    { workflow: 'Code Review', sentiment: 'Neutral', share: 18 },
    { workflow: 'Code Review', sentiment: 'Agree', share: 40 },
    { workflow: 'Code Review', sentiment: 'Strongly Agree', share: 24 },
  ],
};

const WATERFALL_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-waterfall-cumulative-bridge',
  title: 'Quarterly ARR bridge ($k)',
  description:
    'Standalone columns show isolated deltas without cumulative progression, while a waterfall bridges each step cleanly.',
  columns: [
    { key: 'step', label: 'Step', role: 'category', type: 'string' },
    { key: 'delta', label: 'ARR Change', role: 'value', type: 'number', unit: '$k' },
  ],
  rows: [
    { step: 'Start ARR', delta: 240 },
    { step: 'New Deals', delta: 68 },
    { step: 'Expansion', delta: 34 },
    { step: 'Contraction', delta: -18 },
    { step: 'Churn', delta: -26 },
    { step: 'Reactivation', delta: 14 },
  ],
};

const FUNNEL_COMPARISON_DATASET: TabularDataset = {
  id: 'compare-funnel-vs-pie',
  title: 'Onboarding conversion stages (users)',
  description:
    'Sequential conversion stages are nested subsets, not independent slices of a 100% pie—a funnel shows true stage drop-off.',
  columns: [
    { key: 'stage', label: 'Stage', role: 'category', type: 'string' },
    { key: 'users', label: 'Users', role: 'value', type: 'number', unit: 'users' },
  ],
  rows: [
    { stage: 'Visited Site', users: 10000 },
    { stage: 'Started Trial', users: 3400 },
    { stage: 'Created Project', users: 1920 },
    { stage: 'Invited Team', users: 940 },
    { stage: 'Converted Paid', users: 420 },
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
  'column-chart': {
    id: 'compare-column-chart',
    chartId: 'column-chart',
    title: '12 cramped vertical columns vs. sorted horizontal bars',
    dataset: COLUMN_COMPARISON_DATASET,
    bad: {
      chartId: 'column-chart',
      label: '12 vertical columns',
      explanation:
        'Squeezing twelve long product names beneath vertical columns crowds the X-axis and forces tilted or truncated labels.',
    },
    good: {
      chartId: 'bar-chart',
      label: 'Horizontal bar chart',
      explanation:
        'Flipping the exact same categories to horizontal bars gives every label comfortable room to read left-to-right without rotation.',
      transform: { sortOrder: 'desc', topN: null },
    },
  },
  'grouped-bar-chart': {
    id: 'compare-grouped-bar-chart',
    chartId: 'grouped-bar-chart',
    title: 'Truncated axis clusters vs. honest zero baseline',
    dataset: GROUPED_BAR_COMPARISON_DATASET,
    bad: {
      chartId: 'grouped-bar-chart',
      label: 'Truncated axis (starts at 65%)',
      explanation:
        'Starting the vertical axis at 65% makes an 82% Enterprise score look more than twice as large as Starter’s 72%, distorting the real gap.',
      overrides: { forceAxisMin: 65 },
    },
    good: {
      chartId: 'grouped-bar-chart',
      label: 'Honest zero baseline',
      explanation:
        'Anchoring every cluster at zero keeps all bar heights proportional so viewers see the steady, realistic lift across plans.',
      overrides: { forceAxisMin: 0 },
    },
  },
  'bullet-chart': {
    id: 'compare-bullet-chart',
    chartId: 'bullet-chart',
    title: 'Bars without goals vs. bullet target markers',
    dataset: BULLET_COMPARISON_DATASET,
    bad: {
      chartId: 'bar-chart',
      label: 'Actuals only (no targets)',
      explanation:
        'Plain bars show that Support SLA hit 88%, which looks strong in isolation—hiding the fact that it fell short of its 95% target.',
    },
    good: {
      chartId: 'bullet-chart',
      label: 'Bullet chart with targets',
      explanation:
        'Layering each KPI’s perpendicular target tick on the exact same dataset immediately highlights which goals were beaten and which missed.',
    },
  },
  'radar-chart': {
    id: 'compare-radar-chart',
    chartId: 'radar-chart',
    title: '5-polygon spiderweb vs. 2 focused profiles',
    dataset: RADAR_COMPARISON_DATASET,
    bad: {
      chartId: 'radar-chart',
      label: '5 overlapping polygons',
      explanation:
        'Stacking five bright polygons on radial spokes creates a tangled web where overlapping fills make individual teams impossible to trace.',
    },
    good: {
      chartId: 'radar-chart',
      label: 'Spotlight 2 key profiles',
      explanation:
        'Highlighting the two focal teams while muting the remaining three into subtle context preserves the full benchmark without visual clutter.',
      overrides: { spotlightSeriesCount: 2 },
    },
  },
  'ordered-bar-chart': {
    id: 'compare-ordered-bar-chart',
    chartId: 'ordered-bar-chart',
    title: 'Alphabetical bars vs. rank-ordered bars',
    dataset: ORDERED_BAR_COMPARISON_DATASET,
    bad: {
      chartId: 'bar-chart',
      label: 'Alphabetical order',
      explanation:
        'Sorting by feature name forces readers to scan up and down the entire list just to figure out which request is #1, #2, or #3.',
    },
    good: {
      chartId: 'ordered-bar-chart',
      label: 'Sorted by rank (High → Low)',
      explanation:
        'Ordering bars from highest to lowest turns the exact same data into an instant priority list where rank order reads in one glance.',
      transform: { sortOrder: 'desc', topN: null },
    },
  },
  'dot-plot': {
    id: 'compare-dot-plot',
    chartId: 'dot-plot',
    title: 'Truncated bars vs. honest Cleveland dot plot',
    dataset: DOT_PLOT_COMPARISON_DATASET,
    bad: {
      chartId: 'bar-chart',
      label: 'Truncated bar axis (starts at 82)',
      explanation:
        'Cutting off the zero baseline on bars makes 97 look nearly four times larger than 86 because viewers judge full bar length.',
      overrides: { forceAxisMin: 82 },
    },
    good: {
      chartId: 'dot-plot',
      label: 'Cleveland dot plot',
      explanation:
        'Dots encode value by position rather than filled length, so zooming into the 85–98 range reveals small reliability differences honestly.',
    },
  },
  'stacked-area-chart': {
    id: 'compare-stacked-area-chart',
    chartId: 'stacked-area-chart',
    title: 'Wobbly stacked layers vs. unstacked multi-line',
    dataset: STACKED_AREA_COMPARISON_DATASET,
    bad: {
      chartId: 'stacked-area-chart',
      label: 'Stacked fluctuating layers',
      explanation:
        'Wild swings in the bottom layer shake every layer above it, making it look like Boards is bouncing wildly even though it grows steadily.',
    },
    good: {
      chartId: 'line-chart',
      label: 'Unstacked multi-line',
      explanation:
        'Putting every product line back on the same flat baseline reveals the real story: Boards and Automations grow smoothly while Insights declines.',
    },
  },
  'pie-chart': {
    id: 'compare-pie-chart',
    chartId: 'pie-chart',
    title: '9 close pie slices vs. sorted horizontal bars',
    dataset: PIE_COMPARISON_DATASET,
    bad: {
      chartId: 'pie-chart',
      label: '9 similar-sized slices',
      explanation:
        'With nine slices between 6% and 18%, slice angles look nearly identical and readers cannot tell whether 12% is bigger than 11%.',
    },
    good: {
      chartId: 'ordered-bar-chart',
      label: 'Sorted horizontal bars',
      explanation:
        'Moving the same percentages onto a shared zero baseline makes every 1% step and overall ranking unmistakable.',
      transform: { sortOrder: 'desc', topN: null },
    },
  },
  'bubble-chart': {
    id: 'compare-bubble-chart',
    chartId: 'bubble-chart',
    title: 'Linear axis crush vs. logarithmic Y-axis',
    dataset: BUBBLE_COMPARISON_DATASET,
    bad: {
      chartId: 'bubble-chart',
      label: 'Linear revenue axis',
      explanation:
        'One $2.8M Enterprise segment stretches the linear axis so far that all Starter and Growth bubbles pile together at the bottom.',
      overrides: { logScale: false },
    },
    good: {
      chartId: 'bubble-chart',
      label: 'Logarithmic Y-axis',
      explanation:
        'Switching the Y-axis to a log scale spreads every order of magnitude cleanly while keeping bubble area strictly proportional to team count.',
      overrides: { logScale: true },
    },
  },
  'diverging-bar-chart': {
    id: 'compare-diverging-bar-chart',
    chartId: 'diverging-bar-chart',
    title: 'Unsorted gains & drops vs. sorted divergence',
    dataset: DIVERGING_BAR_COMPARISON_DATASET,
    bad: {
      chartId: 'diverging-bar-chart',
      label: 'Alphabetical order',
      explanation:
        'Mixing positive and negative bars in alphabetical order creates a jagged zigzag that slows down spotting biggest winners and regressions.',
    },
    good: {
      chartId: 'diverging-bar-chart',
      label: 'Sorted from gain to drop',
      explanation:
        'Sorting descending groups all positive improvements at the top and negative drops at the bottom, framing the zero split immediately.',
      transform: { sortOrder: 'desc', topN: null },
    },
  },
  'diverging-stacked-bar-chart': {
    id: 'compare-diverging-stacked-bar-chart',
    chartId: 'diverging-stacked-bar-chart',
    title: 'Bottom-aligned stacked columns vs. centered diverging stack',
    dataset: DIVERGING_STACKED_COMPARISON_DATASET,
    bad: {
      chartId: 'stacked-bar-chart',
      label: 'Bottom-aligned stacked columns',
      explanation:
        'Stacking all five survey categories upward from zero scatters the neutral and positive segments at uneven heights, hiding net sentiment.',
    },
    good: {
      chartId: 'diverging-stacked-bar-chart',
      label: 'Centered diverging stack',
      explanation:
        'Aligning the neutral midpoint at 0% pushes positive agreement right and disagreement left so net sentiment compares effortlessly across rows.',
    },
  },
  'waterfall-chart': {
    id: 'compare-waterfall-chart',
    chartId: 'waterfall-chart',
    title: 'Isolated delta columns vs. cumulative waterfall',
    dataset: WATERFALL_COMPARISON_DATASET,
    bad: {
      chartId: 'column-chart',
      label: 'Standalone columns',
      explanation:
        'Plotting each revenue change from zero shows individual deltas, but hides how they build up or subtract from the starting ARR total.',
    },
    good: {
      chartId: 'waterfall-chart',
      label: 'Cumulative waterfall',
      explanation:
        'Floating each gain and drop from the running subtotal visually bridges Opening ARR to the ending total step by step.',
    },
  },
  'funnel-chart': {
    id: 'compare-funnel-chart',
    chartId: 'funnel-chart',
    title: 'Sequential stages in a pie vs. conversion funnel',
    dataset: FUNNEL_COMPARISON_DATASET,
    bad: {
      chartId: 'pie-chart',
      label: 'Pie chart of stages',
      explanation:
        'Pie slices imply independent parts of a 100% total, which is false for a funnel where paid users are already counted inside site visitors.',
    },
    good: {
      chartId: 'funnel-chart',
      label: 'Ordered conversion funnel',
      explanation:
        'Stepping sequentially from top to bottom honestly shows progressive drop-off between onboarding stages without falsely summing subsets.',
    },
  },
  'sankey-diagram': {
    id: 'compare-sankey-diagram',
    chartId: 'sankey-diagram',
    title: 'Sparse source-target matrix vs. directional flow',
    dataset: SANKEY_DIAGRAM_DATASET,
    bad: {
      chartId: 'heatmap',
      label: 'Sparse source × target heatmap',
      explanation:
        'A matrix grid leaves most cells blank and breaks multi-step journeys apart, hiding how acquisition volume flows through activation into paid plans.',
    },
    good: {
      chartId: 'sankey-diagram',
      label: '3-stage Sankey flow',
      explanation:
        'Proportional ribbons connect stages left to right so you immediately see where volume splits, converts, or drops off.',
    },
  },
  'slope-chart': {
    id: 'compare-slope-chart',
    chartId: 'slope-chart',
    title: 'Grouped bars vs. direct before-and-after slopes',
    dataset: SLOPE_CHART_DATASET,
    bad: {
      chartId: 'grouped-bar-chart',
      label: 'Grouped 2024 vs. 2025 bars',
      explanation:
        'Side-by-side bars force your eye to jump between pairs to judge direction and hide rank crossovers between segments.',
    },
    good: {
      chartId: 'slope-chart',
      label: 'Spotlighted slope chart',
      explanation:
        'Connecting 2024 straight to 2025 makes upward climbers (Startups) and downward sliders (Design Agencies) unmistakable at a glance.',
      overrides: {
        spotlightSeries: ['Startups', 'Design Agencies'],
      },
    },
  },
  'bump-chart': {
    id: 'compare-bump-chart',
    chartId: 'bump-chart',
    title: 'Uninverted rank line vs. top-down bump chart',
    dataset: BUMP_CHART_DATASET,
    bad: {
      chartId: 'line-chart',
      label: 'Standard bottom-up line chart',
      explanation:
        'Putting Rank #1 at the bottom makes the rising winner (Workflows) look like it is crashing downward.',
    },
    good: {
      chartId: 'bump-chart',
      label: 'Inverted top-down bump chart',
      explanation:
        'Placing #1 at the top aligns visual height with rank so crossovers and leaders read intuitively.',
    },
  },
  'sunburst-chart': {
    id: 'compare-sunburst-chart',
    chartId: 'sunburst-chart',
    title: 'Flattened pie slices vs. 2-level hierarchy',
    dataset: SUNBURST_CHART_DATASET,
    bad: {
      chartId: 'pie-chart',
      label: 'Flat 8-slice pie chart',
      explanation:
        'Flattening every service into one ring erases which department owns which spend and clutters the circle with eight small slices.',
    },
    good: {
      chartId: 'sunburst-chart',
      label: '2-ring hierarchical sunburst',
      explanation:
        'Inner rings summarize department totals while outer rings break out individual services in the same color family.',
    },
  },
  'gauge-chart': {
    id: 'compare-gauge-chart',
    chartId: 'gauge-chart',
    title: 'Space-hungry speedometer vs. compact bullet KPIs',
    dataset: {
      id: 'compare-gauge-sla-kpis',
      title: 'Operational health KPIs vs. monthly target',
      description:
        'Three operational health metrics compared against targets—a gauge can only fit one number at a time, while bullet bars compare all three compactly.',
      columns: GAUGE_CHART_DATASET.columns,
      rows: [
        { metric: 'SLA Health', score: 82, target: 85 },
        { metric: 'API Latency Goal', score: 91, target: 90 },
        { metric: 'Support CSAT', score: 74, target: 85 },
      ],
    },
    bad: {
      chartId: 'gauge-chart',
      label: 'Oversized single-value gauge',
      explanation:
        'A speedometer consumes a large block of dashboard space for a single number (82%) and hides both the 85% target and sibling KPIs.',
    },
    good: {
      chartId: 'bullet-chart',
      label: 'Compact bullet chart with targets',
      explanation:
        'Linear bullet bars fit all three KPIs cleanly in the same space with explicit white target markers so gaps pop immediately.',
    },
  },
  streamgraph: {
    id: 'compare-streamgraph',
    chartId: 'streamgraph',
    title: 'Tangled lines vs. centered organic stream',
    dataset: STREAMGRAPH_DATASET,
    bad: {
      chartId: 'line-chart',
      label: 'Overlapping multi-line chart',
      explanation:
        'When your story is macro ebb-and-flow across topics rather than exact point readings, crossing lines add visual noise.',
    },
    good: {
      chartId: 'streamgraph',
      label: 'Centered streamgraph waves',
      explanation:
        'Flowing stacked ribbons around a centered baseline highlight seasonal surges and overall topic momentum effortlessly.',
    },
  },
  'candlestick-chart': {
    id: 'compare-candlestick-chart',
    chartId: 'candlestick-chart',
    title: 'Single-price line vs. full OHLC candlesticks',
    dataset: CANDLESTICK_CHART_DATASET,
    bad: {
      chartId: 'line-chart',
      label: 'Open-price-only line chart',
      explanation:
        'Plotting a single number per session hides intraday swings, reversals, and how wide each day’s trading range really was.',
    },
    good: {
      chartId: 'candlestick-chart',
      label: 'OHLC candlestick chart',
      explanation:
        'Bodies show open-to-close direction (green up, rose down) while wicks expose the full daily high-to-low volatility.',
    },
  },
  'population-pyramid': {
    id: 'compare-population-pyramid',
    chartId: 'population-pyramid',
    title: 'One-sided stacked bar vs. mirrored pyramid',
    dataset: POPULATION_PYRAMID_DATASET,
    bad: {
      chartId: 'stacked-bar-chart',
      label: 'One-sided stacked bar chart',
      explanation:
        'Stacking Desktop on top of Mobile forces Desktop bars to start at shifting baselines, hiding how age skews differ between platforms.',
    },
    good: {
      chartId: 'population-pyramid',
      label: 'Mirrored population pyramid',
      explanation:
        'Anchoring both platforms at a shared center zero line makes the younger Mobile skew vs. older Desktop skew jump out immediately.',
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
