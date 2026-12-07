export interface SampleUploadFile {
  id: string;
  label: string;
  fileName: string;
  description: string;
  suggestedChartId: string;
  content: string;
}

/**
 * Curated built-in sample payloads for 1-click client-side upload testing.
 * Parsed through the exact same parseUploadedText -> profileTable pipeline
 * as user-dropped local files.
 */
export const SAMPLE_UPLOAD_FILES: SampleUploadFile[] = [
  {
    id: 'german-sales-csv',
    label: 'German Sales CSV',
    fileName: 'german-sales.csv',
    description:
      'Semicolon-delimited CSV with European decimals (1.234,50) and DD.MM.YYYY dates.',
    suggestedChartId: 'bar-chart',
    content: [
      'Date;Product;Revenue;Target',
      '15.01.2025;Analytics Suite;1.840,50;1.600,00',
      '15.02.2025;Workflow Studio;2.950,00;2.500,00',
      '15.03.2025;Data Sync;1.120,75;1.400,00',
      '15.04.2025;Team Portal;3.680,25;3.200,00',
      '15.05.2025;Alert Engine;2.140,80;2.100,00',
      '15.06.2025;Audit Vault;4.290,40;3.800,00',
    ].join('\n'),
  },
  {
    id: 'saas-metrics-csv',
    label: 'SaaS Metrics CSV',
    fileName: 'saas-metrics.csv',
    description:
      'Monthly US SaaS metrics with multiple plans, negative net profit, and an MRR outlier.',
    suggestedChartId: 'line-chart',
    content: [
      'Date,Plan,MRR,NetProfit,Users',
      '2025-01-01,Starter,4200,-1240,310',
      '2025-02-01,Starter,4650,-680,355',
      '2025-03-01,Starter,5100,420,410',
      '2025-04-01,Starter,5480,890,445',
      '2025-05-01,Starter,5920,1340,490',
      '2025-06-01,Starter,6350,1780,530',
      '2025-01-01,Pro,6800,1950,145',
      '2025-02-01,Pro,7250,2310,162',
      '2025-03-01,Pro,7800,2740,178',
      '2025-04-01,Pro,48500,32100,240',
      '2025-05-01,Pro,8450,3180,196',
      '2025-06-01,Pro,8920,3620,214',
    ].join('\n'),
  },
  {
    id: 'team-regions-json',
    label: 'Team Regions JSON',
    fileName: 'team-regions.json',
    description:
      'JSON array of regional team headcounts and quarterly budgets (no date column).',
    suggestedChartId: 'grouped-bar-chart',
    content: JSON.stringify(
      [
        { region: 'North America', team: 'Design', headcount: 14, budget: 420 },
        {
          region: 'North America',
          team: 'Engineering',
          headcount: 38,
          budget: 1280,
        },
        { region: 'North America', team: 'Product', headcount: 11, budget: 360 },
        { region: 'Europe', team: 'Design', headcount: 12, budget: 350 },
        { region: 'Europe', team: 'Engineering', headcount: 31, budget: 980 },
        { region: 'Europe', team: 'Product', headcount: 9, budget: 290 },
        { region: 'APAC', team: 'Design', headcount: 8, budget: 240 },
        { region: 'APAC', team: 'Engineering', headcount: 24, budget: 760 },
        { region: 'APAC', team: 'Product', headcount: 7, budget: 215 },
      ],
      null,
      2,
    ),
  },
];
