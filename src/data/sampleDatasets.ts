import type { TabularDataset } from '../domain/dataset';

export const BAR_CHART_DATASET: TabularDataset = {
  id: 'sample-bar-support-topics',
  title: 'Support requests by topic (Q4)',
  description:
    'Discrete named categories sorted from highest to lowest volume so bar lengths compare effortlessly.',
  columns: [
    { key: 'topic', label: 'Topic', role: 'category', type: 'string' },
    {
      key: 'tickets',
      label: 'Tickets',
      role: 'value',
      type: 'number',
      unit: 'tickets',
    },
  ],
  rows: [
    { topic: 'Billing & Invoices', tickets: 184 },
    { topic: 'Permissions & SSO', tickets: 142 },
    { topic: 'CSV Data Import', tickets: 118 },
    { topic: 'Mobile Sync', tickets: 89 },
    { topic: 'Webhook Limits', tickets: 61 },
    { topic: 'Custom Themes', tickets: 38 },
  ],
};

export const LINE_CHART_DATASET: TabularDataset = {
  id: 'sample-line-weekly-teams',
  title: 'Weekly active teams by platform',
  description:
    'Regular weekly time intervals comparing two clear product lines without spaghetti clutter.',
  columns: [
    { key: 'week', label: 'Week', role: 'time', type: 'date' },
    { key: 'platform', label: 'Platform', role: 'series', type: 'string' },
    {
      key: 'activeTeams',
      label: 'Active teams',
      role: 'value',
      type: 'number',
      unit: 'teams',
    },
  ],
  rows: [
    { week: 'W01', platform: 'Web App', activeTeams: 320 },
    { week: 'W02', platform: 'Web App', activeTeams: 348 },
    { week: 'W03', platform: 'Web App', activeTeams: 340 },
    { week: 'W04', platform: 'Web App', activeTeams: 382 },
    { week: 'W05', platform: 'Web App', activeTeams: 410 },
    { week: 'W06', platform: 'Web App', activeTeams: 438 },
    { week: 'W07', platform: 'Web App', activeTeams: 462 },
    { week: 'W08', platform: 'Web App', activeTeams: 495 },
    { week: 'W01', platform: 'Mobile', activeTeams: 190 },
    { week: 'W02', platform: 'Mobile', activeTeams: 205 },
    { week: 'W03', platform: 'Mobile', activeTeams: 218 },
    { week: 'W04', platform: 'Mobile', activeTeams: 229 },
    { week: 'W05', platform: 'Mobile', activeTeams: 244 },
    { week: 'W06', platform: 'Mobile', activeTeams: 261 },
    { week: 'W07', platform: 'Mobile', activeTeams: 274 },
    { week: 'W08', platform: 'Mobile', activeTeams: 298 },
  ],
};

export const DONUT_CHART_DATASET: TabularDataset = {
  id: 'sample-donut-acquisition-share',
  title: 'Sign-up share by channel',
  description:
    'Four clean part-to-whole shares summing to 100%, ordered clockwise from the largest slice.',
  columns: [
    { key: 'channel', label: 'Channel', role: 'category', type: 'string' },
    { key: 'share', label: 'Share', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { channel: 'Organic Search', share: 46 },
    { channel: 'Direct', share: 27 },
    { channel: 'Community & Docs', share: 17 },
    { channel: 'Other', share: 10 },
  ],
};

export const AREA_CHART_DATASET: TabularDataset = {
  id: 'sample-area-monthly-requests',
  title: 'Monthly API volume (thousands)',
  description:
    'Single-series monthly volume anchored at zero to highlight steady cumulative growth over time.',
  columns: [
    { key: 'month', label: 'Month', role: 'time', type: 'date' },
    {
      key: 'requests',
      label: 'API Requests',
      role: 'value',
      type: 'number',
      unit: 'k',
    },
  ],
  rows: [
    { month: 'May', requests: 142 },
    { month: 'Jun', requests: 168 },
    { month: 'Jul', requests: 161 },
    { month: 'Aug', requests: 194 },
    { month: 'Sep', requests: 228 },
    { month: 'Oct', requests: 256 },
    { month: 'Nov', requests: 289 },
    { month: 'Dec', requests: 334 },
  ],
};

export const STACKED_BAR_CHART_DATASET: TabularDataset = {
  id: 'sample-stacked-bar-quarterly-revenue',
  title: 'Quarterly revenue mix by motion ($k)',
  description:
    'Three revenue motions stacked across four quarters to compare combined totals and baseline share.',
  columns: [
    { key: 'quarter', label: 'Quarter', role: 'category', type: 'string' },
    { key: 'motion', label: 'Motion', role: 'series', type: 'string' },
    {
      key: 'revenue',
      label: 'Revenue',
      role: 'value',
      type: 'number',
      unit: '$k',
    },
  ],
  rows: [
    { quarter: 'Q1', motion: 'Self-serve', revenue: 124 },
    { quarter: 'Q1', motion: 'Sales-assisted', revenue: 78 },
    { quarter: 'Q1', motion: 'Enterprise', revenue: 46 },
    { quarter: 'Q2', motion: 'Self-serve', revenue: 148 },
    { quarter: 'Q2', motion: 'Sales-assisted', revenue: 92 },
    { quarter: 'Q2', motion: 'Enterprise', revenue: 58 },
    { quarter: 'Q3', motion: 'Self-serve', revenue: 162 },
    { quarter: 'Q3', motion: 'Sales-assisted', revenue: 108 },
    { quarter: 'Q3', motion: 'Enterprise', revenue: 74 },
    { quarter: 'Q4', motion: 'Self-serve', revenue: 190 },
    { quarter: 'Q4', motion: 'Sales-assisted', revenue: 126 },
    { quarter: 'Q4', motion: 'Enterprise', revenue: 94 },
  ],
};

export const TREEMAP_DATASET: TabularDataset = {
  id: 'sample-treemap-cloud-spend',
  title: 'Monthly cloud & tooling spend ($k)',
  description:
    'Ten budget items nested inside four parent cost groups to show part-to-whole scale compactly.',
  columns: [
    { key: 'department', label: 'Department', role: 'group', type: 'string' },
    { key: 'service', label: 'Service', role: 'category', type: 'string' },
    {
      key: 'spend',
      label: 'Monthly Spend',
      role: 'value',
      type: 'number',
      unit: '$k',
    },
  ],
  rows: [
    { department: 'Compute & Data', service: 'Kubernetes Clusters', spend: 42 },
    { department: 'Compute & Data', service: 'Primary Postgres', spend: 28 },
    { department: 'Compute & Data', service: 'Analytics Warehouse', spend: 19 },
    { department: 'Compute & Data', service: 'Object Storage', spend: 11 },
    { department: 'Delivery & Edge', service: 'Global CDN', spend: 24 },
    { department: 'Delivery & Edge', service: 'Build Pipelines', spend: 14 },
    { department: 'Observability', service: 'Logs & Tracing', spend: 18 },
    { department: 'Observability', service: 'Error Monitoring', spend: 9 },
    { department: 'Product Tools', service: 'Design & Docs', spend: 12 },
    { department: 'Product Tools', service: 'Support Desk', spend: 8 },
  ],
};

export const HISTOGRAM_DATASET: TabularDataset = {
  id: 'sample-histogram-api-latency',
  title: 'API response latency distribution (ms)',
  description:
    'Raw request latency observations binned into contiguous intervals to reveal the typical peak and slow tail.',
  columns: [
    {
      key: 'latencyMs',
      label: 'Response Time',
      role: 'value',
      type: 'number',
      unit: 'ms',
    },
  ],
  rows: [
    { latencyMs: 52 },
    { latencyMs: 64 },
    { latencyMs: 71 },
    { latencyMs: 78 },
    { latencyMs: 84 },
    { latencyMs: 89 },
    { latencyMs: 93 },
    { latencyMs: 96 },
    { latencyMs: 102 },
    { latencyMs: 105 },
    { latencyMs: 108 },
    { latencyMs: 112 },
    { latencyMs: 115 },
    { latencyMs: 118 },
    { latencyMs: 121 },
    { latencyMs: 124 },
    { latencyMs: 127 },
    { latencyMs: 130 },
    { latencyMs: 133 },
    { latencyMs: 136 },
    { latencyMs: 141 },
    { latencyMs: 144 },
    { latencyMs: 149 },
    { latencyMs: 153 },
    { latencyMs: 158 },
    { latencyMs: 162 },
    { latencyMs: 167 },
    { latencyMs: 174 },
    { latencyMs: 179 },
    { latencyMs: 186 },
    { latencyMs: 194 },
    { latencyMs: 205 },
    { latencyMs: 218 },
    { latencyMs: 232 },
    { latencyMs: 248 },
    { latencyMs: 268 },
    { latencyMs: 295 },
    { latencyMs: 326 },
  ],
};

export const BOX_PLOT_DATASET: TabularDataset = {
  id: 'sample-boxplot-endpoint-latency',
  title: 'Page load time spread by workflow (ms)',
  description:
    'Raw load time measurements per workflow summarized into medians, middle 50% boxes, whiskers, and Tukey outliers.',
  columns: [
    { key: 'workflow', label: 'Workflow', role: 'category', type: 'string' },
    {
      key: 'durationMs',
      label: 'Load Time',
      role: 'value',
      type: 'number',
      unit: 'ms',
    },
  ],
  rows: [
    // Search (fast, tight spread, no outliers)
    { workflow: 'Search', durationMs: 68 },
    { workflow: 'Search', durationMs: 74 },
    { workflow: 'Search', durationMs: 79 },
    { workflow: 'Search', durationMs: 82 },
    { workflow: 'Search', durationMs: 85 },
    { workflow: 'Search', durationMs: 88 },
    { workflow: 'Search', durationMs: 91 },
    { workflow: 'Search', durationMs: 94 },
    { workflow: 'Search', durationMs: 96 },
    { workflow: 'Search', durationMs: 101 },
    { workflow: 'Search', durationMs: 105 },
    { workflow: 'Search', durationMs: 110 },
    { workflow: 'Search', durationMs: 116 },
    // Checkout (moderate, 1 high outlier)
    { workflow: 'Checkout', durationMs: 110 },
    { workflow: 'Checkout', durationMs: 118 },
    { workflow: 'Checkout', durationMs: 122 },
    { workflow: 'Checkout', durationMs: 125 },
    { workflow: 'Checkout', durationMs: 128 },
    { workflow: 'Checkout', durationMs: 130 },
    { workflow: 'Checkout', durationMs: 134 },
    { workflow: 'Checkout', durationMs: 136 },
    { workflow: 'Checkout', durationMs: 140 },
    { workflow: 'Checkout', durationMs: 145 },
    { workflow: 'Checkout', durationMs: 148 },
    { workflow: 'Checkout', durationMs: 152 },
    { workflow: 'Checkout', durationMs: 245 },
    // Dashboard (higher median, 1 high outlier)
    { workflow: 'Dashboard', durationMs: 142 },
    { workflow: 'Dashboard', durationMs: 150 },
    { workflow: 'Dashboard', durationMs: 158 },
    { workflow: 'Dashboard', durationMs: 162 },
    { workflow: 'Dashboard', durationMs: 168 },
    { workflow: 'Dashboard', durationMs: 174 },
    { workflow: 'Dashboard', durationMs: 178 },
    { workflow: 'Dashboard', durationMs: 182 },
    { workflow: 'Dashboard', durationMs: 186 },
    { workflow: 'Dashboard', durationMs: 192 },
    { workflow: 'Dashboard', durationMs: 198 },
    { workflow: 'Dashboard', durationMs: 206 },
    { workflow: 'Dashboard', durationMs: 295 },
    // Reports (wider spread, 1 low outlier)
    { workflow: 'Reports', durationMs: 110 },
    { workflow: 'Reports', durationMs: 190 },
    { workflow: 'Reports', durationMs: 205 },
    { workflow: 'Reports', durationMs: 212 },
    { workflow: 'Reports', durationMs: 220 },
    { workflow: 'Reports', durationMs: 226 },
    { workflow: 'Reports', durationMs: 232 },
    { workflow: 'Reports', durationMs: 238 },
    { workflow: 'Reports', durationMs: 244 },
    { workflow: 'Reports', durationMs: 250 },
    { workflow: 'Reports', durationMs: 258 },
    { workflow: 'Reports', durationMs: 265 },
    { workflow: 'Reports', durationMs: 274 },
  ],
};

export const SCATTERPLOT_DATASET: TabularDataset = {
  id: 'sample-scatterplot-onboarding-retention',
  title: 'Setup time vs. 30-day team retention',
  description:
    'Two numeric metrics across customer tiers showing how faster activation correlates with higher retention.',
  columns: [
    {
      key: 'setupMinutes',
      label: 'Setup Time',
      role: 'numeric-x',
      type: 'number',
      unit: 'min',
    },
    {
      key: 'retentionPct',
      label: '30-Day Retention',
      role: 'numeric-y',
      type: 'number',
      unit: '%',
    },
    { key: 'tier', label: 'Tier', role: 'group', type: 'string' },
  ],
  rows: [
    { setupMinutes: 8, retentionPct: 86, tier: 'Starter' },
    { setupMinutes: 11, retentionPct: 82, tier: 'Starter' },
    { setupMinutes: 14, retentionPct: 79, tier: 'Starter' },
    { setupMinutes: 17, retentionPct: 74, tier: 'Starter' },
    { setupMinutes: 21, retentionPct: 68, tier: 'Starter' },
    { setupMinutes: 24, retentionPct: 64, tier: 'Starter' },
    { setupMinutes: 15, retentionPct: 84, tier: 'Growth' },
    { setupMinutes: 19, retentionPct: 81, tier: 'Growth' },
    { setupMinutes: 23, retentionPct: 76, tier: 'Growth' },
    { setupMinutes: 27, retentionPct: 73, tier: 'Growth' },
    { setupMinutes: 31, retentionPct: 67, tier: 'Growth' },
    { setupMinutes: 35, retentionPct: 61, tier: 'Growth' },
    { setupMinutes: 22, retentionPct: 88, tier: 'Scale' },
    { setupMinutes: 28, retentionPct: 83, tier: 'Scale' },
    { setupMinutes: 34, retentionPct: 78, tier: 'Scale' },
    { setupMinutes: 39, retentionPct: 75, tier: 'Scale' },
    { setupMinutes: 44, retentionPct: 69, tier: 'Scale' },
    { setupMinutes: 48, retentionPct: 82, tier: 'Scale' },
  ],
};

export const HEATMAP_DATASET: TabularDataset = {
  id: 'sample-heatmap-deploy-activity',
  title: 'Deployment activity by day and time window',
  description:
    'Two categorical dimensions encoded with sequential color intensity to highlight peak release windows.',
  columns: [
    { key: 'window', label: 'Time Window', role: 'category-x', type: 'string' },
    { key: 'day', label: 'Day', role: 'category-y', type: 'string' },
    {
      key: 'deploys',
      label: 'Deploys',
      role: 'value',
      type: 'number',
      unit: 'deploys',
    },
  ],
  rows: [
    { window: '00–04', day: 'Mon', deploys: 4 },
    { window: '04–08', day: 'Mon', deploys: 12 },
    { window: '08–12', day: 'Mon', deploys: 34 },
    { window: '12–16', day: 'Mon', deploys: 41 },
    { window: '16–20', day: 'Mon', deploys: 22 },
    { window: '20–24', day: 'Mon', deploys: 8 },
    { window: '00–04', day: 'Tue', deploys: 6 },
    { window: '04–08', day: 'Tue', deploys: 18 },
    { window: '08–12', day: 'Tue', deploys: 48 },
    { window: '12–16', day: 'Tue', deploys: 52 },
    { window: '16–20', day: 'Tue', deploys: 29 },
    { window: '20–24', day: 'Tue', deploys: 10 },
    { window: '00–04', day: 'Wed', deploys: 5 },
    { window: '04–08', day: 'Wed', deploys: 16 },
    { window: '08–12', day: 'Wed', deploys: 44 },
    { window: '12–16', day: 'Wed', deploys: 49 },
    { window: '16–20', day: 'Wed', deploys: 26 },
    { window: '20–24', day: 'Wed', deploys: 9 },
    { window: '00–04', day: 'Thu', deploys: 7 },
    { window: '04–08', day: 'Thu', deploys: 19 },
    { window: '08–12', day: 'Thu', deploys: 46 },
    { window: '12–16', day: 'Thu', deploys: 54 },
    { window: '16–20', day: 'Thu', deploys: 31 },
    { window: '20–24', day: 'Thu', deploys: 11 },
    { window: '00–04', day: 'Fri', deploys: 3 },
    { window: '04–08', day: 'Fri', deploys: 11 },
    { window: '08–12', day: 'Fri', deploys: 28 },
    { window: '12–16', day: 'Fri', deploys: 19 },
    { window: '16–20', day: 'Fri', deploys: 9 },
    { window: '20–24', day: 'Fri', deploys: 2 },
  ],
};

export const PILOT_SAMPLE_DATASETS: Record<string, TabularDataset> = {
  'bar-chart': BAR_CHART_DATASET,
  'line-chart': LINE_CHART_DATASET,
  'donut-chart': DONUT_CHART_DATASET,
};

export const CORE_SAMPLE_DATASETS: Record<string, TabularDataset> = {
  ...PILOT_SAMPLE_DATASETS,
  'area-chart': AREA_CHART_DATASET,
  'stacked-bar-chart': STACKED_BAR_CHART_DATASET,
  treemap: TREEMAP_DATASET,
  histogram: HISTOGRAM_DATASET,
  'box-plot': BOX_PLOT_DATASET,
  scatterplot: SCATTERPLOT_DATASET,
  heatmap: HEATMAP_DATASET,
};

export function getSampleDatasetForChart(
  chartId: string,
): TabularDataset | undefined {
  return Object.hasOwn(CORE_SAMPLE_DATASETS, chartId)
    ? CORE_SAMPLE_DATASETS[chartId]
    : undefined;
}

export function hasInteractiveChart(chartId: string): boolean {
  return Object.hasOwn(CORE_SAMPLE_DATASETS, chartId);
}
