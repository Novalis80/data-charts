import { describe, expect, it } from 'vitest';
import {
  BAR_CHART_DATASET,
  DONUT_CHART_DATASET,
  LINE_CHART_DATASET,
} from '../../data/sampleDatasets';
import type { TabularDataset } from '../../domain/dataset';
import { buildChartOption } from '../optionBuilders';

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
});
