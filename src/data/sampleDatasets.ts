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

export const PILOT_SAMPLE_DATASETS: Record<string, TabularDataset> = {
  'bar-chart': BAR_CHART_DATASET,
  'line-chart': LINE_CHART_DATASET,
  'donut-chart': DONUT_CHART_DATASET,
};

export function getSampleDatasetForChart(
  chartId: string,
): TabularDataset | undefined {
  return PILOT_SAMPLE_DATASETS[chartId];
}
