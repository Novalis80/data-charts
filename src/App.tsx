import { useEffect, useMemo, useRef, useState } from 'react';
import { ChartGallery } from './components/ChartGallery';
import { DecisionFilterPanel } from './components/DecisionFilterPanel';
import { InspectorDrawer } from './components/InspectorDrawer';
import type { UploadedDatasetSession } from './components/YourDataPanel';
import { deriveFilterStateFromProfile } from './domain/datasetMapper';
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
  const [galleryApplied, setGalleryApplied] = useState(false);
  const appliedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setGalleryApplied(false);
    if (appliedTimerRef.current !== null) {
      window.clearTimeout(appliedTimerRef.current);
      appliedTimerRef.current = null;
    }
  }, [uploadedData]);

  useEffect(() => {
    return () => {
      if (appliedTimerRef.current !== null) {
        window.clearTimeout(appliedTimerRef.current);
      }
    };
  }, []);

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

  const handleApplyUploadedDataToGallery = () => {
    if (!uploadedData) return;
    setFilters(deriveFilterStateFromProfile(uploadedData.profile));
    setGalleryApplied(true);
    if (appliedTimerRef.current !== null) {
      window.clearTimeout(appliedTimerRef.current);
    }
    appliedTimerRef.current = window.setTimeout(() => {
      setGalleryApplied(false);
      appliedTimerRef.current = null;
    }, 2200);
  };

  const handleClearUploadedData = () => {
    setUploadedData(null);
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

        {uploadedData && (
          <section
            aria-label="Active uploaded dataset"
            className="mb-3 rounded-[12px] border border-[var(--accent-border)] bg-[var(--bg-surface)] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[var(--status-rec-text)] shrink-0"
              />
              <span className="text-[11px] font-mono uppercase tracking-[0.05em] text-[var(--text-muted)] shrink-0">
                Loaded file
              </span>
              <span
                title={uploadedData.profile.fileName}
                className="text-[12.5px] font-medium text-[var(--text-primary)] truncate max-w-[260px]"
              >
                {uploadedData.profile.fileName}
              </span>
              <span className="text-[11.5px] font-mono text-[var(--text-muted)] whitespace-nowrap">
                {uploadedData.profile.rowCount}{' '}
                {uploadedData.profile.rowCount === 1 ? 'row' : 'rows'} ·{' '}
                {uploadedData.profile.columnCount}{' '}
                {uploadedData.profile.columnCount === 1 ? 'column' : 'columns'}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleApplyUploadedDataToGallery}
                className={`px-2.5 py-1 rounded-[7px] border text-[12px] font-medium transition-colors cursor-pointer ${
                  galleryApplied
                    ? 'border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] text-[var(--status-rec-text)]'
                    : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)] hover:bg-[var(--accent)]/25'
                }`}
              >
                {galleryApplied
                  ? '✓ Applied to gallery'
                  : 'Score gallery with my data'}
              </button>
              <button
                type="button"
                onClick={handleClearUploadedData}
                className="px-2.5 py-1 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--status-not-text)] hover:border-[var(--status-not-border)] hover:bg-[var(--status-not-bg)] cursor-pointer transition-colors"
              >
                Clear
              </button>
            </div>
          </section>
        )}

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
        availableCharts={availableCharts}
        uploadedData={uploadedData}
        onUploadData={setUploadedData}
        onClearData={handleClearUploadedData}
        onApplyDataToGallery={handleApplyUploadedDataToGallery}
        onClose={() => setSelectedChartId(null)}
        onNavigateChart={setSelectedChartId}
      />
    </div>
  );
}

export default App;
