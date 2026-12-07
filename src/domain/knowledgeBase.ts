import rawKnowledgeBase from '../../_bmad-output/knowledge-base/charts.json';
import type {
  ChartDefinition,
  IntentDefinition,
  IntentId,
  KnowledgeBase,
} from './types';

const knowledgeBase = rawKnowledgeBase as KnowledgeBase;

const chartMap = new Map<string, ChartDefinition>(
  knowledgeBase.charts.map((chart) => [chart.id, chart]),
);

const intentMap = new Map<IntentId, IntentDefinition>(
  knowledgeBase.intents.map((intent) => [intent.id, intent]),
);

export function getKnowledgeBase(): KnowledgeBase {
  return knowledgeBase;
}

export function getAllCharts(): ChartDefinition[] {
  return knowledgeBase.charts;
}

export function getPilotCharts(): ChartDefinition[] {
  return knowledgeBase.charts.filter((chart) => chart.isPilot);
}

export function getPhase1CoreCharts(): ChartDefinition[] {
  return knowledgeBase.charts.filter((chart) => chart.phase === 1);
}

export function getAvailableCharts(): ChartDefinition[] {
  return knowledgeBase.charts.filter((chart) => chart.phase <= 2);
}

export function getChartById(id: string): ChartDefinition | undefined {
  return chartMap.get(id);
}

export function getIntents(): IntentDefinition[] {
  return knowledgeBase.intents;
}

export function getIntentById(id: IntentId): IntentDefinition | undefined {
  return intentMap.get(id);
}

export function getIntentLabel(id: IntentId): string {
  return intentMap.get(id)?.label ?? id;
}
