import { describe, expect, it } from 'vitest';
import { getComparisonScenario } from '../../data/comparisonScenarios';
import {
  AREA_CHART_DATASET,
  BAR_CHART_DATASET,
  BOX_PLOT_DATASET,
  BUBBLE_CHART_DATASET,
  BULLET_CHART_DATASET,
  DONUT_CHART_DATASET,
  getSampleDatasetForChart,
  hasInteractiveChart,
  HEATMAP_DATASET,
  HISTOGRAM_DATASET,
  LINE_CHART_DATASET,
  SCATTERPLOT_DATASET,
  STACKED_BAR_CHART_DATASET,
  TREEMAP_DATASET,
  WATERFALL_CHART_DATASET,
} from '../../data/sampleDatasets';
import type { TabularDataset } from '../../domain/dataset';
import {
  getAvailableCharts,
  getPhase1CoreCharts,
} from '../../domain/knowledgeBase';
import { buildChartOption, buildComparisonOption } from '../optionBuilders';
import { tactileCobaltTheme } from '../tactileCobaltTheme';

describe('ECharts Option Builders (TabularDataset -> EChartsCoreOption)', () => {
  it('builds a horizontal bar chart option from BAR_CHART_DATASET', () => {
    const option = buildChartOption('bar-chart', BAR_CHART_DATASET) as Record<
      string,
      unknown
    >;

    expect(option.aria).toEqual({ enabled: true });
    expect((option.yAxis as { type: string; data: string[] }).type).toBe(
      'category',
    );
    expect((option.yAxis as { data: string[] }).data).toHaveLength(
      BAR_CHART_DATASET.rows.length,
    );
    expect((option.xAxis as { type: string; min: number }).min).toBe(0);

    const series = option.series as Array<{ type: string; data: number[] }>;
    expect(series).toHaveLength(1);
    expect(series[0].type).toBe('bar');
    expect(series[0].data).toHaveLength(BAR_CHART_DATASET.rows.length);
  });

  it('builds a multi-series line chart option from LINE_CHART_DATASET', () => {
    const option = buildChartOption('line-chart', LINE_CHART_DATASET) as Record<
      string,
      unknown
    >;

    expect(option.aria).toEqual({ enabled: true });
    expect(option.legend).toBeDefined();

    const xAxis = option.xAxis as { data: string[] };
    expect(xAxis.data).toEqual([
      'W01',
      'W02',
      'W03',
      'W04',
      'W05',
      'W06',
      'W07',
      'W08',
    ]);

    const series = option.series as Array<{
      name: string;
      type: string;
      data: number[];
    }>;
    expect(series).toHaveLength(2);
    expect(series.map((s) => s.name)).toEqual(['Web App', 'Mobile']);
    expect(series[0].type).toBe('line');
    expect(series[0].data).toHaveLength(8);
  });

  it('builds a single-series line chart when no series column is present', () => {
    const singleSeriesDataset: TabularDataset = {
      id: 'single-series-line',
      title: 'Daily sign-ups',
      description: 'Single metric over time.',
      columns: [
        { key: 'day', label: 'Day', role: 'time', type: 'date' },
        { key: 'count', label: 'Sign-ups', role: 'value', type: 'number' },
      ],
      rows: [
        { day: 'Mon', count: 12 },
        { day: 'Tue', count: 18 },
      ],
    };

    const option = buildChartOption(
      'line-chart',
      singleSeriesDataset,
    ) as Record<string, unknown>;
    const series = option.series as Array<{ type: string; data: number[] }>;
    expect(series).toHaveLength(1);
    expect(series[0].data).toEqual([12, 18]);
    expect(option.legend).toBeUndefined();
  });

  it('builds a donut chart option from DONUT_CHART_DATASET', () => {
    const option = buildChartOption(
      'donut-chart',
      DONUT_CHART_DATASET,
    ) as Record<string, unknown>;

    expect(option.aria).toEqual({ enabled: true });
    const series = option.series as Array<{
      type: string;
      radius: [string, string];
      data: Array<{ name: string; value: number }>;
    }>;

    expect(series).toHaveLength(1);
    expect(series[0].type).toBe('pie');
    expect(series[0].radius).toEqual(['54%', '78%']);
    expect(series[0].data).toHaveLength(4);
    expect(series[0].data[0]).toEqual({ name: 'Organic Search', value: 46 });
    expect((option.tooltip as { formatter: string }).formatter).toBe(
      '{b}: <b>{c}%</b>',
    );
  });

  it('omits xAxis.min when bar dataset includes negative values and formats non-% donut tooltips with ({d}%)', () => {
    const negativeBarDataset: TabularDataset = {
      id: 'negative-bar',
      title: 'Net variance',
      description: 'Includes positive and negative values.',
      columns: [
        { key: 'team', label: 'Team', role: 'category', type: 'string' },
        { key: 'delta', label: 'Delta', role: 'value', type: 'number' },
      ],
      rows: [
        { team: 'Core', delta: 24 },
        { team: 'Legacy', delta: -12 },
      ],
    };

    const barOption = buildChartOption('bar-chart', negativeBarDataset) as Record<
      string,
      unknown
    >;
    expect(
      (barOption.xAxis as { min?: number }).min,
    ).toBeUndefined();

    const countDonutDataset: TabularDataset = {
      id: 'count-donut',
      title: 'Seats by plan',
      description: 'Non-percentage counts.',
      columns: [
        { key: 'plan', label: 'Plan', role: 'category', type: 'string' },
        {
          key: 'seats',
          label: 'Seats',
          role: 'value',
          type: 'number',
          unit: 'seats',
        },
      ],
      rows: [
        { plan: 'Pro', seats: 60 },
        { plan: 'Free', seats: 40 },
      ],
    };

    const donutOption = buildChartOption(
      'donut-chart',
      countDonutDataset,
    ) as Record<string, unknown>;
    expect((donutOption.tooltip as { formatter: string }).formatter).toBe(
      '{b}: <b>{c} seats</b> ({d}%)',
    );
  });

  it('SC-09: throws a descriptive error when a required column role is missing', () => {
    const missingCategory: TabularDataset = {
      id: 'malformed-bar',
      title: 'Missing category',
      description: 'Only value column present.',
      columns: [
        { key: 'tickets', label: 'Tickets', role: 'value', type: 'number' },
      ],
      rows: [{ tickets: 10 }],
    };

    expect(() => buildChartOption('bar-chart', missingCategory)).toThrow(
      /missing required column role "category"/i,
    );

    const missingTime: TabularDataset = {
      id: 'malformed-line',
      title: 'Missing time',
      description: 'Has category instead of time.',
      columns: [
        { key: 'cat', label: 'Category', role: 'category', type: 'string' },
        { key: 'val', label: 'Value', role: 'value', type: 'number' },
      ],
      rows: [{ cat: 'A', val: 5 }],
    };

    expect(() => buildChartOption('line-chart', missingTime)).toThrow(
      /missing required column role "time"/i,
    );

    expect(() =>
      buildChartOption('unknown-chart', BAR_CHART_DATASET),
    ).toThrow(/unknown-chart/i);
  });

  it('S2-05: bins raw numeric rows for histogram and handles uniform min===max without NaN', () => {
    const option = buildChartOption(
      'histogram',
      HISTOGRAM_DATASET,
    ) as Record<string, unknown>;

    expect(option.aria).toEqual({ enabled: true });
    const xAxis = option.xAxis as { type: string; data: string[] };
    const series = option.series as Array<{ type: string; data: number[] }>;
    expect(xAxis.type).toBe('category');
    expect(xAxis.data.length).toBeGreaterThanOrEqual(4);
    expect(xAxis.data[0]).toContain('–');
    expect(series).toHaveLength(1);
    expect(series[0].type).toBe('bar');
    const totalCount = series[0].data.reduce((sum, n) => sum + n, 0);
    expect(totalCount).toBe(HISTOGRAM_DATASET.rows.length);

    // Edge case: uniform values (min === max)
    const uniformDataset: TabularDataset = {
      id: 'uniform-histogram',
      title: 'Uniform values',
      description: 'All values equal.',
      columns: [{ key: 'v', label: 'Value', role: 'value', type: 'number' }],
      rows: [{ v: 42 }, { v: 42 }, { v: 42 }],
    };

    const uniformOpt = buildChartOption(
      'histogram',
      uniformDataset,
    ) as Record<string, unknown>;
    const uniformX = uniformOpt.xAxis as { data: string[] };
    const uniformSeries = uniformOpt.series as Array<{ data: number[] }>;
    expect(uniformX.data).toEqual(['42']);
    expect(uniformSeries[0].data).toEqual([3]);
    expect(Number.isNaN(uniformSeries[0].data[0])).toBe(false);
  });

  it('S2-06: computes Tukey quartiles and outlier scatter points for box-plot and handles single/empty groups', () => {
    const option = buildChartOption(
      'box-plot',
      BOX_PLOT_DATASET,
    ) as Record<string, unknown>;

    expect(option.aria).toEqual({ enabled: true });
    const xAxis = option.xAxis as { data: string[] };
    expect(xAxis.data).toEqual(['Search', 'Checkout', 'Dashboard', 'Reports']);

    const series = option.series as Array<{
      type: string;
      data: Array<number[]>;
    }>;
    expect(series).toHaveLength(2);
    expect(series[0].type).toBe('boxplot');
    expect(series[0].data).toHaveLength(4);
    for (const fiveNum of series[0].data) {
      expect(fiveNum).toHaveLength(5);
      expect(fiveNum.every((n) => Number.isFinite(n))).toBe(true);
      expect(fiveNum[0]).toBeLessThanOrEqual(fiveNum[1]);
      expect(fiveNum[1]).toBeLessThanOrEqual(fiveNum[2]);
      expect(fiveNum[2]).toBeLessThanOrEqual(fiveNum[3]);
      expect(fiveNum[3]).toBeLessThanOrEqual(fiveNum[4]);
    }

    // Companion outlier scatter series detects Checkout (245), Dashboard (295), Reports (110)
    expect(series[1].type).toBe('scatter');
    expect(series[1].data).toEqual([
      [1, 245],
      [2, 295],
      [3, 110],
    ]);

    // Edge case: single-point group and empty (null-only) group
    const edgeDataset: TabularDataset = {
      id: 'edge-boxplot',
      title: 'Edge groups',
      description: 'Single point and empty group.',
      columns: [
        { key: 'grp', label: 'Group', role: 'category', type: 'string' },
        { key: 'val', label: 'Val', role: 'value', type: 'number' },
      ],
      rows: [
        { grp: 'Solo', val: 50 },
        { grp: 'Empty', val: null },
      ],
    };

    const edgeOpt = buildChartOption('box-plot', edgeDataset) as Record<
      string,
      unknown
    >;
    expect((edgeOpt.xAxis as { data: string[] }).data).toEqual(['Solo']);
    const edgeSeries = edgeOpt.series as Array<{ data: number[][] }>;
    expect(edgeSeries[0].data).toEqual([[50, 50, 50, 50, 50]]);
    expect(edgeSeries[1].data).toEqual([]);
  });

  it('S2-07: builds valid options for area, stacked-bar, treemap, scatterplot, and heatmap and throws on missing roles', () => {
    const areaOpt = buildChartOption(
      'area-chart',
      AREA_CHART_DATASET,
    ) as Record<string, unknown>;
    expect(areaOpt.aria).toEqual({ enabled: true });
    const areaSeries = areaOpt.series as Array<{
      type: string;
      areaStyle?: unknown;
    }>;
    expect(areaSeries[0].type).toBe('line');
    expect(areaSeries[0].areaStyle).toBeDefined();

    const stackedOpt = buildChartOption(
      'stacked-bar-chart',
      STACKED_BAR_CHART_DATASET,
    ) as Record<string, unknown>;
    expect(stackedOpt.aria).toEqual({ enabled: true });
    const stackedSeries = stackedOpt.series as Array<{
      type: string;
      stack?: string;
    }>;
    expect(stackedSeries).toHaveLength(3);
    expect(stackedSeries.every((s) => s.type === 'bar' && s.stack === 'total')).toBe(
      true,
    );

    const treemapOpt = buildChartOption(
      'treemap',
      TREEMAP_DATASET,
    ) as Record<string, unknown>;
    expect(treemapOpt.aria).toEqual({ enabled: true });
    const treemapSeries = treemapOpt.series as Array<{
      type: string;
      data: Array<{ name: string; children?: unknown[] }>;
    }>;
    expect(treemapSeries[0].type).toBe('treemap');
    expect(treemapSeries[0].data).toHaveLength(4);
    expect(treemapSeries[0].data[0].children?.length).toBeGreaterThan(0);

    const scatterOpt = buildChartOption(
      'scatterplot',
      SCATTERPLOT_DATASET,
    ) as Record<string, unknown>;
    expect(scatterOpt.aria).toEqual({ enabled: true });
    const scatterSeries = scatterOpt.series as Array<{
      type: string;
      data: number[][];
    }>;
    expect(scatterSeries).toHaveLength(3);
    expect(scatterSeries.every((s) => s.type === 'scatter')).toBe(true);

    const heatmapOpt = buildChartOption(
      'heatmap',
      HEATMAP_DATASET,
    ) as Record<string, unknown>;
    expect(heatmapOpt.aria).toEqual({ enabled: true });
    expect(heatmapOpt.visualMap).toBeDefined();
    const heatmapSeries = heatmapOpt.series as Array<{
      type: string;
      data: number[][];
    }>;
    expect(heatmapSeries[0].type).toBe('heatmap');
    expect(heatmapSeries[0].data).toHaveLength(HEATMAP_DATASET.rows.length);

    // Missing required column role throws descriptive error naming the role
    expect(() =>
      buildChartOption('scatterplot', BAR_CHART_DATASET),
    ).toThrow(/missing required column role "numeric-x"/i);
    expect(() =>
      buildChartOption('heatmap', BAR_CHART_DATASET),
    ).toThrow(/missing required column role "category-x"/i);
    expect(() =>
      buildChartOption('stacked-bar-chart', BAR_CHART_DATASET),
    ).toThrow(/missing required column role "series"/i);
  });

  it('S2-08: marks all 10 Phase 1 core charts interactive and Phase 2+ / unknown charts non-interactive', () => {
    const coreCharts = getPhase1CoreCharts();
    expect(coreCharts).toHaveLength(10);

    for (const chart of coreCharts) {
      expect(hasInteractiveChart(chart.id)).toBe(true);
      const dataset = getSampleDatasetForChart(chart.id);
      expect(dataset).toBeDefined();
      const option = buildChartOption(chart.id, dataset!) as Record<
        string,
        unknown
      >;
      expect(option.aria).toEqual({ enabled: true });
    }

    expect(hasInteractiveChart('column-chart')).toBe(true);
    expect(hasInteractiveChart('dot-plot')).toBe(true);
    expect(hasInteractiveChart('sankey-diagram')).toBe(true);
    expect(hasInteractiveChart('violin-plot')).toBe(false);
    expect(hasInteractiveChart('non-existent-chart')).toBe(false);
    expect(hasInteractiveChart('toString')).toBe(false);
    expect(getSampleDatasetForChart('toString')).toBeUndefined();
    expect(() =>
      buildChartOption('toString', BAR_CHART_DATASET),
    ).toThrow(/toString/i);
  });

  it('skips null cell values in sparse heatmaps without skewing visualMap.min to 0', () => {
    const sparseHeatmap: TabularDataset = {
      id: 'sparse-heatmap',
      title: 'Sparse matrix',
      description: 'Contains null cell.',
      columns: [
        { key: 'x', label: 'X', role: 'category-x', type: 'string' },
        { key: 'y', label: 'Y', role: 'category-y', type: 'string' },
        { key: 'v', label: 'V', role: 'value', type: 'number' },
      ],
      rows: [
        { x: 'A', y: 'R1', v: 20 },
        { x: 'B', y: 'R1', v: null },
        { x: 'A', y: 'R2', v: 40 },
      ],
    };

    const opt = buildChartOption('heatmap', sparseHeatmap) as Record<
      string,
      unknown
    >;
    const visualMap = opt.visualMap as { min: number; max: number };
    const series = opt.series as Array<{ data: number[][] }>;

    expect(visualMap.min).toBe(20);
    expect(visualMap.max).toBe(40);
    expect(series[0].data).toEqual([
      [0, 0, 20],
      [0, 1, 40],
    ]);
  });

  it('P2-04: ignores logScale: true when dataset contains zero or negative values, and applies log axis when positive', () => {
    const positiveBar = buildChartOption('bar-chart', BAR_CHART_DATASET, {
      logScale: true,
    }) as Record<string, unknown>;
    expect((positiveBar.xAxis as { type: string; min?: number }).type).toBe(
      'log',
    );
    expect(
      (positiveBar.xAxis as { type: string; min?: number }).min,
    ).toBeUndefined();

    const zeroBarDataset: TabularDataset = {
      id: 'zero-bar',
      title: 'Contains zero',
      description: 'Unsafe for log axis.',
      columns: [
        { key: 'cat', label: 'Category', role: 'category', type: 'string' },
        { key: 'val', label: 'Value', role: 'value', type: 'number' },
      ],
      rows: [
        { cat: 'A', val: 10 },
        { cat: 'B', val: 0 },
      ],
    };

    const guardedBar = buildChartOption('bar-chart', zeroBarDataset, {
      logScale: true,
    }) as Record<string, unknown>;
    expect((guardedBar.xAxis as { type: string }).type).toBe('value');

    const positiveScatter = buildChartOption(
      'scatterplot',
      SCATTERPLOT_DATASET,
      { logScale: true },
    ) as Record<string, unknown>;
    expect((positiveScatter.yAxis as { type: string }).type).toBe('log');
  });

  it('P2-05: provides valid Bad vs. Good scenarios for all 10 Phase 1 core charts and guards prototype keys', () => {
    const coreCharts = getPhase1CoreCharts();
    expect(coreCharts).toHaveLength(10);

    for (const chart of coreCharts) {
      const scenario = getComparisonScenario(chart.id);
      expect(scenario).toBeDefined();
      expect(scenario!.dataset.rows.length).toBeGreaterThan(0);
      expect(scenario!.bad.label.length).toBeGreaterThan(0);
      expect(scenario!.bad.explanation.length).toBeGreaterThan(0);
      expect(scenario!.good.label.length).toBeGreaterThan(0);
      expect(scenario!.good.explanation.length).toBeGreaterThan(0);

      const badOpt = buildComparisonOption(scenario!, 'bad') as Record<
        string,
        unknown
      >;
      const goodOpt = buildComparisonOption(scenario!, 'good') as Record<
        string,
        unknown
      >;
      expect(badOpt.aria).toEqual({ enabled: true });
      expect(goodOpt.aria).toEqual({ enabled: true });
    }

    expect(getComparisonScenario('toString')).toBeUndefined();
    expect(getComparisonScenario('unknown-chart')).toBeUndefined();
  });

  it('P2-06: configures universalTransition morphing on donut -> bar and honors reducedMotion', () => {
    const donutScenario = getComparisonScenario('donut-chart')!;
    const badOpt = buildComparisonOption(donutScenario, 'bad') as Record<
      string,
      unknown
    >;
    const goodOpt = buildComparisonOption(donutScenario, 'good') as Record<
      string,
      unknown
    >;

    const badSeries = badOpt.series as Array<{
      type: string;
      seriesGroupId?: string;
      universalTransition?: { enabled: boolean };
      data: unknown[];
    }>;
    const goodSeries = goodOpt.series as Array<{
      type: string;
      seriesGroupId?: string;
      universalTransition?: { enabled: boolean };
      data: unknown[];
    }>;

    expect(badOpt.aria).toEqual({ enabled: true });
    expect(goodOpt.aria).toEqual({ enabled: true });
    expect(badSeries[0].type).toBe('pie');
    expect(badSeries[0].data).toHaveLength(10);
    expect(goodSeries[0].type).toBe('bar');
    expect(goodSeries[0].data).toHaveLength(10);
    expect(badSeries[0].universalTransition?.enabled).toBe(true);
    expect(goodSeries[0].universalTransition?.enabled).toBe(true);
    expect(badSeries[0].seriesGroupId).toBe(donutScenario.id);
    expect(goodSeries[0].seriesGroupId).toBe(donutScenario.id);

    const reducedOpt = buildComparisonOption(donutScenario, 'good', {
      reducedMotion: true,
    }) as Record<string, unknown>;
    expect(reducedOpt.animationDuration).toBe(0);
    expect(reducedOpt.animationDurationUpdate).toBe(0);
  });

  it('P2-07: builds truncated vs. zero-baseline bar comparison without mutating scenario dataset', () => {
    const barScenario = getComparisonScenario('bar-chart')!;
    const originalSnapshot = JSON.stringify(barScenario.dataset);

    const badOpt = buildComparisonOption(barScenario, 'bad') as Record<
      string,
      unknown
    >;
    const goodOpt = buildComparisonOption(barScenario, 'good') as Record<
      string,
      unknown
    >;

    expect((badOpt.xAxis as { min: number }).min).toBeGreaterThan(0);
    expect((goodOpt.xAxis as { min: number }).min).toBe(0);
    expect(JSON.stringify(barScenario.dataset)).toBe(originalSnapshot);
  });

  it('P2-08: builds uncapped vs. capped visualMap scale for heatmap spike comparison', () => {
    const heatmapScenario = getComparisonScenario('heatmap')!;
    const badOpt = buildComparisonOption(heatmapScenario, 'bad') as Record<
      string,
      unknown
    >;
    const goodOpt = buildComparisonOption(heatmapScenario, 'good') as Record<
      string,
      unknown
    >;

    const badMap = badOpt.visualMap as { max: number };
    const goodMap = goodOpt.visualMap as { max: number };

    expect(badMap.max).toBe(240);
    expect(goodMap.max).toBeLessThan(badMap.max);
    expect(goodMap.max).toBe(55);
  });

  it('preserves input order in treemap (sort: null), preserves null bar values on log axis, and styles logAxis in theme', () => {
    const treemapOpt = buildChartOption('treemap', TREEMAP_DATASET) as Record<
      string,
      unknown
    >;
    const treemapSeries = treemapOpt.series as Array<{ sort?: unknown }>;
    expect(treemapSeries[0].sort).toBeNull();

    const nullableBarDataset: TabularDataset = {
      id: 'nullable-log-bar',
      title: 'Nullable positive bar',
      description: 'Contains null alongside positive values.',
      columns: [
        { key: 'cat', label: 'Category', role: 'category', type: 'string' },
        { key: 'val', label: 'Value', role: 'value', type: 'number' },
      ],
      rows: [
        { cat: 'A', val: 10 },
        { cat: 'B', val: null },
        { cat: 'C', val: 100 },
      ],
    };

    const logBarOpt = buildChartOption('bar-chart', nullableBarDataset, {
      logScale: true,
    }) as Record<string, unknown>;
    expect((logBarOpt.xAxis as { type: string }).type).toBe('log');
    const barSeries = logBarOpt.series as Array<{
      data: Array<number | null>;
    }>;
    expect(barSeries[0].data).toEqual([10, null, 100]);

    expect(tactileCobaltTheme.logAxis).toBeDefined();
    expect(tactileCobaltTheme.logAxis).toEqual(tactileCobaltTheme.valueAxis);
  });

  it('E2-04: marks all 31 available charts interactive with valid sample datasets and option builders', () => {
    const availableCharts = getAvailableCharts();
    expect(availableCharts).toHaveLength(31);

    for (const chart of availableCharts) {
      expect(hasInteractiveChart(chart.id)).toBe(true);
      const dataset = getSampleDatasetForChart(chart.id);
      expect(dataset).toBeDefined();
      expect(dataset!.rows.length).toBeGreaterThan(0);

      const option = buildChartOption(chart.id, dataset!) as Record<
        string,
        unknown
      >;
      expect(option.aria).toEqual({ enabled: true });
      expect(Array.isArray(option.series)).toBe(true);
    }

    // Prototype keys and missing required roles are safely rejected
    expect(hasInteractiveChart('constructor')).toBe(false);
    expect(getSampleDatasetForChart('constructor')).toBeUndefined();
    expect(() =>
      buildChartOption('bubble-chart', SCATTERPLOT_DATASET),
    ).toThrow(/missing required column role "size"/i);
    expect(() =>
      buildChartOption('bullet-chart', BAR_CHART_DATASET),
    ).toThrow(/missing required column role "target"/i);
    expect(() =>
      buildChartOption('radar-chart', BAR_CHART_DATASET),
    ).toThrow(/missing required column role "series"/i);
  });

  it('E2-05: scales bubble-chart diameter proportionally to sqrt(size) and handles size <= 0 safely', () => {
    const opt = buildChartOption(
      'bubble-chart',
      BUBBLE_CHART_DATASET,
    ) as Record<string, unknown>;
    expect(opt.aria).toEqual({ enabled: true });

    const series = opt.series as Array<{
      type: string;
      symbolSize: (val: unknown) => number;
    }>;
    expect(series.length).toBeGreaterThanOrEqual(1);
    expect(series[0].type).toBe('scatter');
    expect(typeof series[0].symbolSize).toBe('function');

    const fn = series[0].symbolSize;
    const minPx = fn([0, 0, 68, 'min']);
    const midPx = fn([0, 0, 195, 'mid']);
    const maxPx = fn([0, 0, 420, 'max']);
    expect(minPx).toBeCloseTo(10, 5);
    expect(maxPx).toBeCloseTo(40, 5);
    expect(midPx).toBeGreaterThan(minPx);
    expect(midPx).toBeLessThan(maxPx);

    // Zero, negative, and NaN sizes clamp cleanly to minPx without NaN
    expect(fn([0, 0, 0, 'zero'])).toBe(10);
    expect(fn([0, 0, -50, 'neg'])).toBe(10);
    expect(Number.isNaN(fn([0, 0, Number.NaN, 'nan']))).toBe(false);
    expect(fn([0, 0, Number.NaN, 'nan'])).toBe(10);
  });

  it('E2-06: computes waterfall assist offsets and colors for gains, drops, and anchor bar accurately', () => {
    const opt = buildChartOption(
      'waterfall-chart',
      WATERFALL_CHART_DATASET,
    ) as Record<string, unknown>;
    expect(opt.aria).toEqual({ enabled: true });

    const series = opt.series as Array<{
      name: string;
      type: string;
      stack?: string;
      data: Array<number | { value: number; itemStyle: { color: string } }>;
    }>;
    expect(series).toHaveLength(2);
    expect(series[0].name).toBe('Assist');
    expect(series[0].stack).toBe('waterfall');
    expect(series[1].stack).toBe('waterfall');

    // WATERFALL_CHART_DATASET deltas: [240, +68, +34, -18, -26, +14]
    // Running totals:                  240, 308, 342, 324, 298, 312
    // Assist offsets:                    0, 240, 308, 324, 298, 298
    expect(series[0].data).toEqual([0, 240, 308, 324, 298, 298]);

    const barData = series[1].data as Array<{
      value: number;
      itemStyle: { color: string };
    }>;
    expect(barData.map((d) => d.value)).toEqual([240, 68, 34, 18, 26, 14]);
    expect(barData[0].itemStyle.color).toBe('#60A5FA'); // anchor cobalt
    expect(barData[1].itemStyle.color).toBe('#34D399'); // gain emerald
    expect(barData[3].itemStyle.color).toBe('#FB7185'); // drop rose
    expect(barData.every((d) => Number.isFinite(d.value))).toBe(true);

    // Negative cumulative waterfall steps stack downward from negative assist offsets
    const negativeCumulativeDataset: TabularDataset = {
      id: 'waterfall-below-zero',
      title: 'Below-zero running balance',
      description: 'Steps that stay below zero and partially recover.',
      columns: [
        { key: 'step', label: 'Step', role: 'category', type: 'string' },
        { key: 'delta', label: 'Delta', role: 'value', type: 'number' },
      ],
      rows: [
        { step: 'Opening Deficit', delta: -20 },
        { step: 'Further Drop', delta: -30 },
        { step: 'Partial Recovery', delta: 15 },
      ],
    };

    const negOpt = buildChartOption(
      'waterfall-chart',
      negativeCumulativeDataset,
    ) as Record<string, unknown>;
    const negSeries = negOpt.series as Array<{
      name: string;
      data: Array<number | { value: number; itemStyle: { color: string } }>;
    }>;
    // Running totals: 0 -> -20 -> -50 -> -35
    // Below-zero segments: [0, -20] (assist 0, bar -20), [-20, -50] (assist -20, bar -30), [-50, -35] (assist -35, bar -15)
    expect(negSeries[0].data).toEqual([0, -20, -35]);
    const negBars = negSeries[1].data as Array<{ value: number }>;
    expect(negBars.map((d) => d.value)).toEqual([-20, -30, -15]);
  });

  it('E2-07: builds bullet-chart horizontal actual bars plus target marker scatter series and rejects missing target', () => {
    const opt = buildChartOption(
      'bullet-chart',
      BULLET_CHART_DATASET,
    ) as Record<string, unknown>;
    expect(opt.aria).toEqual({ enabled: true });

    const series = opt.series as Array<{
      name: string;
      type: string;
      showBackground?: boolean;
      data: unknown[];
    }>;
    expect(series).toHaveLength(2);
    const actualBar = series.find((s) => s.type === 'bar' && s.name === 'Actual');
    const targetScatter = series.find((s) => s.type === 'scatter');
    expect(actualBar).toBeDefined();
    expect(actualBar!.showBackground).toBe(true);
    expect(targetScatter).toBeDefined();
    expect(actualBar!.data).toEqual([86, 74, 94, 91, 68]);
    expect(targetScatter!.data).toEqual([
      [80, 0],
      [78, 1],
      [90, 2],
      [95, 3],
      [72, 4],
    ]);

    expect(() =>
      buildChartOption('bullet-chart', BAR_CHART_DATASET),
    ).toThrow(/missing required column role "target"/i);
  });

  it('E2-08: provides valid single-dataset Bad vs. Good scenarios for all 31 available charts with universalTransition and reducedMotion', () => {
    const availableCharts = getAvailableCharts();
    expect(availableCharts).toHaveLength(31);

    for (const chart of availableCharts) {
      const scenario = getComparisonScenario(chart.id);
      expect(scenario).toBeDefined();
      expect(scenario!.dataset.rows.length).toBeGreaterThan(0);

      const badOpt = buildComparisonOption(scenario!, 'bad') as Record<
        string,
        unknown
      >;
      const goodOpt = buildComparisonOption(scenario!, 'good') as Record<
        string,
        unknown
      >;
      expect(badOpt.aria).toEqual({ enabled: true });
      expect(goodOpt.aria).toEqual({ enabled: true });

      const badSeries = badOpt.series as Array<{
        type?: string;
        universalTransition?: { enabled: boolean };
      }>;
      const goodSeries = goodOpt.series as Array<{
        type?: string;
        universalTransition?: { enabled: boolean };
      }>;
      expect(
        badSeries.every(
          (s) =>
            s.type === 'gauge' || s.universalTransition?.enabled === true,
        ),
      ).toBe(true);
      expect(
        goodSeries.every(
          (s) =>
            s.type === 'gauge' || s.universalTransition?.enabled === true,
        ),
      ).toBe(true);

      const reducedOpt = buildComparisonOption(scenario!, 'good', {
        reducedMotion: true,
      }) as Record<string, unknown>;
      expect(reducedOpt.animationDuration).toBe(0);
      expect(reducedOpt.animationDurationUpdate).toBe(0);
    }
  });
});
