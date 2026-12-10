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

export const COLUMN_CHART_DATASET: TabularDataset = {
  id: 'sample-column-monthly-workspaces',
  title: 'New workspaces created by month',
  description:
    'Six short monthly buckets plotted vertically on a zero baseline so left-to-right growth reads naturally.',
  columns: [
    { key: 'month', label: 'Month', role: 'category', type: 'string' },
    {
      key: 'workspaces',
      label: 'Workspaces',
      role: 'value',
      type: 'number',
      unit: 'workspaces',
    },
  ],
  rows: [
    { month: 'Jul', workspaces: 148 },
    { month: 'Aug', workspaces: 172 },
    { month: 'Sep', workspaces: 164 },
    { month: 'Oct', workspaces: 205 },
    { month: 'Nov', workspaces: 238 },
    { month: 'Dec', workspaces: 264 },
  ],
};

export const GROUPED_BAR_CHART_DATASET: TabularDataset = {
  id: 'sample-grouped-bar-region-platform',
  title: 'Weekly active users by region & platform (k)',
  description:
    'Three platforms placed side by side across four regions so every sub-group starts from a common zero baseline.',
  columns: [
    { key: 'region', label: 'Region', role: 'category', type: 'string' },
    { key: 'platform', label: 'Platform', role: 'series', type: 'string' },
    {
      key: 'users',
      label: 'Active Users',
      role: 'value',
      type: 'number',
      unit: 'k',
    },
  ],
  rows: [
    { region: 'North America', platform: 'Web', users: 84 },
    { region: 'North America', platform: 'iOS', users: 62 },
    { region: 'North America', platform: 'Android', users: 41 },
    { region: 'Europe', platform: 'Web', users: 72 },
    { region: 'Europe', platform: 'iOS', users: 48 },
    { region: 'Europe', platform: 'Android', users: 54 },
    { region: 'APAC', platform: 'Web', users: 58 },
    { region: 'APAC', platform: 'iOS', users: 44 },
    { region: 'APAC', platform: 'Android', users: 67 },
    { region: 'LATAM', platform: 'Web', users: 34 },
    { region: 'LATAM', platform: 'iOS', users: 22 },
    { region: 'LATAM', platform: 'Android', users: 46 },
  ],
};

export const BULLET_CHART_DATASET: TabularDataset = {
  id: 'sample-bullet-q4-kpis',
  title: 'Q4 product KPIs vs. target (% of goal)',
  description:
    'Actual KPI attainment layered against benchmark bands and perpendicular target markers.',
  columns: [
    { key: 'kpi', label: 'KPI', role: 'category', type: 'string' },
    {
      key: 'actual',
      label: 'Actual',
      role: 'value',
      type: 'number',
      unit: '%',
    },
    {
      key: 'target',
      label: 'Target',
      role: 'target',
      type: 'number',
      unit: '%',
    },
  ],
  rows: [
    { kpi: 'Trial Activation', actual: 86, target: 80 },
    { kpi: '30-Day Retention', actual: 74, target: 78 },
    { kpi: 'Self-Serve Revenue', actual: 94, target: 90 },
    { kpi: 'Support SLA Met', actual: 91, target: 95 },
    { kpi: 'Feature Adoption', actual: 68, target: 72 },
  ],
};

export const RADAR_CHART_DATASET: TabularDataset = {
  id: 'sample-radar-design-system-audit',
  title: 'Design system maturity score (0–100)',
  description:
    'Six normalized quality metrics comparing the current v2 system against the legacy v1 library.',
  columns: [
    { key: 'dimension', label: 'Dimension', role: 'category', type: 'string' },
    { key: 'version', label: 'System', role: 'series', type: 'string' },
    {
      key: 'score',
      label: 'Score',
      role: 'value',
      type: 'number',
      unit: 'pts',
    },
  ],
  rows: [
    { dimension: 'Accessibility', version: 'v2 System', score: 92 },
    { dimension: 'Performance', version: 'v2 System', score: 88 },
    { dimension: 'Consistency', version: 'v2 System', score: 90 },
    { dimension: 'Documentation', version: 'v2 System', score: 82 },
    { dimension: 'Token Coverage', version: 'v2 System', score: 95 },
    { dimension: 'Mobile Fit', version: 'v2 System', score: 84 },
    { dimension: 'Accessibility', version: 'v1 Legacy', score: 62 },
    { dimension: 'Performance', version: 'v1 Legacy', score: 74 },
    { dimension: 'Consistency', version: 'v1 Legacy', score: 58 },
    { dimension: 'Documentation', version: 'v1 Legacy', score: 52 },
    { dimension: 'Token Coverage', version: 'v1 Legacy', score: 45 },
    { dimension: 'Mobile Fit', version: 'v1 Legacy', score: 66 },
  ],
};

export const ORDERED_BAR_CHART_DATASET: TabularDataset = {
  id: 'sample-ordered-bar-feature-votes',
  title: 'Top customer feature requests by votes',
  description:
    'Ranked from highest to lowest demand so readers spot top priorities in one scan.',
  columns: [
    { key: 'feature', label: 'Feature', role: 'category', type: 'string' },
    {
      key: 'votes',
      label: 'Votes',
      role: 'value',
      type: 'number',
      unit: 'votes',
    },
  ],
  rows: [
    { feature: 'CSV / JSON Profiler', votes: 342 },
    { feature: 'Keyboard Shortcuts', votes: 278 },
    { feature: 'Saved Filter Presets', votes: 231 },
    { feature: 'Slack Digest Alerts', votes: 194 },
    { feature: 'Audit Log Export', votes: 158 },
    { feature: 'Role-Based Views', votes: 126 },
    { feature: 'Custom Color Tokens', votes: 92 },
  ],
};

export const DOT_PLOT_DATASET: TabularDataset = {
  id: 'sample-dot-plot-csat-areas',
  title: 'Customer satisfaction by product area (out of 100)',
  description:
    'Scores tightly clustered between 74 and 93 where dots encode position cleanly without misleading truncated bars.',
  columns: [
    { key: 'area', label: 'Product Area', role: 'category', type: 'string' },
    {
      key: 'score',
      label: 'CSAT Score',
      role: 'value',
      type: 'number',
      unit: 'pts',
    },
  ],
  rows: [
    { area: 'Search & Filters', score: 93 },
    { area: 'Chart Preview', score: 90 },
    { area: 'Onboarding Flow', score: 87 },
    { area: 'Team Permissions', score: 84 },
    { area: 'Docs & Guides', score: 82 },
    { area: 'Mobile Layout', score: 79 },
    { area: 'Billing Portal', score: 76 },
    { area: 'Legacy Importer', score: 74 },
  ],
};

export const STACKED_AREA_CHART_DATASET: TabularDataset = {
  id: 'sample-stacked-area-active-seats',
  title: 'Monthly active seats by plan tier',
  description:
    'Three cumulative plan tiers stacked over time to show total growth alongside composition.',
  columns: [
    { key: 'month', label: 'Month', role: 'time', type: 'date' },
    { key: 'tier', label: 'Plan Tier', role: 'series', type: 'string' },
    {
      key: 'seats',
      label: 'Active Seats',
      role: 'value',
      type: 'number',
      unit: 'seats',
    },
  ],
  rows: [
    { month: 'Jul', tier: 'Starter', seats: 420 },
    { month: 'Aug', tier: 'Starter', seats: 465 },
    { month: 'Sep', tier: 'Starter', seats: 510 },
    { month: 'Oct', tier: 'Starter', seats: 548 },
    { month: 'Nov', tier: 'Starter', seats: 590 },
    { month: 'Dec', tier: 'Starter', seats: 640 },
    { month: 'Jul', tier: 'Growth', seats: 260 },
    { month: 'Aug', tier: 'Growth', seats: 295 },
    { month: 'Sep', tier: 'Growth', seats: 332 },
    { month: 'Oct', tier: 'Growth', seats: 378 },
    { month: 'Nov', tier: 'Growth', seats: 424 },
    { month: 'Dec', tier: 'Growth', seats: 472 },
    { month: 'Jul', tier: 'Enterprise', seats: 140 },
    { month: 'Aug', tier: 'Enterprise', seats: 162 },
    { month: 'Sep', tier: 'Enterprise', seats: 188 },
    { month: 'Oct', tier: 'Enterprise', seats: 215 },
    { month: 'Nov', tier: 'Enterprise', seats: 248 },
    { month: 'Dec', tier: 'Enterprise', seats: 286 },
  ],
};

export const PIE_CHART_DATASET: TabularDataset = {
  id: 'sample-pie-device-share',
  title: 'Sessions by device category',
  description:
    'Three distinct part-to-whole shares summing to 100%, anchored at 12 o’clock from largest to smallest.',
  columns: [
    { key: 'device', label: 'Device', role: 'category', type: 'string' },
    { key: 'share', label: 'Share', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { device: 'Desktop', share: 61 },
    { device: 'Mobile', share: 29 },
    { device: 'Tablet', share: 10 },
  ],
};

export const BUBBLE_CHART_DATASET: TabularDataset = {
  id: 'sample-bubble-adoption-retention',
  title: 'Feature adoption vs. retention sized by active teams',
  description:
    'Three numeric variables where bubble area scales by square root of active teams across customer tiers.',
  columns: [
    { key: 'segment', label: 'Segment', role: 'category', type: 'string' },
    {
      key: 'adoptionPct',
      label: 'Feature Adoption',
      role: 'numeric-x',
      type: 'number',
      unit: '%',
    },
    {
      key: 'retentionPct',
      label: '90-Day Retention',
      role: 'numeric-y',
      type: 'number',
      unit: '%',
    },
    {
      key: 'teams',
      label: 'Active Teams',
      role: 'size',
      type: 'number',
      unit: 'teams',
    },
    { key: 'tier', label: 'Tier', role: 'group', type: 'string' },
  ],
  rows: [
    { segment: 'Solo Builders', adoptionPct: 34, retentionPct: 62, teams: 420, tier: 'Starter' },
    { segment: 'Freelance Studios', adoptionPct: 48, retentionPct: 71, teams: 260, tier: 'Starter' },
    { segment: 'Early Startups', adoptionPct: 56, retentionPct: 75, teams: 185, tier: 'Starter' },
    { segment: 'SaaS Product', adoptionPct: 68, retentionPct: 82, teams: 310, tier: 'Growth' },
    { segment: 'Design Agencies', adoptionPct: 62, retentionPct: 79, teams: 140, tier: 'Growth' },
    { segment: 'Fintech Scaleups', adoptionPct: 78, retentionPct: 88, teams: 195, tier: 'Growth' },
    { segment: 'Global Retail', adoptionPct: 84, retentionPct: 92, teams: 95, tier: 'Enterprise' },
    { segment: 'Cloud Platforms', adoptionPct: 91, retentionPct: 95, teams: 120, tier: 'Enterprise' },
    { segment: 'Healthcare Orgs', adoptionPct: 74, retentionPct: 89, teams: 68, tier: 'Enterprise' },
  ],
};

export const DIVERGING_BAR_CHART_DATASET: TabularDataset = {
  id: 'sample-diverging-bar-nps-shift',
  title: 'Quarter-over-quarter NPS change by product team',
  description:
    'Positive gains extend right in emerald and negative drops extend left in rose from a shared zero baseline.',
  columns: [
    { key: 'team', label: 'Team', role: 'category', type: 'string' },
    {
      key: 'delta',
      label: 'NPS Change',
      role: 'value',
      type: 'number',
      unit: 'pts',
    },
  ],
  rows: [
    { team: 'Onboarding', delta: 18 },
    { team: 'Chart Advisor', delta: 14 },
    { team: 'Search & Filters', delta: 7 },
    { team: 'Docs & Guides', delta: 3 },
    { team: 'Mobile Sync', delta: -5 },
    { team: 'Billing Portal', delta: -11 },
    { team: 'Legacy Export', delta: -16 },
  ],
};

export const DIVERGING_STACKED_BAR_CHART_DATASET: TabularDataset = {
  id: 'sample-diverging-stacked-survey',
  title: 'Developer workflow satisfaction survey (%)',
  description:
    'Five-point Likert responses centered on the neutral midpoint so positive and negative sentiment compare cleanly.',
  columns: [
    { key: 'workflow', label: 'Workflow', role: 'category', type: 'string' },
    { key: 'sentiment', label: 'Response', role: 'series', type: 'string' },
    { key: 'share', label: 'Share', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { workflow: 'Local Dev Speed', sentiment: 'Strongly Disagree', share: 4 },
    { workflow: 'Local Dev Speed', sentiment: 'Disagree', share: 8 },
    { workflow: 'Local Dev Speed', sentiment: 'Neutral', share: 14 },
    { workflow: 'Local Dev Speed', sentiment: 'Agree', share: 42 },
    { workflow: 'Local Dev Speed', sentiment: 'Strongly Agree', share: 32 },
    { workflow: 'CI Pipeline', sentiment: 'Strongly Disagree', share: 10 },
    { workflow: 'CI Pipeline', sentiment: 'Disagree', share: 18 },
    { workflow: 'CI Pipeline', sentiment: 'Neutral', share: 20 },
    { workflow: 'CI Pipeline', sentiment: 'Agree', share: 34 },
    { workflow: 'CI Pipeline', sentiment: 'Strongly Agree', share: 18 },
    { workflow: 'Code Review', sentiment: 'Strongly Disagree', share: 6 },
    { workflow: 'Code Review', sentiment: 'Disagree', share: 12 },
    { workflow: 'Code Review', sentiment: 'Neutral', share: 18 },
    { workflow: 'Code Review', sentiment: 'Agree', share: 40 },
    { workflow: 'Code Review', sentiment: 'Strongly Agree', share: 24 },
    { workflow: 'Docs & Specs', sentiment: 'Strongly Disagree', share: 16 },
    { workflow: 'Docs & Specs', sentiment: 'Disagree', share: 24 },
    { workflow: 'Docs & Specs', sentiment: 'Neutral', share: 22 },
    { workflow: 'Docs & Specs', sentiment: 'Agree', share: 26 },
    { workflow: 'Docs & Specs', sentiment: 'Strongly Agree', share: 12 },
    { workflow: 'Release Safety', sentiment: 'Strongly Disagree', share: 5 },
    { workflow: 'Release Safety', sentiment: 'Disagree', share: 11 },
    { workflow: 'Release Safety', sentiment: 'Neutral', share: 16 },
    { workflow: 'Release Safety', sentiment: 'Agree', share: 44 },
    { workflow: 'Release Safety', sentiment: 'Strongly Agree', share: 24 },
  ],
};

export const WATERFALL_CHART_DATASET: TabularDataset = {
  id: 'sample-waterfall-arr-bridge',
  title: 'Quarterly ARR bridge ($k)',
  description:
    'Starts from opening ARR and steps through positive gains and negative drops to reveal cumulative movement.',
  columns: [
    { key: 'step', label: 'Step', role: 'category', type: 'string' },
    {
      key: 'delta',
      label: 'ARR Change',
      role: 'value',
      type: 'number',
      unit: '$k',
    },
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

export const FUNNEL_CHART_DATASET: TabularDataset = {
  id: 'sample-funnel-signup-conversion',
  title: 'Self-serve signup conversion funnel',
  description:
    'Sequential onboarding stages showing progressive volume drop-off from site visit to paid conversion.',
  columns: [
    { key: 'stage', label: 'Stage', role: 'category', type: 'string' },
    {
      key: 'users',
      label: 'Users',
      role: 'value',
      type: 'number',
      unit: 'users',
    },
  ],
  rows: [
    { stage: 'Visited Site', users: 10000 },
    { stage: 'Started Trial', users: 3400 },
    { stage: 'Created Project', users: 1920 },
    { stage: 'Invited Team', users: 940 },
    { stage: 'Converted Paid', users: 420 },
  ],
};

export const SANKEY_DIAGRAM_DATASET: TabularDataset = {
  id: 'sample-sankey-user-flow',
  title: 'Acquisition to active workspace flow',
  description:
    'Three-stage user journey showing where acquisition volume converts versus drops off.',
  columns: [
    { key: 'source', label: 'From', role: 'category-x', type: 'string' },
    { key: 'target', label: 'To', role: 'category-y', type: 'string' },
    { key: 'users', label: 'Users', role: 'value', type: 'number', unit: 'users' },
  ],
  rows: [
    { source: 'Organic Search', target: 'Sign-Up', users: 420 },
    { source: 'Product Hunt', target: 'Sign-Up', users: 240 },
    { source: 'Referrals', target: 'Sign-Up', users: 180 },
    { source: 'Sign-Up', target: 'Active Team', users: 460 },
    { source: 'Sign-Up', target: 'Solo Explorer', users: 230 },
    { source: 'Sign-Up', target: 'Churned Day 7', users: 150 },
    { source: 'Active Team', target: 'Paid Plan', users: 290 },
    { source: 'Active Team', target: 'Free Forever', users: 170 },
    { source: 'Solo Explorer', target: 'Paid Plan', users: 75 },
    { source: 'Solo Explorer', target: 'Free Forever', users: 155 },
  ],
};

export const SLOPE_CHART_DATASET: TabularDataset = {
  id: 'sample-slope-channel-shift',
  title: 'Retention rate shift from 2024 to 2025',
  description:
    'Two-period comparison across five customer segments showing which segments climbed versus slipped.',
  columns: [
    { key: 'segment', label: 'Segment', role: 'category', type: 'string' },
    { key: 'period', label: 'Year', role: 'series', type: 'string' },
    { key: 'retention', label: 'Retention', role: 'value', type: 'number', unit: '%' },
  ],
  rows: [
    { segment: 'Enterprise', period: '2024', retention: 84 },
    { segment: 'Enterprise', period: '2025', retention: 91 },
    { segment: 'Mid-Market', period: '2024', retention: 79 },
    { segment: 'Mid-Market', period: '2025', retention: 86 },
    { segment: 'Design Agencies', period: '2024', retention: 76 },
    { segment: 'Design Agencies', period: '2025', retention: 68 },
    { segment: 'Startups', period: '2024', retention: 64 },
    { segment: 'Startups', period: '2025', retention: 74 },
    { segment: 'Solo Makers', period: '2024', retention: 58 },
    { segment: 'Solo Makers', period: '2025', retention: 55 },
  ],
};

export const BUMP_CHART_DATASET: TabularDataset = {
  id: 'sample-bump-framework-rank',
  title: 'Quarterly feature adoption rank (1 = highest)',
  description:
    'Rank trajectory across five quarters showing how Workflows overtook Exports while Legacy Reports dropped.',
  columns: [
    { key: 'quarter', label: 'Quarter', role: 'time', type: 'date' },
    { key: 'feature', label: 'Feature', role: 'series', type: 'string' },
    { key: 'rank', label: 'Rank', role: 'value', type: 'number' },
  ],
  rows: [
    { quarter: 'Q1', feature: 'Workflows', rank: 4 },
    { quarter: 'Q2', feature: 'Workflows', rank: 3 },
    { quarter: 'Q3', feature: 'Workflows', rank: 2 },
    { quarter: 'Q4', feature: 'Workflows', rank: 1 },
    { quarter: 'Q1', feature: 'Dashboards', rank: 1 },
    { quarter: 'Q2', feature: 'Dashboards', rank: 1 },
    { quarter: 'Q3', feature: 'Dashboards', rank: 1 },
    { quarter: 'Q4', feature: 'Dashboards', rank: 2 },
    { quarter: 'Q1', feature: 'Exports', rank: 2 },
    { quarter: 'Q2', feature: 'Exports', rank: 2 },
    { quarter: 'Q3', feature: 'Exports', rank: 3 },
    { quarter: 'Q4', feature: 'Exports', rank: 3 },
    { quarter: 'Q1', feature: 'Alerts', rank: 3 },
    { quarter: 'Q2', feature: 'Alerts', rank: 4 },
    { quarter: 'Q3', feature: 'Alerts', rank: 4 },
    { quarter: 'Q4', feature: 'Alerts', rank: 4 },
    { quarter: 'Q1', feature: 'Legacy Reports', rank: 5 },
    { quarter: 'Q2', feature: 'Legacy Reports', rank: 5 },
    { quarter: 'Q3', feature: 'Legacy Reports', rank: 5 },
    { quarter: 'Q4', feature: 'Legacy Reports', rank: 5 },
  ],
};

export const SUNBURST_CHART_DATASET: TabularDataset = {
  id: 'sample-sunburst-cloud-spend',
  title: 'Cloud infrastructure spend by department & service',
  description:
    'Two-level hierarchy showing how compute, storage, and AI budgets break down across teams.',
  columns: [
    { key: 'department', label: 'Department', role: 'group', type: 'string' },
    { key: 'service', label: 'Service', role: 'category', type: 'string' },
    { key: 'spend', label: 'Monthly Spend', role: 'value', type: 'number', unit: 'k$' },
  ],
  rows: [
    { department: 'Platform', service: 'Compute', spend: 42 },
    { department: 'Platform', service: 'Databases', spend: 28 },
    { department: 'Platform', service: 'CDN & Edge', spend: 14 },
    { department: 'Data & AI', service: 'Warehousing', spend: 31 },
    { department: 'Data & AI', service: 'Inference', spend: 24 },
    { department: 'Data & AI', service: 'Pipelines', spend: 12 },
    { department: 'Product', service: 'Observability', spend: 16 },
    { department: 'Product', service: 'Search Index', spend: 11 },
  ],
};

export const GAUGE_CHART_DATASET: TabularDataset = {
  id: 'sample-gauge-sla-score',
  title: 'Monthly uptime SLA health score',
  description:
    'Single bounded KPI percentage (0–100%) measuring current operational health against an 85% target.',
  columns: [
    { key: 'metric', label: 'Metric', role: 'category', type: 'string' },
    { key: 'score', label: 'SLA Health', role: 'value', type: 'number', unit: '%' },
    { key: 'target', label: 'Target', role: 'target', type: 'number', unit: '%' },
  ],
  rows: [{ metric: 'SLA Health', score: 82, target: 85 }],
};

export const STREAMGRAPH_DATASET: TabularDataset = {
  id: 'sample-streamgraph-topic-waves',
  title: 'Monthly community posts by topic',
  description:
    'Five overlapping topic streams flowing organically around a centered baseline to reveal seasonal waves.',
  columns: [
    { key: 'month', label: 'Month', role: 'time', type: 'date' },
    { key: 'topic', label: 'Topic', role: 'series', type: 'string' },
    { key: 'posts', label: 'Posts', role: 'value', type: 'number', unit: 'posts' },
  ],
  rows: [
    { month: '2025-01-01', topic: 'Design Systems', posts: 42 },
    { month: '2025-02-01', topic: 'Design Systems', posts: 54 },
    { month: '2025-03-01', topic: 'Design Systems', posts: 68 },
    { month: '2025-04-01', topic: 'Design Systems', posts: 61 },
    { month: '2025-05-01', topic: 'Design Systems', posts: 74 },
    { month: '2025-06-01', topic: 'Design Systems', posts: 82 },
    { month: '2025-01-01', topic: 'Data Viz', posts: 28 },
    { month: '2025-02-01', topic: 'Data Viz', posts: 36 },
    { month: '2025-03-01', topic: 'Data Viz', posts: 58 },
    { month: '2025-04-01', topic: 'Data Viz', posts: 72 },
    { month: '2025-05-01', topic: 'Data Viz', posts: 64 },
    { month: '2025-06-01', topic: 'Data Viz', posts: 79 },
    { month: '2025-01-01', topic: 'Accessibility', posts: 34 },
    { month: '2025-02-01', topic: 'Accessibility', posts: 38 },
    { month: '2025-03-01', topic: 'Accessibility', posts: 41 },
    { month: '2025-04-01', topic: 'Accessibility', posts: 49 },
    { month: '2025-05-01', topic: 'Accessibility', posts: 56 },
    { month: '2025-06-01', topic: 'Accessibility', posts: 52 },
    { month: '2025-01-01', topic: 'Performance', posts: 48 },
    { month: '2025-02-01', topic: 'Performance', posts: 44 },
    { month: '2025-03-01', topic: 'Performance', posts: 39 },
    { month: '2025-04-01', topic: 'Performance', posts: 35 },
    { month: '2025-05-01', topic: 'Performance', posts: 42 },
    { month: '2025-06-01', topic: 'Performance', posts: 46 },
  ],
};

export const CANDLESTICK_CHART_DATASET: TabularDataset = {
  id: 'sample-candlestick-price-range',
  title: 'Daily index open / high / low / close (2 weeks)',
  description:
    'Ten trading sessions showing intraday volatility wicks alongside opening and closing price direction.',
  columns: [
    { key: 'day', label: 'Session', role: 'time', type: 'date' },
    { key: 'open', label: 'Open', role: 'value', type: 'number', unit: 'pts' },
    { key: 'close', label: 'Close', role: 'target', type: 'number', unit: 'pts' },
    { key: 'low', label: 'Low', role: 'numeric-x', type: 'number', unit: 'pts' },
    { key: 'high', label: 'High', role: 'numeric-y', type: 'number', unit: 'pts' },
  ],
  rows: [
    { day: 'May 01', open: 142, close: 148, low: 139, high: 151 },
    { day: 'May 02', open: 148, close: 145, low: 141, high: 152 },
    { day: 'May 05', open: 145, close: 153, low: 144, high: 156 },
    { day: 'May 06', open: 153, close: 159, low: 150, high: 163 },
    { day: 'May 07', open: 159, close: 154, low: 149, high: 162 },
    { day: 'May 08', open: 154, close: 149, low: 145, high: 157 },
    { day: 'May 09', open: 149, close: 156, low: 147, high: 160 },
    { day: 'May 12', open: 156, close: 164, low: 154, high: 168 },
    { day: 'May 13', open: 164, close: 161, low: 157, high: 167 },
    { day: 'May 14', open: 161, close: 169, low: 160, high: 173 },
  ],
};

export const POPULATION_PYRAMID_DATASET: TabularDataset = {
  id: 'sample-pyramid-age-cohort',
  title: 'Active users by age bracket & platform',
  description:
    'Mirrored horizontal bars comparing Mobile vs. Desktop user counts across six age cohorts.',
  columns: [
    { key: 'bracket', label: 'Age Bracket', role: 'category', type: 'string' },
    { key: 'platform', label: 'Platform', role: 'series', type: 'string' },
    { key: 'users', label: 'Users', role: 'value', type: 'number', unit: 'k' },
  ],
  rows: [
    { bracket: '18–24', platform: 'Mobile', users: 42 },
    { bracket: '18–24', platform: 'Desktop', users: 19 },
    { bracket: '25–34', platform: 'Mobile', users: 64 },
    { bracket: '25–34', platform: 'Desktop', users: 51 },
    { bracket: '35–44', platform: 'Mobile', users: 48 },
    { bracket: '35–44', platform: 'Desktop', users: 58 },
    { bracket: '45–54', platform: 'Mobile', users: 31 },
    { bracket: '45–54', platform: 'Desktop', users: 44 },
    { bracket: '55–64', platform: 'Mobile', users: 18 },
    { bracket: '55–64', platform: 'Desktop', users: 29 },
    { bracket: '65+', platform: 'Mobile', users: 9 },
    { bracket: '65+', platform: 'Desktop', users: 16 },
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

export const AVAILABLE_SAMPLE_DATASETS: Record<string, TabularDataset> = {
  ...CORE_SAMPLE_DATASETS,
  'column-chart': COLUMN_CHART_DATASET,
  'grouped-bar-chart': GROUPED_BAR_CHART_DATASET,
  'bullet-chart': BULLET_CHART_DATASET,
  'radar-chart': RADAR_CHART_DATASET,
  'ordered-bar-chart': ORDERED_BAR_CHART_DATASET,
  'dot-plot': DOT_PLOT_DATASET,
  'stacked-area-chart': STACKED_AREA_CHART_DATASET,
  'pie-chart': PIE_CHART_DATASET,
  'bubble-chart': BUBBLE_CHART_DATASET,
  'diverging-bar-chart': DIVERGING_BAR_CHART_DATASET,
  'diverging-stacked-bar-chart': DIVERGING_STACKED_BAR_CHART_DATASET,
  'waterfall-chart': WATERFALL_CHART_DATASET,
  'funnel-chart': FUNNEL_CHART_DATASET,
  // Phase 4 specialized charts
  'sankey-diagram': SANKEY_DIAGRAM_DATASET,
  'slope-chart': SLOPE_CHART_DATASET,
  'bump-chart': BUMP_CHART_DATASET,
  'sunburst-chart': SUNBURST_CHART_DATASET,
  'gauge-chart': GAUGE_CHART_DATASET,
  streamgraph: STREAMGRAPH_DATASET,
  'candlestick-chart': CANDLESTICK_CHART_DATASET,
  'population-pyramid': POPULATION_PYRAMID_DATASET,
};

export function getSampleDatasetForChart(
  chartId: string,
): TabularDataset | undefined {
  return Object.hasOwn(AVAILABLE_SAMPLE_DATASETS, chartId)
    ? AVAILABLE_SAMPLE_DATASETS[chartId]
    : undefined;
}

export function hasInteractiveChart(chartId: string): boolean {
  return Object.hasOwn(AVAILABLE_SAMPLE_DATASETS, chartId);
}
