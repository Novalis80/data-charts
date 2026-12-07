import { describe, expect, it } from 'vitest';
import {
  BAR_CHART_DATASET,
  HISTOGRAM_DATASET,
  SCATTERPLOT_DATASET,
  STACKED_BAR_CHART_DATASET,
  TREEMAP_DATASET,
} from '../../data/sampleDatasets';
import type { TabularDataset } from '../dataset';
import {
  canUseLogScale,
  getSupportedPreviewControls,
  transformTabularDataset,
} from '../datasetTransforms';

describe('Dataset Transforms (browser-free domain logic)', () => {
  it('P2-01: sorts rows ascending/descending by value without mutating the input dataset', () => {
    const originalOrder = BAR_CHART_DATASET.rows.map((r) => r.topic);

    const asc = transformTabularDataset(BAR_CHART_DATASET, {
      sortOrder: 'asc',
      topN: null,
    });
    expect(asc).not.toBe(BAR_CHART_DATASET);
    expect(asc.rows.map((r) => r.tickets)).toEqual([38, 61, 89, 118, 142, 184]);
    expect(BAR_CHART_DATASET.rows.map((r) => r.topic)).toEqual(originalOrder);

    const desc = transformTabularDataset(BAR_CHART_DATASET, {
      sortOrder: 'desc',
      topN: null,
    });
    expect(desc.rows.map((r) => r.tickets)).toEqual([184, 142, 118, 89, 61, 38]);

    const none = transformTabularDataset(BAR_CHART_DATASET, {
      sortOrder: 'none',
      topN: null,
    });
    expect(none.rows.map((r) => r.topic)).toEqual(originalOrder);
  });

  it('P2-02: keeps top N categories and aggregates remaining rows into one "Other" row', () => {
    const datasetWith10Rows: TabularDataset = {
      id: 'ten-categories',
      title: 'Ten categories',
      description: 'Test dataset for Top-N grouping.',
      columns: [
        { key: 'cat', label: 'Category', role: 'category', type: 'string' },
        { key: 'val', label: 'Value', role: 'value', type: 'number' },
      ],
      rows: [
        { cat: 'C1', val: 25 },
        { cat: 'C2', val: 10 },
        { cat: 'C3', val: 40 },
        { cat: 'C4', val: 5 },
        { cat: 'C5', val: 30 },
        { cat: 'C6', val: 8 },
        { cat: 'C7', val: 20 },
        { cat: 'C8', val: 4 },
        { cat: 'C9', val: 3 },
        { cat: 'C10', val: 2 },
      ],
    };

    const grouped = transformTabularDataset(datasetWith10Rows, {
      sortOrder: 'none',
      topN: 4,
    });

    // Top 4 by value are C3(40), C5(30), C1(25), C7(20); remaining 6 sum to 10+5+8+4+3+2 = 32
    expect(grouped.rows).toHaveLength(5);
    expect(grouped.rows.slice(0, 4).map((r) => r.cat)).toEqual([
      'C1',
      'C3',
      'C5',
      'C7',
    ]);
    expect(grouped.rows[4]).toEqual({ cat: 'Other', val: 32 });

    // Sorted ascending keeps "Other" pinned at the end
    const groupedAsc = transformTabularDataset(datasetWith10Rows, {
      sortOrder: 'asc',
      topN: 4,
    });
    expect(groupedAsc.rows.map((r) => r.cat)).toEqual([
      'C7',
      'C1',
      'C5',
      'C3',
      'Other',
    ]);
    expect(groupedAsc.rows[4]).toEqual({ cat: 'Other', val: 32 });

    // No-op when rows.length <= topN
    const noOpSmall = transformTabularDataset(datasetWith10Rows, {
      sortOrder: 'none',
      topN: 10,
    });
    expect(noOpSmall.rows).toHaveLength(10);

    // No-op when fractional topN floors to < 1
    const noOpFractional = transformTabularDataset(datasetWith10Rows, {
      sortOrder: 'none',
      topN: 0.5,
    });
    expect(noOpFractional.rows).toHaveLength(10);
    expect(noOpFractional.rows.some((r) => r.cat === 'Other')).toBe(false);

    // No-op when dataset lacks category + value roles
    const noOpHistogram = transformTabularDataset(HISTOGRAM_DATASET, {
      sortOrder: 'desc',
      topN: 4,
    });
    expect(noOpHistogram.rows).toHaveLength(HISTOGRAM_DATASET.rows.length);

    // Preserves group column on "Other" row for treemap datasets
    const groupedTreemap = transformTabularDataset(TREEMAP_DATASET, {
      sortOrder: 'desc',
      topN: 4,
    });
    expect(groupedTreemap.rows).toHaveLength(5);
    expect(groupedTreemap.rows[4].service).toBe('Other');
    expect(groupedTreemap.rows[4].department).toBe('Other');
  });

  it('P2-03: sorts stacked-bar categories by combined series total while preserving all series rows', () => {
    // STACKED_BAR_CHART_DATASET totals: Q1=248, Q2=298, Q3=344, Q4=410
    const sortedDesc = transformTabularDataset(STACKED_BAR_CHART_DATASET, {
      sortOrder: 'desc',
      topN: null,
    });

    expect(sortedDesc.rows).toHaveLength(STACKED_BAR_CHART_DATASET.rows.length);

    const orderedCategories: string[] = [];
    for (const row of sortedDesc.rows) {
      const q = String(row.quarter);
      if (orderedCategories[orderedCategories.length - 1] !== q) {
        orderedCategories.push(q);
      }
    }
    expect(orderedCategories).toEqual(['Q4', 'Q3', 'Q2', 'Q1']);

    // All 3 motion series remain intact for Q4
    const q4Rows = sortedDesc.rows.filter((r) => r.quarter === 'Q4');
    expect(q4Rows.map((r) => r.motion)).toEqual([
      'Self-serve',
      'Sales-assisted',
      'Enterprise',
    ]);
  });

  it('P2-04: guards log scale strictly to datasets with positive finite numeric values', () => {
    expect(canUseLogScale(BAR_CHART_DATASET)).toBe(true);
    expect(canUseLogScale(SCATTERPLOT_DATASET)).toBe(true);

    const zeroDataset: TabularDataset = {
      id: 'has-zero',
      title: 'Zero value',
      description: 'Contains a zero.',
      columns: [
        { key: 'cat', label: 'Cat', role: 'category', type: 'string' },
        { key: 'val', label: 'Val', role: 'value', type: 'number' },
      ],
      rows: [
        { cat: 'A', val: 10 },
        { cat: 'B', val: 0 },
      ],
    };
    expect(canUseLogScale(zeroDataset)).toBe(false);

    const negativeDataset: TabularDataset = {
      id: 'has-negative',
      title: 'Negative value',
      description: 'Contains a negative.',
      columns: [
        { key: 'cat', label: 'Cat', role: 'category', type: 'string' },
        { key: 'val', label: 'Val', role: 'value', type: 'number' },
      ],
      rows: [
        { cat: 'A', val: 12 },
        { cat: 'B', val: -4 },
      ],
    };
    expect(canUseLogScale(negativeDataset)).toBe(false);

    const emptyDataset: TabularDataset = {
      id: 'empty',
      title: 'Empty',
      description: 'No rows.',
      columns: [{ key: 'val', label: 'Val', role: 'value', type: 'number' }],
      rows: [],
    };
    expect(canUseLogScale(emptyDataset)).toBe(false);
  });

  it('returns accurate per-chart preview control capabilities and guards prototype keys', () => {
    expect(getSupportedPreviewControls('bar-chart')).toEqual({
      sort: true,
      topN: true,
      logScale: true,
    });
    expect(getSupportedPreviewControls('donut-chart')).toEqual({
      sort: true,
      topN: true,
      logScale: false,
    });
    expect(getSupportedPreviewControls('stacked-bar-chart')).toEqual({
      sort: true,
      topN: false,
      logScale: false,
    });
    expect(getSupportedPreviewControls('scatterplot')).toEqual({
      sort: false,
      topN: false,
      logScale: true,
    });
    expect(getSupportedPreviewControls('heatmap')).toEqual({
      sort: false,
      topN: false,
      logScale: false,
    });
    expect(getSupportedPreviewControls('toString')).toEqual({
      sort: false,
      topN: false,
      logScale: false,
    });
  });
});
