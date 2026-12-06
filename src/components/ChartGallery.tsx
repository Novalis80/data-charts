import { useLayoutEffect, useRef } from 'react';
import type { ChartEvaluation } from '../domain/types';
import { ChartCard } from './ChartCard';

interface CardPosition {
  left: number;
  top: number;
}

interface ChartGalleryProps {
  evaluations: ChartEvaluation[];
  recommendedCount: number;
  selectedChartId: string | null;
  onSelectChart: (chartId: string) => void;
  onResetFilters: () => void;
}

export function ChartGallery({
  evaluations,
  recommendedCount,
  selectedChartId,
  onSelectChart,
  onResetFilters,
}: ChartGalleryProps) {
  const gridRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const prevPositionsRef = useRef<Map<string, CardPosition>>(new Map());

  const orderKey = evaluations.map((item) => item.chart.id).join('|');

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scrollX = typeof window !== 'undefined' ? window.scrollX : 0;
    const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;

    const nextPositions = new Map<string, CardPosition>();
    const movedElements: HTMLElement[] = [];

    for (const item of evaluations) {
      const el = cardRefs.current.get(item.chart.id);
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      const lastPos: CardPosition = {
        left: rect.left + scrollX,
        top: rect.top + scrollY,
      };
      nextPositions.set(item.chart.id, lastPos);

      if (prefersReducedMotion) continue;

      const firstPos = prevPositionsRef.current.get(item.chart.id);
      if (!firstPos) continue;

      const dx = firstPos.left - lastPos.left;
      const dy = firstPos.top - lastPos.top;

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        el.style.transition = 'none';
        el.style.transform = `translate(${dx}px, ${dy}px)`;
        movedElements.push(el);
      }
    }

    const cleanups: Array<() => void> = [];

    if (movedElements.length > 0 && grid) {
      // Force layout reflow so the inverted transform is committed before animating back
      void grid.offsetHeight;

      for (const el of movedElements) {
        el.style.transition =
          'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, border-color 160ms ease, background-color 160ms ease';
        el.style.transform = '';

        const handleEnd = (event: TransitionEvent) => {
          if (event.propertyName === 'transform') {
            el.style.transition = '';
            el.removeEventListener('transitionend', handleEnd);
          }
        };
        el.addEventListener('transitionend', handleEnd);
        cleanups.push(() => {
          el.removeEventListener('transitionend', handleEnd);
          el.style.transition = '';
          el.style.transform = '';
        });
      }
    }

    prevPositionsRef.current = nextPositions;

    return () => {
      for (const cleanup of cleanups) {
        cleanup();
      }
    };
  }, [orderKey, evaluations]);

  return (
    <div className="flex flex-col gap-4">
      {recommendedCount === 0 && (
        <div
          role="status"
          className="rounded-[12px] border border-[var(--status-cond-border)] bg-[var(--status-cond-bg)] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-[13px] text-[var(--text-primary)]">
            No pilot chart is a clean fit for this exact combination of goal and
            constraints. Review the cautions below or reset filters to start
            fresh.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="shrink-0 rounded-[8px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}

      <section
        ref={gridRef}
        aria-label="Chart recommendations"
        className="gallery-grid"
      >
        {evaluations.map((evaluation) => (
          <ChartCard
            key={evaluation.chart.id}
            ref={(node) => {
              if (node) {
                cardRefs.current.set(evaluation.chart.id, node);
              } else {
                cardRefs.current.delete(evaluation.chart.id);
              }
            }}
            evaluation={evaluation}
            isSelected={selectedChartId === evaluation.chart.id}
            onSelect={onSelectChart}
          />
        ))}
      </section>
    </div>
  );
}
