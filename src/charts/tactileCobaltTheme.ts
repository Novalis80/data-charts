import * as echarts from 'echarts/core';
import {
  BarChart,
  BoxplotChart,
  CandlestickChart,
  FunnelChart,
  GaugeChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
  SankeyChart,
  ScatterChart,
  SunburstChart,
  ThemeRiverChart,
  TreemapChart,
} from 'echarts/charts';
import {
  AriaComponent,
  GridComponent,
  LegendComponent,
  RadarComponent,
  SingleAxisComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components';
import { UniversalTransition } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';

export const TACTILE_COBALT_THEME_NAME = 'tactile-cobalt';

export const TACTILE_COBALT_PALETTE = [
  '#60A5FA',
  '#34D399',
  '#C084FC',
  '#FBBF24',
  '#FB7185',
  '#38BDF8',
] as const;

const numericAxisTheme = {
  axisLine: {
    show: false,
  },
  axisTick: {
    show: false,
  },
  axisLabel: {
    color: '#9FB0C7',
    fontFamily:
      '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
  },
  splitLine: {
    show: true,
    lineStyle: {
      color: '#1E293B',
      type: 'dashed',
    },
  },
};

export const tactileCobaltTheme = {
  color: [...TACTILE_COBALT_PALETTE],
  backgroundColor: 'transparent',
  textStyle: {
    color: '#9FB0C7',
    fontFamily:
      'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: 12,
  },
  title: {
    textStyle: {
      color: '#F8FAFC',
      fontWeight: 600,
    },
    subtextStyle: {
      color: '#9FB0C7',
    },
  },
  tooltip: {
    backgroundColor: '#131B2E',
    borderColor: '#364663',
    borderWidth: 1,
    padding: [8, 12],
    textStyle: {
      color: '#F8FAFC',
      fontSize: 12,
    },
  },
  legend: {
    textStyle: {
      color: '#9FB0C7',
      fontSize: 11.5,
    },
    pageTextStyle: {
      color: '#9FB0C7',
    },
  },
  categoryAxis: {
    axisLine: {
      show: true,
      lineStyle: { color: '#3B4C6B' },
    },
    axisTick: {
      show: false,
    },
    axisLabel: {
      color: '#9FB0C7',
      fontSize: 11.5,
    },
    splitLine: {
      show: false,
    },
  },
  valueAxis: numericAxisTheme,
  logAxis: numericAxisTheme,
};

let initialized = false;

export function ensureEChartsInitialized(): typeof echarts {
  if (!initialized) {
    echarts.use([
      BarChart,
      BoxplotChart,
      CandlestickChart,
      FunnelChart,
      GaugeChart,
      HeatmapChart,
      LineChart,
      PieChart,
      RadarChart,
      SankeyChart,
      ScatterChart,
      SunburstChart,
      ThemeRiverChart,
      TreemapChart,
      GridComponent,
      RadarComponent,
      SingleAxisComponent,
      TooltipComponent,
      LegendComponent,
      VisualMapComponent,
      AriaComponent,
      UniversalTransition,
      CanvasRenderer,
    ]);
    echarts.registerTheme(TACTILE_COBALT_THEME_NAME, tactileCobaltTheme);
    initialized = true;
  }
  return echarts;
}
