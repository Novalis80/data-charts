import { useMemo, useState } from 'react';
import { ChartGallery } from './components/ChartGallery';
import { DecisionFilterPanel } from './components/DecisionFilterPanel';
import { InspectorDrawer } from './components/InspectorDrawer';
import type { UploadedDatasetSession } from './components/YourDataPanel';
import { getAvailableCharts, getIntents } from './domain/knowledgeBase';
import {
  countByStatus,
  DEFAULT_FILTER_STATE,
  evaluateCatalog,
} from './domain/scoring';
import type { DecisionFilterState } from './domain/types';

export function App() {
  const availableCharts = useMemo(() => getAvailableCharts(), []);
  const intents = useMemo(() => getIntents(), []);

  const [filters, setFilters] =
    useState<DecisionFilterState>(DEFAULT_FILTER_STATE);
  const [selectedChartId, setSelectedChartId] = useState<string | null>(null);
  const [uploadedData, setUploadedData] =
    useState<UploadedDatasetSession | null>(null);

  const evaluations = useMemo(
    () => evaluateCatalog(availableCharts, filters),
    [availableCharts, filters],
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
            <h1 className="brand-header-wordmark m-0">
              <span className="rail-wordmark-chart">CHART</span>
              <span className="brand-header-craft">CRAFT</span>
            </h1>
            <p className="mt-1.5 text-[13.5px] text-[var(--text-secondary)]">
              Pick a goal and your data constraints to see which charts fit—and
              which ones break.
            </p>
          </div>
        </header>

        <DecisionFilterPanel
          filters={filters}
          intents={intents}
          counts={statusCounts}
          totalCharts={availableCharts.length}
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
        uploadedData={uploadedData}
        onUploadData={setUploadedData}
        onClearData={() => setUploadedData(null)}
        onClose={() => setSelectedChartId(null)}
        onNavigateChart={setSelectedChartId}
      />
    </div>
  );
}

export default App;
