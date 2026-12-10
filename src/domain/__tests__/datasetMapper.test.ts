import { describe, expect, it } from 'vitest';
import { buildChartOption } from '../../charts/optionBuilders';
import { SAMPLE_UPLOAD_FILES } from '../../data/sampleUploadFiles';
import { parseUploadedText } from '../dataParser';
import { profileTable, type DatasetProfile } from '../dataProfiler';
import {
  buildTabularDatasetFromMapping,
  canProfilePopulateChart,
  deriveFilterStateFromProfile,
  getChartRoleSlots,
  getDefaultAggregation,
  isMappingComplete,
  recommendChartsForProfile,
  suggestColumnMapping,
} from '../datasetMapper';
import { canUseLogScale, transformTabularDataset } from '../datasetTransforms';
import { getAvailableCharts } from '../knowledgeBase';

describe('Dataset Mapper & Role Slot Registry', () => {
  it('registers role slots for all 31 interactive charts and guards prototype keys', () => {
    const available = getAvailableCharts();
    expect(available).toHaveLength(31);

    for (const chart of available) {
      const slots = getChartRoleSlots(chart.id);
      expect(slots.length).toBeGreaterThan(0);
      expect(slots.some((s) => s.required)).toBe(true);
    }

    expect(getChartRoleSlots('toString')).toEqual([]);
    expect(getChartRoleSlots('constructor')).toEqual([]);
    expect(getChartRoleSlots('unknown-chart')).toEqual([]);
  });

  it('P3-06: auto-maps columns and round-trips through buildChartOption for bar, line, scatter, bubble, and bullet charts', () => {
    // 1. Bar chart from European semicolon CSV
    const barCsv = [
      'Produkt;Umsatz',
      'Alpha;1.250,50',
      'Beta;980,25',
      'Gamma;1.640,00',
    ].join('\n');
    const barTable = parseUploadedText(barCsv, 'products_de.csv');
    const barProfile = profileTable(barTable);
    const barMapping = suggestColumnMapping('bar-chart', barProfile);

    expect(barMapping).toEqual({ category: 'Produkt', value: 'Umsatz' });
    expect(isMappingComplete('bar-chart', barMapping)).toBe(true);

    const barDataset = buildTabularDatasetFromMapping(
      barTable,
      barProfile,
      'bar-chart',
      barMapping,
    );
    expect(barDataset.rows[0]['Umsatz']).toBe(1250.5);
    const barOption = buildChartOption('bar-chart', barDataset) as Record<
      string,
      unknown
    >;
    expect(barOption.aria).toEqual({ enabled: true });

    // 2. Line chart with date + value + optional series
    const lineCsv = [
      'Date,Channel,Visits',
      '01.01.2024,Web,120',
      '08.01.2024,Web,145',
      '01.01.2024,Mobile,90',
      '08.01.2024,Mobile,110',
    ].join('\n');
    const lineTable = parseUploadedText(lineCsv, 'traffic.csv');
    const lineProfile = profileTable(lineTable);
    const lineMapping = suggestColumnMapping('line-chart', lineProfile);

    expect(lineMapping.time).toBe('Date');
    expect(lineMapping.value).toBe('Visits');
    expect(lineMapping.series).toBe('Channel');

    const lineDataset = buildTabularDatasetFromMapping(
      lineTable,
      lineProfile,
      'line-chart',
      lineMapping,
    );
    const lineOption = buildChartOption('line-chart', lineDataset) as Record<
      string,
      unknown
    >;
    expect(lineOption.aria).toEqual({ enabled: true });
    expect((lineOption.xAxis as { data: string[] }).data).toEqual([
      '2024-01-01',
      '2024-01-08',
    ]);

    // 3. Scatterplot & Bubble chart from multi-metric CSV
    const multiMetricCsv = [
      'Product,Segment,Spend,Conversion,Users',
      'A,SMB,120,4.2,500',
      'B,SMB,180,5.1,820',
      'C,Enterprise,420,7.8,1400',
      'D,Enterprise,510,8.4,1950',
    ].join('\n');
    const multiTable = parseUploadedText(multiMetricCsv, 'campaigns.csv');
    const multiProfile = profileTable(multiTable);

    const scatterMapping = suggestColumnMapping('scatterplot', multiProfile);
    expect(scatterMapping['numeric-x']).toBe('Spend');
    expect(scatterMapping['numeric-y']).toBe('Conversion');
    expect(scatterMapping.group).toBe('Segment');
    const scatterDataset = buildTabularDatasetFromMapping(
      multiTable,
      multiProfile,
      'scatterplot',
      scatterMapping,
    );
    const scatterOpt = buildChartOption(
      'scatterplot',
      scatterDataset,
    ) as Record<string, unknown>;
    expect(scatterOpt.aria).toEqual({ enabled: true });

    const bubbleMapping = suggestColumnMapping('bubble-chart', multiProfile);
    expect(bubbleMapping['numeric-x']).toBe('Spend');
    expect(bubbleMapping['numeric-y']).toBe('Conversion');
    expect(bubbleMapping.size).toBe('Users');
    const bubbleDataset = buildTabularDatasetFromMapping(
      multiTable,
      multiProfile,
      'bubble-chart',
      bubbleMapping,
    );
    const bubbleOpt = buildChartOption('bubble-chart', bubbleDataset) as Record<
      string,
      unknown
    >;
    expect(bubbleOpt.aria).toEqual({ enabled: true });

    // 4. Bullet chart with Actual + Target columns
    const bulletCsv = [
      'KPI,Target,Actual',
      'Retention,85,88',
      'NPS,60,54',
      'Activation,75,79',
    ].join('\n');
    const bulletTable = parseUploadedText(bulletCsv, 'kpis.csv');
    const bulletProfile = profileTable(bulletTable);
    const bulletMapping = suggestColumnMapping('bullet-chart', bulletProfile);

    expect(bulletMapping.category).toBe('KPI');
    expect(bulletMapping.value).toBe('Actual');
    expect(bulletMapping.target).toBe('Target');
    const bulletDataset = buildTabularDatasetFromMapping(
      bulletTable,
      bulletProfile,
      'bullet-chart',
      bulletMapping,
    );
    const bulletOpt = buildChartOption('bullet-chart', bulletDataset) as Record<
      string,
      unknown
    >;
    expect(bulletOpt.aria).toEqual({ enabled: true });

    // Missing required slot leaves mapping key null and throws if built
    const missingLineMapping = suggestColumnMapping('line-chart', barProfile);
    expect(missingLineMapping.time).toBeNull();
    expect(isMappingComplete('line-chart', missingLineMapping)).toBe(false);
    expect(canProfilePopulateChart('line-chart', barProfile)).toBe(false);
    expect(() =>
      buildTabularDatasetFromMapping(
        barTable,
        barProfile,
        'line-chart',
        missingLineMapping,
      ),
    ).toThrow(/missing required column/i);
  });

  it('preserves non-zero seconds in formatted timestamps so sub-minute points do not collide', () => {
    const subMinuteCsv = [
      'Timestamp,Latency',
      '2024-01-15T10:00:15Z,42',
      '2024-01-15T10:00:45Z,58',
    ].join('\n');
    const table = parseUploadedText(subMinuteCsv, 'latency.csv');
    const profile = profileTable(table);
    const mapping = suggestColumnMapping('line-chart', profile);
    const dataset = buildTabularDatasetFromMapping(
      table,
      profile,
      'line-chart',
      mapping,
    );

    expect(dataset.rows.map((r) => r['Timestamp'])).toEqual([
      '2024-01-15 10:00:15',
      '2024-01-15 10:00:45',
    ]);

    const opt = buildChartOption('line-chart', dataset) as Record<
      string,
      unknown
    >;
    expect((opt.xAxis as { data: string[] }).data).toEqual([
      '2024-01-15 10:00:15',
      '2024-01-15 10:00:45',
    ]);
  });

  it('P3-07: derives filter states and returns deterministic Top-3 recommendations matching dataset traits and required roles', () => {
    // 1. Regular time-series dataset (only 1 date + 1 number -> scatterplot/bubble/heatmap excluded)
    const tsCsv = [
      'Week,Revenue',
      '2024-01-01,100',
      '2024-01-08,112',
      '2024-01-15,120',
      '2024-01-22,128',
      '2024-01-29,136',
    ].join('\n');
    const tsProfile = profileTable(parseUploadedText(tsCsv, 'revenue.csv'));
    const tsFilters = deriveFilterStateFromProfile(tsProfile);

    expect(tsFilters.timeAxis).toBe('regular');
    expect(tsFilters.hasNegativeValues).toBe(false);
    expect(tsFilters.hasOutliers).toBe(false);

    const tsTop3 = recommendChartsForProfile(tsProfile);
    expect(tsTop3).toHaveLength(3);
    expect(tsTop3[0].chart.id).toBe('line-chart');
    expect(tsTop3.map((r) => r.chart.id)).toContain('area-chart');
    expect(tsTop3.map((r) => r.chart.id)).not.toContain('scatterplot');
    expect(tsTop3.map((r) => r.chart.id)).not.toContain('bubble-chart');

    // Deterministic ordering across repeated calls
    expect(recommendChartsForProfile(tsProfile).map((r) => r.chart.id)).toEqual(
      tsTop3.map((r) => r.chart.id),
    );

    // 2. High-category categorical dataset with negative values (16 categories)
    const rows = Array.from({ length: 16 }, (_, idx) => {
      const val = idx % 3 === 0 ? -(idx + 5) : (idx + 1) * 10;
      return `Category ${idx + 1},${val}`;
    });
    const highCatNegCsv = ['Category,Variance', ...rows].join('\n');
    const highCatNegProfile = profileTable(
      parseUploadedText(highCatNegCsv, 'variance.csv'),
    );
    const negFilters = deriveFilterStateFromProfile(highCatNegProfile);

    expect(negFilters.categoryBucket).toBe('many');
    expect(negFilters.timeAxis).toBe('none');
    expect(negFilters.hasNegativeValues).toBe(true);

    const negTop3 = recommendChartsForProfile(highCatNegProfile);
    expect(negTop3).toHaveLength(3);
    const negIds = negTop3.map((r) => r.chart.id);
    // Donut, pie, and treemap cannot represent negatives/many categories -> excluded from Top-3
    expect(negIds).not.toContain('donut-chart');
    expect(negIds).not.toContain('pie-chart');
    expect(negIds).not.toContain('treemap');
    // Time-series charts cannot be populated without a date column -> excluded
    expect(negIds).not.toContain('line-chart');
    // Every returned chart must be mappable and not 'not-recommended'
    for (const rec of negTop3) {
      expect(canProfilePopulateChart(rec.chart.id, highCatNegProfile)).toBe(
        true,
      );
      expect(rec.status).not.toBe('not-recommended');
    }

    // 3. Empty / unmappable dataset (strings only, zero numeric columns) handled gracefully
    const textOnlyCsv = ['Name,City', 'Alice,Berlin', 'Bob,Munich'].join('\n');
    const textOnlyProfile = profileTable(
      parseUploadedText(textOnlyCsv, 'people.csv'),
    );
    expect(recommendChartsForProfile(textOnlyProfile)).toEqual([]);

    const emptyProfile: DatasetProfile = {
      fileName: 'empty.csv',
      format: 'csv',
      rowCount: 0,
      columnCount: 0,
      columns: [],
      traits: {
        rowCount: 0,
        columnCount: 0,
        numericColumnCount: 0,
        stringColumnCount: 0,
        dateColumnCount: 0,
        primaryCategoryCount: 0,
        categoryBucket: 'few',
        timeAxis: 'none',
        hasNegativeValues: false,
        hasOutliers: false,
        hasMissingValues: false,
        hasTimeGaps: false,
        hasDuplicateTimestamps: false,
      },
      ahaChecks: [],
      signals: {
        rowGranularity: 'aggregated',
        strongestCorrelation: null,
        primaryTrend: null,
        topConcentration: null,
      },
      insights: [],
    };
    expect(recommendChartsForProfile(emptyProfile)).toEqual([]);
  });

  it('U2-01: parses, profiles, auto-maps, and renders every built-in sample upload file through buildChartOption', () => {
    expect(SAMPLE_UPLOAD_FILES).toHaveLength(3);

    for (const sample of SAMPLE_UPLOAD_FILES) {
      const table = parseUploadedText(sample.content, sample.fileName);
      expect(table.rowCount).toBeGreaterThan(0);

      const profile = profileTable(table);
      const mapping = suggestColumnMapping(sample.suggestedChartId, profile);
      expect(isMappingComplete(sample.suggestedChartId, mapping)).toBe(true);

      const dataset = buildTabularDatasetFromMapping(
        table,
        profile,
        sample.suggestedChartId,
        mapping,
      );
      expect(dataset.rows.length).toBe(table.rowCount);

      const option = buildChartOption(
        sample.suggestedChartId,
        dataset,
      ) as Record<string, unknown>;
      expect(option.aria).toEqual({ enabled: true });
    }

    // Verify German Sales CSV European parsing + cross-chart line-chart auto-mapping
    const germanSample = SAMPLE_UPLOAD_FILES.find(
      (s) => s.id === 'german-sales-csv',
    )!;
    const germanTable = parseUploadedText(
      germanSample.content,
      germanSample.fileName,
    );
    const germanProfile = profileTable(germanTable);
    expect(germanTable.delimiter).toBe(';');
    const germanBarDataset = buildTabularDatasetFromMapping(
      germanTable,
      germanProfile,
      'bar-chart',
      suggestColumnMapping('bar-chart', germanProfile),
    );
    expect(germanBarDataset.rows[0]['Revenue']).toBe(1840.5);
    expect(canUseLogScale(germanBarDataset)).toBe(true);

    const germanLineMapping = suggestColumnMapping('line-chart', germanProfile);
    expect(germanLineMapping.time).toBe('Date');
    expect(germanLineMapping.value).toBe('Revenue');
    expect(isMappingComplete('line-chart', germanLineMapping)).toBe(true);

    // Verify SaaS Metrics CSV detects both negative values and outliers
    const saasSample = SAMPLE_UPLOAD_FILES.find(
      (s) => s.id === 'saas-metrics-csv',
    )!;
    const saasProfile = profileTable(
      parseUploadedText(saasSample.content, saasSample.fileName),
    );
    expect(saasProfile.traits.hasNegativeValues).toBe(true);
    expect(saasProfile.traits.hasOutliers).toBe(true);

    // Verify Team Regions JSON has no date column -> incomplete for line-chart
    const regionsSample = SAMPLE_UPLOAD_FILES.find(
      (s) => s.id === 'team-regions-json',
    )!;
    const regionsProfile = profileTable(
      parseUploadedText(regionsSample.content, regionsSample.fileName),
    );
    const regionsLineMapping = suggestColumnMapping(
      'line-chart',
      regionsProfile,
    );
    expect(regionsLineMapping.time).toBeNull();
    expect(isMappingComplete('line-chart', regionsLineMapping)).toBe(false);
  });

  it('U2-03 & U2-06: supports live column remapping, optional slot clearing, and Explore transforms on uploaded data', () => {
    const germanSample = SAMPLE_UPLOAD_FILES.find(
      (s) => s.id === 'german-sales-csv',
    )!;
    const germanTable = parseUploadedText(
      germanSample.content,
      germanSample.fileName,
    );
    const germanProfile = profileTable(germanTable);

    // Manual override: swap Value from Revenue to Target
    const remapped = buildTabularDatasetFromMapping(
      germanTable,
      germanProfile,
      'bar-chart',
      { category: 'Product', value: 'Target' },
    );
    expect(remapped.rows[0]['Target']).toBe(1600);

    // Apply Sort (desc) + Top 4 transform on uploaded data
    const transformed = transformTabularDataset(remapped, {
      sortOrder: 'desc',
      topN: 4,
    });
    expect(transformed.rows).toHaveLength(5); // Top 4 + Other
    expect(transformed.rows[0]['Target']).toBe(3800);
    expect(transformed.rows[4]['Product']).toBe('Other');

    // SaaS Metrics: remap value to NetProfit (contains negatives -> log scale disabled) and clear optional series
    const saasSample = SAMPLE_UPLOAD_FILES.find(
      (s) => s.id === 'saas-metrics-csv',
    )!;
    const saasTable = parseUploadedText(
      saasSample.content,
      saasSample.fileName,
    );
    const saasProfile = profileTable(saasTable);

    const mrrDataset = buildTabularDatasetFromMapping(
      saasTable,
      saasProfile,
      'line-chart',
      { time: 'Date', value: 'MRR', series: null },
    );
    expect(canUseLogScale(mrrDataset)).toBe(true);
    expect(
      (buildChartOption('line-chart', mrrDataset) as Record<string, unknown>)
        .aria,
    ).toEqual({ enabled: true });

    const profitDataset = buildTabularDatasetFromMapping(
      saasTable,
      saasProfile,
      'line-chart',
      { time: 'Date', value: 'NetProfit', series: 'Plan' },
    );
    expect(canUseLogScale(profitDataset)).toBe(false);
    expect(
      (buildChartOption('line-chart', profitDataset) as Record<string, unknown>)
        .aria,
    ).toEqual({ enabled: true });
  });

  it('Recommender v2: kills the Dot Plot trap across time-series, correlated numeric, and raw transaction datasets', () => {
    // 1. Time series WITH an extreme outlier -> Line Chart must still be #1 (not Dot Plot!)
    const tsOutlierCsv = [
      'Date,Revenue',
      '2025-01-01,100',
      '2025-02-01,108',
      '2025-03-01,115',
      '2025-04-01,122',
      '2025-05-01,130',
      '2025-06-01,950',
    ].join('\n');
    const tsOutlierProfile = profileTable(
      parseUploadedText(tsOutlierCsv, 'ts-outlier.csv'),
    );
    expect(tsOutlierProfile.traits.hasOutliers).toBe(true);
    const tsRecs = recommendChartsForProfile(tsOutlierProfile);
    expect(tsRecs[0].chart.id).toBe('line-chart');
    expect(tsRecs[0].chart.id).not.toBe('dot-plot');

    // 2. Strongly correlated numeric pairs WITH an outlier -> Scatterplot beats Dot Plot
    const corrCsv = [
      'Campaign,Spend,Conversions',
      'A,10,20',
      'B,20,39',
      'C,30,61',
      'D,40,82',
      'E,50,101',
      'F,60,119',
      'G,500,990',
    ].join('\n');
    const corrProfile = profileTable(parseUploadedText(corrCsv, 'ads.csv'));
    expect(corrProfile.traits.hasOutliers).toBe(true);
    const corrRecs = recommendChartsForProfile(corrProfile);
    expect(corrRecs[0].chart.id).toBe('scatterplot');
    expect(corrRecs[0].chart.id).not.toBe('dot-plot');

    // 3. Raw repeated rows -> defaults to 'sum' aggregation for Bar Chart and aggregates correctly
    const rawTxCsv = [
      'Region,Sales',
      'North,100',
      'North,250',
      'South,120',
      'South,180',
      'East,90',
      'West,310',
    ].join('\n');
    const rawTxTable = parseUploadedText(rawTxCsv, 'transactions.csv');
    const rawTxProfile = profileTable(rawTxTable);
    expect(getDefaultAggregation('bar-chart', rawTxProfile)).toBe('sum');
    expect(getDefaultAggregation('scatterplot', rawTxProfile)).toBe('raw');

    const summed = buildTabularDatasetFromMapping(
      rawTxTable,
      rawTxProfile,
      'bar-chart',
      { category: 'Region', value: 'Sales' },
      'sum',
    );
    expect(summed.rows).toHaveLength(4);
    expect(summed.rows.find((r) => r['Region'] === 'North')?.['Sales']).toBe(
      350,
    );

    const averaged = buildTabularDatasetFromMapping(
      rawTxTable,
      rawTxProfile,
      'bar-chart',
      { category: 'Region', value: 'Sales' },
      'avg',
    );
    expect(averaged.rows.find((r) => r['Region'] === 'North')?.['Sales']).toBe(
      175,
    );

    const counted = buildTabularDatasetFromMapping(
      rawTxTable,
      rawTxProfile,
      'bar-chart',
      { category: 'Region', value: 'Sales' },
      'count',
    );
    expect(counted.rows.find((r) => r['Region'] === 'North')?.['Sales']).toBe(
      2,
    );

    // Bar Chart (not Dot Plot) leads for 4-region sales summary
    const txRecs = recommendChartsForProfile(rawTxProfile);
    expect(txRecs[0].chart.id).toBe('bar-chart');
    expect(txRecs[0].chart.id).not.toBe('dot-plot');

    // 4. User goal override steers Top-3 directly
    const distGoalRecs = recommendChartsForProfile(corrProfile, {
      intent: 'distribution',
    });
    expect(distGoalRecs[0].chart.primaryIntent).toBe('distribution');
  });

  it('ID filter & column-subset profiling: ignores order_id/zip_code by default and recalculates cleanly on focused columns', () => {
    const rawExportCsv = [
      'order_id,zip_code,row_num,order_date,region,ad_spend,revenue',
      'ORD-1,10001,1,2025-01-01,North,100,510',
      'ORD-2,10002,2,2025-02-01,South,150,740',
      'ORD-3,94105,3,2025-03-01,North,200,990',
      'ORD-4,60601,4,2025-04-01,East,250,1240',
      'ORD-5,30301,5,2025-05-01,West,300,1520',
      'ORD-6,98101,6,2025-06-01,South,350,1780',
    ].join('\n');

    const table = parseUploadedText(rawExportCsv, 'crm-export.csv');
    const fullProfile = profileTable(table);

    // ID & zip & sequential integer columns are flagged
    expect(
      fullProfile.columns.find((c) => c.key === 'order_id')?.isLikelyId,
    ).toBe(true);
    expect(
      fullProfile.columns.find((c) => c.key === 'zip_code')?.isLikelyId,
    ).toBe(true);
    expect(
      fullProfile.columns.find((c) => c.key === 'row_num')?.isLikelyId,
    ).toBe(true);
    expect(
      fullProfile.columns.find((c) => c.key === 'revenue')?.isLikelyId,
    ).toBe(false);

    // Default Bar mapping skips order_id, zip_code, and row_num
    const barMapping = suggestColumnMapping('bar-chart', fullProfile);
    expect(barMapping.category).toBe('region');
    expect(barMapping.value).toBe('ad_spend');

    // Focusing specifically on [ad_spend, revenue] narrows profile and puts Scatterplot #1
    const focusedPair = profileTable(table, {
      includedColumnKeys: ['ad_spend', 'revenue'],
    });
    expect(focusedPair.columns.map((c) => c.key)).toEqual([
      'ad_spend',
      'revenue',
    ]);
    expect(focusedPair.traits.timeAxis).toBe('none');
    const focusedRecs = recommendChartsForProfile(focusedPair);
    expect(focusedRecs[0].chart.id).toBe('scatterplot');
  });
});
