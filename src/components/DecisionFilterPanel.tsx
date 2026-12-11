import type {
  CategoryBucket,
  DecisionFilterState,
  IntentDefinition,
  IntentId,
  RecommendationStatus,
  TimeAxisMode,
} from '../domain/types';

const VISIBLE_INTENT_IDS: IntentId[] = [
  'comparison',
  'ranking',
  'change-over-time',
  'part-to-whole',
  'distribution',
  'correlation',
  'deviation',
  'flow',
];

const CATEGORY_OPTIONS: Array<{ value: CategoryBucket; label: string }> = [
  { value: 'few', label: 'Few (2–5)' },
  { value: 'medium', label: 'Medium (6–15)' },
  { value: 'many', label: 'Many (15+)' },
];

const TIME_AXIS_OPTIONS: Array<{ value: TimeAxisMode; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'regular', label: 'Regular' },
  { value: 'irregular', label: 'Irregular' },
];

interface DecisionFilterPanelProps {
  filters: DecisionFilterState;
  intents: IntentDefinition[];
  counts: Record<RecommendationStatus, number>;
  totalCharts: number;
  hasScannedFile: boolean;
  onOpenFileScanner: () => void;
  onChange: (next: DecisionFilterState) => void;
}

export function DecisionFilterPanel({
  filters,
  intents,
  counts,
  totalCharts,
  hasScannedFile,
  onOpenFileScanner,
  onChange,
}: DecisionFilterPanelProps) {
  const visibleIntents = VISIBLE_INTENT_IDS.map((id) =>
    intents.find((intent) => intent.id === id),
  ).filter((item): item is IntentDefinition => Boolean(item));

  return (
    <section
      aria-label="Chart decision filters"
      className="rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 sm:px-[18px] py-3.5 sm:py-4 mb-[22px] flex flex-col gap-[14px]"
    >
      {/* Step 1: Communicative Goal */}
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-[14.5px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--bg-chart-well)] border border-[var(--border-strong)] text-[11px] font-mono text-[var(--accent-text)]">
              1
            </span>
            <span>What are you trying to show?</span>
          </h2>

          {/* Live summary counters */}
          <div
            aria-live="polite"
            className="flex items-center gap-3 text-[12px] font-mono"
          >
            <span className="inline-flex items-center gap-1.5 text-[var(--status-rec-text)]">
              <span aria-hidden="true">●</span>
              {counts.recommended} fit
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--status-cond-text)]">
              <span aria-hidden="true">●</span>
              {counts.conditional} caution
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--status-not-text)]">
              <span aria-hidden="true">●</span>
              {counts['not-recommended']} avoid
            </span>
          </div>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Visualization goal"
        >
          <button
            type="button"
            aria-pressed={filters.intent === 'all'}
            onClick={() => onChange({ ...filters, intent: 'all' })}
            className={`rounded-full border px-3 sm:px-[14px] py-1.5 sm:py-[7px] text-[12px] sm:text-[13px] font-medium transition-colors cursor-pointer ${
              filters.intent === 'all'
                ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)]'
                : 'bg-[var(--bg-chart-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            All ({totalCharts})
          </button>
          {visibleIntents.map((intent) => {
            const active = filters.intent === intent.id;
            return (
              <button
                key={intent.id}
                type="button"
                aria-pressed={active}
                title={intent.plainQuestion}
                onClick={() => onChange({ ...filters, intent: intent.id })}
                className={`rounded-full border px-3 sm:px-[14px] py-1.5 sm:py-[7px] text-[12px] sm:text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-chart-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {intent.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Data Constraints + quiet File Scanner helper */}
      <div className="border-t border-[var(--border-subtle)] pt-3 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-[13px] font-semibold tracking-[-0.01em] text-[var(--text-secondary)] flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--bg-chart-well)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--text-muted)]">
              2
            </span>
            <span>What&apos;s true about your data?</span>
          </h3>

          <button
            type="button"
            onClick={onOpenFileScanner}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-2.5 py-1 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent-border)] transition-colors cursor-pointer"
          >
            {hasScannedFile && (
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[var(--status-rec-text)]"
              />
            )}
            <span>
              {hasScannedFile
                ? 'Edit scanned file'
                : 'Have a CSV/JSON? Scan its shape →'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
          {/* Categories constraint */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[12.5px] text-[var(--text-secondary)] max-w-full">
            <span className="text-[var(--text-muted)]">Categories:</span>
            <div
              role="group"
              aria-label="Number of categories"
              className="inline-flex flex-wrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-[3px] gap-0.5 max-w-full"
            >
              {CATEGORY_OPTIONS.map((option) => {
                const active = filters.categoryBucket === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange({ ...filters, categoryBucket: option.value })
                    }
                    className={`rounded-[7px] px-2 sm:px-2.5 py-[5px] text-[11.5px] sm:text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time axis constraint */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[12px] sm:text-[12.5px] text-[var(--text-secondary)] max-w-full">
            <span className="text-[var(--text-muted)]">Time axis:</span>
            <div
              role="group"
              aria-label="Time axis structure"
              className="inline-flex flex-wrap rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-[3px] gap-0.5 max-w-full"
            >
              {TIME_AXIS_OPTIONS.map((option) => {
                const active = filters.timeAxis === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onChange({ ...filters, timeAxis: option.value })
                    }
                    className={`rounded-[7px] px-2 sm:px-2.5 py-[5px] text-[11.5px] sm:text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Negative values toggle */}
          <button
            type="button"
            aria-pressed={filters.hasNegativeValues}
            onClick={() =>
              onChange({
                ...filters,
                hasNegativeValues: !filters.hasNegativeValues,
              })
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-[5px] text-[12.5px] font-medium transition-colors cursor-pointer select-none ${
              filters.hasNegativeValues
                ? 'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]'
                : 'bg-[var(--bg-chart-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span aria-hidden="true">±</span>
            <span>Negative values</span>
          </button>

          {/* Extreme outliers toggle */}
          <button
            type="button"
            aria-pressed={filters.hasOutliers}
            onClick={() =>
              onChange({
                ...filters,
                hasOutliers: !filters.hasOutliers,
              })
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-[5px] text-[12.5px] font-medium transition-colors cursor-pointer select-none ${
              filters.hasOutliers
                ? 'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]'
                : 'bg-[var(--bg-chart-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span>Extreme outliers</span>
          </button>
        </div>
      </div>
    </section>
  );
}
