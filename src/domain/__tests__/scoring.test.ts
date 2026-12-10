import { describe, expect, it } from 'vitest';
import {
  getAvailableCharts,
  getChartById,
  getIntents,
  getPhase1CoreCharts,
  getPilotCharts,
} from '../knowledgeBase';
import {
  countByStatus,
  DEFAULT_FILTER_STATE,
  evaluateCatalog,
  evaluateChart,
} from '../scoring';
import type { ChartDefinition, DecisionFilterState } from '../types';

describe('Knowledge Base Loader', () => {
  it('loads exactly 3 pilot charts in catalog order', () => {
    const pilots = getPilotCharts();
    expect(pilots.map((c) => c.id)).toEqual([
      'bar-chart',
      'line-chart',
      'donut-chart',
    ]);
  });

  it('S2-01: loads all 10 Phase 1 core charts while keeping getPilotCharts() intact', () => {
    const coreCharts = getPhase1CoreCharts();
    expect(coreCharts).toHaveLength(10);
    expect(coreCharts.map((c) => c.id)).toEqual([
      'bar-chart',
      'line-chart',
      'area-chart',
      'donut-chart',
      'stacked-bar-chart',
      'treemap',
      'histogram',
      'box-plot',
      'scatterplot',
      'heatmap',
    ]);
    expect(coreCharts.every((c) => c.phase === 1)).toBe(true);
    expect(getPilotCharts()).toHaveLength(3);
  });

  it('E2-01: loads all 31 available charts (phase <= 2 + 8 Phase 4 specialized) while keeping Phase 1 core (10) and pilot (3) intact', () => {
    const available = getAvailableCharts();
    expect(available).toHaveLength(31);
    expect(available.every((c) => c.phase <= 2 || c.phase === 4)).toBe(true);
    expect(getPhase1CoreCharts()).toHaveLength(10);
    expect(getPilotCharts()).toHaveLength(3);

    const ids = new Set(available.map((c) => c.id));
    for (const phase2Id of [
      'column-chart',
      'grouped-bar-chart',
      'bullet-chart',
      'radar-chart',
      'ordered-bar-chart',
      'dot-plot',
      'stacked-area-chart',
      'pie-chart',
      'bubble-chart',
      'diverging-bar-chart',
      'diverging-stacked-bar-chart',
      'waterfall-chart',
      'funnel-chart',
    ]) {
      expect(ids.has(phase2Id)).toBe(true);
    }
  });

  it('resolves pilot, non-pilot, and unknown chart IDs safely (SC-08)', () => {
    expect(getChartById('bar-chart')?.isPilot).toBe(true);
    expect(getChartById('treemap')?.isPilot).toBe(false);
    expect(getChartById('does-not-exist')).toBeUndefined();
    expect(getIntents().length).toBeGreaterThanOrEqual(7);
  });
});

describe('Decision Scoring Engine', () => {
  const pilots = getPilotCharts();
  const barChart = getChartById('bar-chart')!;
  const lineChart = getChartById('line-chart')!;
  const donutChart = getChartById('donut-chart')!;

  it('SC-01: evaluates default filters with deterministic catalog tie-breaking', () => {
    const results = evaluateCatalog(pilots, DEFAULT_FILTER_STATE);

    expect(results.map((r) => r.chart.id)).toEqual([
      'bar-chart',
      'donut-chart',
      'line-chart',
    ]);

    expect(results[0].status).toBe('recommended');
    expect(results[1].status).toBe('recommended');
    expect(results[2].status).toBe('not-recommended');
    expect(results[2].warnings.some((w) => w.trigger === 'no-time-axis')).toBe(
      true,
    );
  });

  it('SC-02: marks donut-chart not-recommended when hasNegativeValues is true', () => {
    const filters: DecisionFilterState = {
      ...DEFAULT_FILTER_STATE,
      hasNegativeValues: true,
    };

    const result = evaluateChart(donutChart, filters);
    expect(result.status).toBe('not-recommended');
    expect(result.warnings.some((w) => w.trigger === 'negative-values')).toBe(
      true,
    );
    expect(result.primaryReason).toContain('negative values');
  });

  it('SC-02 fallback: emits plain-English negative-values warning if trigger is missing', () => {
    const chartWithoutWarning: ChartDefinition = {
      ...donutChart,
      decisionRules: {
        ...donutChart.decisionRules,
        warnings: [],
      },
    };

    const result = evaluateChart(chartWithoutWarning, {
      ...DEFAULT_FILTER_STATE,
      hasNegativeValues: true,
    });

    expect(result.status).toBe('not-recommended');
    expect(result.warnings[0]?.trigger).toBe('negative-values');
    expect(result.primaryReason.toLowerCase()).toContain('negative values');
  });

  it('SC-03: marks donut-chart not-recommended for medium (10) and many (20) categories', () => {
    const medium = evaluateChart(donutChart, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'medium',
    });
    expect(medium.status).toBe('not-recommended');
    expect(
      medium.warnings.some((w) => w.trigger === 'too-many-categories'),
    ).toBe(true);

    const many = evaluateChart(donutChart, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'many',
    });
    expect(many.status).toBe('not-recommended');
    expect(
      many.warnings.some((w) => w.trigger === 'too-many-categories'),
    ).toBe(true);
  });

  it('SC-03 null safety: handles null category thresholds without throwing', () => {
    const chartWithNullThresholds: ChartDefinition = {
      ...barChart,
      decisionRules: {
        ...barChart.decisionRules,
        idealCategories: { min: null, max: null },
        cautionCategoriesMax: null,
        notRecommendedCategoriesAbove: null,
      },
    };

    const result = evaluateChart(chartWithNullThresholds, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'many',
    });
    expect(result.status).toBe('recommended');
  });

  it('SC-04: evaluates line-chart time axis states (none, irregular, regular)', () => {
    const none = evaluateChart(lineChart, {
      ...DEFAULT_FILTER_STATE,
      timeAxis: 'none',
    });
    expect(none.status).toBe('not-recommended');
    expect(none.warnings.some((w) => w.trigger === 'no-time-axis')).toBe(true);

    const irregular = evaluateChart(lineChart, {
      ...DEFAULT_FILTER_STATE,
      timeAxis: 'irregular',
    });
    expect(irregular.status).toBe('conditional');
    expect(
      irregular.warnings.some((w) => w.trigger === 'irregular-time-gaps'),
    ).toBe(true);

    const regular = evaluateChart(lineChart, {
      ...DEFAULT_FILTER_STATE,
      timeAxis: 'regular',
      categoryBucket: 'few',
    });
    expect(regular.status).toBe('recommended');
    expect(regular.warnings).toHaveLength(0);

    // Non-time charts ignore no-time-axis
    const barNoTime = evaluateChart(barChart, {
      ...DEFAULT_FILTER_STATE,
      timeAxis: 'none',
    });
    expect(barNoTime.status).toBe('recommended');
    expect(barNoTime.warnings.some((w) => w.trigger === 'no-time-axis')).toBe(
      false,
    );
  });

  it('SC-05: evaluates bar-chart outliers & many categories and preserves multiple warnings', () => {
    const outliersOnly = evaluateChart(barChart, {
      ...DEFAULT_FILTER_STATE,
      hasOutliers: true,
    });
    expect(outliersOnly.status).toBe('conditional');
    expect(
      outliersOnly.warnings.some((w) => w.trigger === 'extreme-outliers'),
    ).toBe(true);

    const manyOnly = evaluateChart(barChart, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'many',
    });
    expect(manyOnly.status).toBe('conditional');
    expect(
      manyOnly.warnings.some((w) => w.trigger === 'too-many-categories'),
    ).toBe(true);

    // Combined warnings preserved and highest severity wins
    const combined = evaluateChart(barChart, {
      ...DEFAULT_FILTER_STATE,
      intent: 'part-to-whole',
      categoryBucket: 'many',
      hasOutliers: true,
    });
    expect(combined.status).toBe('not-recommended');
    expect(combined.warnings.length).toBe(3);
    expect(combined.warnings[0].severity).toBe('not-recommended');
  });

  it('SC-06: handles intent mismatch and caps secondary intents at conditional', () => {
    const mismatch = evaluateChart(lineChart, {
      ...DEFAULT_FILTER_STATE,
      intent: 'part-to-whole',
      timeAxis: 'regular',
    });
    expect(mismatch.status).toBe('not-recommended');
    expect(
      mismatch.warnings.some((w) => w.trigger === 'intent-mismatch'),
    ).toBe(true);

    const secondary = evaluateChart(donutChart, {
      ...DEFAULT_FILTER_STATE,
      intent: 'comparison',
    });
    expect(secondary.status).toBe('conditional');
    expect(
      secondary.warnings.some((w) => w.trigger === 'secondary-intent'),
    ).toBe(true);
  });

  it('SC-07: returns all 3 charts with honest reasons even when zero charts are recommended', () => {
    const filters: DecisionFilterState = {
      ...DEFAULT_FILTER_STATE,
      intent: 'part-to-whole',
      hasNegativeValues: true,
    };

    const results = evaluateCatalog(pilots, filters);
    const counts = countByStatus(results);

    expect(counts.recommended).toBe(0);
    expect(results).toHaveLength(3);
    for (const item of results) {
      expect(item.status).toBe('not-recommended');
      expect(item.primaryReason.length).toBeGreaterThan(10);
    }
  });

  it('S2-02: marks treemap conditional with too-few-categories on few and recommended on medium', () => {
    const treemap = getChartById('treemap')!;

    const few = evaluateChart(treemap, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'few',
    });
    expect(few.status).toBe('conditional');
    expect(few.warnings.some((w) => w.trigger === 'too-few-categories')).toBe(
      true,
    );

    const medium = evaluateChart(treemap, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'medium',
    });
    expect(medium.status).toBe('recommended');
    expect(medium.warnings).toHaveLength(0);

    const treemapNullMin: ChartDefinition = {
      ...treemap,
      decisionRules: {
        ...treemap.decisionRules,
        idealCategories: { min: null, max: 60 },
      },
    };
    expect(
      evaluateChart(treemapNullMin, {
        ...DEFAULT_FILTER_STATE,
        categoryBucket: 'few',
      }).status,
    ).toBe('recommended');
  });

  it('S2-03: handles single-series bucket counts for area-chart and histogram without affecting bar/donut', () => {
    const areaChart = getChartById('area-chart')!;
    const histogram = getChartById('histogram')!;

    const areaFew = evaluateChart(areaChart, {
      ...DEFAULT_FILTER_STATE,
      timeAxis: 'regular',
      categoryBucket: 'few',
    });
    expect(areaFew.status).toBe('recommended');
    expect(areaFew.warnings).toHaveLength(0);

    const areaMedium = evaluateChart(areaChart, {
      ...DEFAULT_FILTER_STATE,
      timeAxis: 'regular',
      categoryBucket: 'medium',
    });
    expect(areaMedium.status).toBe('not-recommended');
    expect(
      areaMedium.warnings.some((w) => w.trigger === 'too-many-series'),
    ).toBe(true);

    const histFew = evaluateChart(histogram, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'few',
    });
    expect(histFew.status).toBe('recommended');
    expect(histFew.warnings).toHaveLength(0);

    const histMedium = evaluateChart(histogram, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'medium',
    });
    expect(histMedium.status).toBe('not-recommended');
    expect(
      histMedium.warnings.some((w) => w.trigger === 'too-many-series'),
    ).toBe(true);

    // Bar & donut thresholds remain unchanged
    expect(
      evaluateChart(barChart, { ...DEFAULT_FILTER_STATE, categoryBucket: 'medium' })
        .status,
    ).toBe('recommended');
    expect(
      evaluateChart(donutChart, {
        ...DEFAULT_FILTER_STATE,
        categoryBucket: 'medium',
      }).status,
    ).toBe('not-recommended');
  });

  it('S2-04: evaluates negative values accurately across all 7 new Phase 1 core charts', () => {
    const treemap = getChartById('treemap')!;
    const areaChart = getChartById('area-chart')!;
    const stackedBar = getChartById('stacked-bar-chart')!;
    const histogram = getChartById('histogram')!;
    const boxPlot = getChartById('box-plot')!;
    const scatterplot = getChartById('scatterplot')!;
    const heatmap = getChartById('heatmap')!;

    const treemapNeg = evaluateChart(treemap, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'medium',
      hasNegativeValues: true,
    });
    expect(treemapNeg.status).toBe('not-recommended');
    expect(
      treemapNeg.warnings.some((w) => w.trigger === 'negative-values'),
    ).toBe(true);

    const areaNeg = evaluateChart(areaChart, {
      ...DEFAULT_FILTER_STATE,
      timeAxis: 'regular',
      hasNegativeValues: true,
    });
    expect(areaNeg.status).toBe('conditional');
    expect(areaNeg.warnings.some((w) => w.trigger === 'negative-values')).toBe(
      true,
    );

    const stackedNeg = evaluateChart(stackedBar, {
      ...DEFAULT_FILTER_STATE,
      hasNegativeValues: true,
    });
    expect(stackedNeg.status).toBe('conditional');
    expect(
      stackedNeg.warnings.some((w) => w.trigger === 'negative-values'),
    ).toBe(true);

    for (const chart of [histogram, boxPlot, scatterplot, heatmap]) {
      const res = evaluateChart(chart, {
        ...DEFAULT_FILTER_STATE,
        hasNegativeValues: true,
      });
      expect(res.status).toBe('recommended');
    }
  });

  it('E2-02: yields recommended charts for newly populated ranking, deviation, and flow intents', () => {
    const available = getAvailableCharts();

    const ranking = evaluateCatalog(available, {
      ...DEFAULT_FILTER_STATE,
      intent: 'ranking',
    });
    const rankingRecIds = ranking
      .filter((r) => r.status === 'recommended')
      .map((r) => r.chart.id);
    expect(rankingRecIds).toContain('ordered-bar-chart');
    expect(rankingRecIds).toContain('dot-plot');
    expect(ranking).toHaveLength(31);

    const deviation = evaluateCatalog(available, {
      ...DEFAULT_FILTER_STATE,
      intent: 'deviation',
    });
    const deviationRecIds = deviation
      .filter((r) => r.status === 'recommended')
      .map((r) => r.chart.id);
    expect(deviationRecIds).toContain('diverging-bar-chart');
    expect(deviationRecIds).toContain('waterfall-chart');
    expect(deviation).toHaveLength(31);

    const flow = evaluateCatalog(available, {
      ...DEFAULT_FILTER_STATE,
      intent: 'flow',
    });
    const flowRecIds = flow
      .filter((r) => r.status === 'recommended')
      .map((r) => r.chart.id);
    expect(flowRecIds).toContain('funnel-chart');
    expect(flowRecIds).toContain('sankey-diagram');
    expect(flow).toHaveLength(31);
  });

  it('E2-03: marks radar-chart not-recommended on outliers/negatives and pie-chart not-recommended on medium categories', () => {
    const radar = getChartById('radar-chart')!;
    const pie = getChartById('pie-chart')!;

    const radarOutliers = evaluateChart(radar, {
      ...DEFAULT_FILTER_STATE,
      hasOutliers: true,
    });
    expect(radarOutliers.status).toBe('not-recommended');
    expect(
      radarOutliers.warnings.some((w) => w.trigger === 'extreme-outliers'),
    ).toBe(true);

    const radarNegative = evaluateChart(radar, {
      ...DEFAULT_FILTER_STATE,
      hasNegativeValues: true,
    });
    expect(radarNegative.status).toBe('not-recommended');
    expect(
      radarNegative.warnings.some((w) => w.trigger === 'negative-values'),
    ).toBe(true);

    const pieMedium = evaluateChart(pie, {
      ...DEFAULT_FILTER_STATE,
      categoryBucket: 'medium',
    });
    expect(pieMedium.status).toBe('not-recommended');
    expect(
      pieMedium.warnings.some((w) => w.trigger === 'too-many-categories'),
    ).toBe(true);
  });
});
