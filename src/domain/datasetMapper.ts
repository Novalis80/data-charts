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

export interface RecommendChartsOptions {
  charts?: ChartDefinition[];
  intent?: IntentId | 'all';
  limit?: number;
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
  const candidates = profile.columns.filter(
    (col) =>
      !usedKeys.has(col.key) && slot.acceptedTypes.includes(col.inferredType),
  );

  if (candidates.length === 0) {
    return undefined;
  }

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
    const numericCols = profile.columns.filter(
      (col) => col.inferredType === 'number',
    );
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

export function buildTabularDatasetFromMapping(
  table: ParsedTable,
  profile: DatasetProfile,
  chartId: string,
  mapping: ColumnMapping,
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

  const rows: DatasetRow[] = table.rows.map((rawRow) => {
    const mappedRow: DatasetRow = {};
    for (const [key, colType] of columnTypesByKey.entries()) {
      const rawVal = Object.hasOwn(rawRow, key) ? rawRow[key] : null;
      mappedRow[key] = normalizeCellForType(rawVal, colType);
    }
    return mappedRow;
  });

  return {
    id: `uploaded-${chartId}`,
    title: table.fileName,
    description: `Uploaded ${table.format.toUpperCase()} dataset (${table.rowCount} rows, ${columns.length} mapped columns).`,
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

const STATUS_PRIORITY: Record<ChartEvaluation['status'], number> = {
  recommended: 0,
  conditional: 1,
  'not-recommended': 2,
};

export function recommendChartsForProfile(
  profile: DatasetProfile,
  options?: RecommendChartsOptions,
): ChartEvaluation[] {
  const limit = options?.limit ?? 3;
  if (limit <= 0 || profile.rowCount === 0 || profile.columns.length === 0) {
    return [];
  }

  const candidateCharts = options?.charts ?? getAvailableCharts();
  const eligibleCharts = candidateCharts.filter((chart) =>
    canProfilePopulateChart(chart.id, profile),
  );

  if (eligibleCharts.length === 0) {
    return [];
  }

  const derivedFilters = deriveFilterStateFromProfile(profile, options?.intent);
  const evaluated = evaluateCatalog(eligibleCharts, derivedFilters);

  // Within the same recommendation status, prefer time-series-native charts when the dataset has a date axis
  const hasTimeAxis = profile.traits.timeAxis !== 'none';
  const ranked = [...evaluated].sort((a, b) => {
    const statusDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
    if (statusDiff !== 0) {
      return statusDiff;
    }
    if (hasTimeAxis) {
      const aTimeNative =
        a.chart.dataRequirements.requiresTimeAxis === 'required' ? 0 : 1;
      const bTimeNative =
        b.chart.dataRequirements.requiresTimeAxis === 'required' ? 0 : 1;
      if (aTimeNative !== bTimeNative) {
        return aTimeNative - bTimeNative;
      }
    }
    return a.catalogIndex - b.catalogIndex;
  });

  // Never surface 'not-recommended' charts in Top-3 when viable options exist
  const viable = ranked.filter((item) => item.status !== 'not-recommended');
  const pool = viable.length > 0 ? viable : ranked;

  return pool.slice(0, limit);
}
