import { useMemo, useState } from 'react';
import { ChartGallery } from './components/ChartGallery';
import { DecisionFilterPanel } from './components/DecisionFilterPanel';
import { InspectorDrawer } from './components/InspectorDrawer';
import { getIntents, getPhase1CoreCharts } from './domain/knowledgeBase';
import {
  countByStatus,
  DEFAULT_FILTER_STATE,
  evaluateCatalog,
} from './domain/scoring';
import type { DecisionFilterState } from './domain/types';

export function App() {
  const coreCharts = useMemo(() => getPhase1CoreCharts(), []);
  const intents = useMemo(() => getIntents(), []);

  const [filters, setFilters] =
    useState<DecisionFilterState>(DEFAULT_FILTER_STATE);
  const [selectedChartId, setSelectedChartId] = useState<string | null>(null);

  const evaluations = useMemo(
    () => evaluateCatalog(coreCharts, filters),
    [coreCharts, filters],
  );

  const statusCounts = useMemo(
    () => countByStatus(evaluations),
    [evaluations],
  );

  const selectedEvaluation = useMemo(
    () =>
      selectedChartId
        ? evaluations.find((item) => item.chart.id === selectedChartId) ?? null
        : null,
    [evaluations, selectedChartId],
  );

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTER_STATE);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Signature 90° rotated architectural brand rail (desktop >= 1280px) */}
      <aside className="brand-rail" aria-hidden="true">
        <div className="rail-wordmark">
          <span className="rail-wordmark-chart">CHART</span>
          <span className="rail-wordmark-craft">CRAFT</span>
        </div>
      </aside>

      <main className="app-shell">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2.5 text-[24px] font-bold leading-[1.25] tracking-[-0.03em] text-[var(--text-primary)]">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-[8px] bg-[var(--accent-soft)] border border-[var(--accent-border)] grid place-items-center"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="8" width="3" height="6" rx="1" fill="var(--c1)" />
                  <rect
                    x="6.5"
                    y="4"
                    width="3"
                    height="10"
                    rx="1"
                    fill="var(--c2)"
                  />
                  <rect
                    x="11"
                    y="2"
                    width="3"
                    height="12"
                    rx="1"
                    fill="var(--c3)"
                  />
                </svg>
              </span>
              <span>
                Chart
                <span className="font-medium text-[var(--accent-text)]">
                  Craft
                </span>
              </span>
            </h1>
            <p className="mt-1 text-[13.5px] text-[var(--text-secondary)]">
              Pick a goal and your data constraints to see which charts fit—and
              which ones break.
            </p>
          </div>
        </header>

        <DecisionFilterPanel
          filters={filters}
          intents={intents}
          counts={statusCounts}
          totalCharts={coreCharts.length}
          onChange={setFilters}
        />

        <ChartGallery
          evaluations={evaluations}
          recommendedCount={statusCounts.recommended}
          selectedChartId={selectedChartId}
          onSelectChart={setSelectedChartId}
          onResetFilters={handleResetFilters}
        />
      </main>

      <InspectorDrawer
        evaluation={selectedEvaluation}
        onClose={() => setSelectedChartId(null)}
        onNavigateChart={setSelectedChartId}
      />
    </div>
  );
}

export default App;
