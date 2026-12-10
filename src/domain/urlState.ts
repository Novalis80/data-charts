import { getIntents } from './knowledgeBase';
import { DEFAULT_FILTER_STATE } from './scoring';
import type {
  CategoryBucket,
  DecisionFilterState,
  IntentId,
  TimeAxisMode,
} from './types';

export interface CompassUrlState {
  filters: DecisionFilterState;
  selectedChartId: string | null;
}

const VALID_INTENTS = new Set<IntentId>(getIntents().map((i) => i.id));

const VALID_CATEGORY_BUCKETS = new Set<CategoryBucket>([
  'few',
  'medium',
  'many',
]);

const VALID_TIME_AXES = new Set<TimeAxisMode>(['none', 'regular', 'irregular']);

function isTruthyParam(value: string | null): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

export function parseCompassUrlState(
  search: string,
  validChartIds?: ReadonlySet<string>,
): CompassUrlState {
  const params = new URLSearchParams(search);

  const rawGoal = params.get('goal')?.trim() ?? '';
  const intent: IntentId | 'all' = VALID_INTENTS.has(rawGoal as IntentId)
    ? (rawGoal as IntentId)
    : DEFAULT_FILTER_STATE.intent;

  const rawCategories = params.get('categories')?.trim() ?? '';
  const categoryBucket: CategoryBucket = VALID_CATEGORY_BUCKETS.has(
    rawCategories as CategoryBucket,
  )
    ? (rawCategories as CategoryBucket)
    : DEFAULT_FILTER_STATE.categoryBucket;

  const rawTime = params.get('time')?.trim() ?? '';
  const timeAxis: TimeAxisMode = VALID_TIME_AXES.has(rawTime as TimeAxisMode)
    ? (rawTime as TimeAxisMode)
    : DEFAULT_FILTER_STATE.timeAxis;

  const hasNegativeValues = isTruthyParam(params.get('negatives'));
  const hasOutliers = isTruthyParam(params.get('outliers'));

  const rawChart = params.get('chart')?.trim() ?? '';
  let selectedChartId: string | null = null;
  if (rawChart !== '') {
    if (!validChartIds || validChartIds.has(rawChart)) {
      selectedChartId = rawChart;
    }
  }

  return {
    filters: {
      intent,
      categoryBucket,
      timeAxis,
      hasNegativeValues,
      hasOutliers,
    },
    selectedChartId,
  };
}

export function serializeCompassUrlState(state: CompassUrlState): string {
  const params = new URLSearchParams();
  const { filters, selectedChartId } = state;

  if (filters.intent !== DEFAULT_FILTER_STATE.intent) {
    params.set('goal', filters.intent);
  }
  if (filters.categoryBucket !== DEFAULT_FILTER_STATE.categoryBucket) {
    params.set('categories', filters.categoryBucket);
  }
  if (filters.timeAxis !== DEFAULT_FILTER_STATE.timeAxis) {
    params.set('time', filters.timeAxis);
  }
  if (filters.hasNegativeValues) {
    params.set('negatives', '1');
  }
  if (filters.hasOutliers) {
    params.set('outliers', '1');
  }
  if (selectedChartId) {
    params.set('chart', selectedChartId);
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}

export function hasActiveShareableState(state: CompassUrlState): boolean {
  return serializeCompassUrlState(state) !== '';
}
