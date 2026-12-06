import { forwardRef, type KeyboardEvent } from 'react';
import { getIntentLabel } from '../domain/knowledgeBase';
import type { ChartEvaluation, RecommendationStatus } from '../domain/types';
import { ChartMiniSvg } from './ChartMiniSvg';

const PILL_STYLES: Record<RecommendationStatus, string> = {
  recommended:
    'bg-[var(--status-rec-bg)] border-[var(--status-rec-border)] text-[var(--status-rec-text)]',
  conditional:
    'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]',
  'not-recommended':
    'bg-[var(--status-not-bg)] border-[var(--status-not-border)] text-[var(--status-not-text)]',
};

const REASON_STYLES: Record<RecommendationStatus, string> = {
  recommended: 'text-[var(--text-secondary)]',
  conditional: 'text-[var(--status-cond-text)]',
  'not-recommended': 'text-[var(--status-not-text)]',
};

interface ChartCardProps {
  evaluation: ChartEvaluation;
  isSelected: boolean;
  onSelect: (chartId: string) => void;
}

export const ChartCard = forwardRef<HTMLElement, ChartCardProps>(
  function ChartCard({ evaluation, isSelected, onSelect }, ref) {
    const { chart, status, statusLabel, primaryReason } = evaluation;
    const intentLabel = getIntentLabel(chart.primaryIntent);

    const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSelect(chart.id);
      }
    };

    return (
      <article
        ref={ref}
        role="button"
        tabIndex={0}
        aria-label={`${chart.name}, ${statusLabel}. ${primaryReason}`}
        aria-pressed={isSelected}
        onClick={() => onSelect(chart.id)}
        onKeyDown={handleKeyDown}
        className={`group relative flex flex-col gap-[11px] rounded-[16px] border p-3 cursor-pointer transition-[transform,border-color,background-color,opacity] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--bg-surface-hover)] hover:border-[var(--border-strong)] ${
          isSelected
            ? 'bg-[var(--bg-surface-hover)] border-[var(--accent-border)]'
            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
        } ${
          status === 'not-recommended'
            ? 'opacity-[0.62] hover:opacity-[0.92]'
            : 'opacity-100'
        }`}
      >
        <div className="h-[108px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3.5 py-2.5 flex items-center justify-center overflow-hidden">
          <ChartMiniSvg chartId={chart.id} />
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[14.5px] font-semibold leading-[1.35] tracking-[-0.01em] text-[var(--text-primary)] truncate">
              {chart.name}
            </h3>
            <p className="text-[11px] font-medium leading-[1.3] text-[var(--text-muted)] mt-0.5">
              {intentLabel}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-[1.3] whitespace-nowrap ${PILL_STYLES[status]}`}
          >
            {statusLabel}
          </span>
        </div>

        <p
          className={`text-[12.5px] leading-[1.45] line-clamp-3 ${REASON_STYLES[status]}`}
        >
          {primaryReason}
        </p>
      </article>
    );
  },
);
