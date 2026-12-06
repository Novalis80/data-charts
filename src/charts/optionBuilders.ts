import type { EChartsCoreOption } from 'echarts/core';
import {
  getColumnByRole,
  requireColumnByRole,
  type TabularDataset,
} from '../domain/dataset';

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

function buildBarChartOption(dataset: TabularDataset): EChartsCoreOption {
  const categoryCol = requireColumnByRole(dataset, 'category');
  const valueCol = requireColumnByRole(dataset, 'value');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

  const categories = dataset.rows.map((row) => String(row[categoryCol.key] ?? ''));
  const values = dataset.rows.map((row) => toNumber(row[valueCol.key]));
  const hasNegative = values.some((val) => val < 0);

  return {
    aria: { enabled: true },
    animationDuration: 360,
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
    xAxis: {
      type: 'value',
      ...(hasNegative ? {} : { min: 0 }),
      splitNumber: 4,
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: categories,
    },
    series: [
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
  };
}

function buildLineChartOption(dataset: TabularDataset): EChartsCoreOption {
  const timeCol = requireColumnByRole(dataset, 'time');
  const valueCol = requireColumnByRole(dataset, 'value');
  const seriesCol = getColumnByRole(dataset, 'series');
  const unitSuffix = valueCol.unit ? ` ${valueCol.unit}` : '';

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

    series = seriesNames.map((name) => {
      const pointMap = bySeries.get(name)!;
      return {
        name,
        type: 'line',
        smooth: false,
        showSymbol: true,
        symbolSize: 6,
        lineStyle: { width: 2.5 },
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
    animationDuration: 360,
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
    yAxis: {
      type: 'value',
      scale: true,
      splitNumber: 4,
    },
    series,
  };
}

function buildDonutChartOption(dataset: TabularDataset): EChartsCoreOption {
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
    animationDuration: 360,
    tooltip: {
      trigger: 'item',
      formatter: tooltipFormatter,
    },
    legend: {
      orient: 'vertical',
      right: 6,
      top: 'middle',
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 10,
    },
    series: [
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
  };
}

export function buildChartOption(
  chartId: string,
  dataset: TabularDataset,
): EChartsCoreOption {
  switch (chartId) {
    case 'bar-chart':
      return buildBarChartOption(dataset);
    case 'line-chart':
      return buildLineChartOption(dataset);
    case 'donut-chart':
      return buildDonutChartOption(dataset);
    default:
      throw new Error(
        `No ECharts option builder registered for chart "${chartId}".`,
      );
  }
}
