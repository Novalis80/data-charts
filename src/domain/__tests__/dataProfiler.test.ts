import { describe, expect, it } from 'vitest';
import { SAMPLE_UPLOAD_FILES } from '../../data/sampleUploadFiles';
import {
  DataParseError,
  parseFlexibleDate,
  parseLocaleNumber,
  parseUploadedText,
} from '../dataParser';
import {
  formatDatasetTraitBadges,
  profileTable,
  type DatasetProfile,
} from '../dataProfiler';

describe('Data Parser (CSV & JSON)', () => {
  it('P3-01: parses European semicolon CSV with UTF-8 BOM, German decimals, DD.MM.YYYY dates, and duplicate headers', () => {
    const europeanCsv = [
      '\uFEFF Datum ; Umsatz ; Umsatz ; Differenz ',
      '15.01.2024; 1.234,50 ; € 2.500,00 ; -42,5',
      '22.01.2024; 1.450,25 ; € 2.600,00 ; 18,75',
      '29.01.2024; 1.620,00 ; € 2.750,00 ; -5,5',
    ].join('\n');

    const table = parseUploadedText(europeanCsv, 'sales_de.csv');

    expect(table.format).toBe('csv');
    expect(table.delimiter).toBe(';');
    expect(table.rowCount).toBe(3);
    expect(table.headers.map((h) => h.key)).toEqual([
      'Datum',
      'Umsatz',
      'Umsatz (2)',
      'Differenz',
    ]);
    expect(table.warnings.some((w) => w.includes('Duplicate column header'))).toBe(
      true,
    );

    expect(parseLocaleNumber(table.rows[0]['Umsatz'])).toBe(1234.5);
    expect(parseLocaleNumber(table.rows[0]['Umsatz (2)'])).toBe(2500);
    expect(parseLocaleNumber(table.rows[0]['Differenz'])).toBe(-42.5);

    const parsedDate = parseFlexibleDate(table.rows[0]['Datum']);
    expect(parsedDate).not.toBeNull();
    expect(parsedDate!.toISOString().slice(0, 10)).toBe('2024-01-15');
    // Multi-dot date strings must never be parsed as numbers
    expect(parseLocaleNumber(table.rows[0]['Datum'])).toBeNull();
  });

  it('P3-02: parses US CSV with currency, percentages, quoted commas, blank cells as null, and keeps string IDs', () => {
    const usCsv = [
      'Order ID,Region,Revenue,Margin,Notes',
      'ORD-102,"North, East","$1,250.75",45.2%,Priority',
      'ORD-103,"South, West",-$310.25,12.5%,',
      'ORD-104,Central,"1,234,567", ,Standard',
    ].join('\n');

    const table = parseUploadedText(usCsv, 'orders_us.csv');

    expect(table.format).toBe('csv');
    expect(table.delimiter).toBe(',');
    expect(table.rowCount).toBe(3);
    expect(table.rows[0]['Region']).toBe('North, East');
    expect(parseLocaleNumber(table.rows[0]['Revenue'])).toBe(1250.75);
    expect(parseLocaleNumber(table.rows[1]['Revenue'])).toBe(-310.25);
    expect(parseLocaleNumber(table.rows[2]['Revenue'])).toBe(1234567);
    expect(parseLocaleNumber(table.rows[0]['Margin'])).toBe(45.2);
    expect(table.rows[2]['Margin']).toBeNull();
    expect(table.rows[1]['Notes']).toBeNull();
    expect(parseLocaleNumber(table.rows[0]['Order ID'])).toBeNull();

    const profile = profileTable(table);
    const idCol = profile.columns.find((c) => c.key === 'Order ID')!;
    const revCol = profile.columns.find((c) => c.key === 'Revenue')!;
    const marginCol = profile.columns.find((c) => c.key === 'Margin')!;

    expect(idCol.inferredType).toBe('string');
    expect(revCol.inferredType).toBe('number');
    expect(marginCol.inferredType).toBe('number');
    expect(marginCol.nullCount).toBe(1);
    expect(marginCol.numericStats?.min).toBe(12.5);
  });

  it('P3-03: parses raw JSON array and wrapped { data: [...] } with union headers and throws DataParseError on invalid input', () => {
    const rawArrayJson = JSON.stringify([
      { team: 'Core', score: 82 },
      { team: 'Growth', score: 91, region: 'EMEA' },
    ]);

    const arrayTable = parseUploadedText(rawArrayJson, 'teams.json');
    expect(arrayTable.format).toBe('json');
    expect(arrayTable.headers.map((h) => h.key)).toEqual([
      'team',
      'score',
      'region',
    ]);
    expect(arrayTable.rows[0]['region']).toBeNull();
    expect(arrayTable.rows[1]['region']).toBe('EMEA');

    const wrappedJson = JSON.stringify({
      meta: { source: 'local' },
      data: [
        { quarter: '2024-Q1', revenue: 120 },
        { quarter: '2024-Q2', revenue: 145 },
      ],
    });
    const wrappedTable = parseUploadedText(wrappedJson, 'wrapped.json');
    expect(wrappedTable.rowCount).toBe(2);
    expect(wrappedTable.headers.map((h) => h.key)).toEqual([
      'quarter',
      'revenue',
    ]);

    // Invalid, empty, and non-tabular JSON throw plain-English DataParseError
    expect(() => parseUploadedText('{ bad json', 'broken.json')).toThrow(
      DataParseError,
    );
    expect(() => parseUploadedText('   ', 'empty.json')).toThrow(
      DataParseError,
    );
    expect(() => parseUploadedText('[]', 'empty-array.json')).toThrow(
      DataParseError,
    );
    expect(() =>
      parseUploadedText('{"title": "not a table"}', 'scalar.json'),
    ).toThrow(DataParseError);
    expect(() => parseUploadedText('[1, 2, 3]', 'primitives.json')).toThrow(
      DataParseError,
    );
  });

  it('handles leading-zero comma decimals, colliding duplicate headers, and ISO timezone offsets', () => {
    expect(parseLocaleNumber('0,125')).toBe(0.125);
    expect(parseLocaleNumber('-0,125')).toBe(-0.125);
    expect(parseLocaleNumber('0.125')).toBe(0.125);
    expect(parseLocaleNumber('1,250')).toBe(1250);

    const collidingCsv = [
      'Revenue,Revenue (2),Revenue',
      '10,20,30',
    ].join('\n');
    const collidingTable = parseUploadedText(collidingCsv, 'colliding.csv');
    expect(collidingTable.headers.map((h) => h.key)).toEqual([
      'Revenue',
      'Revenue (2)',
      'Revenue (3)',
    ]);
    expect(collidingTable.rows[0]).toEqual({
      Revenue: '10',
      'Revenue (2)': '20',
      'Revenue (3)': '30',
    });

    const plusOffset = parseFlexibleDate('2024-01-15T10:00:00+02:00');
    const utcDate = parseFlexibleDate('2024-01-15T08:00:00Z');
    const minusOffset = parseFlexibleDate('2024-01-15T03:00:00-05:00');
    expect(plusOffset?.toISOString()).toBe('2024-01-15T08:00:00.000Z');
    expect(plusOffset?.getTime()).toBe(utcDate?.getTime());
    expect(minusOffset?.getTime()).toBe(utcDate?.getTime());
  });
});

describe('Column Profiler & Aha-Checks', () => {
  it('P3-04: computes numeric stats, Tukey outliers, null rates, and plain-English Aha-Checks without NaN or mutation', () => {
    const csv = [
      'Category,Amount,Single,AllNull',
      'A,-5,42,',
      'B,-2,42,',
      'C,0,42,',
      'D,4,42,',
      'E,8,42,',
      'F,12,42,',
      'G,15,42,',
      'H,18,42,',
      'I,250,42,',
      'J,310,42,',
      'K,,42,',
    ].join('\n');

    const table = parseUploadedText(csv, 'metrics.csv');
    const snapshot = JSON.stringify(table);
    const profile = profileTable(table);

    // Input table must not be mutated
    expect(JSON.stringify(table)).toBe(snapshot);

    const amountCol = profile.columns.find((c) => c.key === 'Amount')!;
    expect(amountCol.inferredType).toBe('number');
    expect(amountCol.nullCount).toBe(1);
    expect(amountCol.nullRate).toBeCloseTo(1 / 11, 5);
    expect(amountCol.numericStats).toBeDefined();
    expect(amountCol.numericStats!.min).toBe(-5);
    expect(amountCol.numericStats!.max).toBe(310);
    expect(amountCol.numericStats!.hasNegative).toBe(true);
    expect(amountCol.numericStats!.outlierCount).toBe(2);
    expect(amountCol.numericStats!.outlierValues).toEqual([250, 310]);
    expect(Number.isFinite(amountCol.numericStats!.median)).toBe(true);
    expect(Number.isFinite(amountCol.numericStats!.q1)).toBe(true);
    expect(Number.isFinite(amountCol.numericStats!.q3)).toBe(true);

    // Single-value and all-null columns must never produce NaN
    const singleCol = profile.columns.find((c) => c.key === 'Single')!;
    expect(singleCol.inferredType).toBe('number');
    expect(singleCol.numericStats!.min).toBe(42);
    expect(singleCol.numericStats!.max).toBe(42);
    expect(singleCol.numericStats!.outlierCount).toBe(0);
    expect(Number.isNaN(singleCol.numericStats!.mean)).toBe(false);

    const allNullCol = profile.columns.find((c) => c.key === 'AllNull')!;
    expect(allNullCol.inferredType).toBe('string');
    expect(allNullCol.nullRate).toBe(1);
    expect(allNullCol.numericStats).toBeUndefined();

    // Plain-English Aha-Checks emitted without statistics jargon
    expect(profile.ahaChecks.some((c) => c.id === 'negative-Amount')).toBe(true);
    expect(profile.ahaChecks.some((c) => c.id === 'outliers-Amount')).toBe(true);
    expect(profile.ahaChecks.some((c) => c.id === 'missing-Amount')).toBe(true);

    const allText = profile.ahaChecks
      .map((c) => `${c.title} ${c.message}`)
      .join(' ')
      .toLowerCase();
    expect(allText).not.toContain('cardinality');
    expect(allText).not.toContain('skewness');
    expect(allText).not.toContain('kurtosis');
    expect(allText).not.toContain('iqr');
  });

  it('P3-05: distinguishes regular vs. irregular time-series with gaps/duplicates and treats bare integers as numbers', () => {
    const regularWeeklyCsv = [
      'Week,Year,Sessions',
      '2024-01-01,2024,100',
      '2024-01-08,2024,115',
      '2024-01-15,2024,122',
      '2024-01-22,2024,130',
      '2024-01-29,2024,142',
    ].join('\n');

    const regularProfile = profileTable(
      parseUploadedText(regularWeeklyCsv, 'weekly.csv'),
    );
    const weekCol = regularProfile.columns.find((c) => c.key === 'Week')!;
    const yearCol = regularProfile.columns.find((c) => c.key === 'Year')!;
    const sessionsCol = regularProfile.columns.find(
      (c) => c.key === 'Sessions',
    )!;

    expect(weekCol.inferredType).toBe('date');
    expect(weekCol.dateStats?.timeRegularity).toBe('regular');
    expect(weekCol.dateStats?.hasGaps).toBe(false);
    expect(weekCol.dateStats?.hasDuplicates).toBe(false);
    expect(regularProfile.traits.timeAxis).toBe('regular');

    // Bare integers (2024, 100) must be inferred as 'number', not 'date'
    expect(yearCol.inferredType).toBe('number');
    expect(sessionsCol.inferredType).toBe('number');

    // Monthly dates (28-31 day intervals) should also be classified as regular
    const monthlyCsv = [
      'Month,Revenue',
      '2024-01-01,100',
      '2024-02-01,110',
      '2024-03-01,120',
      '2024-04-01,130',
      '2024-05-01,140',
    ].join('\n');
    const monthlyProfile = profileTable(
      parseUploadedText(monthlyCsv, 'monthly.csv'),
    );
    expect(monthlyProfile.columns[0].dateStats?.timeRegularity).toBe('regular');
    expect(monthlyProfile.columns[0].dateStats?.hasGaps).toBe(false);

    // Irregular dates with a missing gap and a duplicate timestamp
    const irregularCsv = [
      'Date,Signups',
      '2024-01-01,10',
      '2024-01-08,14',
      '2024-01-08,16',
      '2024-01-15,18',
      '2024-02-12,25',
    ].join('\n');

    const irregularProfile = profileTable(
      parseUploadedText(irregularCsv, 'irregular.csv'),
    );
    const dateCol = irregularProfile.columns[0];
    expect(dateCol.inferredType).toBe('date');
    expect(dateCol.dateStats?.timeRegularity).toBe('irregular');
    expect(dateCol.dateStats?.hasGaps).toBe(true);
    expect(dateCol.dateStats?.hasDuplicates).toBe(true);
    expect(dateCol.dateStats?.duplicateCount).toBe(1);
    expect(irregularProfile.traits.timeAxis).toBe('irregular');
    expect(
      irregularProfile.ahaChecks.some((c) => c.id === 'time-gaps-Date'),
    ).toBe(true);
    expect(
      irregularProfile.ahaChecks.some((c) => c.id === 'time-duplicates-Date'),
    ).toBe(true);
  });

  it('U3-01: formats plain-English trait badges across built-in sample files and edge cases without stats jargon', () => {
    const germanSample = SAMPLE_UPLOAD_FILES.find(
      (f) => f.id === 'german-sales-csv',
    )!;
    const saasSample = SAMPLE_UPLOAD_FILES.find(
      (f) => f.id === 'saas-metrics-csv',
    )!;
    const teamSample = SAMPLE_UPLOAD_FILES.find(
      (f) => f.id === 'team-regions-json',
    )!;

    const germanBadges = formatDatasetTraitBadges(
      profileTable(parseUploadedText(germanSample.content, germanSample.fileName)),
    );
    expect(germanBadges.map((b) => [b.label, b.tone])).toEqual([
      ['6 categories', 'neutral'],
      ['Regular dates', 'neutral'],
    ]);

    const saasBadges = formatDatasetTraitBadges(
      profileTable(parseUploadedText(saasSample.content, saasSample.fileName)),
    );
    expect(saasBadges.map((b) => [b.label, b.tone])).toEqual([
      ['2 categories', 'neutral'],
      ['Irregular dates', 'caution'],
      ['Negative values', 'warning'],
      ['Extreme outliers', 'warning'],
    ]);

    const teamBadges = formatDatasetTraitBadges(
      profileTable(parseUploadedText(teamSample.content, teamSample.fileName)),
    );
    expect(teamBadges.map((b) => [b.label, b.tone])).toEqual([
      ['3 categories', 'neutral'],
      ['No date column', 'neutral'],
    ]);

    // Many categories (>= 15) + missing values
    const manyRows = Array.from(
      { length: 16 },
      (_, idx) => `Cat${idx + 1},${idx === 0 ? '' : (idx + 1) * 10}`,
    );
    const manyCsv = ['Category,Value', ...manyRows].join('\n');
    const manyBadges = formatDatasetTraitBadges(
      profileTable(parseUploadedText(manyCsv, 'many.csv')),
    );
    expect(
      manyBadges.some((b) => b.label === '16 categories' && b.tone === 'caution'),
    ).toBe(true);
    expect(
      manyBadges.some(
        (b) => b.label === 'Missing values' && b.tone === 'caution',
      ),
    ).toBe(true);

    // Text-only dataset warns about missing numeric columns
    const textOnlyCsv = ['Name,Team', 'Alice,Design', 'Bob,Product'].join('\n');
    const textOnlyBadges = formatDatasetTraitBadges(
      profileTable(parseUploadedText(textOnlyCsv, 'people.csv')),
    );
    expect(
      textOnlyBadges.some(
        (b) => b.label === 'No numeric columns' && b.tone === 'warning',
      ),
    ).toBe(true);

    // Empty dataset returns [] gracefully without NaN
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
    expect(formatDatasetTraitBadges(emptyProfile)).toEqual([]);

    // Zero statistics jargon across all generated badge labels
    const combinedLabels = [
      ...germanBadges,
      ...saasBadges,
      ...teamBadges,
      ...manyBadges,
      ...textOnlyBadges,
    ]
      .map((b) => b.label)
      .join(' ')
      .toLowerCase();
    expect(combinedLabels).not.toContain('nan');
    expect(combinedLabels).not.toContain('cardinality');
    expect(combinedLabels).not.toContain('skewness');
    expect(combinedLabels).not.toContain('kurtosis');
    expect(combinedLabels).not.toContain('iqr');
  });

  it('Profiler v2: detects correlation, time trend, raw-row granularity, and top concentration in plain English', () => {
    // 1. Strongly correlated numeric pair + raw repeated categories
    const salesCsv = [
      'Region,AdSpend,Revenue',
      'North,100,520',
      'North,150,740',
      'South,200,980',
      'South,250,1260',
      'East,300,1510',
      'West,350,1790',
    ].join('\n');
    const salesProfile = profileTable(parseUploadedText(salesCsv, 'sales.csv'));

    expect(salesProfile.signals.rowGranularity).toBe('raw-repeated');
    expect(salesProfile.signals.strongestCorrelation).not.toBeNull();
    expect(salesProfile.signals.strongestCorrelation!.r).toBeGreaterThan(0.95);
    expect(
      salesProfile.insights.some((i) => i.kind === 'correlation'),
    ).toBe(true);
    expect(
      salesProfile.insights.some((i) => i.kind === 'granularity'),
    ).toBe(true);

    // 2. Upward time-series trend
    const trendCsv = [
      'Month,MRR',
      '2025-01-01,1000',
      '2025-02-01,1150',
      '2025-03-01,1300',
      '2025-04-01,1480',
      '2025-05-01,1700',
    ].join('\n');
    const trendProfile = profileTable(parseUploadedText(trendCsv, 'mrr.csv'));

    expect(trendProfile.signals.primaryTrend).not.toBeNull();
    expect(trendProfile.signals.primaryTrend!.direction).toBe('up');
    expect(trendProfile.signals.primaryTrend!.percentChange).toBeGreaterThan(50);
    expect(trendProfile.insights.some((i) => i.kind === 'trend')).toBe(true);

    // 3. Top-N concentration
    const concCsv = [
      'Vendor,Spend',
      'CloudA,800',
      'CloudB,400',
      'ToolC,40',
      'ToolD,30',
      'ToolE,20',
      'ToolF,10',
    ].join('\n');
    const concProfile = profileTable(parseUploadedText(concCsv, 'spend.csv'));
    expect(concProfile.signals.topConcentration).not.toBeNull();
    expect(concProfile.signals.topConcentration!.sharePercent).toBeGreaterThan(
      85,
    );
    expect(
      concProfile.insights.some((i) => i.kind === 'concentration'),
    ).toBe(true);
  });
});
