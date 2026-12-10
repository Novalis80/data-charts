import { useEffect, useMemo, useRef, useState } from 'react';
import { ChartGallery } from './components/ChartGallery';
import { DecisionFilterPanel } from './components/DecisionFilterPanel';
import { InspectorDrawer } from './components/InspectorDrawer';
import { MyDataModal } from './components/MyDataModal';
import type { UploadedDatasetSession } from './components/YourDataPanel';
import type { DatasetProfile } from './domain/dataProfiler';
import { deriveFilterStateFromProfile } from './domain/datasetMapper';
import { getAvailableCharts, getIntents } from './domain/knowledgeBase';
import {
  countByStatus,
  DEFAULT_FILTER_STATE,
  evaluateCatalog,
} from './domain/scoring';
import type { DecisionFilterState, IntentId } from './domain/types';

export function App() {
  const availableCharts = useMemo(() => getAvailableCharts(), []);
  const intents = useMemo(() => getIntents(), []);

  const [filters, setFilters] =
    useState<DecisionFilterState>(DEFAULT_FILTER_STATE);
  const [selectedChartId, setSelectedChartId] = useState<string | null>(null);
  const [myDataOpen, setMyDataOpen] = useState(false);
  const [myDataPreset, setMyDataPreset] = useState<{
    chartId: string | null;
    intent: IntentId | 'all';
  }>({ chartId: null, intent: 'all' });
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [uploadedData, setUploadedData] =
    useState<UploadedDatasetSession | null>(null);
  const [galleryApplied, setGalleryApplied] = useState(false);
  const appliedTimerRef = useRef<number | null>(null);
  const feedbackCloseBtnRef = useRef<HTMLButtonElement | null>(null);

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

  useEffect(() => {
    if (!feedbackOpen) return undefined;
    feedbackCloseBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setFeedbackOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [feedbackOpen]);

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

  const handleApplyUploadedDataToGallery = (
    intentOverride?: IntentId | 'all',
    focusedProfile?: DatasetProfile,
  ) => {
    const targetProfile = focusedProfile ?? uploadedData?.profile;
    if (!targetProfile) return;
    setFilters(deriveFilterStateFromProfile(targetProfile, intentOverride));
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

  const handleOpenMyDataFromHeader = () => {
    setSelectedChartId(null);
    setMyDataPreset({ chartId: null, intent: 'all' });
    setMyDataOpen(true);
  };

  const handleOpenMyDataFromChart = (context: {
    chartId: string;
    intent: IntentId;
  }) => {
    setSelectedChartId(null);
    setMyDataPreset({ chartId: context.chartId, intent: context.intent });
    setMyDataOpen(true);
  };

  const handleOpenChartGuideFromMyData = (chartId: string) => {
    setMyDataOpen(false);
    setSelectedChartId(chartId);
  };

  const handleSelectGalleryChart = (chartId: string) => {
    setMyDataOpen(false);
    setSelectedChartId(chartId);
  };

  const handleCloseInspector = () => {
    setSelectedChartId(null);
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
          <nav
            aria-label="Quick actions"
            className="flex items-center gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={handleOpenMyDataFromHeader}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[12.5px] font-medium text-[var(--accent-text)] hover:bg-[var(--accent)]/25 transition-colors cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d="M8 11V3.5M8 3.5L5 6.5M8 3.5L11 6.5M2.75 11.5V12.25C2.75 12.8 3.2 13.25 3.75 13.25H12.25C12.8 13.25 13.25 12.8 13.25 12.25V11.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>My Data</span>
              {uploadedData && (
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-[var(--status-rec-text)]"
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d="M3 3.75C3 3.2 3.45 2.75 4 2.75H12C12.55 2.75 13 3.2 13 3.75V9.75C13 10.3 12.55 10.75 12 10.75H6.5L3.75 13.25V10.75H4C3.45 10.75 3 10.3 3 9.75V3.75Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Feedback</span>
            </button>
          </nav>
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
                onClick={handleOpenMyDataFromHeader}
                className="px-2.5 py-1 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[12px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-border)] hover:text-[var(--accent-text)] cursor-pointer transition-colors"
              >
                Open My Data
              </button>
              <button
                type="button"
                onClick={() => handleApplyUploadedDataToGallery()}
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
          onSelectChart={handleSelectGalleryChart}
          onResetFilters={handleResetFilters}
        />
      </main>

      <InspectorDrawer
        evaluation={selectedEvaluation}
        hasUploadedData={uploadedData !== null}
        onOpenMyData={handleOpenMyDataFromChart}
        onClose={handleCloseInspector}
        onNavigateChart={setSelectedChartId}
      />

      <MyDataModal
        isOpen={myDataOpen}
        availableCharts={availableCharts}
        intents={intents}
        uploadedData={uploadedData}
        presetIntent={myDataPreset.intent}
        presetChartId={myDataPreset.chartId}
        onUploadData={setUploadedData}
        onClearData={handleClearUploadedData}
        onApplyDataToGallery={handleApplyUploadedDataToGallery}
        onOpenChartGuide={handleOpenChartGuideFromMyData}
        onClose={() => setMyDataOpen(false)}
      />

      {feedbackOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setFeedbackOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-modal-title"
            className="w-full max-w-[420px] rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10.5px] font-mono uppercase tracking-[0.05em] text-[var(--accent-text)]">
                  Phase 5
                </span>
                <h2
                  id="feedback-modal-title"
                  className="mt-2 mb-0 text-[17px] font-semibold text-[var(--text-primary)]"
                >
                  Feedback page coming soon
                </h2>
              </div>
              <button
                ref={feedbackCloseBtnRef}
                type="button"
                onClick={() => setFeedbackOpen(false)}
                aria-label="Close feedback notice"
                className="w-7 h-7 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>
            <p className="mt-2.5 mb-0 text-[13px] leading-[1.5] text-[var(--text-secondary)]">
              A dedicated feedback page is planned for Phase 5 so you can share
              chart suggestions, scoring tweaks, and bug reports directly from
              ChartCraft.
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                className="px-3 py-1.5 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[12.5px] font-medium text-[var(--accent-text)] hover:bg-[var(--accent)]/25 transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
