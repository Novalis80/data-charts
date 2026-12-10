import {
  parseFlexibleDate,
  parseLocaleNumber,
  type ParsedTable,
} from './dataParser';
import type { ColumnProfile, DatasetProfile } from './dataProfiler';
import type {
  ColumnRole,
  ColumnValueType,
  DatasetCellValue,
  DatasetColumn,
  DatasetRow,
  TabularDataset,
} from './dataset';
import { getAvailableCharts } from './knowledgeBase';
import { DEFAULT_FILTER_STATE, evaluateCatalog } from './scoring';
import type {
  ChartDefinition,
  ChartEvaluation,
  DecisionFilterState,
  IntentId,
} from './types';

export interface ChartRoleSlot {
  role: ColumnRole;
  label: string;
  required: boolean;
  acceptedTypes: ColumnValueType[];
}

export type ColumnMapping = Partial<Record<ColumnRole, string | null>>;

export type AggregationMode = 'sum' | 'avg' | 'count' | 'raw';

export interface RecommendChartsOptions {
  charts?: ChartDefinition[];
  intent?: IntentId | 'all';
  limit?: number;
}

const ROW_LEVEL_CHART_IDS = new Set<string>([
  'scatterplot',
  'bubble-chart',
  'histogram',
  'box-plot',
  'violin-plot',
  'strip-plot',
]);

export function isRowLevelChart(chartId: string): boolean {
  return ROW_LEVEL_CHART_IDS.has(chartId);
}

export function getDefaultAggregation(
  chartId: string,
  profile: DatasetProfile,
): AggregationMode {
  if (isRowLevelChart(chartId)) {
    return 'raw';
  }
  return profile.signals.rowGranularity === 'raw-repeated' ? 'sum' : 'raw';
}

const CATEGORY_VALUE_SLOTS: ChartRoleSlot[] = [
  {
    role: 'category',
    label: 'Category',
    required: true,
    acceptedTypes: ['string', 'date'],
  },
  {
    role: 'value',
    label: 'Value',
    required: true,
    acceptedTypes: ['number'],
  },
];

const CATEGORY_SERIES_VALUE_SLOTS: ChartRoleSlot[] = [
  {
    role: 'category',
    label: 'Category',
    required: true,
    acceptedTypes: ['string', 'date'],
  },
  {
    role: 'series',
    label: 'Series / Group',
    required: true,
    acceptedTypes: ['string', 'date'],
  },
  {
    role: 'value',
    label: 'Value',
    required: true,
    acceptedTypes: ['number'],
  },
];

const TIME_VALUE_OPTIONAL_SERIES_SLOTS: ChartRoleSlot[] = [
  {
    role: 'time',
    label: 'Time / Date',
    required: true,
    acceptedTypes: ['date'],
  },
  {
    role: 'value',
    label: 'Value',
    required: true,
    acceptedTypes: ['number'],
  },
  {
    role: 'series',
    label: 'Series (optional)',
    required: false,
    acceptedTypes: ['string'],
  },
];

/**
 * Role-slot registry for all 23 interactive charts supported by optionBuilders.ts.
 * Always access via getChartRoleSlots() (guarded with Object.hasOwn).
 */
export const CHART_ROLE_SLOTS: Record<string, ChartRoleSlot[]> = {
  'bar-chart': CATEGORY_VALUE_SLOTS,
  'column-chart': CATEGORY_VALUE_SLOTS,
  'grouped-bar-chart': CATEGORY_SERIES_VALUE_SLOTS,
  'bullet-chart': [
    {
      role: 'category',
      label: 'Metric / Category',
      required: true,
      acceptedTypes: ['string', 'date'],
    },
    {
      role: 'value',
      label: 'Actual value',
      required: true,
      acceptedTypes: ['number'],
    },
    {
      role: 'target',
      label: 'Target value',
      required: true,
      acceptedTypes: ['number'],
    },
  ],
  'radar-chart': CATEGORY_SERIES_VALUE_SLOTS,
  'ordered-bar-chart': CATEGORY_VALUE_SLOTS,
  'dot-plot': CATEGORY_VALUE_SLOTS,
  'line-chart': TIME_VALUE_OPTIONAL_SERIES_SLOTS,
  'donut-chart': CATEGORY_VALUE_SLOTS,
  'pie-chart': CATEGORY_VALUE_SLOTS,
  'area-chart': TIME_VALUE_OPTIONAL_SERIES_SLOTS,
  'stacked-area-chart': [
    {
      role: 'time',
      label: 'Time / Date',
      required: true,
      acceptedTypes: ['date'],
    },
    {
      role: 'series',
      label: 'Series / Group',
      required: true,
      acceptedTypes: ['string'],
    },
    {
      role: 'value',
      label: 'Value',
      required: true,
      acceptedTypes: ['number'],
    },
  ],
  'stacked-bar-chart': CATEGORY_SERIES_VALUE_SLOTS,
  treemap: [
    {
      role: 'category',
      label: 'Category',
      required: true,
      acceptedTypes: ['string', 'date'],
    },
    {
      role: 'value',
      label: 'Value',
      required: true,
      acceptedTypes: ['number'],
    },
    {
      role: 'group',
      label: 'Parent group (optional)',
      required: false,
      acceptedTypes: ['string'],
    },
  ],
  histogram: [
    {
      role: 'value',
      label: 'Numeric value',
      required: true,
      acceptedTypes: ['number'],
    },
  ],
  'box-plot': CATEGORY_VALUE_SLOTS,
  scatterplot: [
    {
      role: 'numeric-x',
      label: 'X value',
      required: true,
      acceptedTypes: ['number'],
    },
    {
      role: 'numeric-y',
      label: 'Y value',
      required: true,
      acceptedTypes: ['number'],
    },
    {
      role: 'group',
      label: 'Color group (optional)',
      required: false,
      acceptedTypes: ['string'],
    },
  ],
  'bubble-chart': [
    {
      role: 'numeric-x',
      label: 'X value',
      required: true,
      acceptedTypes: ['number'],
    },
    {
      role: 'numeric-y',
      label: 'Y value',
      required: true,
      acceptedTypes: ['number'],
    },
    {
      role: 'size',
      label: 'Bubble size',
      required: true,
      acceptedTypes: ['number'],
    },
    {
      role: 'group',
      label: 'Color group (optional)',
      required: false,
      acceptedTypes: ['string'],
    },
    {
      role: 'category',
      label: 'Item label (optional)',
      required: false,
      acceptedTypes: ['string'],
    },
  ],
  heatmap: [
    {
      role: 'category-x',
      label: 'Column category',
      required: true,
      acceptedTypes: ['string', 'date'],
    },
    {
      role: 'category-y',
      label: 'Row category',
      required: true,
      acceptedTypes: ['string', 'date'],
    },
    {
      role: 'value',
      label: 'Intensity value',
      required: true,
      acceptedTypes: ['number'],
    },
  ],
  'diverging-bar-chart': CATEGORY_VALUE_SLOTS,
  'diverging-stacked-bar-chart': CATEGORY_SERIES_VALUE_SLOTS,
  'waterfall-chart': CATEGORY_VALUE_SLOTS,
  'funnel-chart': CATEGORY_VALUE_SLOTS,
  // Phase 4 specialized charts
  'sankey-diagram': [
    {
      role: 'category-x',
      label: 'Source node',
      required: true,
      acceptedTypes: ['string'],
    },
    {
      role: 'category-y',
      label: 'Target node',
      required: true,
      acceptedTypes: ['string'],
    },
    {
      role: 'value',
      label: 'Flow value',
      required: true,
      acceptedTypes: ['number'],
    },
  ],
  'slope-chart': CATEGORY_SERIES_VALUE_SLOTS,
  'bump-chart': TIME_VALUE_OPTIONAL_SERIES_SLOTS,
  'sunburst-chart': [
    {
      role: 'category',
      label: 'Item',
      required: true,
      acceptedTypes: ['string'],
    },
    {
      role: 'group',
      label: 'Parent group',
      required: true,
      acceptedTypes: ['string'],
    },
    {
      role: 'value',
      label: 'Value',
      required: true,
      acceptedTypes: ['number'],
    },
  ],
  'gauge-chart': CATEGORY_VALUE_SLOTS,
  streamgraph: TIME_VALUE_OPTIONAL_SERIES_SLOTS,
  'candlestick-chart': TIME_VALUE_OPTIONAL_SERIES_SLOTS,
  'population-pyramid': CATEGORY_SERIES_VALUE_SLOTS,
};

export function getChartRoleSlots(chartId: string): ChartRoleSlot[] {
  if (!Object.hasOwn(CHART_ROLE_SLOTS, chartId)) {
    return [];
  }
  return CHART_ROLE_SLOTS[chartId].map((slot) => ({
    ...slot,
    acceptedTypes: [...slot.acceptedTypes],
  }));
}

const TARGET_NAME_RE = /target|goal|budget|benchmark|plan|quota|expected/i;
const SIZE_NAME_RE = /size|count|volume|pop|total|weight|revenue|budget|users/i;

function pickBestColumnForSlot(
  slot: ChartRoleSlot,
  profile: DatasetProfile,
  usedKeys: Set<string>,
): ColumnProfile | undefined {
  const allCandidates = profile.columns.filter(
    (col) =>
      !usedKeys.has(col.key) && slot.acceptedTypes.includes(col.inferredType),
  );

  if (allCandidates.length === 0) {
    return undefined;
  }

  // Prefer non-ID columns so order_id / zip_code / sequential row IDs don't hijack default axes
  const nonIdCandidates = allCandidates.filter((col) => !col.isLikelyId);
  const candidates =
    nonIdCandidates.length > 0 ? nonIdCandidates : allCandidates;

  // Optional grouping/series slots should only auto-bind to genuine grouping columns
  if (!slot.required && (slot.role === 'series' || slot.role === 'group')) {
    const groupingCandidate = candidates.find(
      (col) =>
        col.uniqueCount >= 2 &&
        col.uniqueCount <= 12 &&
        col.uniqueCount < profile.rowCount,
    );
    return groupingCandidate;
  }

  if (slot.role === 'target') {
    const namedTarget = candidates.find(
      (col) => TARGET_NAME_RE.test(col.label) || TARGET_NAME_RE.test(col.key),
    );
    if (namedTarget) return namedTarget;
  }

  if (slot.role === 'size') {
    const namedSize = candidates.find(
      (col) => SIZE_NAME_RE.test(col.label) || SIZE_NAME_RE.test(col.key),
    );
    if (namedSize) return namedSize;
  }

  if (slot.role === 'series' || slot.role === 'group') {
    const compactGroup = candidates.find(
      (col) => col.uniqueCount >= 2 && col.uniqueCount <= 10,
    );
    if (compactGroup) return compactGroup;
  }

  // Prefer 'string' over 'date' for categorical slots when both are accepted
  if (
    slot.role === 'category' ||
    slot.role === 'category-x' ||
    slot.role === 'category-y'
  ) {
    const stringCol = candidates.find((col) => col.inferredType === 'string');
    if (stringCol) return stringCol;
  }

  return candidates[0];
}

export function suggestColumnMapping(
  chartId: string,
  profile: DatasetProfile,
): ColumnMapping {
  const slots = getChartRoleSlots(chartId);
  const mapping: ColumnMapping = {};
  const usedKeys = new Set<string>();

  // Assign required slots first so optional slots never starve required ones
  const orderedSlots = [
    ...slots.filter((s) => s.required),
    ...slots.filter((s) => !s.required),
  ];

  // For bullet-chart, reserve a target-named column if one exists so 'value' doesn't grab it first
  if (chartId === 'bullet-chart') {
    const allNumeric = profile.columns.filter(
      (col) => col.inferredType === 'number',
    );
    const nonIdNumeric = allNumeric.filter((col) => !col.isLikelyId);
    const numericCols = nonIdNumeric.length >= 2 ? nonIdNumeric : allNumeric;
    const targetCol = numericCols.find(
      (col) => TARGET_NAME_RE.test(col.label) || TARGET_NAME_RE.test(col.key),
    );
    const actualCol = numericCols.find((col) => col.key !== targetCol?.key);
    if (targetCol && actualCol) {
      mapping.value = actualCol.key;
      mapping.target = targetCol.key;
      usedKeys.add(actualCol.key);
      usedKeys.add(targetCol.key);
    }
  }

  for (const slot of orderedSlots) {
    if (Object.hasOwn(mapping, slot.role)) {
      continue;
    }
    const chosen = pickBestColumnForSlot(slot, profile, usedKeys);
    if (chosen) {
      mapping[slot.role] = chosen.key;
      usedKeys.add(chosen.key);
    } else {
      mapping[slot.role] = null;
    }
  }

  return mapping;
}

export function isMappingComplete(
  chartId: string,
  mapping: ColumnMapping,
): boolean {
  const slots = getChartRoleSlots(chartId);
  if (slots.length === 0) {
    return false;
  }
  return slots
    .filter((slot) => slot.required)
    .every((slot) => {
      const assigned = mapping[slot.role];
      return typeof assigned === 'string' && assigned.length > 0;
    });
}

export function canProfilePopulateChart(
  chartId: string,
  profile: DatasetProfile,
): boolean {
  if (profile.rowCount === 0 || profile.columns.length === 0) {
    return false;
  }
  const suggested = suggestColumnMapping(chartId, profile);
  return isMappingComplete(chartId, suggested);
}

function formatDateCell(raw: unknown): string | null {
  if (raw === null || raw === undefined) {
    return null;
  }
  const dt = parseFlexibleDate(raw);
  if (dt) {
    const iso = dt.toISOString();
    if (dt.getUTCSeconds() !== 0) {
      return iso.slice(0, 19).replace('T', ' ');
    }
    if (dt.getUTCHours() !== 0 || dt.getUTCMinutes() !== 0) {
      return iso.slice(0, 16).replace('T', ' ');
    }
    return iso.slice(0, 10);
  }
  const str = String(raw).trim();
  return str === '' ? null : str;
}

function normalizeCellForType(
  raw: unknown,
  type: ColumnValueType,
): DatasetCellValue {
  if (raw === null || raw === undefined) {
    return null;
  }
  if (type === 'number') {
    return parseLocaleNumber(raw);
  }
  if (type === 'date') {
    return formatDateCell(raw);
  }
  const str = String(raw).trim();
  return str === '' ? null : str;
}

function aggregateMappedRows(
  rows: DatasetRow[],
  columns: DatasetColumn[],
  aggregation: AggregationMode,
): DatasetRow[] {
  if (aggregation === 'raw' || rows.length === 0) {
    return rows;
  }

  const keyColumns = columns.filter(
    (col) =>
      col.type !== 'number' &&
      (col.role === 'category' ||
        col.role === 'time' ||
        col.role === 'series' ||
        col.role === 'category-x' ||
        col.role === 'category-y' ||
        col.role === 'group'),
  );
  const numericColumns = columns.filter((col) => col.type === 'number');

  if (keyColumns.length === 0 || numericColumns.length === 0) {
    return rows;
  }

  interface Bucket {
    baseRow: DatasetRow;
    sums: Record<string, number>;
    counts: Record<string, number>;
    rowCount: number;
  }

  const buckets = new Map<string, Bucket>();

  for (const row of rows) {
    const keyParts = keyColumns.map((col) => {
      const val = row[col.key];
      return val === null || val === undefined ? '' : String(val);
    });
    if (keyParts.every((part) => part === '')) {
      continue;
    }
    const bucketKey = keyParts.join('\u001f');

    let bucket = buckets.get(bucketKey);
    if (!bucket) {
      const baseRow: DatasetRow = {};
      for (const col of keyColumns) {
        baseRow[col.key] = row[col.key] ?? null;
      }
      bucket = {
        baseRow,
        sums: {},
        counts: {},
        rowCount: 0,
      };
      buckets.set(bucketKey, bucket);
    }

    bucket.rowCount += 1;
    for (const numCol of numericColumns) {
      const val = row[numCol.key];
      if (typeof val === 'number' && Number.isFinite(val)) {
        bucket.sums[numCol.key] = (bucket.sums[numCol.key] ?? 0) + val;
        bucket.counts[numCol.key] = (bucket.counts[numCol.key] ?? 0) + 1;
      }
    }
  }

  const aggregated: DatasetRow[] = [];
  for (const bucket of buckets.values()) {
    const nextRow: DatasetRow = { ...bucket.baseRow };
    for (const numCol of numericColumns) {
      const count = bucket.counts[numCol.key] ?? 0;
      const sum = bucket.sums[numCol.key] ?? 0;
      if (aggregation === 'count') {
        nextRow[numCol.key] = bucket.rowCount;
      } else if (aggregation === 'avg') {
        nextRow[numCol.key] =
          count > 0 ? Number((sum / count).toFixed(4)) : null;
      } else {
        nextRow[numCol.key] = count > 0 ? Number(sum.toFixed(4)) : null;
      }
    }
    aggregated.push(nextRow);
  }

  const timeCol = keyColumns.find((col) => col.role === 'time');
  if (timeCol) {
    aggregated.sort((a, b) =>
      String(a[timeCol.key] ?? '').localeCompare(String(b[timeCol.key] ?? '')),
    );
  }

  return aggregated;
}

export function buildTabularDatasetFromMapping(
  table: ParsedTable,
  profile: DatasetProfile,
  chartId: string,
  mapping: ColumnMapping,
  aggregation: AggregationMode = 'raw',
): TabularDataset {
  const slots = getChartRoleSlots(chartId);
  if (slots.length === 0) {
    throw new Error(`No column mapping slots defined for chart "${chartId}".`);
  }

  const profileByKey = new Map<string, ColumnProfile>(
    profile.columns.map((col) => [col.key, col]),
  );

  const columns: DatasetColumn[] = [];
  const columnTypesByKey = new Map<string, ColumnValueType>();

  for (const slot of slots) {
    const assignedKey = mapping[slot.role];
    if (!assignedKey) {
      if (slot.required) {
        throw new Error(
          `Cannot build "${chartId}" dataset: missing required column for "${slot.label}" (${slot.role}).`,
        );
      }
      continue;
    }

    const colProfile = profileByKey.get(assignedKey);
    if (!colProfile) {
      throw new Error(
        `Column "${assignedKey}" mapped to "${slot.role}" was not found in "${table.fileName}".`,
      );
    }

    const effectiveType: ColumnValueType = slot.acceptedTypes.includes(
      colProfile.inferredType,
    )
      ? colProfile.inferredType
      : slot.acceptedTypes[0];

    columns.push({
      key: colProfile.key,
      label: colProfile.label,
      role: slot.role,
      type: effectiveType,
    });
    columnTypesByKey.set(colProfile.key, effectiveType);
  }

  const rawMappedRows: DatasetRow[] = table.rows.map((rawRow) => {
    const mappedRow: DatasetRow = {};
    for (const [key, colType] of columnTypesByKey.entries()) {
      const rawVal = Object.hasOwn(rawRow, key) ? rawRow[key] : null;
      mappedRow[key] = normalizeCellForType(rawVal, colType);
    }
    return mappedRow;
  });

  const effectiveAggregation = isRowLevelChart(chartId) ? 'raw' : aggregation;
  const rows = aggregateMappedRows(rawMappedRows, columns, effectiveAggregation);

  return {
    id: `uploaded-${chartId}`,
    title: table.fileName,
    description: `Uploaded ${table.format.toUpperCase()} dataset (${rows.length} plotted rows, ${columns.length} mapped columns).`,
    columns,
    rows,
  };
}

export function deriveFilterStateFromProfile(
  profile: DatasetProfile,
  intentOverride?: IntentId | 'all',
): DecisionFilterState {
  return {
    ...DEFAULT_FILTER_STATE,
    intent: intentOverride ?? DEFAULT_FILTER_STATE.intent,
    categoryBucket: profile.traits.categoryBucket,
    timeAxis: profile.traits.timeAxis,
    hasNegativeValues: profile.traits.hasNegativeValues,
    hasOutliers: profile.traits.hasOutliers,
  };
}

const STATUS_BASE_SCORE: Record<ChartEvaluation['status'], number> = {
  recommended: 30,
  conditional: 22,
  'not-recommended': -45,
};

interface ScoredRecommendation {
  evaluation: ChartEvaluation;
  score: number;
  fitReason?: string;
}

function scoreStructuralFit(
  evaluation: ChartEvaluation,
  profile: DatasetProfile,
  intent: IntentId | 'all',
): ScoredRecommendation {
  const { chart } = evaluation;
  const { traits, signals } = profile;
  const chartId = chart.id;

  // Charts with minDimensions === 0 (e.g. scatterplot, bubble-chart, histogram) do not require
  // coloring by a high-cardinality row-identifier column (like Product or Campaign name).
  // Don't disqualify them solely for `too-many-categories` / `too-many-series`.
  const onlyCategoryCountWarnings =
    chart.dataRequirements.minDimensions === 0 &&
    evaluation.status === 'not-recommended' &&
    evaluation.warnings.length > 0 &&
    evaluation.warnings.every(
      (w) =>
        w.trigger === 'too-many-categories' || w.trigger === 'too-many-series',
    );

  const effectiveEvaluation: ChartEvaluation = onlyCategoryCountWarnings
    ? {
        ...evaluation,
        status: 'recommended',
        statusLabel: 'Recommended',
        warnings: [],
      }
    : evaluation;

  let score = STATUS_BASE_SCORE[effectiveEvaluation.status];
  let fitReason: string | undefined;

  // 1. User-selected goal steering
  if (intent !== 'all') {
    if (chart.primaryIntent === intent) {
      score += 28;
    } else if (chart.secondaryIntents.includes(intent)) {
      score += 10;
    } else {
      score -= 25;
    }
  }

  const hasTime = traits.timeAxis !== 'none';
  const hasCorrelation = signals.strongestCorrelation !== null;
  const hasTrend = signals.primaryTrend !== null;
  const hasConcentration = signals.topConcentration !== null;
  const isLargeDistribution =
    traits.rowCount >= 20 && traits.numericColumnCount >= 1;
  const twoModerateCategories =
    traits.stringColumnCount >= 2 &&
    profile.columns.filter(
      (c) =>
        c.inferredType === 'string' &&
        c.uniqueCount >= 2 &&
        c.uniqueCount <= 16,
    ).length >= 2;

  // 2. Positive structural fit bonuses (kills the "zero-penalty Dot Plot" trap)
  if (hasTime) {
    if (chartId === 'line-chart') {
      score += hasTrend ? 28 : 24;
      fitReason = hasTrend
        ? `Tracks "${signals.primaryTrend!.valueColLabel}" cleanly across ${signals.primaryTrend!.periodCount} time periods.`
        : 'Best primary view for tracking numeric changes across dates.';
    } else if (chartId === 'area-chart' && !traits.hasNegativeValues) {
      score += 18;
      fitReason = 'Highlights total volume and momentum over your time axis.';
    } else if (chartId === 'slope-chart' && traits.primaryCategoryCount >= 2) {
      score += 12;
    } else if (
      chartId === 'streamgraph' &&
      traits.stringColumnCount >= 1 &&
      !traits.hasNegativeValues
    ) {
      score += 12;
    }
  }

  if (hasCorrelation) {
    const corr = signals.strongestCorrelation!;
    if (chartId === 'scatterplot') {
      score += Math.abs(corr.r) >= 0.7 ? 30 : 22;
      fitReason = `Reveals the ${corr.r > 0 ? 'positive' : 'negative'} link between "${corr.colALabel}" and "${corr.colBLabel}".`;
    } else if (chartId === 'bubble-chart' && traits.numericColumnCount >= 3) {
      score += 20;
      fitReason = `Compares "${corr.colALabel}" vs. "${corr.colBLabel}" with a third metric as bubble size.`;
    }
  } else if (traits.numericColumnCount >= 2 && traits.rowCount >= 10) {
    if (chartId === 'scatterplot') {
      score += 14;
      fitReason = 'Explores how two numeric columns relate across every row.';
    } else if (chartId === 'bubble-chart' && traits.numericColumnCount >= 3) {
      score += 10;
    }
  }

  if (isLargeDistribution) {
    if (chartId === 'histogram') {
      score += 20;
      fitReason = `Shows where your ${traits.rowCount} numeric values cluster and spread.`;
    } else if (chartId === 'box-plot') {
      score += traits.hasOutliers ? 21 : 17;
      fitReason = traits.hasOutliers
        ? 'Summarizes median, spread, and extreme outliers side by side.'
        : 'Compares median and spread cleanly across groups.';
    } else if (chartId === 'violin-plot') {
      score += 13;
    }
  }

  if (twoModerateCategories && traits.numericColumnCount >= 1) {
    if (chartId === 'heatmap') {
      score += 19;
      fitReason = 'Spots high and low hotspots across both category dimensions.';
    } else if (chartId === 'grouped-bar-chart') {
      score += 17;
      fitReason = 'Compares subgroups side by side across categories.';
    } else if (chartId === 'stacked-bar-chart' && !traits.hasNegativeValues) {
      score += 14;
    }
  }

  if (traits.primaryCategoryCount >= 2 && traits.numericColumnCount >= 1) {
    if (chartId === 'bar-chart' && traits.primaryCategoryCount <= 25) {
      score += 19;
      fitReason =
        signals.rowGranularity === 'raw-repeated'
          ? `Compares ${traits.primaryCategoryCount} categories clearly once rows are grouped.`
          : `Cleanest ranked comparison across ${traits.primaryCategoryCount} categories.`;
    } else if (chartId === 'column-chart' && traits.primaryCategoryCount <= 10) {
      score += 16;
      fitReason = `Direct side-by-side comparison of ${traits.primaryCategoryCount} categories.`;
    } else if (
      chartId === 'lollipop-chart' &&
      traits.primaryCategoryCount >= 6 &&
      traits.primaryCategoryCount <= 25
    ) {
      score += 13;
    } else if (
      chartId === 'treemap' &&
      !traits.hasNegativeValues &&
      (hasConcentration || traits.primaryCategoryCount >= 5)
    ) {
      score += hasConcentration ? 18 : 13;
      if (hasConcentration) {
        fitReason = `Highlights the top ${signals.topConcentration!.topN} categories driving ${Math.round(signals.topConcentration!.sharePercent)}% of the total.`;
      }
    } else if (
      chartId === 'donut-chart' &&
      !traits.hasNegativeValues &&
      traits.primaryCategoryCount <= 5
    ) {
      score += 14;
      fitReason = `Shows part-to-whole shares across ${traits.primaryCategoryCount} clean slices.`;
    } else if (
      chartId === 'diverging-bar-chart' &&
      traits.hasNegativeValues
    ) {
      score += 21;
      fitReason = 'Separates positive and negative values cleanly around zero.';
    } else if (chartId === 'waterfall-chart' && traits.hasNegativeValues) {
      score += 14;
    }
  }

  // Dot plot only gets boosted in its actual sweet spot (many categories + precision/outliers),
  // never as a generic zero-penalty fallback.
  if (chartId === 'dot-plot') {
    if (traits.primaryCategoryCount >= 8 && traits.hasOutliers) {
      score += 12;
      fitReason =
        'Keeps many categories readable without bars exaggerating outliers.';
    } else {
      score -= 6;
    }
  }

  return { evaluation: effectiveEvaluation, score, fitReason };
}

export function recommendChartsForProfile(
  profile: DatasetProfile,
  options?: RecommendChartsOptions,
): ChartEvaluation[] {
  const limit = options?.limit ?? 3;
  if (limit <= 0 || profile.rowCount === 0 || profile.columns.length === 0) {
    return [];
  }

  const intent = options?.intent ?? 'all';
  const candidateCharts = options?.charts ?? getAvailableCharts();
  const eligibleCharts = candidateCharts.filter((chart) =>
    canProfilePopulateChart(chart.id, profile),
  );

  if (eligibleCharts.length === 0) {
    return [];
  }

  const derivedFilters = deriveFilterStateFromProfile(profile, intent);
  const evaluated = evaluateCatalog(eligibleCharts, derivedFilters);

  const scored = evaluated.map((ev) => scoreStructuralFit(ev, profile, intent));
  scored.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.evaluation.catalogIndex - b.evaluation.catalogIndex;
  });

  // Never surface 'not-recommended' charts when viable options exist
  const viable = scored.filter(
    (item) => item.evaluation.status !== 'not-recommended',
  );
  const pool = viable.length > 0 ? viable : scored;

  // When intent is 'all', promote diverse primary intents across Top-3 unless a duplicate intent leads by >= 10 pts
  const selected: ScoredRecommendation[] = [];
  const usedIntents = new Set<IntentId>();
  const remaining = [...pool];

  while (selected.length < limit && remaining.length > 0) {
    if (intent !== 'all' || selected.length === 0) {
      const next = remaining.shift()!;
      selected.push(next);
      usedIntents.add(next.evaluation.chart.primaryIntent);
      continue;
    }

    const topScore = remaining[0].score;
    const diverseIdx = remaining.findIndex(
      (item) =>
        !usedIntents.has(item.evaluation.chart.primaryIntent) &&
        topScore - item.score < 10,
    );
    const pickIdx = diverseIdx !== -1 ? diverseIdx : 0;
    const [picked] = remaining.splice(pickIdx, 1);
    selected.push(picked);
    usedIntents.add(picked.evaluation.chart.primaryIntent);
  }

  return selected.map(({ evaluation, fitReason }) =>
    fitReason
      ? {
          ...evaluation,
          primaryReason: fitReason,
        }
      : evaluation,
  );
}
