import { describe, expect, it } from 'vitest';
import { getAvailableCharts } from '../knowledgeBase';
import { DEFAULT_FILTER_STATE } from '../scoring';
import {
  hasActiveShareableState,
  parseCompassUrlState,
  serializeCompassUrlState,
} from '../urlState';

describe('Shareable URL State Codec', () => {
  const validChartIds = new Set(getAvailableCharts().map((c) => c.id));

  it('omits default values to keep clean empty query strings', () => {
    const query = serializeCompassUrlState({
      filters: DEFAULT_FILTER_STATE,
      selectedChartId: null,
    });
    expect(query).toBe('');
    expect(
      hasActiveShareableState({
        filters: DEFAULT_FILTER_STATE,
        selectedChartId: null,
      }),
    ).toBe(false);
  });

  it('round-trips non-default Compass filters and selected chart ID cleanly', () => {
    const state = {
      filters: {
        intent: 'part-to-whole' as const,
        categoryBucket: 'many' as const,
        timeAxis: 'irregular' as const,
        hasNegativeValues: true,
        hasOutliers: true,
      },
      selectedChartId: 'donut-chart',
    };

    const query = serializeCompassUrlState(state);
    expect(query).toBe(
      '?goal=part-to-whole&categories=many&time=irregular&negatives=1&outliers=1&chart=donut-chart',
    );
    expect(hasActiveShareableState(state)).toBe(true);

    const parsed = parseCompassUrlState(query, validChartIds);
    expect(parsed).toEqual(state);
  });

  it('safely ignores unknown/malformed parameters and invalid chart IDs', () => {
    const parsed = parseCompassUrlState(
      '?goal=not-a-goal&categories=huge&time=quantum&negatives=false&outliers=yes&chart=__proto__',
      validChartIds,
    );

    expect(parsed.filters).toEqual({
      ...DEFAULT_FILTER_STATE,
      hasOutliers: true,
    });
    expect(parsed.selectedChartId).toBeNull();
  });
});
