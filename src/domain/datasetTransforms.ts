import {
  getColumnByRole,
  type DatasetCellValue,
  type DatasetRow,
  type TabularDataset,
} from './dataset';

export type SortOrder = 'none' | 'desc' | 'asc';

export interface DatasetTransformOptions {
  sortOrder: SortOrder;
  topN: number | null;
}

export interface SupportedPreviewControls {
  sort: boolean;
  topN: boolean;
  logScale: boolean;
}

const DEFAULT_PREVIEW_CONTROLS: SupportedPreviewControls = {
  sort: false,
  topN: false,
  logScale: false,
};

const SUPPORTED_CONTROLS_BY_CHART: Record<string, SupportedPreviewControls> = {
  'bar-chart': { sort: true, topN: true, logScale: true },
  'column-chart': { sort: true, topN: true, logScale: true },
  'grouped-bar-chart': { sort: true, topN: false, logScale: false },
  'bullet-chart': { sort: true, topN: false, logScale: false },
  'radar-chart': { sort: false, topN: false, logScale: false },
  'ordered-bar-chart': { sort: true, topN: true, logScale: true },
  'dot-plot': { sort: true, topN: false, logScale: false },
  'donut-chart': { sort: true, topN: true, logScale: false },
  'pie-chart': { sort: true, topN: true, logScale: false },
  treemap: { sort: true, topN: true, logScale: false },
  'stacked-bar-chart': { sort: true, topN: false, logScale: false },
  'line-chart': { sort: false, topN: false, logScale: true },
  'area-chart': { sort: false, topN: false, logScale: true },
  'stacked-area-chart': { sort: false, topN: false, logScale: false },
  scatterplot: { sort: false, topN: false, logScale: true },
  'bubble-chart': { sort: false, topN: false, logScale: true },
  histogram: { sort: false, topN: false, logScale: false },
  'box-plot': { sort: false, topN: false, logScale: false },
  heatmap: { sort: false, topN: false, logScale: false },
  'diverging-bar-chart': { sort: true, topN: false, logScale: false },
  'diverging-stacked-bar-chart': { sort: false, topN: false, logScale: false },
  'waterfall-chart': { sort: false, topN: false, logScale: false },
  'funnel-chart': { sort: false, topN: false, logScale: false },
};

function toFiniteNumber(raw: DatasetCellValue | undefined): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
}

function toNumericSortValue(raw: DatasetCellValue | undefined): number {
  return toFiniteNumber(raw) ?? 0;
}

export function getSupportedPreviewControls(
  chartId: string,
): SupportedPreviewControls {
  if (!Object.hasOwn(SUPPORTED_CONTROLS_BY_CHART, chartId)) {
    return { ...DEFAULT_PREVIEW_CONTROLS };
  }
  return { ...SUPPORTED_CONTROLS_BY_CHART[chartId] };
}

export const getSupportedControlsForChart = getSupportedPreviewControls;

export function canUseLogScale(dataset: TabularDataset): boolean {
  const valueCol =
    getColumnByRole(dataset, 'value') ?? getColumnByRole(dataset, 'numeric-y');
  if (!valueCol || dataset.rows.length === 0) {
    return false;
  }

  let foundFiniteValue = false;
  for (const row of dataset.rows) {
    const num = toFiniteNumber(row[valueCol.key]);
    if (num === null) {
      continue;
    }
    foundFiniteValue = true;
    if (num <= 0) {
      return false;
    }
  }

  return foundFiniteValue;
}

export function transformTabularDataset(
  dataset: TabularDataset,
  options: DatasetTransformOptions,
): TabularDataset {
  const { sortOrder, topN } = options;
  const clonedRows = dataset.rows.map((row) => ({ ...row }));

  const categoryCol = getColumnByRole(dataset, 'category');
  const valueCol = getColumnByRole(dataset, 'value');

  if (!categoryCol || !valueCol || clonedRows.length === 0) {
    return {
      ...dataset,
      rows: clonedRows,
    };
  }

  const seriesCol = getColumnByRole(dataset, 'series');

  // Multi-series categorical datasets (e.g., stacked bar): sort categories by combined series total.
  if (seriesCol) {
    if (sortOrder === 'none') {
      return {
        ...dataset,
        rows: clonedRows,
      };
    }

    const categoryOrder: string[] = [];
    const totalsByCategory = new Map<string, number>();
    const rowsByCategory = new Map<string, DatasetRow[]>();

    for (const row of clonedRows) {
      const cat = String(row[categoryCol.key] ?? '');
      if (!rowsByCategory.has(cat)) {
        categoryOrder.push(cat);
        totalsByCategory.set(cat, 0);
        rowsByCategory.set(cat, []);
      }
      totalsByCategory.set(
        cat,
        totalsByCategory.get(cat)! + toNumericSortValue(row[valueCol.key]),
      );
      rowsByCategory.get(cat)!.push(row);
    }

    const sortedCategories = categoryOrder
      .map((cat, index) => ({
        cat,
        index,
        total: totalsByCategory.get(cat)!,
      }))
      .sort((a, b) => {
        const diff =
          sortOrder === 'desc' ? b.total - a.total : a.total - b.total;
        return diff !== 0 ? diff : a.index - b.index;
      })
      .map((entry) => entry.cat);

    const reorderedRows: DatasetRow[] = [];
    for (const cat of sortedCategories) {
      reorderedRows.push(...rowsByCategory.get(cat)!);
    }

    return {
      ...dataset,
      rows: reorderedRows,
    };
  }

  // Single-series categorical datasets (bar, donut, treemap).
  const groupCol = getColumnByRole(dataset, 'group');
  let workingRows = clonedRows.map((row, index) => ({
    row,
    index,
    value: toNumericSortValue(row[valueCol.key]),
  }));

  let otherRow: DatasetRow | null = null;

  if (topN !== null && Number.isFinite(topN) && topN > 0) {
    const limit = Math.floor(topN);
    if (limit >= 1 && workingRows.length > limit) {
      const rankedByValue = [...workingRows].sort((a, b) => {
        const diff = b.value - a.value;
        return diff !== 0 ? diff : a.index - b.index;
      });
      const keptIndices = new Set(
        rankedByValue.slice(0, limit).map((item) => item.index),
      );

      let otherSum = 0;
      for (const item of rankedByValue.slice(limit)) {
        otherSum += item.value;
      }

      // Preserve clean precision for floating-point sums.
      const roundedSum = Math.round(otherSum * 1e6) / 1e6;
      otherRow = {
        [categoryCol.key]: 'Other',
        [valueCol.key]: roundedSum,
      };
      if (groupCol) {
        otherRow[groupCol.key] = 'Other';
      }

      workingRows = workingRows.filter((item) => keptIndices.has(item.index));
    }
  }

  if (sortOrder !== 'none') {
    workingRows = [...workingRows].sort((a, b) => {
      const diff =
        sortOrder === 'desc' ? b.value - a.value : a.value - b.value;
      return diff !== 0 ? diff : a.index - b.index;
    });
  }

  const finalRows = workingRows.map((item) => item.row);
  if (otherRow) {
    finalRows.push(otherRow);
  }

  return {
    ...dataset,
    rows: finalRows,
  };
}
