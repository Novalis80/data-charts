import { getIntentLabel } from './knowledgeBase';
import type {
  CategoryBucket,
  ChartDefinition,
  ChartEvaluation,
  ChartWarning,
  DecisionFilterState,
  RecommendationStatus,
} from './types';

export const CATEGORY_BUCKET_COUNTS: Record<CategoryBucket, number> = {
  few: 4,
  medium: 10,
  many: 20,
};

const SINGLE_SERIES_BUCKET_COUNTS: Record<CategoryBucket, number> = {
  few: 1,
  medium: 4,
  many: 8,
};

function isSingleSeriesChart(chart: ChartDefinition): boolean {
  if (chart.dataRequirements.supportsMultipleSeries) {
    return false;
  }
  const hasTooManySeries = chart.decisionRules.warnings.some(
    (warning) => warning.trigger === 'too-many-series',
  );
  const hasTooManyCategories = chart.decisionRules.warnings.some(
    (warning) => warning.trigger === 'too-many-categories',
  );
  return hasTooManySeries && !hasTooManyCategories;
}

export const DEFAULT_FILTER_STATE: DecisionFilterState = {
  intent: 'all',
  categoryBucket: 'few',
  timeAxis: 'none',
  hasNegativeValues: false,
  hasOutliers: false,
};

export const STATUS_LABELS: Record<RecommendationStatus, string> = {
  recommended: 'Recommended',
  conditional: 'Conditional',
  'not-recommended': 'Not recommended',
};

const STATUS_WEIGHT: Record<RecommendationStatus, number> = {
  recommended: 0,
  conditional: 1,
  'not-recommended': 2,
};

function findWarning(
  chart: ChartDefinition,
  triggers: string[],
): ChartWarning | undefined {
  for (const trigger of triggers) {
    const match = chart.decisionRules.warnings.find(
      (warning) => warning.trigger === trigger,
    );
    if (match) {
      return match;
    }
  }
  return undefined;
}

export function evaluateChart(
  chart: ChartDefinition,
  filters: DecisionFilterState,
  catalogIndex = 0,
): ChartEvaluation {
  const warnings: ChartWarning[] = [];
  const categoryCount = isSingleSeriesChart(chart)
    ? SINGLE_SERIES_BUCKET_COUNTS[filters.categoryBucket]
    : CATEGORY_BUCKET_COUNTS[filters.categoryBucket];

  // 1. Communicative intent match
  if (filters.intent !== 'all') {
    const selectedLabel = getIntentLabel(filters.intent);
    const primaryLabel = getIntentLabel(chart.primaryIntent);

    if (chart.primaryIntent !== filters.intent) {
      if (chart.secondaryIntents.includes(filters.intent)) {
        warnings.push({
          trigger: 'secondary-intent',
          severity: 'conditional',
          message: `Can work for ${selectedLabel.toLowerCase()}, though it is primarily built for ${primaryLabel.toLowerCase()}.`,
        });
      } else {
        warnings.push({
          trigger: 'intent-mismatch',
          severity: 'not-recommended',
          message: `Designed for ${primaryLabel.toLowerCase()}, not ${selectedLabel.toLowerCase()}.`,
        });
      }
    }
  }

  // 2. Negative values support
  if (filters.hasNegativeValues) {
    if (chart.dataRequirements.supportsNegativeValues === 'no') {
      const configured = findWarning(chart, ['negative-values']);
      warnings.push(
        configured
          ? { ...configured, severity: 'not-recommended' }
          : {
              trigger: 'negative-values',
              severity: 'not-recommended',
              message: `${chart.name} cannot represent negative values honestly. Try a bar chart or diverging bar chart instead.`,
              suggestChartId: 'bar-chart',
            },
      );
    } else if (chart.dataRequirements.supportsNegativeValues === 'limited') {
      const configured = findWarning(chart, ['negative-values']);
      warnings.push(
        configured
          ? { ...configured, severity: 'conditional' }
          : {
              trigger: 'negative-values',
              severity: 'conditional',
              message: `${chart.name} handles negative values only with careful zero-baseline styling.`,
            },
      );
    }
  }

  // 3. Time axis requirement & time-series guidance
  if (chart.dataRequirements.requiresTimeAxis === 'required') {
    if (filters.timeAxis === 'none') {
      const configured = findWarning(chart, ['no-time-axis']);
      warnings.push(
        configured
          ? { ...configured, severity: 'not-recommended' }
          : {
              trigger: 'no-time-axis',
              severity: 'not-recommended',
              message: `${chart.name} requires an ordered time axis. For unordered categories, use a bar chart instead.`,
              suggestChartId: 'bar-chart',
            },
      );
    } else if (filters.timeAxis === 'irregular') {
      const configured = findWarning(chart, ['irregular-time-gaps']);
      warnings.push(
        configured
          ? { ...configured, severity: 'conditional' }
          : {
              trigger: 'irregular-time-gaps',
              severity: 'conditional',
              message:
                'Irregular or missing time points can mislead if connected blindly. Mark each point or break the line on gaps.',
            },
      );
    }
  } else if (
    chart.dataRequirements.requiresTimeAxis === 'not-applicable' &&
    filters.timeAxis !== 'none'
  ) {
    const timeSeriesWarning = findWarning(chart, ['time-series-primary']);
    if (timeSeriesWarning) {
      warnings.push(timeSeriesWarning);
    }
  }

  // 4. Category / series count thresholds (safely handles null thresholds)
  const { idealCategories, notRecommendedCategoriesAbove } =
    chart.decisionRules;

  if (
    notRecommendedCategoriesAbove !== null &&
    categoryCount > notRecommendedCategoriesAbove
  ) {
    const configured = findWarning(chart, [
      'too-many-categories',
      'too-many-series',
    ]);
    warnings.push(
      configured
        ? { ...configured, severity: 'not-recommended' }
        : {
            trigger: 'too-many-categories',
            severity: 'not-recommended',
            message: `Too many categories (${categoryCount}+) overcrowd a ${chart.name.toLowerCase()}.`,
          },
    );
  } else if (
    idealCategories.max !== null &&
    categoryCount > idealCategories.max
  ) {
    const configured = findWarning(chart, [
      'too-many-categories',
      'too-many-series',
    ]);
    warnings.push(
      configured
        ? { ...configured, severity: 'conditional' }
        : {
            trigger: 'too-many-categories',
            severity: 'conditional',
            message: `More than ${idealCategories.max} categories start to crowd a ${chart.name.toLowerCase()}. Consider grouping or Top-N filtering.`,
          },
    );
  } else if (
    idealCategories.min !== null &&
    categoryCount < idealCategories.min
  ) {
    const configured = findWarning(chart, ['too-few-categories']);
    warnings.push(
      configured
        ? { ...configured, severity: 'conditional' }
        : {
            trigger: 'too-few-categories',
            severity: 'conditional',
            message: `With fewer than ${idealCategories.min} categories, a simpler chart like a bar chart is easier to compare.`,
            suggestChartId: 'bar-chart',
          },
    );
  }

  // 5. Extreme outliers
  if (filters.hasOutliers) {
    if (chart.decisionRules.handlesOutliersWell === 'no') {
      const configured = findWarning(chart, ['extreme-outliers']);
      warnings.push(
        configured
          ? { ...configured, severity: 'not-recommended' }
          : {
              trigger: 'extreme-outliers',
              severity: 'not-recommended',
              message: `Extreme outliers distort a ${chart.name.toLowerCase()} and hide the rest of your data.`,
            },
      );
    } else if (chart.decisionRules.handlesOutliersWell === 'caution') {
      const configured = findWarning(chart, ['extreme-outliers']);
      warnings.push(
        configured
          ? { ...configured, severity: 'conditional' }
          : {
              trigger: 'extreme-outliers',
              severity: 'conditional',
              message: `Extreme outliers can squash typical values in a ${chart.name.toLowerCase()}. Consider highlighting or separating outliers.`,
            },
      );
    }
  }

  // Sort warnings so highest severity comes first while preserving rule order
  const sortedWarnings = [...warnings].sort(
    (a, b) => STATUS_WEIGHT[b.severity] - STATUS_WEIGHT[a.severity],
  );

  let status: RecommendationStatus = 'recommended';
  if (sortedWarnings.some((w) => w.severity === 'not-recommended')) {
    status = 'not-recommended';
  } else if (sortedWarnings.some((w) => w.severity === 'conditional')) {
    status = 'conditional';
  }

  const primaryReason =
    sortedWarnings.length > 0 ? sortedWarnings[0].message : chart.summary;

  return {
    chart,
    status,
    statusLabel: STATUS_LABELS[status],
    primaryReason,
    warnings: sortedWarnings,
    catalogIndex,
  };
}

export function evaluateCatalog(
  charts: ChartDefinition[],
  filters: DecisionFilterState,
): ChartEvaluation[] {
  return charts
    .map((chart, index) => evaluateChart(chart, filters, index))
    .sort((a, b) => {
      const weightDiff = STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status];
      if (weightDiff !== 0) {
        return weightDiff;
      }
      return a.catalogIndex - b.catalogIndex;
    });
}

export function countByStatus(
  evaluations: ChartEvaluation[],
): Record<RecommendationStatus, number> {
  const counts: Record<RecommendationStatus, number> = {
    recommended: 0,
    conditional: 0,
    'not-recommended': 0,
  };

  for (const item of evaluations) {
    counts[item.status] += 1;
  }

  return counts;
}
