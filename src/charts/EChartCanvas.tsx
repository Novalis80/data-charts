import { useEffect, useRef } from 'react';
import type { EChartsCoreOption, EChartsType } from 'echarts/core';
import {
  ensureEChartsInitialized,
  TACTILE_COBALT_THEME_NAME,
} from './tactileCobaltTheme';

interface EChartCanvasProps {
  option: EChartsCoreOption;
  ariaLabel: string;
  className?: string;
}

export function EChartCanvas({
  option,
  ariaLabel,
  className = '',
}: EChartCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<EChartsType | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }

    const echarts = ensureEChartsInitialized();
    const chart = echarts.init(container, TACTILE_COBALT_THEME_NAME, {
      renderer: 'canvas',
    });
    instanceRef.current = chart;

    const resizeObserver = new ResizeObserver(() => {
      if (!chart.isDisposed()) {
        chart.resize();
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (!chart.isDisposed()) {
        chart.dispose();
      }
      instanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = instanceRef.current;
    if (chart && !chart.isDisposed()) {
      chart.setOption(option, { notMerge: true });
    }
  }, [option]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={ariaLabel}
      className={`w-full h-full ${className}`}
    />
  );
}
