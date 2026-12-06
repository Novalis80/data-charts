export type IntentId =
  | 'comparison'
  | 'ranking'
  | 'change-over-time'
  | 'part-to-whole'
  | 'distribution'
  | 'correlation'
  | 'deviation'
  | 'flow'
  | 'spatial';

export type DomainClass = 'data' | 'spatial';

export type ChartTier = 'core' | 'extended' | 'specialized';

export type SourceId =
  | 'dataviz-catalogue'
  | 'visual-vocabulary'
  | 'data-to-viz'
  | 'graphic-continuum'
  | 'chart-chooser';

export type EChartsSupport = 'native' | 'custom-series' | 'geo-extension';

export type RecommendationStatus =
  | 'recommended'
  | 'conditional'
  | 'not-recommended';

export type WarningSeverity = 'conditional' | 'not-recommended';

export interface SourceDefinition {
  id: SourceId;
  name: string;
  author: string;
  url: string;
}

export interface IntentDefinition {
  id: IntentId;
  label: string;
  plainQuestion: string;
  description: string;
}

export interface ChartWarning {
  trigger: string;
  severity: WarningSeverity;
  message: string;
  suggestChartId?: string;
}

export interface ChartDataRequirements {
  requiredColumnRoles: string[];
  minDimensions: number;
  minMetrics: number;
  maxMetrics: number | null;
  requiresTimeAxis: 'required' | 'optional' | 'not-applicable';
  supportsNegativeValues: 'yes' | 'limited' | 'no';
  supportsHierarchy: boolean;
  supportsMultipleSeries: boolean;
}

export interface ChartDecisionRules {
  idealCategories: {
    min: number | null;
    max: number | null;
  };
  cautionCategoriesMax: number | null;
  notRecommendedCategoriesAbove: number | null;
  handlesOutliersWell: 'yes' | 'caution' | 'no';
  handlesLargeDatasets: 'yes' | 'caution' | 'no';
  warnings: ChartWarning[];
}

export interface ChartBetterAlternative {
  chartId: string;
  condition: string;
}

export interface ChartConfusedWith {
  chartId: string;
  difference: string;
}

export interface ChartScalesBetterTo {
  chartId: string;
  when: string;
}

export interface ChartRelationships {
  variants: string[];
  betterAlternativeWhen: ChartBetterAlternative[];
  oftenConfusedWith: ChartConfusedWith[];
  scalesBetterTo: ChartScalesBetterTo[];
}

export interface ChartDefinition {
  id: string;
  name: string;
  aliases: string[];
  domainClass: DomainClass;
  primaryIntent: IntentId;
  secondaryIntents: IntentId[];
  tier: ChartTier;
  phase: 1 | 2 | 3 | 4;
  isPilot: boolean;
  sources: SourceId[];
  echartsSupport: EChartsSupport;
  summary: string;
  whenToUse: string[];
  pros: string[];
  cons: string[];
  dos: string[];
  donts: string[];
  commonMistakes: string[];
  dataRequirements: ChartDataRequirements;
  decisionRules: ChartDecisionRules;
  relationships: ChartRelationships;
}

export interface KnowledgeBase {
  version: string;
  generatedAt: string;
  sources: SourceDefinition[];
  intents: IntentDefinition[];
  charts: ChartDefinition[];
}

export type CategoryBucket = 'few' | 'medium' | 'many';

export type TimeAxisMode = 'none' | 'regular' | 'irregular';

export interface DecisionFilterState {
  intent: IntentId | 'all';
  categoryBucket: CategoryBucket;
  timeAxis: TimeAxisMode;
  hasNegativeValues: boolean;
  hasOutliers: boolean;
}

export interface ChartEvaluation {
  chart: ChartDefinition;
  status: RecommendationStatus;
  statusLabel: string;
  primaryReason: string;
  warnings: ChartWarning[];
  catalogIndex: number;
}
