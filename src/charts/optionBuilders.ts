import type { EChartsCoreOption } from 'echarts/core';
import type { ComparisonScenario } from '../data/comparisonScenarios';
import {
  getColumnByRole,
  requireColumnByRole,
  type TabularDataset,
} from '../domain/dataset';
import {
  canUseLogScale,
  transformTabularDataset,
} from '../domain/datasetTransforms';
import { TACTILE_COBALT_PALETTE } from './tactileCobaltTheme';

export interface ChartBuildOverrides {
  logScale?: boolean;
  forceAxisMin?: number;
  spotlightSeries?: string[];
  binCountOverride?: number;
  rawMinMaxWhiskers?: boolean;
  capVisualMapMax?: number;
  spotlightSeriesCount?: number;
  opaqueBlob?: boolean;
  universalTransition?: {
    enabled: boolean;
    seriesGroupId: string;
  };
  reducedMotion?: boolean;
}

function getAnimationConfig(overrides?: ChartBuildOverrides): {
  animationDuration: number;
  animationDurationUpdate: number;
} {
  if (overrides?.reducedMotion) {
    return {
      animationDuration: 0,
      animationDurationUpdate: 0,
    };
  }
  return {
    animationDuration: 360,
    animationDurationUpdate: 520,
  };
}

function applyUniversalTransition(
  series: Array<Record<string, unknown>>,
  overrides?: ChartBuildOverrides,
): Array<Record<string, unknown>> {
  const ut = overrides?.universalTransition;
  if (!ut?.enabled) {
    return series;
  }

  return series.map((item, index) => ({
    ...item,
    ...(series.length === 1 ? { id: ut.seriesGroupId } : {}),
    seriesGroupId: ut.seriesGroupId,
    dataGroupId: ut.seriesGroupId,
    universalTransition: {
      enabled: true,
      divideShape: 'clone',
      ...(index === 0 ? { seriesKey: ut.seriesGroupId } : {}),
    },
  }));
}

function toNumber(raw: string | number | null | undefined): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return 0;
}

function buildBarChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories = dataset.rows.map((row) => String(row[categoryCol.key] ?? ''));
  const values = dataset.rows.map((row) => toFiniteNumber(row[valueCol.key]));
  const hasNegative = values.some((val) => val !== null && val < 0);
  const useLog = Boolean(overrides?.logScale && canUseLogScale(dataset));

  const xAxis = useLog
    ? {
        type: 'log',
        splitNumber: 4,
      }
    : {
        type: 'value',
        ...(overrides?.forceAxisMin !== undefined
          ? { min: overrides.forceAxisMin }
          : hasNegative
            ? {}
            : { min: 0 }),
        splitNumber: 4,
      };

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 12,
      right: 24,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis,
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'bar',
          barMaxWidth: 18,
          data: values,
          itemStyle: {
            borderRadius: [0, 4, 4, 0],
          },
        },
      ],
      overrides,
    ),
  };
}

function buildLineChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const timeCol = requireColumnByRole(dataset, 'time');
  const valueCol = requireColumnByRole(dataset, 'value');
  const seriesCol = getColumnByRole(dataset, 'series');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';
  const useLog = Boolean(overrides?.logScale && canUseLogScale(dataset));

  const timePoints: string[] = [];
  const seenTimes = new Set<string>();
  for (const row of dataset.rows) {
    const t = String(row[timeCol.key] ?? '');
    if (!seenTimes.has(t)) {
      seenTimes.add(t);
      timePoints.push(t);
    }
  }

  let series: Array<Record<string, unknown>>;

  if (seriesCol) {
    const seriesNames: string[] = [];
    const bySeries = new Map<string, Map<string, number | null>>();

    for (const row of dataset.rows) {
      const name = String(row[seriesCol.key] ?? 'Series');
      if (!bySeries.has(name)) {
        seriesNames.push(name);
        bySeries.set(name, new Map());
      }
      const t = String(row[timeCol.key] ?? '');
      const rawVal = row[valueCol.key];
      bySeries
        .get(name)!
        .set(t, rawVal === null || rawVal === undefined ? null : toNumber(rawVal));
    }

    const spotlightCount = overrides?.spotlightSeriesCount;
    const useSpotlight =
      spotlightCount !== undefined && seriesNames.length > spotlightCount;

    series = seriesNames.map((name, index) => {
      const pointMap = bySeries.get(name)!;
      const isMuted = useSpotlight && index >= spotlightCount;
      return {
        name,
        type: 'line',
        smooth: false,
        showSymbol: !isMuted,
        symbolSize: 6,
        z: isMuted ? 1 : 3,
        ...(isMuted
          ? {
              lineStyle: { width: 1.4, color: 'rgba(148, 163, 184, 0.28)' },
              itemStyle: { color: 'rgba(148, 163, 184, 0.35)' },
            }
          : {
              lineStyle: { width: 2.5 },
            }),
        data: timePoints.map((t) => pointMap.get(t) ?? null),
      };
    });
  } else {
    const pointMap = new Map<string, number | null>();
    for (const row of dataset.rows) {
      const t = String(row[timeCol.key] ?? '');
      const rawVal = row[valueCol.key];
      pointMap.set(
        t,
        rawVal === null || rawVal === undefined ? null : toNumber(rawVal),
      );
    }

    series = [
      {
        name: valueCol.label,
        type: 'line',
        smooth: false,
        showSymbol: true,
        symbolSize: 6,
        lineStyle: { width: 2.5 },
        data: timePoints.map((t) => pointMap.get(t) ?? null),
      },
    ];
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: series.length > 1 ? 34 : 16,
      right: 18,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    legend:
      series.length > 1
        ? {
            top: 0,
            left: 0,
            type: series.length > 4 ? 'scroll' : 'plain',
            icon: 'roundRect',
            itemWidth: 12,
            itemHeight: 3,
          }
        : undefined,
    tooltip: {
      trigger: 'axis',
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timePoints,
    },
    yAxis: {
      type: useLog ? 'log' : 'value',
      scale: true,
      ...(!useLog && overrides?.forceAxisMin !== undefined
        ? { min: overrides.forceAxisMin }
        : {}),
      splitNumber: 4,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildDonutChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const tooltipFormatter =
    valueCol.unit === '%'
      ? '{b}: <b>{c}%</b>'
      : `{b}: <b>{c}${valueCol.unit ? ` ${valueCol.unit}` : ''}</b> ({d}%)`;

  const slices = dataset.rows.map((row) => ({
    name: String(row[categoryCol.key] ?? ''),
    value: toNumber(row[valueCol.key]),
  }));

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
      formatter: tooltipFormatter,
    },
    legend: {
      orient: 'vertical',
      type: slices.length > 6 ? 'scroll' : 'plain',
      right: 6,
      top: 'middle',
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 10,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'pie',
          radius: ['54%', '78%'],
          center: ['34%', '50%'],
          startAngle: 90,
          clockwise: true,
          avoidLabelOverlap: true,
          itemStyle: {
            borderColor: '#0F1626',
            borderWidth: 2,
            borderRadius: 4,
          },
          label: {
            show: false,
          },
          emphasis: {
            scale: true,
            scaleSize: 4,
          },
          data: slices,
        },
      ],
      overrides,
    ),
  };
}

function toFiniteNumber(
  raw: string | number | null | undefined,
): number | null {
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

function formatNumber(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return Number(value.toFixed(1)).toString();
}

function buildAreaChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const timeCol = requireColumnByRole(dataset, 'time');
  const valueCol = requireColumnByRole(dataset, 'value');
  const seriesCol = getColumnByRole(dataset, 'series');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';
  const useLog = Boolean(overrides?.logScale && canUseLogScale(dataset));

  const timePoints: string[] = [];
  const seenTimes = new Set<string>();
  const allValues: number[] = [];

  for (const row of dataset.rows) {
    const t = String(row[timeCol.key] ?? '');
    if (!seenTimes.has(t)) {
      seenTimes.add(t);
      timePoints.push(t);
    }
    const num = toFiniteNumber(row[valueCol.key]);
    if (num !== null) {
      allValues.push(num);
    }
  }

  const hasNegative = allValues.some((val) => val < 0);
  let series: Array<Record<string, unknown>>;

  if (seriesCol) {
    const seriesNames: string[] = [];
    const bySeries = new Map<string, Map<string, number | null>>();

    for (const row of dataset.rows) {
      const name = String(row[seriesCol.key] ?? 'Series');
      if (!bySeries.has(name)) {
        seriesNames.push(name);
        bySeries.set(name, new Map());
      }
      const t = String(row[timeCol.key] ?? '');
      bySeries.get(name)!.set(t, toFiniteNumber(row[valueCol.key]));
    }

    series = seriesNames.map((name) => {
      const pointMap = bySeries.get(name)!;
      return {
        name,
        type: 'line',
        smooth: false,
        showSymbol: true,
        symbolSize: 5,
        lineStyle: { width: 2.2 },
        areaStyle: { opacity: overrides?.opaqueBlob ? 0.72 : 0.24 },
        data: timePoints.map((t) => pointMap.get(t) ?? null),
      };
    });
  } else {
    const pointMap = new Map<string, number | null>();
    for (const row of dataset.rows) {
      const t = String(row[timeCol.key] ?? '');
      pointMap.set(t, toFiniteNumber(row[valueCol.key]));
    }

    series = [
      {
        name: valueCol.label,
        type: 'line',
        smooth: false,
        showSymbol: true,
        symbolSize: 5,
        lineStyle: { width: 2.4, color: '#60A5FA' },
        itemStyle: { color: '#60A5FA' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(96, 165, 250, 0.36)' },
              { offset: 1, color: 'rgba(96, 165, 250, 0.02)' },
            ],
          },
        },
        data: timePoints.map((t) => pointMap.get(t) ?? null),
      },
    ];
  }

  const yAxis = useLog
    ? {
        type: 'log',
        scale: true,
        splitNumber: 4,
      }
    : {
        type: 'value',
        ...(overrides?.forceAxisMin !== undefined
          ? { min: overrides.forceAxisMin }
          : hasNegative
            ? {}
            : { min: 0 }),
        splitNumber: 4,
      };

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: series.length > 1 ? 34 : 16,
      right: 18,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    legend:
      series.length > 1
        ? {
            top: 0,
            left: 0,
            icon: 'roundRect',
            itemWidth: 12,
            itemHeight: 3,
          }
        : undefined,
    tooltip: {
      trigger: 'axis',
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timePoints,
    },
    yAxis,
    series: applyUniversalTransition(series, overrides),
  };
}

function buildStackedBarChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories: string[] = [];
  const seenCategories = new Set<string>();
  const seriesNames: string[] = [];
  const bySeries = new Map<string, Map<string, number>>();
  let hasNegative = false;

  for (const row of dataset.rows) {
    const category = String(row[categoryCol.key] ?? '');
    if (!seenCategories.has(category)) {
      seenCategories.add(category);
      categories.push(category);
    }

    const seriesName = String(row[seriesCol.key] ?? 'Series');
    if (!bySeries.has(seriesName)) {
      seriesNames.push(seriesName);
      bySeries.set(seriesName, new Map());
    }

    const val = toNumber(row[valueCol.key]);
    if (val < 0) {
      hasNegative = true;
    }
    bySeries.get(seriesName)!.set(category, val);
  }

  const series = seriesNames.map((name) => {
    const valuesByCategory = bySeries.get(name)!;
    return {
      name,
      type: 'bar',
      stack: 'total',
      barMaxWidth: 34,
      emphasis: { focus: 'series' },
      data: categories.map((cat) => valuesByCategory.get(cat) ?? 0),
    };
  });

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 34,
      right: 16,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    legend: {
      top: 0,
      left: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 12,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis: {
      type: 'category',
      data: categories,
    },
    yAxis: {
      type: 'value',
      ...(hasNegative ? {} : { min: 0 }),
      splitNumber: 4,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildTreemapOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const groupCol = getColumnByRole(dataset, 'group');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  let treeData: Array<Record<string, unknown>>;

  if (groupCol) {
    const groupOrder: string[] = [];
    const grouped = new Map<string, Array<{ name: string; value: number }>>();

    for (const row of dataset.rows) {
      const val = toFiniteNumber(row[valueCol.key]);
      if (val === null) continue;
      const groupName = String(row[groupCol.key] ?? 'Other');
      if (!grouped.has(groupName)) {
        groupOrder.push(groupName);
        grouped.set(groupName, []);
      }
      grouped.get(groupName)!.push({
        name: String(row[categoryCol.key] ?? ''),
        value: Math.max(0, val),
      });
    }

    treeData = groupOrder.map((groupName) => ({
      name: groupName,
      children: grouped.get(groupName)!,
    }));
  } else {
    treeData = [];
    for (const row of dataset.rows) {
      const val = toFiniteNumber(row[valueCol.key]);
      if (val === null) continue;
      treeData.push({
        name: String(row[categoryCol.key] ?? ''),
        value: Math.max(0, val),
      });
    }
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
      formatter: (params: { name?: string; value?: number }) =>
        `${params.name ?? ''}: <b>${formatNumber(Number(params.value ?? 0))}${unitSuffix}</b>`,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'treemap',
          sort: null,
          roam: false,
          nodeClick: false,
          left: 2,
          right: 2,
          top: 2,
          bottom: 2,
          breadcrumb: { show: false },
          label: {
            show: true,
            color: '#F8FAFC',
            fontSize: 11,
            formatter: '{b}',
          },
          upperLabel: {
            show: Boolean(groupCol),
            height: 18,
            color: '#F8FAFC',
            fontSize: 10.5,
            backgroundColor: 'rgba(15, 22, 38, 0.45)',
          },
          itemStyle: {
            borderColor: '#0F1626',
            borderWidth: 2,
            gapWidth: 2,
            borderRadius: 4,
          },
          data: treeData,
        },
      ],
      overrides,
    ),
  };
}

interface HistogramBin {
  label: string;
  count: number;
  start: number;
  end: number;
}

function computeHistogramBins(
  values: number[],
  binCountOverride?: number,
): HistogramBin[] {
  if (values.length === 0) {
    return [];
  }

  let min = values[0];
  let max = values[0];
  for (const val of values) {
    if (val < min) min = val;
    if (val > max) max = val;
  }

  if (min === max) {
    return [
      {
        label: formatNumber(min),
        count: values.length,
        start: min,
        end: max,
      },
    ];
  }

  const binCount =
    binCountOverride !== undefined &&
    Number.isFinite(binCountOverride) &&
    binCountOverride >= 1
      ? Math.max(1, Math.round(binCountOverride))
      : Math.max(4, Math.min(12, Math.ceil(Math.log2(values.length) + 1)));
  const binWidth = (max - min) / binCount;
  const counts = new Array<number>(binCount).fill(0);

  for (const val of values) {
    const rawIndex = Math.floor((val - min) / binWidth);
    const index = Math.min(binCount - 1, Math.max(0, rawIndex));
    counts[index] += 1;
  }

  return counts.map((count, index) => {
    const start = min + index * binWidth;
    const end = index === binCount - 1 ? max : start + binWidth;
    return {
      label: `${formatNumber(start)}–${formatNumber(end)}`,
      count,
      start,
      end,
    };
  });
}

function buildHistogramOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const numericValues: number[] = [];
  for (const row of dataset.rows) {
    const num = toFiniteNumber(row[valueCol.key]);
    if (num !== null) {
      numericValues.push(num);
    }
  }

  const bins = computeHistogramBins(numericValues, overrides?.binCountOverride);

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 16,
      right: 16,
      bottom: 26,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (
        params: Array<{ name?: string; value?: number }> | { name?: string; value?: number },
      ) => {
        const item = Array.isArray(params) ? params[0] : params;
        const rangeLabel = item?.name ?? '';
        const count = item?.value ?? 0;
        return `${rangeLabel}${unitSuffix}<br/><b>${count}</b> ${count === 1 ? 'observation' : 'observations'}`;
      },
    },
    xAxis: {
      type: 'category',
      data: bins.map((bin) => bin.label),
      axisLabel: {
        hideOverlap: true,
        fontSize: 10.5,
      },
    },
    yAxis: {
      type: 'value',
      min: 0,
      minInterval: 1,
      splitNumber: 4,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'bar',
          barCategoryGap: '2%',
          data: bins.map((bin) => bin.count),
          itemStyle: {
            color: '#60A5FA',
            borderColor: '#0F1626',
            borderWidth: 1,
            borderRadius: [3, 3, 0, 0],
          },
        },
      ],
      overrides,
    ),
  };
}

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

interface TukeyBoxStats {
  fiveNumber: [number, number, number, number, number];
  outliers: number[];
}

function computeTukeyBoxStats(
  values: number[],
  rawMinMaxWhiskers = false,
): TukeyBoxStats | null {
  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);

  if (rawMinMaxWhiskers) {
    return {
      fiveNumber: [sorted[0], q1, median, q3, sorted[sorted.length - 1]],
      outliers: [],
    };
  }

  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;

  const inliers: number[] = [];
  const outliers: number[] = [];

  for (const val of sorted) {
    if (val < lowerFence || val > upperFence) {
      outliers.push(val);
    } else {
      inliers.push(val);
    }
  }

  const whiskerLow = inliers.length > 0 ? inliers[0] : sorted[0];
  const whiskerHigh =
    inliers.length > 0 ? inliers[inliers.length - 1] : sorted[sorted.length - 1];

  return {
    fiveNumber: [whiskerLow, q1, median, q3, whiskerHigh],
    outliers,
  };
}

function buildBoxPlotOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categoryOrder: string[] = [];
  const grouped = new Map<string, number[]>();

  for (const row of dataset.rows) {
    const category = String(row[categoryCol.key] ?? '');
    if (!grouped.has(category)) {
      categoryOrder.push(category);
      grouped.set(category, []);
    }
    const num = toFiniteNumber(row[valueCol.key]);
    if (num !== null) {
      grouped.get(category)!.push(num);
    }
  }

  const categories: string[] = [];
  const boxData: Array<[number, number, number, number, number]> = [];
  const outlierPoints: Array<[number, number]> = [];

  for (const category of categoryOrder) {
    const stats = computeTukeyBoxStats(
      grouped.get(category)!,
      overrides?.rawMinMaxWhiskers,
    );
    if (!stats) continue;
    const categoryIndex = categories.length;
    categories.push(category);
    boxData.push(stats.fiveNumber);
    for (const outlier of stats.outliers) {
      outlierPoints.push([categoryIndex, outlier]);
    }
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 16,
      right: 16,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: {
        seriesType?: string;
        name?: string;
        value?: number[];
      }) => {
        if (params.seriesType === 'boxplot' && Array.isArray(params.value)) {
          // ECharts boxplot params.value is [index, min, Q1, median, Q3, max]
          const [, minVal, q1, median, q3, maxVal] = params.value;
          return [
            `<b>${params.name ?? ''}</b>`,
            `Max: ${formatNumber(maxVal)}${unitSuffix}`,
            `Q3: ${formatNumber(q3)}${unitSuffix}`,
            `Median: ${formatNumber(median)}${unitSuffix}`,
            `Q1: ${formatNumber(q1)}${unitSuffix}`,
            `Min: ${formatNumber(minVal)}${unitSuffix}`,
          ].join('<br/>');
        }
        if (params.seriesType === 'scatter' && Array.isArray(params.value)) {
          const [catIdx, val] = params.value;
          const label = categories[catIdx] ?? '';
          return `<b>${label}</b><br/>Outlier: ${formatNumber(val)}${unitSuffix}`;
        }
        return '';
      },
    },
    xAxis: {
      type: 'category',
      data: categories,
    },
    yAxis: {
      type: 'value',
      scale: true,
      splitNumber: 4,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'boxplot',
          boxWidth: [16, 36],
          itemStyle: {
            color: 'rgba(96, 165, 250, 0.22)',
            borderColor: '#60A5FA',
            borderWidth: 1.6,
          },
          data: boxData,
        },
        {
          name: 'Outliers',
          type: 'scatter',
          symbolSize: 7,
          itemStyle: {
            color: '#FBBF24',
          },
          data: outlierPoints,
        },
      ],
      overrides,
    ),
  };
}

function buildScatterplotOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const xCol = requireColumnByRole(dataset, 'numeric-x');
  const yCol = requireColumnByRole(dataset, 'numeric-y');
  const groupCol = getColumnByRole(dataset, 'group');
  const xUnit = xCol.unit ? ` ${xCol.unit}` : '';
  const yUnit = yCol.unit ? ` ${yCol.unit}` : '';
  const useLog = Boolean(overrides?.logScale && canUseLogScale(dataset));

  let series: Array<Record<string, unknown>>;

  if (groupCol) {
    const groupOrder: string[] = [];
    const grouped = new Map<string, Array<[number, number]>>();

    for (const row of dataset.rows) {
      const x = toFiniteNumber(row[xCol.key]);
      const y = toFiniteNumber(row[yCol.key]);
      if (x === null || y === null) continue;
      const groupName = String(row[groupCol.key] ?? 'Other');
      if (!grouped.has(groupName)) {
        groupOrder.push(groupName);
        grouped.set(groupName, []);
      }
      grouped.get(groupName)!.push([x, y]);
    }

    series = groupOrder.map((groupName) => ({
      name: groupName,
      type: 'scatter',
      symbolSize: 9,
      itemStyle: { opacity: 0.85 },
      data: grouped.get(groupName)!,
    }));
  } else {
    const points: Array<[number, number]> = [];
    for (const row of dataset.rows) {
      const x = toFiniteNumber(row[xCol.key]);
      const y = toFiniteNumber(row[yCol.key]);
      if (x !== null && y !== null) {
        points.push([x, y]);
      }
    }

    series = [
      {
        name: `${xCol.label} vs. ${yCol.label}`,
        type: 'scatter',
        symbolSize: 9,
        itemStyle: { opacity: 0.85 },
        data: points,
      },
    ];
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: series.length > 1 ? 34 : 16,
      right: 18,
      bottom: 26,
      left: 14,
      containLabel: true,
    },
    legend:
      series.length > 1
        ? {
            top: 0,
            left: 0,
            icon: 'circle',
            itemWidth: 8,
            itemHeight: 8,
            itemGap: 12,
          }
        : undefined,
    tooltip: {
      trigger: 'item',
      formatter: (params: { seriesName?: string; value?: [number, number] }) => {
        const [xVal, yVal] = params.value ?? [0, 0];
        const header =
          series.length > 1 ? `<b>${params.seriesName ?? ''}</b><br/>` : '';
        return `${header}${xCol.label}: ${formatNumber(xVal)}${xUnit}<br/>${yCol.label}: ${formatNumber(yVal)}${yUnit}`;
      },
    },
    xAxis: {
      type: 'value',
      scale: true,
      splitNumber: 4,
    },
    yAxis: {
      type: useLog ? 'log' : 'value',
      scale: true,
      splitNumber: 4,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildHeatmapOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const xCol = requireColumnByRole(dataset, 'category-x');
  const yCol = requireColumnByRole(dataset, 'category-y');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const xCategories: string[] = [];
  const xIndexMap = new Map<string, number>();
  const yCategories: string[] = [];
  const yIndexMap = new Map<string, number>();
  const cells: Array<[number, number, number]> = [];

  let minVal = Infinity;
  let maxVal = -Infinity;

  for (const row of dataset.rows) {
    const xLabel = String(row[xCol.key] ?? '');
    if (!xIndexMap.has(xLabel)) {
      xIndexMap.set(xLabel, xCategories.length);
      xCategories.push(xLabel);
    }

    const yLabel = String(row[yCol.key] ?? '');
    if (!yIndexMap.has(yLabel)) {
      yIndexMap.set(yLabel, yCategories.length);
      yCategories.push(yLabel);
    }

    const val = toFiniteNumber(row[valueCol.key]);
    if (val === null) continue;
    if (val < minVal) minVal = val;
    if (val > maxVal) maxVal = val;

    cells.push([xIndexMap.get(xLabel)!, yIndexMap.get(yLabel)!, val]);
  }

  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) {
    minVal = 0;
    maxVal = 1;
  } else if (minVal === maxVal) {
    maxVal = minVal + 1;
  }

  let effectiveMax = maxVal;
  if (
    overrides?.capVisualMapMax !== undefined &&
    Number.isFinite(overrides.capVisualMapMax)
  ) {
    effectiveMax = Math.min(maxVal, overrides.capVisualMapMax);
    if (effectiveMax <= minVal) {
      effectiveMax = minVal + 1;
    }
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 10,
      right: 16,
      bottom: 44,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'item',
      formatter: (params: { value?: [number, number, number] }) => {
        const [xi, yi, val] = params.value ?? [0, 0, 0];
        return `${yCategories[yi] ?? ''} · ${xCategories[xi] ?? ''}<br/><b>${formatNumber(val)}${unitSuffix}</b>`;
      },
    },
    xAxis: {
      type: 'category',
      data: xCategories,
      splitArea: { show: false },
    },
    yAxis: {
      type: 'category',
      data: yCategories,
      inverse: true,
      splitArea: { show: false },
    },
    visualMap: {
      min: minVal,
      max: effectiveMax,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      itemWidth: 10,
      itemHeight: 110,
      textStyle: {
        color: '#9FB0C7',
        fontSize: 10.5,
      },
      inRange: {
        color: ['#152544', '#1E3A6E', '#2563EB', '#60A5FA', '#93C5FD'],
      },
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'heatmap',
          data: cells,
          itemStyle: {
            borderColor: '#0F1626',
            borderWidth: 2,
            borderRadius: 4,
          },
          emphasis: {
            itemStyle: {
              borderColor: '#F8FAFC',
              borderWidth: 1.5,
            },
          },
        },
      ],
      overrides,
    ),
  };
}

function buildColumnChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories = dataset.rows.map((row) => String(row[categoryCol.key] ?? ''));
  const values = dataset.rows.map((row) => toFiniteNumber(row[valueCol.key]));
  const hasNegative = values.some((val) => val !== null && val < 0);
  const useLog = Boolean(overrides?.logScale && canUseLogScale(dataset));

  const yAxis = useLog
    ? {
        type: 'log',
        splitNumber: 4,
      }
    : {
        type: 'value',
        ...(overrides?.forceAxisMin !== undefined
          ? { min: overrides.forceAxisMin }
          : hasNegative
            ? {}
            : { min: 0 }),
        splitNumber: 4,
      };

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 16,
      right: 16,
      bottom: 26,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: {
        hideOverlap: true,
        interval: 0,
        rotate: categories.length > 8 ? 30 : 0,
      },
    },
    yAxis,
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'bar',
          barMaxWidth: 32,
          data: values,
          itemStyle: {
            borderRadius: [4, 4, 0, 0],
          },
        },
      ],
      overrides,
    ),
  };
}

function buildGroupedBarChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories: string[] = [];
  const seenCategories = new Set<string>();
  const seriesNames: string[] = [];
  const bySeries = new Map<string, Map<string, number>>();
  let hasNegative = false;

  for (const row of dataset.rows) {
    const category = String(row[categoryCol.key] ?? '');
    if (!seenCategories.has(category)) {
      seenCategories.add(category);
      categories.push(category);
    }

    const seriesName = String(row[seriesCol.key] ?? 'Series');
    if (!bySeries.has(seriesName)) {
      seriesNames.push(seriesName);
      bySeries.set(seriesName, new Map());
    }

    const val = toNumber(row[valueCol.key]);
    if (val < 0) {
      hasNegative = true;
    }
    bySeries.get(seriesName)!.set(category, val);
  }

  const series = seriesNames.map((name) => {
    const valuesByCategory = bySeries.get(name)!;
    return {
      name,
      type: 'bar',
      barMaxWidth: 20,
      barGap: '15%',
      emphasis: { focus: 'series' },
      itemStyle: {
        borderRadius: [3, 3, 0, 0],
      },
      data: categories.map((cat) => valuesByCategory.get(cat) ?? 0),
    };
  });

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 34,
      right: 16,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    legend: {
      top: 0,
      left: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 12,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis: {
      type: 'category',
      data: categories,
    },
    yAxis: {
      type: 'value',
      ...(overrides?.forceAxisMin !== undefined
        ? { min: overrides.forceAxisMin }
        : hasNegative
          ? {}
          : { min: 0 }),
      splitNumber: 4,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildBulletChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const targetCol = requireColumnByRole(dataset, 'target');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories: string[] = [];
  const actuals: number[] = [];
  const targets: number[] = [];
  let maxVal = 0;

  for (const row of dataset.rows) {
    const cat = String(row[categoryCol.key] ?? '');
    const actual = toNumber(row[valueCol.key]);
    const target = toNumber(row[targetCol.key]);
    categories.push(cat);
    actuals.push(actual);
    targets.push(target);
    if (actual > maxVal) maxVal = actual;
    if (target > maxVal) maxVal = target;
  }

  const rangeMax =
    maxVal <= 95 && maxVal >= 50 ? 100 : Math.ceil(maxVal * 1.15) || 100;

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 32,
      right: 24,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    legend: {
      top: 0,
      left: 0,
      data: [valueCol.label, targetCol.label],
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 14,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: Array<{ dataIndex?: number }> | { dataIndex?: number }) => {
        const item = Array.isArray(params) ? params[0] : params;
        const idx = item?.dataIndex ?? 0;
        const cat = categories[idx] ?? '';
        const act = actuals[idx] ?? 0;
        const tgt = targets[idx] ?? 0;
        const diff = act - tgt;
        const diffSign = diff >= 0 ? '+' : '';
        return [
          `<b>${cat}</b>`,
          `${valueCol.label}: <b>${formatNumber(act)}${unitSuffix}</b>`,
          `${targetCol.label}: <b>${formatNumber(tgt)}${unitSuffix}</b> (${diffSign}${formatNumber(diff)}${unitSuffix})`,
        ].join('<br/>');
      },
    },
    xAxis: {
      type: 'value',
      min: 0,
      max: rangeMax,
      splitNumber: 4,
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'bar',
          barWidth: 14,
          showBackground: true,
          backgroundStyle: {
            color: 'rgba(59, 76, 107, 0.35)',
            borderRadius: [0, 4, 4, 0],
          },
          z: 3,
          itemStyle: {
            color: '#60A5FA',
            borderRadius: [0, 3, 3, 0],
          },
          data: actuals,
        },
        {
          name: targetCol.label,
          type: 'scatter',
          z: 5,
          symbol: 'rect',
          symbolSize: [3, 22],
          itemStyle: {
            color: '#F8FAFC',
          },
          data: targets.map((t, index) => [t, index]),
        },
      ],
      overrides,
    ),
  };
}

function buildRadarChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valueCol = requireColumnByRole(dataset, 'value');

  const dimensions: string[] = [];
  const seenDimensions = new Set<string>();
  const seriesNames: string[] = [];
  const bySeries = new Map<string, Map<string, number>>();
  let maxVal = 0;

  for (const row of dataset.rows) {
    const dim = String(row[categoryCol.key] ?? '');
    if (!seenDimensions.has(dim)) {
      seenDimensions.add(dim);
      dimensions.push(dim);
    }

    const seriesName = String(row[seriesCol.key] ?? 'Series');
    if (!bySeries.has(seriesName)) {
      seriesNames.push(seriesName);
      bySeries.set(seriesName, new Map());
    }

    const val = Math.max(0, toNumber(row[valueCol.key]));
    if (val > maxVal) maxVal = val;
    bySeries.get(seriesName)!.set(dim, val);
  }

  const indicatorMax =
    maxVal <= 100 && maxVal >= 50 ? 100 : Math.ceil(maxVal * 1.15) || 100;

  const spotlightCount = overrides?.spotlightSeriesCount;
  const useSpotlight =
    spotlightCount !== undefined && seriesNames.length > spotlightCount;

  const radarData = seriesNames.map((name, index) => {
    const map = bySeries.get(name)!;
    const isMuted = useSpotlight && index >= spotlightCount;
    return {
      name,
      value: dimensions.map((dim) => map.get(dim) ?? 0),
      ...(isMuted
        ? {
            lineStyle: { width: 1.2, color: 'rgba(148, 163, 184, 0.28)' },
            itemStyle: { color: 'rgba(148, 163, 184, 0.35)' },
            areaStyle: { color: 'rgba(148, 163, 184, 0.04)' },
          }
        : {
            lineStyle: { width: 2.2 },
            areaStyle: { opacity: 0.16 },
          }),
    };
  });

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
    },
    legend: {
      top: 0,
      left: 0,
      type: seriesNames.length > 4 ? 'scroll' : 'plain',
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 12,
    },
    radar: {
      center: ['50%', '55%'],
      radius: '64%',
      splitNumber: 4,
      indicator: dimensions.map((name) => ({ name, max: indicatorMax })),
      axisName: {
        color: '#9FB0C7',
        fontSize: 11,
      },
      axisLine: {
        lineStyle: { color: '#243047' },
      },
      splitLine: {
        lineStyle: { color: '#243047' },
      },
      splitArea: {
        areaStyle: {
          color: ['rgba(30, 41, 59, 0.28)', 'rgba(15, 22, 38, 0.12)'],
        },
      },
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'radar',
          symbolSize: 5,
          data: radarData,
        },
      ],
      overrides,
    ),
  };
}

function buildOrderedBarChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories = dataset.rows.map((row) => String(row[categoryCol.key] ?? ''));
  const values = dataset.rows.map((row) => toFiniteNumber(row[valueCol.key]));
  const hasNegative = values.some((val) => val !== null && val < 0);
  const useLog = Boolean(overrides?.logScale && canUseLogScale(dataset));

  const xAxis = useLog
    ? {
        type: 'log',
        splitNumber: 4,
      }
    : {
        type: 'value',
        ...(overrides?.forceAxisMin !== undefined
          ? { min: overrides.forceAxisMin }
          : hasNegative
            ? {}
            : { min: 0 }),
        splitNumber: 4,
      };

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 12,
      right: 44,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis,
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'bar',
          barMaxWidth: 18,
          data: values.map((val, index) => ({
            value: val,
            itemStyle: {
              color: index === 0 ? '#60A5FA' : 'rgba(96, 165, 250, 0.72)',
              borderRadius: [0, 4, 4, 0],
            },
          })),
          label: {
            show: true,
            position: 'right',
            color: '#9FB0C7',
            fontFamily:
              '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 10.5,
          },
        },
      ],
      overrides,
    ),
  };
}

function buildDotPlotOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories = dataset.rows.map((row) => String(row[categoryCol.key] ?? ''));
  const values = dataset.rows.map((row) => toFiniteNumber(row[valueCol.key]));

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 14,
      right: 26,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line' },
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis: {
      type: 'value',
      scale: true,
      splitNumber: 4,
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
      splitLine: {
        show: true,
        lineStyle: {
          color: '#1E293B',
          type: 'dashed',
        },
      },
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'scatter',
          symbolSize: 11,
          itemStyle: {
            color: '#60A5FA',
            borderColor: '#0F1626',
            borderWidth: 1.5,
          },
          data: values,
        },
      ],
      overrides,
    ),
  };
}

function buildStackedAreaChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const timeCol = requireColumnByRole(dataset, 'time');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const timePoints: string[] = [];
  const seenTimes = new Set<string>();
  const seriesNames: string[] = [];
  const bySeries = new Map<string, Map<string, number>>();

  for (const row of dataset.rows) {
    const t = String(row[timeCol.key] ?? '');
    if (!seenTimes.has(t)) {
      seenTimes.add(t);
      timePoints.push(t);
    }

    const name = String(row[seriesCol.key] ?? 'Series');
    if (!bySeries.has(name)) {
      seriesNames.push(name);
      bySeries.set(name, new Map());
    }

    bySeries.get(name)!.set(t, Math.max(0, toNumber(row[valueCol.key])));
  }

  const series = seriesNames.map((name) => {
    const pointMap = bySeries.get(name)!;
    return {
      name,
      type: 'line',
      stack: 'total',
      smooth: false,
      showSymbol: false,
      lineStyle: { width: 1.8 },
      areaStyle: { opacity: 0.42 },
      emphasis: { focus: 'series' },
      data: timePoints.map((t) => pointMap.get(t) ?? 0),
    };
  });

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 34,
      right: 18,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    legend: {
      top: 0,
      left: 0,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 12,
    },
    tooltip: {
      trigger: 'axis',
      valueFormatter: (val: unknown) => `${String(val)}${unitSuffix}`,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timePoints,
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitNumber: 4,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildPieChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const tooltipFormatter =
    valueCol.unit === '%'
      ? '{b}: <b>{c}%</b>'
      : `{b}: <b>{c}${valueCol.unit ? ` ${valueCol.unit}` : ''}</b> ({d}%)`;

  const slices = dataset.rows.map((row) => ({
    name: String(row[categoryCol.key] ?? ''),
    value: toNumber(row[valueCol.key]),
  }));

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
      formatter: tooltipFormatter,
    },
    legend: {
      orient: 'vertical',
      type: slices.length > 6 ? 'scroll' : 'plain',
      right: 6,
      top: 'middle',
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 10,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'pie',
          radius: '72%',
          center: ['36%', '50%'],
          startAngle: 90,
          clockwise: true,
          avoidLabelOverlap: true,
          itemStyle: {
            borderColor: '#0F1626',
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          emphasis: {
            scale: true,
            scaleSize: 4,
          },
          data: slices,
        },
      ],
      overrides,
    ),
  };
}

function buildBubbleChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const xCol = requireColumnByRole(dataset, 'numeric-x');
  const yCol = requireColumnByRole(dataset, 'numeric-y');
  const sizeCol = requireColumnByRole(dataset, 'size');
  const groupCol = getColumnByRole(dataset, 'group');
  const categoryCol = getColumnByRole(dataset, 'category');

  const xUnit = xCol.unit ? ` ${xCol.unit}` : '';
  const yUnit = yCol.unit ? ` ${yCol.unit}` : '';
  const sizeUnit = sizeCol.unit ? ` ${sizeCol.unit}` : '';
  const useLog = Boolean(overrides?.logScale && canUseLogScale(dataset));

  const validSqrtSizes: number[] = [];
  for (const row of dataset.rows) {
    const s = toFiniteNumber(row[sizeCol.key]);
    if (s !== null && s > 0) {
      validSqrtSizes.push(Math.sqrt(s));
    }
  }

  const sqrtMin = validSqrtSizes.length > 0 ? Math.min(...validSqrtSizes) : 0;
  const sqrtMax = validSqrtSizes.length > 0 ? Math.max(...validSqrtSizes) : 0;
  const span = sqrtMax - sqrtMin;
  const minPx = 10;
  const maxPx = 40;

  const computeBubbleDiameter = (val: unknown): number => {
    const raw = Array.isArray(val) ? Number(val[2]) : Number(val);
    const safe = Number.isFinite(raw) ? Math.max(0, raw) : 0;
    if (safe <= 0 || span <= 0) {
      return minPx;
    }
    const normalized = Math.max(
      0,
      Math.min(1, (Math.sqrt(safe) - sqrtMin) / span),
    );
    return minPx + normalized * (maxPx - minPx);
  };

  type BubbleTuple = [number, number, number, string];
  let series: Array<Record<string, unknown>>;

  if (groupCol) {
    const groupOrder: string[] = [];
    const grouped = new Map<string, BubbleTuple[]>();

    for (const row of dataset.rows) {
      const x = toFiniteNumber(row[xCol.key]);
      const y = toFiniteNumber(row[yCol.key]);
      const s = toFiniteNumber(row[sizeCol.key]);
      if (x === null || y === null || s === null) continue;
      const groupName = String(row[groupCol.key] ?? 'Other');
      const label = categoryCol ? String(row[categoryCol.key] ?? groupName) : groupName;
      if (!grouped.has(groupName)) {
        groupOrder.push(groupName);
        grouped.set(groupName, []);
      }
      grouped.get(groupName)!.push([x, y, s, label]);
    }

    series = groupOrder.map((groupName) => ({
      name: groupName,
      type: 'scatter',
      symbolSize: computeBubbleDiameter,
      itemStyle: { opacity: 0.78 },
      data: grouped.get(groupName)!,
    }));
  } else {
    const points: BubbleTuple[] = [];
    for (const row of dataset.rows) {
      const x = toFiniteNumber(row[xCol.key]);
      const y = toFiniteNumber(row[yCol.key]);
      const s = toFiniteNumber(row[sizeCol.key]);
      if (x === null || y === null || s === null) continue;
      const label = categoryCol ? String(row[categoryCol.key] ?? '') : '';
      points.push([x, y, s, label]);
    }

    series = [
      {
        name: `${xCol.label} vs. ${yCol.label}`,
        type: 'scatter',
        symbolSize: computeBubbleDiameter,
        itemStyle: { opacity: 0.78 },
        data: points,
      },
    ];
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: series.length > 1 ? 34 : 18,
      right: 22,
      bottom: 26,
      left: 14,
      containLabel: true,
    },
    legend:
      series.length > 1
        ? {
            top: 0,
            left: 0,
            icon: 'circle',
            itemWidth: 8,
            itemHeight: 8,
            itemGap: 12,
          }
        : undefined,
    tooltip: {
      trigger: 'item',
      formatter: (params: { seriesName?: string; value?: BubbleTuple }) => {
        const [xVal, yVal, sVal, label] = params.value ?? [0, 0, 0, ''];
        const title = label || params.seriesName || '';
        const header = title ? `<b>${title}</b><br/>` : '';
        return [
          `${header}${xCol.label}: ${formatNumber(xVal)}${xUnit}`,
          `${yCol.label}: ${formatNumber(yVal)}${yUnit}`,
          `${sizeCol.label}: ${formatNumber(sVal)}${sizeUnit}`,
        ].join('<br/>');
      },
    },
    xAxis: {
      type: 'value',
      scale: true,
      splitNumber: 4,
    },
    yAxis: {
      type: useLog ? 'log' : 'value',
      scale: true,
      splitNumber: 4,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildDivergingBarChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories = dataset.rows.map((row) => String(row[categoryCol.key] ?? ''));
  const data = dataset.rows.map((row) => {
    const val = toNumber(row[valueCol.key]);
    const isPositive = val >= 0;
    return {
      value: val,
      itemStyle: {
        color: isPositive ? '#34D399' : '#FB7185',
        borderRadius: isPositive ? [0, 4, 4, 0] : [4, 0, 0, 4],
      },
    };
  });

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 14,
      right: 24,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (val: unknown) => {
        const num = Number(val);
        const prefix = Number.isFinite(num) && num > 0 ? '+' : '';
        return `${prefix}${String(val)}${unitSuffix}`;
      },
    },
    xAxis: {
      type: 'value',
      splitNumber: 4,
      axisLine: {
        show: true,
        lineStyle: { color: '#3B4C6B' },
      },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'bar',
          barMaxWidth: 18,
          data,
        },
      ],
      overrides,
    ),
  };
}

function buildDivergingStackedBarChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? valueCol.unit : '';

  const categories: string[] = [];
  const seenCategories = new Set<string>();
  const seriesNames: string[] = [];
  const bySeries = new Map<string, Map<string, number>>();

  for (const row of dataset.rows) {
    const cat = String(row[categoryCol.key] ?? '');
    if (!seenCategories.has(cat)) {
      seenCategories.add(cat);
      categories.push(cat);
    }

    const name = String(row[seriesCol.key] ?? 'Series');
    if (!bySeries.has(name)) {
      seriesNames.push(name);
      bySeries.set(name, new Map());
    }

    bySeries.get(name)!.set(cat, Math.abs(toNumber(row[valueCol.key])));
  }

  const divergingPalette = [
    '#FB7185',
    'rgba(251, 113, 133, 0.56)',
    '#64748B',
    'rgba(52, 211, 153, 0.62)',
    '#34D399',
  ];

  const getColorForIndex = (idx: number, total: number): string => {
    if (total === 5) return divergingPalette[idx] ?? '#60A5FA';
    const mid = Math.floor(total / 2);
    if (total % 2 === 1 && idx === mid) return '#64748B';
    return idx < mid ? '#FB7185' : '#34D399';
  };

  const count = seriesNames.length;
  const mid = Math.floor(count / 2);
  const hasNeutralMiddle = count % 2 === 1 && count >= 3;
  const series: Array<Record<string, unknown>> = [];

  if (hasNeutralMiddle) {
    const neutralName = seriesNames[mid];
    const neutralMap = bySeries.get(neutralName)!;
    // Left half of neutral anchored at 0, then negative levels stacked outward left
    series.push({
      name: neutralName,
      type: 'bar',
      stack: 'diverging',
      barMaxWidth: 22,
      itemStyle: { color: getColorForIndex(mid, count) },
      data: categories.map((cat) => -(neutralMap.get(cat) ?? 0) / 2),
    });
    for (let i = mid - 1; i >= 0; i--) {
      const name = seriesNames[i];
      const map = bySeries.get(name)!;
      series.push({
        name,
        type: 'bar',
        stack: 'diverging',
        barMaxWidth: 22,
        itemStyle: { color: getColorForIndex(i, count) },
        data: categories.map((cat) => -(map.get(cat) ?? 0)),
      });
    }
    // Right half of neutral anchored at 0, then positive levels stacked outward right
    series.push({
      name: neutralName,
      type: 'bar',
      stack: 'diverging',
      barMaxWidth: 22,
      itemStyle: { color: getColorForIndex(mid, count) },
      data: categories.map((cat) => (neutralMap.get(cat) ?? 0) / 2),
    });
    for (let i = mid + 1; i < count; i++) {
      const name = seriesNames[i];
      const map = bySeries.get(name)!;
      series.push({
        name,
        type: 'bar',
        stack: 'diverging',
        barMaxWidth: 22,
        itemStyle: { color: getColorForIndex(i, count) },
        data: categories.map((cat) => map.get(cat) ?? 0),
      });
    }
  } else {
    for (let i = mid - 1; i >= 0; i--) {
      const name = seriesNames[i];
      const map = bySeries.get(name)!;
      series.push({
        name,
        type: 'bar',
        stack: 'diverging',
        barMaxWidth: 22,
        itemStyle: { color: getColorForIndex(i, count) },
        data: categories.map((cat) => -(map.get(cat) ?? 0)),
      });
    }
    for (let i = mid; i < count; i++) {
      const name = seriesNames[i];
      const map = bySeries.get(name)!;
      series.push({
        name,
        type: 'bar',
        stack: 'diverging',
        barMaxWidth: 22,
        itemStyle: { color: getColorForIndex(i, count) },
        data: categories.map((cat) => map.get(cat) ?? 0),
      });
    }
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 34,
      right: 18,
      bottom: 24,
      left: 12,
      containLabel: true,
    },
    legend: {
      top: 0,
      left: 0,
      data: seriesNames,
      icon: 'roundRect',
      itemWidth: 10,
      itemHeight: 10,
      itemGap: 10,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: Array<{ dataIndex?: number }> | { dataIndex?: number }) => {
        const item = Array.isArray(params) ? params[0] : params;
        const idx = item?.dataIndex ?? 0;
        const cat = categories[idx] ?? '';
        const lines = [`<b>${cat}</b>`];
        for (const name of seriesNames) {
          const val = bySeries.get(name)?.get(cat) ?? 0;
          lines.push(`${name}: <b>${formatNumber(val)}${unitSuffix}</b>`);
        }
        return lines.join('<br/>');
      },
    },
    xAxis: {
      type: 'value',
      splitNumber: 4,
      axisLabel: {
        formatter: (val: number) => `${Math.abs(val)}${unitSuffix}`,
      },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildWaterfallChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories: string[] = [];
  const assistData: number[] = [];
  const barItems: Array<{ value: number; itemStyle: { color: string; borderRadius: number } }> = [];
  const deltas: number[] = [];
  const runningTotals: number[] = [];

  let running = 0;
  for (let i = 0; i < dataset.rows.length; i++) {
    const row = dataset.rows[i];
    const cat = String(row[categoryCol.key] ?? '');
    const d = toNumber(row[valueCol.key]);
    const prev = running;
    const next = prev + d;
    running = next;

    const low = Math.min(prev, next);
    const high = Math.max(prev, next);

    let assist: number;
    let bar: number;
    if (low >= 0) {
      assist = low;
      bar = high - low;
    } else if (high <= 0) {
      assist = high;
      bar = -(high - low);
    } else {
      assist = 0;
      bar = d >= 0 ? high : low;
    }

    const color = i === 0 ? '#60A5FA' : d >= 0 ? '#34D399' : '#FB7185';

    categories.push(cat);
    assistData.push(assist);
    barItems.push({
      value: bar,
      itemStyle: { color, borderRadius: 4 },
    });
    deltas.push(d);
    runningTotals.push(running);
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: {
      top: 18,
      right: 18,
      bottom: 26,
      left: 12,
      containLabel: true,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: Array<{ dataIndex?: number }> | { dataIndex?: number }) => {
        const item = Array.isArray(params) ? params[0] : params;
        const idx = item?.dataIndex ?? 0;
        const cat = categories[idx] ?? '';
        const d = deltas[idx] ?? 0;
        const total = runningTotals[idx] ?? 0;
        const sign = idx > 0 && d > 0 ? '+' : '';
        return [
          `<b>${cat}</b>`,
          `Step: <b>${sign}${formatNumber(d)}${unitSuffix}</b>`,
          `Running total: <b>${formatNumber(total)}${unitSuffix}</b>`,
        ].join('<br/>');
      },
    },
    xAxis: {
      type: 'category',
      data: categories,
    },
    yAxis: {
      type: 'value',
      splitNumber: 4,
    },
    series: applyUniversalTransition(
      [
        {
          name: 'Assist',
          type: 'bar',
          stack: 'waterfall',
          silent: true,
          itemStyle: {
            color: 'transparent',
            borderColor: 'transparent',
          },
          emphasis: { disabled: true },
          data: assistData,
        },
        {
          name: valueCol.label,
          type: 'bar',
          stack: 'waterfall',
          barMaxWidth: 34,
          data: barItems,
        },
      ],
      overrides,
    ),
  };
}

function buildFunnelChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const stages = dataset.rows.map((row) => ({
    name: String(row[categoryCol.key] ?? ''),
    value: Math.max(0, toNumber(row[valueCol.key])),
  }));

  const firstVal = stages[0]?.value ?? 0;

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
      formatter: (params: { name?: string; value?: number }) => {
        const val = Number(params.value ?? 0);
        const pct = firstVal > 0 ? Math.round((val / firstVal) * 1000) / 10 : 0;
        return `<b>${params.name ?? ''}</b><br/>${formatNumber(val)}${unitSuffix} (${pct}% of top)`;
      },
    },
    series: applyUniversalTransition(
      [
        {
          name: valueCol.label,
          type: 'funnel',
          sort: 'none',
          left: '14%',
          right: '14%',
          top: 14,
          bottom: 14,
          minSize: '18%',
          maxSize: '100%',
          gap: 4,
          label: {
            show: true,
            position: 'inside',
            color: '#F8FAFC',
            fontSize: 11.5,
            formatter: '{b}',
          },
          itemStyle: {
            borderColor: '#0F1626',
            borderWidth: 2,
            borderRadius: 4,
          },
          data: stages,
        },
      ],
      overrides,
    ),
  };
}

function buildSankeyOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const srcCol = requireColumnByRole(dataset, 'category-x');
  const tgtCol = requireColumnByRole(dataset, 'category-y');
  const valCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valCol.unit ? ` ${valCol.unit}` : '';

  const nodeNames = new Set<string>();
  const links: Array<{ source: string; target: string; value: number }> = [];

  for (const row of dataset.rows) {
    const source = String(row[srcCol.key] ?? '').trim();
    const target = String(row[tgtCol.key] ?? '').trim();
    const val = toFiniteNumber(row[valCol.key]);
    if (!source || !target || val === null || val <= 0 || source === target) {
      continue;
    }
    nodeNames.add(source);
    nodeNames.add(target);
    links.push({ source, target, value: val });
  }

  const data = Array.from(nodeNames).map((name, idx) => ({
    name,
    itemStyle: {
      color: TACTILE_COBALT_PALETTE[idx % TACTILE_COBALT_PALETTE.length],
      borderColor: '#0F1626',
      borderWidth: 1,
    },
  }));

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
      formatter: (params: {
        dataType?: string;
        name?: string;
        data?: { source?: string; target?: string; value?: number };
        value?: number;
      }) => {
        if (params.dataType === 'edge' && params.data) {
          return `${params.data.source} → ${params.data.target}<br/><b>${formatNumber(params.data.value ?? 0)}${unitSuffix}</b>`;
        }
        return `${params.name ?? ''}<br/><b>${formatNumber(params.value ?? 0)}${unitSuffix}</b>`;
      },
    },
    series: applyUniversalTransition(
      [
        {
          type: 'sankey',
          left: 16,
          right: 112,
          top: 14,
          bottom: 14,
          nodeWidth: 14,
          nodeGap: 14,
          emphasis: { focus: 'adjacency' },
          label: {
            color: '#F8FAFC',
            fontSize: 11.5,
          },
          lineStyle: {
            color: 'gradient',
            curveness: 0.45,
            opacity: 0.38,
          },
          data,
          links,
        },
      ],
      overrides,
    ),
  };
}

function buildSlopeChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const catCol = requireColumnByRole(dataset, 'category');
  const periodCol = requireColumnByRole(dataset, 'series');
  const valCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valCol.unit ? ` ${valCol.unit}` : '';

  const periods: string[] = [];
  const items: string[] = [];
  const lookup = new Map<string, number>();

  for (const row of dataset.rows) {
    const item = String(row[catCol.key] ?? '');
    const period = String(row[periodCol.key] ?? '');
    const val = toFiniteNumber(row[valCol.key]);
    if (!item || !period || val === null) continue;
    if (!periods.includes(period)) periods.push(period);
    if (!items.includes(item)) items.push(item);
    lookup.set(`${item}\u001f${period}`, val);
  }

  const spotlight = overrides?.spotlightSeries;
  const series = items.map((item, idx) => {
    const isSpot = !spotlight || spotlight.includes(item);
    const color = isSpot
      ? TACTILE_COBALT_PALETTE[idx % TACTILE_COBALT_PALETTE.length]
      : '#475569';
    return {
      name: item,
      type: 'line',
      data: periods.map((p) => lookup.get(`${item}\u001f${p}`) ?? null),
      symbol: 'circle',
      symbolSize: isSpot ? 8 : 5,
      lineStyle: {
        width: isSpot ? 2.6 : 1.5,
        color,
        opacity: isSpot ? 1 : 0.45,
      },
      itemStyle: { color },
      endLabel: {
        show: true,
        formatter: `{a}: {c}${unitSuffix}`,
        color: isSpot ? '#F8FAFC' : '#64748B',
        fontSize: 11,
        distance: 8,
      },
    };
  });

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: { top: 20, right: 128, bottom: 28, left: 48, containLabel: false },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: periods,
      axisLine: { lineStyle: { color: '#3B4C6B' } },
      axisLabel: { color: '#F8FAFC', fontWeight: 600, fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      scale: true,
      splitNumber: 4,
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildBumpChartOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const timeCol = requireColumnByRole(dataset, 'time');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valCol = requireColumnByRole(dataset, 'value');

  const times: string[] = [];
  const names: string[] = [];
  const lookup = new Map<string, number>();
  let maxRank = 1;

  for (const row of dataset.rows) {
    const t = String(row[timeCol.key] ?? '');
    const n = String(row[seriesCol.key] ?? '');
    const v = toFiniteNumber(row[valCol.key]);
    if (!t || !n || v === null) continue;
    if (!times.includes(t)) times.push(t);
    if (!names.includes(n)) names.push(n);
    if (v > maxRank) maxRank = v;
    lookup.set(`${n}\u001f${t}`, v);
  }

  const series = names.map((name, idx) => {
    const color = TACTILE_COBALT_PALETTE[idx % TACTILE_COBALT_PALETTE.length];
    return {
      name,
      type: 'line',
      smooth: 0.25,
      symbol: 'circle',
      symbolSize: 9,
      lineStyle: { width: 3, color },
      itemStyle: { color },
      endLabel: {
        show: true,
        formatter: '{a}',
        color: '#F8FAFC',
        fontSize: 11,
        distance: 8,
      },
      data: times.map((t) => lookup.get(`${name}\u001f${t}`) ?? null),
    };
  });

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: { top: 20, right: 112, bottom: 28, left: 48, containLabel: false },
    tooltip: {
      trigger: 'axis',
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: times,
    },
    yAxis: {
      type: 'value',
      inverse: true,
      min: 1,
      max: maxRank,
      minInterval: 1,
      axisLabel: {
        formatter: (val: number) => `#${val}`,
      },
    },
    series: applyUniversalTransition(series, overrides),
  };
}

function buildSunburstOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const groupCol = requireColumnByRole(dataset, 'group');
  const catCol = requireColumnByRole(dataset, 'category');
  const valCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valCol.unit ? ` ${valCol.unit}` : '';

  const groups = new Map<
    string,
    Array<{ name: string; value: number }>
  >();

  for (const row of dataset.rows) {
    const g = String(row[groupCol.key] ?? '').trim();
    const c = String(row[catCol.key] ?? '').trim();
    const v = toFiniteNumber(row[valCol.key]);
    if (!g || !c || v === null || v <= 0) continue;
    const list = groups.get(g) ?? [];
    list.push({ name: c, value: v });
    groups.set(g, list);
  }

  const data = Array.from(groups.entries()).map(([name, children], idx) => ({
    name,
    itemStyle: {
      color: TACTILE_COBALT_PALETTE[idx % TACTILE_COBALT_PALETTE.length],
    },
    children: children.map((child) => ({
      name: child.name,
      value: child.value,
      itemStyle: {
        color: TACTILE_COBALT_PALETTE[idx % TACTILE_COBALT_PALETTE.length],
        opacity: 0.78,
      },
    })),
  }));

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
      formatter: (params: { name?: string; value?: number }) =>
        `${params.name ?? ''}<br/><b>${formatNumber(params.value ?? 0)}${unitSuffix}</b>`,
    },
    series: applyUniversalTransition(
      [
        {
          type: 'sunburst',
          radius: ['18%', '88%'],
          sort: undefined,
          itemStyle: {
            borderRadius: 4,
            borderColor: '#0F1626',
            borderWidth: 2,
          },
          label: {
            color: '#F8FAFC',
            fontSize: 11,
            rotate: 'radial',
          },
          emphasis: {
            focus: 'ancestor',
          },
          data,
        },
      ],
      overrides,
    ),
  };
}

function buildGaugeOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const catCol = requireColumnByRole(dataset, 'category');
  const valCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valCol.unit ? valCol.unit : '%';
  const row = dataset.rows[0];
  const label = row ? String(row[catCol.key] ?? valCol.label) : valCol.label;
  const val = row ? (toFiniteNumber(row[valCol.key]) ?? 0) : 0;

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    tooltip: {
      trigger: 'item',
      formatter: `${label}: <b>${formatNumber(val)}${unitSuffix}</b>`,
    },
    series: applyUniversalTransition(
      [
        {
          type: 'gauge',
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: 100,
          radius: '92%',
          center: ['50%', '62%'],
          progress: {
            show: true,
            width: 16,
            roundCap: true,
            itemStyle: { color: '#60A5FA' },
          },
          axisLine: {
            roundCap: true,
            lineStyle: {
              width: 16,
              color: [[1, '#1E293B']],
            },
          },
          pointer: {
            length: '55%',
            width: 4,
            itemStyle: { color: '#F8FAFC' },
          },
          axisTick: { show: false },
          splitLine: {
            length: 8,
            distance: -24,
            lineStyle: { color: '#3B4C6B', width: 1.5 },
          },
          axisLabel: {
            distance: -40,
            color: '#9FB0C7',
            fontSize: 11,
          },
          title: {
            offsetCenter: [0, '32%'],
            color: '#9FB0C7',
            fontSize: 12.5,
          },
          detail: {
            valueAnimation: !overrides?.reducedMotion,
            offsetCenter: [0, '10%'],
            fontSize: 28,
            fontWeight: 700,
            color: '#F8FAFC',
            formatter: `{value}${unitSuffix}`,
          },
          data: [{ value: val, name: label }],
        },
      ],
      overrides,
    ),
  };
}

function buildStreamgraphOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const timeCol = requireColumnByRole(dataset, 'time');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valCol = requireColumnByRole(dataset, 'value');

  const riverData: Array<[string, number, string]> = [];
  const legendSet = new Set<string>();

  for (const row of dataset.rows) {
    const t = String(row[timeCol.key] ?? '');
    const s = String(row[seriesCol.key] ?? '');
    const v = toFiniteNumber(row[valCol.key]);
    if (!t || !s || v === null) continue;
    legendSet.add(s);
    riverData.push([t, v, s]);
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    color: [...TACTILE_COBALT_PALETTE],
    legend: {
      top: 4,
      textStyle: { color: '#9FB0C7', fontSize: 11 },
      data: Array.from(legendSet),
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'line',
        lineStyle: { color: '#60A5FA', width: 1, type: 'dashed' },
      },
    },
    singleAxis: {
      top: 44,
      bottom: 28,
      left: 24,
      right: 24,
      type: 'time',
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#3B4C6B' } },
      axisLabel: { color: '#9FB0C7', fontSize: 11 },
      splitLine: {
        show: true,
        lineStyle: { type: 'dashed', color: '#1E293B' },
      },
    },
    series: applyUniversalTransition(
      [
        {
          type: 'themeRiver',
          emphasis: {
            itemStyle: {
              shadowBlur: 12,
              shadowColor: 'rgba(0,0,0,0.45)',
            },
          },
          label: {
            show: false,
          },
          data: riverData,
        },
      ],
      overrides,
    ),
  };
}

function buildCandlestickOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const timeCol = requireColumnByRole(dataset, 'time');
  const openCol = dataset.columns.find((c) => c.key === 'open') ?? requireColumnByRole(dataset, 'value');
  const closeCol = dataset.columns.find((c) => c.key === 'close') ?? openCol;
  const lowCol = dataset.columns.find((c) => c.key === 'low') ?? openCol;
  const highCol = dataset.columns.find((c) => c.key === 'high') ?? openCol;

  const dates: string[] = [];
  const ohlc: Array<[number, number, number, number]> = [];

  for (const row of dataset.rows) {
    const d = String(row[timeCol.key] ?? '');
    const o = toFiniteNumber(row[openCol.key]);
    const c = toFiniteNumber(row[closeCol.key]);
    const l = toFiniteNumber(row[lowCol.key]);
    const h = toFiniteNumber(row[highCol.key]);
    if (!d || o === null || c === null || l === null || h === null) continue;
    dates.push(d);
    // ECharts candlestick order: [open, close, lowest, highest]
    ohlc.push([o, c, l, h]);
  }

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    grid: { top: 18, right: 16, bottom: 28, left: 48, containLabel: false },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    xAxis: {
      type: 'category',
      data: dates,
    },
    yAxis: {
      type: 'value',
      scale: true,
      splitNumber: 4,
    },
    series: applyUniversalTransition(
      [
        {
          name: 'OHLC',
          type: 'candlestick',
          data: ohlc,
          itemStyle: {
            color: '#34D399',
            color0: '#FB7185',
            borderColor: '#34D399',
            borderColor0: '#FB7185',
          },
        },
      ],
      overrides,
    ),
  };
}

function buildPopulationPyramidOption(
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const catCol = requireColumnByRole(dataset, 'category');
  const seriesCol = requireColumnByRole(dataset, 'series');
  const valCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valCol.unit ? ` ${valCol.unit}` : '';

  const categories: string[] = [];
  const groups: string[] = [];
  const lookup = new Map<string, number>();

  for (const row of dataset.rows) {
    const cat = String(row[catCol.key] ?? '');
    const grp = String(row[seriesCol.key] ?? '');
    const val = toFiniteNumber(row[valCol.key]);
    if (!cat || !grp || val === null) continue;
    if (!categories.includes(cat)) categories.push(cat);
    if (!groups.includes(grp)) groups.push(grp);
    lookup.set(`${cat}\u001f${grp}`, Math.abs(val));
  }

  const leftGroup = groups[0] ?? 'Group A';
  const rightGroup = groups[1] ?? 'Group B';

  return {
    aria: { enabled: true },
    ...getAnimationConfig(overrides),
    legend: {
      top: 4,
      textStyle: { color: '#9FB0C7', fontSize: 11.5 },
    },
    grid: { top: 34, right: 20, bottom: 24, left: 56, containLabel: false },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: Array<{ seriesName?: string; value?: number; axisValueLabel?: string }>) => {
        if (!Array.isArray(params) || params.length === 0) return '';
        const header = `<b>${params[0].axisValueLabel ?? ''}</b>`;
        const lines = params.map(
          (p) =>
            `${p.seriesName}: <b>${formatNumber(Math.abs(p.value ?? 0))}${unitSuffix}</b>`,
        );
        return [header, ...lines].join('<br/>');
      },
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: (v: number) => `${formatNumber(Math.abs(v))}${unitSuffix}`,
      },
    },
    yAxis: {
      type: 'category',
      data: categories,
      axisTick: { show: false },
    },
    series: applyUniversalTransition(
      [
        {
          name: leftGroup,
          type: 'bar',
          stack: 'pyramid',
          barMaxWidth: 20,
          itemStyle: { color: '#60A5FA', borderRadius: [4, 0, 0, 4] },
          data: categories.map((c) => -(lookup.get(`${c}\u001f${leftGroup}`) ?? 0)),
        },
        {
          name: rightGroup,
          type: 'bar',
          stack: 'pyramid',
          barMaxWidth: 20,
          itemStyle: { color: '#34D399', borderRadius: [0, 4, 4, 0] },
          data: categories.map((c) => lookup.get(`${c}\u001f${rightGroup}`) ?? 0),
        },
      ],
      overrides,
    ),
  };
}

type OptionBuilder = (
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
) => EChartsCoreOption;

const OPTION_BUILDERS: Record<string, OptionBuilder> = {
  'bar-chart': buildBarChartOption,
  'column-chart': buildColumnChartOption,
  'grouped-bar-chart': buildGroupedBarChartOption,
  'bullet-chart': buildBulletChartOption,
  'radar-chart': buildRadarChartOption,
  'ordered-bar-chart': buildOrderedBarChartOption,
  'dot-plot': buildDotPlotOption,
  'line-chart': buildLineChartOption,
  'donut-chart': buildDonutChartOption,
  'pie-chart': buildPieChartOption,
  'area-chart': buildAreaChartOption,
  'stacked-area-chart': buildStackedAreaChartOption,
  'stacked-bar-chart': buildStackedBarChartOption,
  treemap: buildTreemapOption,
  histogram: buildHistogramOption,
  'box-plot': buildBoxPlotOption,
  scatterplot: buildScatterplotOption,
  'bubble-chart': buildBubbleChartOption,
  heatmap: buildHeatmapOption,
  'diverging-bar-chart': buildDivergingBarChartOption,
  'diverging-stacked-bar-chart': buildDivergingStackedBarChartOption,
  'waterfall-chart': buildWaterfallChartOption,
  'funnel-chart': buildFunnelChartOption,
  // Phase 4 specialized charts
  'sankey-diagram': buildSankeyOption,
  'slope-chart': buildSlopeChartOption,
  'bump-chart': buildBumpChartOption,
  'sunburst-chart': buildSunburstOption,
  'gauge-chart': buildGaugeOption,
  streamgraph: buildStreamgraphOption,
  'candlestick-chart': buildCandlestickOption,
  'population-pyramid': buildPopulationPyramidOption,
};

export function buildChartOption(
  chartId: string,
  dataset: TabularDataset,
  overrides?: ChartBuildOverrides,
): EChartsCoreOption {
  const builder = Object.hasOwn(OPTION_BUILDERS, chartId)
    ? OPTION_BUILDERS[chartId]
    : undefined;
  if (!builder) {
    throw new Error(
      `No ECharts option builder registered for chart "${chartId}".`,
    );
  }
  return builder(dataset, overrides);
}

export function buildComparisonOption(
  scenario: ComparisonScenario,
  variant: 'bad' | 'good',
  options?: { reducedMotion?: boolean },
): EChartsCoreOption {
  const spec = scenario[variant];
  const dataset = spec.transform
    ? transformTabularDataset(scenario.dataset, spec.transform)
    : scenario.dataset;

  return buildChartOption(spec.chartId, dataset, {
    ...spec.overrides,
    universalTransition: {
      enabled: true,
      seriesGroupId: scenario.id,
    },
    reducedMotion: options?.reducedMotion,
  });
}
