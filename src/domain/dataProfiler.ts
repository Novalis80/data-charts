import {
  parseFlexibleDate,
  parseLocaleNumber,
  type ParsedTable,
  type RawCellValue,
  type UploadFileFormat,
} from './dataParser';
import type { ColumnValueType } from './dataset';
import type { CategoryBucket, TimeAxisMode } from './types';

export type TimeRegularity = 'none' | 'regular' | 'irregular';

export type AhaCheckSeverity = 'info' | 'warning';

export type TraitBadgeTone = 'neutral' | 'caution' | 'warning';

export interface TraitBadge {
  id: string;
  label: string;
  tone: TraitBadgeTone;
}

export interface NumericColumnStats {
  min: number;
  max: number;
  mean: number;
  median: number;
  q1: number;
  q3: number;
  iqr: number;
  hasNegative: boolean;
  hasZero: boolean;
  outlierCount: number;
  outlierValues: number[];
  outlierRatio: number;
}

export interface DateColumnStats {
  minIso: string;
  maxIso: string;
  timeRegularity: TimeRegularity;
  hasGaps: boolean;
  hasDuplicates: boolean;
  duplicateCount: number;
  gapCount: number;
  medianStepDays: number | null;
}

export interface ColumnProfile {
  key: string;
  label: string;
  inferredType: ColumnValueType;
  isLikelyId: boolean;
  nonNullCount: number;
  nullCount: number;
  nullRate: number;
  uniqueCount: number;
  sampleValues: string[];
  numericStats?: NumericColumnStats;
  dateStats?: DateColumnStats;
}

export interface ProfileTableOptions {
  includedColumnKeys?: string[];
}

export interface AhaCheck {
  id: string;
  severity: AhaCheckSeverity;
  columnKey?: string;
  title: string;
  message: string;
}

export interface DatasetTraits {
  rowCount: number;
  columnCount: number;
  numericColumnCount: number;
  stringColumnCount: number;
  dateColumnCount: number;
  primaryCategoryCount: number;
  categoryBucket: CategoryBucket;
  timeAxis: TimeAxisMode;
  hasNegativeValues: boolean;
  hasOutliers: boolean;
  hasMissingValues: boolean;
  hasTimeGaps: boolean;
  hasDuplicateTimestamps: boolean;
}

export type RowGranularity = 'aggregated' | 'raw-repeated';

export type DataInsightKind =
  | 'correlation'
  | 'trend'
  | 'granularity'
  | 'concentration'
  | 'distribution';

export interface DataInsight {
  id: string;
  kind: DataInsightKind;
  title: string;
  message: string;
}

export interface CorrelationSignal {
  colAKey: string;
  colALabel: string;
  colBKey: string;
  colBLabel: string;
  r: number;
  sampleSize: number;
}

export interface TrendSignal {
  dateColKey: string;
  dateColLabel: string;
  valueColKey: string;
  valueColLabel: string;
  percentChange: number;
  direction: 'up' | 'down' | 'flat';
  periodCount: number;
}

export interface ConcentrationSignal {
  categoryColKey: string;
  categoryColLabel: string;
  valueColKey: string;
  valueColLabel: string;
  topN: number;
  sharePercent: number;
}

export interface DatasetSignals {
  rowGranularity: RowGranularity;
  strongestCorrelation: CorrelationSignal | null;
  primaryTrend: TrendSignal | null;
  topConcentration: ConcentrationSignal | null;
}

export interface DatasetProfile {
  fileName: string;
  format: UploadFileFormat;
  rowCount: number;
  columnCount: number;
  columns: ColumnProfile[];
  traits: DatasetTraits;
  ahaChecks: AhaCheck[];
  signals: DatasetSignals;
  insights: DataInsight[];
}

const MS_PER_DAY = 86_400_000;
const TYPE_INFERENCE_THRESHOLD = 0.8;

function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * p;
  const base = Math.floor(pos);
  const rest = pos - base;
  const next = sorted[base + 1];
  return next !== undefined
    ? sorted[base] + rest * (next - sorted[base])
    : sorted[base];
}

function roundForDisplay(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return Number(value.toFixed(2)).toString();
}

function computeNumericStats(values: number[]): NumericColumnStats | undefined {
  if (values.length === 0) {
    return undefined;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  let sum = 0;
  let hasZero = false;
  for (const v of sorted) {
    sum += v;
    if (v === 0) {
      hasZero = true;
    }
  }
  const mean = sum / sorted.length;
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;

  const outlierValues: number[] = [];
  if (sorted.length >= 4) {
    const lowerFence = q1 - 1.5 * iqr;
    const upperFence = q3 + 1.5 * iqr;
    for (const v of sorted) {
      if (v < lowerFence || v > upperFence) {
        outlierValues.push(v);
      }
    }
  }

  return {
    min,
    max,
    mean,
    median,
    q1,
    q3,
    iqr,
    hasNegative: min < 0,
    hasZero,
    outlierCount: outlierValues.length,
    outlierValues,
    outlierRatio: outlierValues.length / sorted.length,
  };
}

function isCalendarIntervalRegular(
  medianDays: number,
  stepDays: number,
): boolean {
  // Monthly tolerance: 28-31 day months (e.g. Feb -> Mar -> Apr)
  if (medianDays >= 27.5 && medianDays <= 31.5) {
    return stepDays >= 27.5 && stepDays <= 31.5;
  }
  // Quarterly tolerance: 89-93 day quarters
  if (medianDays >= 89 && medianDays <= 93) {
    return stepDays >= 89 && stepDays <= 93;
  }
  // Yearly tolerance: 364-367 day years (including leap years)
  if (medianDays >= 364 && medianDays <= 367) {
    return stepDays >= 364 && stepDays <= 367;
  }
  return false;
}

function computeDateStats(dates: Date[]): DateColumnStats | undefined {
  if (dates.length === 0) {
    return undefined;
  }

  const timestamps = dates.map((d) => d.getTime()).sort((a, b) => a - b);
  const minIso = new Date(timestamps[0]).toISOString().slice(0, 10);
  const maxIso = new Date(timestamps[timestamps.length - 1])
    .toISOString()
    .slice(0, 10);

  let duplicateCount = 0;
  const uniqueTimestamps: number[] = [timestamps[0]];
  for (let i = 1; i < timestamps.length; i++) {
    if (timestamps[i] === timestamps[i - 1]) {
      duplicateCount += 1;
    } else {
      uniqueTimestamps.push(timestamps[i]);
    }
  }

  const deltas: number[] = [];
  for (let i = 1; i < uniqueTimestamps.length; i++) {
    deltas.push(uniqueTimestamps[i] - uniqueTimestamps[i - 1]);
  }

  if (deltas.length === 0) {
    return {
      minIso,
      maxIso,
      timeRegularity: duplicateCount > 0 ? 'irregular' : 'regular',
      hasGaps: false,
      hasDuplicates: duplicateCount > 0,
      duplicateCount,
      gapCount: 0,
      medianStepDays: null,
    };
  }

  const sortedDeltas = [...deltas].sort((a, b) => a - b);
  const medianStepMs = quantile(sortedDeltas, 0.5);
  const medianDays = medianStepMs / MS_PER_DAY;

  let gapCount = 0;
  let hasIrregularStep = false;

  for (const delta of deltas) {
    const stepDays = delta / MS_PER_DAY;
    if (isCalendarIntervalRegular(medianDays, stepDays)) {
      continue;
    }
    if (delta > medianStepMs * 1.5) {
      gapCount += 1;
      hasIrregularStep = true;
    } else if (delta < medianStepMs / 1.5) {
      hasIrregularStep = true;
    }
  }

  const hasGaps = gapCount > 0;
  const hasDuplicates = duplicateCount > 0;
  const timeRegularity: TimeRegularity =
    hasGaps || hasIrregularStep || hasDuplicates ? 'irregular' : 'regular';

  return {
    minIso,
    maxIso,
    timeRegularity,
    hasGaps,
    hasDuplicates,
    duplicateCount,
    gapCount,
    medianStepDays: Number(medianDays.toFixed(2)),
  };
}

const ID_EXACT_NAMES = new Set([
  'id',
  'uuid',
  'guid',
  'uid',
  'pk',
  'sku',
  'isbn',
  'zip',
  'zipcode',
  'zip_code',
  'postal',
  'postal_code',
  'postcode',
  'plz',
  'phone',
  'tel',
  'row',
  'rownum',
  'row_num',
  'index',
  'idx',
]);

const ID_NAME_PATTERN =
  /(^|[_\-\s])(id|uuid|guid|sku|zip|zipcode|postal|postcode|plz|phone|index)$/i;

function isLikelyIdentifierColumn(
  key: string,
  label: string,
  inferredType: ColumnValueType,
  parsedNumbers: number[],
  nonNullCount: number,
  uniqueCount: number,
): boolean {
  const normalizedKey = key.trim().toLowerCase();
  const normalizedLabel = label.trim().toLowerCase();

  if (
    ID_EXACT_NAMES.has(normalizedKey) ||
    ID_EXACT_NAMES.has(normalizedLabel) ||
    ID_NAME_PATTERN.test(normalizedKey) ||
    ID_NAME_PATTERN.test(normalizedLabel)
  ) {
    return true;
  }

  // Strictly sequential unique integers (e.g. 1..N or 1001..1000+N) are almost always row IDs
  if (
    inferredType === 'number' &&
    nonNullCount >= 5 &&
    uniqueCount === nonNullCount &&
    parsedNumbers.length === nonNullCount &&
    parsedNumbers.every((n) => Number.isInteger(n))
  ) {
    let min = parsedNumbers[0];
    let max = parsedNumbers[0];
    for (let i = 1; i < parsedNumbers.length; i += 1) {
      if (parsedNumbers[i] < min) min = parsedNumbers[i];
      if (parsedNumbers[i] > max) max = parsedNumbers[i];
    }
    if (max - min === nonNullCount - 1) {
      return true;
    }
  }

  return false;
}

function profileSingleColumn(
  key: string,
  label: string,
  rows: Array<Record<string, RawCellValue>>,
): ColumnProfile {
  const totalRows = rows.length;
  let nullCount = 0;
  const nonNullRaw: RawCellValue[] = [];
  const uniqueSet = new Set<string>();
  const sampleValues: string[] = [];

  for (const row of rows) {
    const cell = Object.hasOwn(row, key) ? row[key] : null;
    if (cell === null || cell === undefined || cell === '') {
      nullCount += 1;
      continue;
    }
    nonNullRaw.push(cell);
    const strVal = String(cell);
    if (!uniqueSet.has(strVal)) {
      uniqueSet.add(strVal);
      if (sampleValues.length < 5) {
        sampleValues.push(strVal);
      }
    }
  }

  const nonNullCount = nonNullRaw.length;
  const nullRate = totalRows > 0 ? nullCount / totalRows : 0;

  if (nonNullCount === 0) {
    return {
      key,
      label,
      inferredType: 'string',
      isLikelyId: isLikelyIdentifierColumn(key, label, 'string', [], 0, 0),
      nonNullCount: 0,
      nullCount,
      nullRate,
      uniqueCount: 0,
      sampleValues: [],
    };
  }

  const parsedDates: Date[] = [];
  const parsedNumbers: number[] = [];

  for (const value of nonNullRaw) {
    const dt = parseFlexibleDate(value);
    if (dt !== null) {
      parsedDates.push(dt);
    }
    const num = parseLocaleNumber(value);
    if (num !== null) {
      parsedNumbers.push(num);
    }
  }

  let inferredType: ColumnValueType = 'string';
  if (parsedDates.length / nonNullCount >= TYPE_INFERENCE_THRESHOLD) {
    inferredType = 'date';
  } else if (parsedNumbers.length / nonNullCount >= TYPE_INFERENCE_THRESHOLD) {
    inferredType = 'number';
  }

  const isLikelyId = isLikelyIdentifierColumn(
    key,
    label,
    inferredType,
    parsedNumbers,
    nonNullCount,
    uniqueSet.size,
  );

  const profile: ColumnProfile = {
    key,
    label,
    inferredType,
    isLikelyId,
    nonNullCount,
    nullCount,
    nullRate,
    uniqueCount: uniqueSet.size,
    sampleValues,
  };

  if (inferredType === 'number') {
    profile.numericStats = computeNumericStats(parsedNumbers);
  } else if (inferredType === 'date') {
    profile.dateStats = computeDateStats(parsedDates);
  }

  return profile;
}

function classifyCategoryBucket(categoryCount: number): CategoryBucket {
  if (categoryCount >= 15) {
    return 'many';
  }
  if (categoryCount >= 7) {
    return 'medium';
  }
  return 'few';
}

function buildAhaChecks(columns: ColumnProfile[]): AhaCheck[] {
  const checks: AhaCheck[] = [];

  for (const col of columns) {
    if (col.nullCount > 0) {
      const pct = Math.round(col.nullRate * 100);
      checks.push({
        id: `missing-${col.key}`,
        severity: col.nullRate >= 0.2 ? 'warning' : 'info',
        columnKey: col.key,
        title: `Missing values in "${col.label}"`,
        message: `"${col.label}" has ${col.nullCount} blank ${col.nullCount === 1 ? 'cell' : 'cells'} (${pct}%). Empty cells stay blank instead of being turned into zero.`,
      });
    }

    if (col.inferredType === 'number' && col.numericStats) {
      const stats = col.numericStats;
      if (stats.hasNegative) {
        checks.push({
          id: `negative-${col.key}`,
          severity: 'warning',
          columnKey: col.key,
          title: `Negative values in "${col.label}"`,
          message: `"${col.label}" goes below zero (down to ${roundForDisplay(stats.min)}). Skip pie, donut, and treemap charts — a bar or diverging bar chart handles negatives honestly.`,
        });
      }

      if (stats.outlierCount > 0) {
        checks.push({
          id: `outliers-${col.key}`,
          severity: 'warning',
          columnKey: col.key,
          title: `Extreme outliers in "${col.label}"`,
          message: `"${col.label}" has ${stats.outlierCount} extreme ${stats.outlierCount === 1 ? 'outlier' : 'outliers'} far outside the typical middle range (${roundForDisplay(stats.q1)} to ${roundForDisplay(stats.q3)}). A dot plot, box plot, or log scale keeps smaller values visible.`,
        });
      }
    }

    if (col.inferredType === 'string' && col.uniqueCount >= 12) {
      checks.push({
        id: `many-categories-${col.key}`,
        severity: 'warning',
        columnKey: col.key,
        title: `Many categories in "${col.label}"`,
        message: `"${col.label}" has ${col.uniqueCount} distinct categories. Group smaller items into "Other" or use a horizontal bar chart instead of a pie or donut.`,
      });
    }

    if (col.inferredType === 'date' && col.dateStats) {
      const stats = col.dateStats;
      if (stats.hasGaps) {
        checks.push({
          id: `time-gaps-${col.key}`,
          severity: 'warning',
          columnKey: col.key,
          title: `Irregular time gaps in "${col.label}"`,
          message: `"${col.label}" has ${stats.gapCount} irregular time ${stats.gapCount === 1 ? 'gap' : 'gaps'}. Show point markers or break the line so missing periods are not glossed over.`,
        });
      }

      if (stats.hasDuplicates) {
        checks.push({
          id: `time-duplicates-${col.key}`,
          severity: 'info',
          columnKey: col.key,
          title: `Repeated dates in "${col.label}"`,
          message: `"${col.label}" repeats ${stats.duplicateCount} ${stats.duplicateCount === 1 ? 'date' : 'dates'}. Map a series column to separate overlapping lines, or combine duplicate rows first.`,
        });
      }
    }
  }

  return checks;
}

function computeStrongestCorrelation(
  numericColumns: ColumnProfile[],
  rows: Record<string, RawCellValue>[],
): CorrelationSignal | null {
  if (numericColumns.length < 2 || rows.length < 5) {
    return null;
  }

  let best: CorrelationSignal | null = null;

  for (let i = 0; i < numericColumns.length; i += 1) {
    for (let j = i + 1; j < numericColumns.length; j += 1) {
      const colA = numericColumns[i];
      const colB = numericColumns[j];
      const xs: number[] = [];
      const ys: number[] = [];

      for (const row of rows) {
        const a = parseLocaleNumber(row[colA.key]);
        const b = parseLocaleNumber(row[colB.key]);
        if (a !== null && b !== null) {
          xs.push(a);
          ys.push(b);
        }
      }

      if (xs.length < 5) continue;

      const n = xs.length;
      const meanX = xs.reduce((acc, v) => acc + v, 0) / n;
      const meanY = ys.reduce((acc, v) => acc + v, 0) / n;

      let num = 0;
      let denX = 0;
      let denY = 0;
      for (let k = 0; k < n; k += 1) {
        const dx = xs[k] - meanX;
        const dy = ys[k] - meanY;
        num += dx * dy;
        denX += dx * dx;
        denY += dy * dy;
      }

      const denom = Math.sqrt(denX * denY);
      if (denom === 0) continue;

      const r = num / denom;
      if (
        Number.isFinite(r) &&
        Math.abs(r) >= 0.45 &&
        (!best || Math.abs(r) > Math.abs(best.r))
      ) {
        best = {
          colAKey: colA.key,
          colALabel: colA.label,
          colBKey: colB.key,
          colBLabel: colB.label,
          r,
          sampleSize: n,
        };
      }
    }
  }

  return best;
}

function computePrimaryTrend(
  dateColumns: ColumnProfile[],
  numericColumns: ColumnProfile[],
  rows: Record<string, RawCellValue>[],
): TrendSignal | null {
  if (dateColumns.length === 0 || numericColumns.length === 0) {
    return null;
  }

  const dateCol = dateColumns[0];
  const valueCol = numericColumns[0];
  const sumsByDate = new Map<string, number>();

  for (const row of rows) {
    const parsedDate = parseFlexibleDate(row[dateCol.key]);
    const parsedVal = parseLocaleNumber(row[valueCol.key]);
    if (!parsedDate || parsedVal === null) continue;
    const iso = parsedDate.toISOString();
    sumsByDate.set(iso, (sumsByDate.get(iso) ?? 0) + parsedVal);
  }

  const ordered = Array.from(sumsByDate.entries()).sort((a, b) =>
    a[0].localeCompare(b[0]),
  );
  if (ordered.length < 3) {
    return null;
  }

  const windowSize = ordered.length >= 6 ? 2 : 1;
  const startAvg =
    ordered
      .slice(0, windowSize)
      .reduce((acc, [, val]) => acc + val, 0) / windowSize;
  const endAvg =
    ordered
      .slice(-windowSize)
      .reduce((acc, [, val]) => acc + val, 0) / windowSize;

  if (startAvg === 0) {
    return null;
  }

  const percentChange = ((endAvg - startAvg) / Math.abs(startAvg)) * 100;
  if (!Number.isFinite(percentChange)) {
    return null;
  }

  const direction: TrendSignal['direction'] =
    percentChange >= 5 ? 'up' : percentChange <= -5 ? 'down' : 'flat';

  return {
    dateColKey: dateCol.key,
    dateColLabel: dateCol.label,
    valueColKey: valueCol.key,
    valueColLabel: valueCol.label,
    percentChange,
    direction,
    periodCount: ordered.length,
  };
}

function computeTopConcentration(
  primaryCategoryCol: ColumnProfile | undefined,
  numericColumns: ColumnProfile[],
  rows: Record<string, RawCellValue>[],
): ConcentrationSignal | null {
  if (
    !primaryCategoryCol ||
    primaryCategoryCol.uniqueCount < 4 ||
    numericColumns.length === 0
  ) {
    return null;
  }

  const valueCol = numericColumns[0];
  const totals = new Map<string, number>();

  for (const row of rows) {
    const rawCat = row[primaryCategoryCol.key];
    const parsedVal = parseLocaleNumber(row[valueCol.key]);
    if (rawCat === null || rawCat === undefined || parsedVal === null) continue;
    const cat = String(rawCat).trim();
    if (!cat) continue;
    totals.set(cat, (totals.get(cat) ?? 0) + parsedVal);
  }

  const entries = Array.from(totals.values());
  if (entries.length < 4 || entries.some((v) => v < 0)) {
    return null;
  }

  const grandTotal = entries.reduce((acc, v) => acc + v, 0);
  if (grandTotal <= 0) {
    return null;
  }

  const sorted = [...entries].sort((a, b) => b - a);
  const topN = Math.max(2, Math.min(3, Math.floor(sorted.length / 2)));
  const topSum = sorted.slice(0, topN).reduce((acc, v) => acc + v, 0);
  const sharePercent = (topSum / grandTotal) * 100;

  if (sharePercent < 65) {
    return null;
  }

  return {
    categoryColKey: primaryCategoryCol.key,
    categoryColLabel: primaryCategoryCol.label,
    valueColKey: valueCol.key,
    valueColLabel: valueCol.label,
    topN,
    sharePercent,
  };
}

function buildDataInsights(
  signals: DatasetSignals,
  traits: DatasetTraits,
  primaryCategoryCol: ColumnProfile | undefined,
  dateColumns: ColumnProfile[],
  numericColumns: ColumnProfile[],
): DataInsight[] {
  const insights: DataInsight[] = [];

  if (signals.primaryTrend) {
    const t = signals.primaryTrend;
    const absPct = Math.round(Math.abs(t.percentChange));
    if (t.direction === 'up') {
      insights.push({
        id: `trend-${t.valueColKey}`,
        kind: 'trend',
        title: `"${t.valueColLabel}" rose ~${absPct}% over time`,
        message: `Across ${t.periodCount} time periods in "${t.dateColLabel}", "${t.valueColLabel}" trends upward. A line or area chart highlights this trajectory.`,
      });
    } else if (t.direction === 'down') {
      insights.push({
        id: `trend-${t.valueColKey}`,
        kind: 'trend',
        title: `"${t.valueColLabel}" fell ~${absPct}% over time`,
        message: `Across ${t.periodCount} time periods in "${t.dateColLabel}", "${t.valueColLabel}" trends downward. A line chart makes the drop easy to follow.`,
      });
    } else {
      insights.push({
        id: `trend-${t.valueColKey}`,
        kind: 'trend',
        title: `"${t.valueColLabel}" stayed steady over time`,
        message: `Across ${t.periodCount} periods in "${t.dateColLabel}", start and end values are close. Use a line chart to spot mid-period dips or spikes.`,
      });
    }
  }

  if (signals.strongestCorrelation) {
    const c = signals.strongestCorrelation;
    const strength = Math.abs(c.r) >= 0.75 ? 'Strong' : 'Noticeable';
    const dirWord = c.r > 0 ? 'positive' : 'negative';
    const motion =
      c.r > 0 ? 'rise and fall together' : 'move in opposite directions';
    insights.push({
      id: `corr-${c.colAKey}-${c.colBKey}`,
      kind: 'correlation',
      title: `${strength} ${dirWord} link between "${c.colALabel}" & "${c.colBLabel}"`,
      message: `Across ${c.sampleSize} rows, "${c.colALabel}" and "${c.colBLabel}" ${motion}. A scatterplot reveals clusters and outliers clearly.`,
    });
  }

  if (signals.rowGranularity === 'raw-repeated') {
    const groupCol = primaryCategoryCol ?? dateColumns[0];
    const groupLabel = groupCol ? groupCol.label : 'categories';
    const uniqueText = groupCol
      ? `${groupCol.uniqueCount} unique ${groupCol.uniqueCount === 1 ? 'group' : 'groups'}`
      : 'repeated groups';
    insights.push({
      id: 'granularity-raw',
      kind: 'granularity',
      title: `Raw rows detected (${traits.rowCount} rows across ${uniqueText})`,
      message: `"${groupLabel}" repeats across rows. Summary charts like bar or line automatically group rows by Sum — switch to Average, Count, or Raw anytime.`,
    });
  }

  if (signals.topConcentration) {
    const conc = signals.topConcentration;
    insights.push({
      id: `concentration-${conc.categoryColKey}`,
      kind: 'concentration',
      title: `Top ${conc.topN} "${conc.categoryColLabel}" drive ${Math.round(conc.sharePercent)}% of "${conc.valueColLabel}"`,
      message: `Most of the total sits in just a few groups. A sorted bar chart or treemap spotlights the leaders right away.`,
    });
  }

  if (traits.rowCount >= 20 && numericColumns.length > 0) {
    insights.push({
      id: `distribution-${numericColumns[0].key}`,
      kind: 'distribution',
      title: `Distribution view unlocked (${traits.rowCount} rows)`,
      message: `With ${traits.rowCount} measurements in "${numericColumns[0].label}", a histogram or box plot shows where typical values cluster.`,
    });
  }

  return insights;
}

export function profileTable(
  table: ParsedTable,
  options?: ProfileTableOptions,
): DatasetProfile {
  const includedSet =
    options?.includedColumnKeys && options.includedColumnKeys.length > 0
      ? new Set(options.includedColumnKeys)
      : null;

  const activeHeaders = includedSet
    ? table.headers.filter((h) => includedSet.has(h.key))
    : table.headers;

  const columns = activeHeaders.map((header) =>
    profileSingleColumn(header.key, header.label, table.rows),
  );

  const allNumericColumns = columns.filter((c) => c.inferredType === 'number');
  const allStringColumns = columns.filter((c) => c.inferredType === 'string');
  const dateColumns = columns.filter((c) => c.inferredType === 'date');

  // When profiling the whole table automatically, deprioritize ID/code columns so
  // order_id / zip_code don't hijack trends, correlations, outliers, or category counts.
  // If the user explicitly selected columns via includedColumnKeys, respect their selection.
  const nonIdNumeric = allNumericColumns.filter((c) => !c.isLikelyId);
  const nonIdString = allStringColumns.filter((c) => !c.isLikelyId);
  const numericColumns =
    !includedSet && nonIdNumeric.length > 0 ? nonIdNumeric : allNumericColumns;
  const stringColumns =
    !includedSet && nonIdString.length > 0 ? nonIdString : allStringColumns;
  const signalColumns = !includedSet
    ? columns.filter((c) => !c.isLikelyId)
    : columns;
  const effectiveCheckColumns =
    signalColumns.length > 0 ? signalColumns : columns;

  // Primary category count: prefer the first non-ID string column (with >= 2 categories if available)
  const primaryCategoryCol =
    stringColumns.find((c) => c.uniqueCount >= 2) ?? stringColumns[0];
  const primaryCategoryCount = primaryCategoryCol
    ? primaryCategoryCol.uniqueCount
    : 0;

  let timeAxis: TimeAxisMode = 'none';
  if (dateColumns.length > 0) {
    const primaryDate = dateColumns[0];
    timeAxis =
      primaryDate.dateStats?.timeRegularity === 'irregular'
        ? 'irregular'
        : 'regular';
  }

  const traits: DatasetTraits = {
    rowCount: table.rowCount,
    columnCount: columns.length,
    numericColumnCount: numericColumns.length,
    stringColumnCount: stringColumns.length,
    dateColumnCount: dateColumns.length,
    primaryCategoryCount,
    categoryBucket: classifyCategoryBucket(primaryCategoryCount),
    timeAxis,
    hasNegativeValues: numericColumns.some(
      (c) => c.numericStats?.hasNegative === true,
    ),
    hasOutliers: numericColumns.some(
      (c) => (c.numericStats?.outlierCount ?? 0) > 0,
    ),
    hasMissingValues: effectiveCheckColumns.some((c) => c.nullCount > 0),
    hasTimeGaps: dateColumns.some((c) => c.dateStats?.hasGaps === true),
    hasDuplicateTimestamps: dateColumns.some(
      (c) => c.dateStats?.hasDuplicates === true,
    ),
  };

  const hasRepeatedCategory =
    primaryCategoryCol !== undefined &&
    table.rowCount >= 4 &&
    primaryCategoryCol.nonNullCount > primaryCategoryCol.uniqueCount;
  const hasRepeatedDateOnly =
    primaryCategoryCol === undefined &&
    table.rowCount >= 4 &&
    dateColumns[0]?.dateStats?.hasDuplicates === true;
  const rowGranularity: RowGranularity =
    hasRepeatedCategory || hasRepeatedDateOnly ? 'raw-repeated' : 'aggregated';

  const signals: DatasetSignals = {
    rowGranularity,
    strongestCorrelation: computeStrongestCorrelation(
      numericColumns,
      table.rows,
    ),
    primaryTrend: computePrimaryTrend(dateColumns, numericColumns, table.rows),
    topConcentration: computeTopConcentration(
      primaryCategoryCol,
      numericColumns,
      table.rows,
    ),
  };

  const insights = buildDataInsights(
    signals,
    traits,
    primaryCategoryCol,
    dateColumns,
    numericColumns,
  );

  return {
    fileName: table.fileName,
    format: table.format,
    rowCount: table.rowCount,
    columnCount: columns.length,
    columns,
    traits,
    ahaChecks: buildAhaChecks(effectiveCheckColumns),
    signals,
    insights,
  };
}

export function formatDatasetTraitBadges(profile: DatasetProfile): TraitBadge[] {
  const { traits } = profile;
  if (
    !Number.isFinite(profile.rowCount) ||
    profile.rowCount <= 0 ||
    !Number.isFinite(profile.columnCount) ||
    profile.columnCount <= 0
  ) {
    return [];
  }

  const badges: TraitBadge[] = [];

  if (
    Number.isFinite(traits.primaryCategoryCount) &&
    traits.primaryCategoryCount > 0
  ) {
    const count = Math.trunc(traits.primaryCategoryCount);
    badges.push({
      id: 'categories',
      label: `${count} ${count === 1 ? 'category' : 'categories'}`,
      tone: traits.categoryBucket === 'many' ? 'caution' : 'neutral',
    });
  }

  if (traits.timeAxis === 'regular') {
    badges.push({
      id: 'time-axis',
      label: 'Regular dates',
      tone: 'neutral',
    });
  } else if (traits.timeAxis === 'irregular') {
    badges.push({
      id: 'time-axis',
      label: 'Irregular dates',
      tone: 'caution',
    });
  } else {
    badges.push({
      id: 'time-axis',
      label: 'No date column',
      tone: 'neutral',
    });
  }

  if (traits.numericColumnCount === 0) {
    badges.push({
      id: 'no-numeric',
      label: 'No numeric columns',
      tone: 'warning',
    });
  }

  if (traits.hasNegativeValues) {
    badges.push({
      id: 'negative-values',
      label: 'Negative values',
      tone: 'warning',
    });
  }

  if (traits.hasOutliers) {
    badges.push({
      id: 'extreme-outliers',
      label: 'Extreme outliers',
      tone: 'warning',
    });
  }

  if (traits.hasMissingValues) {
    badges.push({
      id: 'missing-values',
      label: 'Missing values',
      tone: 'caution',
    });
  }

  return badges;
}
