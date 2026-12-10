import type { EChartsCoreOption } from 'echarts/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EChartCanvas } from '../charts/EChartCanvas';
import { buildChartOption } from '../charts/optionBuilders';
import {
  profileTable,
  type ColumnProfile,
  type DatasetProfile,
} from '../domain/dataProfiler';
import type { ColumnRole, TabularDataset } from '../domain/dataset';
import {
  buildTabularDatasetFromMapping,
  canProfilePopulateChart,
  getChartRoleSlots,
  getDefaultAggregation,
  isMappingComplete,
  isRowLevelChart,
  recommendChartsForProfile,
  suggestColumnMapping,
  type AggregationMode,
  type ColumnMapping,
} from '../domain/datasetMapper';
import {
  canUseLogScale,
  getSupportedPreviewControls,
  transformTabularDataset,
  type SortOrder,
} from '../domain/datasetTransforms';
import { getChartById, getIntentLabel } from '../domain/knowledgeBase';
import type {
  ChartDefinition,
  IntentDefinition,
  IntentId,
} from '../domain/types';
import { DataProfileInsights } from './DataProfileInsights';
import {
  YourDataDropzone,
  YourDataToolbar,
  type UploadedDatasetSession,
} from './YourDataPanel';

interface MyDataModalProps {
  isOpen: boolean;
  availableCharts: ChartDefinition[];
  intents: IntentDefinition[];
  uploadedData: UploadedDatasetSession | null;
  presetIntent?: IntentId | 'all';
  presetChartId?: string | null;
  onUploadData: (session: UploadedDatasetSession) => void;
  onClearData: () => void;
  onApplyDataToGallery: (
    intent?: IntentId | 'all',
    focusedProfile?: DatasetProfile,
  ) => void;
  onOpenChartGuide: (chartId: string) => void;
  onClose: () => void;
}

function formatColumnTypeTag(col: ColumnProfile): string {
  if (col.isLikelyId) return 'ID';
  if (col.inferredType === 'date') return 'date';
  if (col.inferredType === 'number') return 'num';
  return 'text';
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MyDataModal({
  isOpen,
  availableCharts,
  intents,
  uploadedData,
  presetIntent = 'all',
  presetChartId = null,
  onUploadData,
  onClearData,
  onApplyDataToGallery,
  onOpenChartGuide,
  onClose,
}: MyDataModalProps) {
  const modalRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const [selectedIntent, setSelectedIntent] = useState<IntentId | 'all'>(
    presetIntent,
  );
  const [focusedColumnKeys, setFocusedColumnKeys] = useState<string[]>([]);
  const [activeChartId, setActiveChartId] = useState<string>(
    presetChartId ?? availableCharts[0]?.id ?? 'bar-chart',
  );
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>({});
  const [aggregation, setAggregation] = useState<AggregationMode>('raw');
  const [sortOrder, setSortOrder] = useState<SortOrder>('none');
  const [topN, setTopN] = useState<number | null>(null);
  const [logScale, setLogScale] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Sync preset context whenever modal opens
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [prevUploadedData, setPrevUploadedData] =
    useState<UploadedDatasetSession | null>(uploadedData);

  if (prevIsOpen !== isOpen || prevUploadedData !== uploadedData) {
    const justOpened = !prevIsOpen && isOpen;
    const justClosed = prevIsOpen && !isOpen;
    const uploadChanged = prevUploadedData !== uploadedData;

    if (prevIsOpen !== isOpen) {
      setPrevIsOpen(isOpen);
    }
    if (uploadChanged) {
      setPrevUploadedData(uploadedData);
    }

    if (justClosed) {
      setIsExpanded(false);
      setUploadError(null);
    } else if (justOpened || uploadChanged) {
      const nextIntent = justOpened ? presetIntent : selectedIntent;
      if (justOpened) {
        setSelectedIntent(nextIntent);
      }
      if (uploadChanged) {
        setFocusedColumnKeys([]);
      }
      setUploadError(null);
      setSortOrder('none');
      setTopN(null);
      setLogScale(false);

      if (uploadedData) {
        const preferredUsable =
          presetChartId &&
          justOpened &&
          canProfilePopulateChart(presetChartId, uploadedData.profile);
        const topRec = recommendChartsForProfile(uploadedData.profile, {
          charts: availableCharts,
          intent: nextIntent,
          limit: 1,
        })[0];
        const nextChartId =
          (preferredUsable ? presetChartId : topRec?.chart.id) ??
          availableCharts[0]?.id ??
          'bar-chart';
        setActiveChartId(nextChartId);
        setColumnMapping(
          suggestColumnMapping(nextChartId, uploadedData.profile),
        );
        setAggregation(
          getDefaultAggregation(nextChartId, uploadedData.profile),
        );
      } else if (justOpened && presetChartId) {
        setActiveChartId(presetChartId);
        setColumnMapping({});
        setAggregation('raw');
      }
    }
  }

  useEffect(() => {
    if (!isOpen) return undefined;

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeBtnRef.current?.focus();

    return () => {
      previouslyFocusedRef.current?.focus();
      previouslyFocusedRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !modalRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !modalRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const activeProfile = useMemo<DatasetProfile | null>(() => {
    if (!uploadedData) return null;
    if (focusedColumnKeys.length === 0) {
      return uploadedData.profile;
    }
    return profileTable(uploadedData.table, {
      includedColumnKeys: focusedColumnKeys,
    });
  }, [uploadedData, focusedColumnKeys]);

  const activeSession = useMemo<UploadedDatasetSession | null>(() => {
    if (!uploadedData || !activeProfile) return null;
    return {
      table: uploadedData.table,
      profile: activeProfile,
    };
  }, [uploadedData, activeProfile]);

  const activeChart = useMemo(
    () =>
      availableCharts.find((c) => c.id === activeChartId) ??
      getChartById(activeChartId) ??
      availableCharts[0],
    [availableCharts, activeChartId],
  );

  const presetChart = useMemo(
    () => (presetChartId ? getChartById(presetChartId) ?? null : null),
    [presetChartId],
  );

  const roleSlots = useMemo(
    () => (activeChart ? getChartRoleSlots(activeChart.id) : []),
    [activeChart],
  );

  const mappingComplete = useMemo(
    () =>
      activeChart && activeProfile
        ? isMappingComplete(activeChart.id, columnMapping)
        : false,
    [activeChart, activeProfile, columnMapping],
  );

  const mappedDataset: TabularDataset | null = useMemo(() => {
    if (!activeChart || !uploadedData || !activeProfile || !mappingComplete) {
      return null;
    }
    try {
      return buildTabularDatasetFromMapping(
        uploadedData.table,
        activeProfile,
        activeChart.id,
        columnMapping,
        aggregation,
      );
    } catch {
      return null;
    }
  }, [
    activeChart,
    uploadedData,
    activeProfile,
    mappingComplete,
    columnMapping,
    aggregation,
  ]);

  const supportedControls = useMemo(
    () => (activeChart ? getSupportedPreviewControls(activeChart.id) : null),
    [activeChart],
  );

  const logScaleAllowed = useMemo(() => {
    if (!supportedControls?.logScale || !mappedDataset) return false;
    return canUseLogScale(mappedDataset);
  }, [supportedControls, mappedDataset]);

  const effectiveLogScale = logScale && logScaleAllowed;

  const transformedDataset = useMemo(() => {
    if (!mappedDataset || !supportedControls) return mappedDataset;
    const effectiveSort = supportedControls.sort ? sortOrder : 'none';
    const effectiveTopN = supportedControls.topN ? topN : null;
    if (effectiveSort === 'none' && effectiveTopN === null) {
      return mappedDataset;
    }
    return transformTabularDataset(mappedDataset, {
      sortOrder: effectiveSort,
      topN: effectiveTopN,
    });
  }, [mappedDataset, supportedControls, sortOrder, topN]);

  const chartOption: EChartsCoreOption | null = useMemo(() => {
    if (!activeChart || !transformedDataset) return null;
    try {
      return buildChartOption(activeChart.id, transformedDataset, {
        logScale: effectiveLogScale,
      });
    } catch {
      return null;
    }
  }, [activeChart, transformedDataset, effectiveLogScale]);

  const applyProfileSelection = (
    nextProfile: DatasetProfile,
    intentForRecs: IntentId | 'all',
  ) => {
    const topRec = recommendChartsForProfile(nextProfile, {
      charts: availableCharts,
      intent: intentForRecs,
      limit: 1,
    })[0];
    const nextChartId = topRec?.chart.id ?? activeChartId;
    setActiveChartId(nextChartId);
    setSortOrder('none');
    setTopN(null);
    setLogScale(false);
    setColumnMapping(suggestColumnMapping(nextChartId, nextProfile));
    setAggregation(getDefaultAggregation(nextChartId, nextProfile));
  };

  const handleSelectChartInStudio = (nextChartId: string) => {
    setActiveChartId(nextChartId);
    setSortOrder('none');
    setTopN(null);
    setLogScale(false);
    if (activeProfile) {
      setColumnMapping(suggestColumnMapping(nextChartId, activeProfile));
      setAggregation(getDefaultAggregation(nextChartId, activeProfile));
    }
  };

  const handleGoalChange = (nextIntent: IntentId | 'all') => {
    setSelectedIntent(nextIntent);
    if (activeProfile) {
      applyProfileSelection(activeProfile, nextIntent);
    }
  };

  const handleToggleColumnFocus = (columnKey: string) => {
    if (!uploadedData) return;
    const nextKeys = focusedColumnKeys.includes(columnKey)
      ? focusedColumnKeys.filter((k) => k !== columnKey)
      : [...focusedColumnKeys, columnKey];
    setFocusedColumnKeys(nextKeys);
    const nextProfile =
      nextKeys.length > 0
        ? profileTable(uploadedData.table, { includedColumnKeys: nextKeys })
        : uploadedData.profile;
    applyProfileSelection(nextProfile, selectedIntent);
  };

  const handleResetColumnFocus = () => {
    if (!uploadedData || focusedColumnKeys.length === 0) return;
    setFocusedColumnKeys([]);
    applyProfileSelection(uploadedData.profile, selectedIntent);
  };

  const handleMappingChange = (role: ColumnRole, columnKey: string | null) => {
    setColumnMapping((prev) => ({
      ...prev,
      [role]: columnKey,
    }));
  };

  if (!isOpen) return null;

  const showAggregationToggle =
    activeProfile !== null &&
    activeChart !== undefined &&
    !isRowLevelChart(activeChart.id) &&
    activeProfile.signals.rowGranularity === 'raw-repeated';

  const showExploreControls =
    uploadedData !== null &&
    mappedDataset !== null &&
    supportedControls !== null &&
    (supportedControls.sort ||
      supportedControls.topN ||
      supportedControls.logScale);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-scrim)] backdrop-blur-[4px] ${
        isExpanded ? 'p-0' : 'p-0 min-[901px]:p-5'
      }`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mydata-modal-title"
        className={`relative w-full bg-[var(--bg-surface)] flex flex-col overflow-hidden transition-[max-width,height,border-radius] duration-200 ${
          isExpanded
            ? 'h-full max-w-none rounded-none border-0'
            : 'h-full rounded-none border-0 min-[901px]:h-[min(92vh,880px)] min-[901px]:max-w-[1160px] min-[901px]:rounded-[18px] min-[901px]:border min-[901px]:border-[var(--border-strong)] min-[901px]:shadow-[0_24px_80px_rgba(0,0,0,0.65)]'
        }`}
      >
        {/* Top Modal Header */}
        <header className="px-5 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="mydata-modal-title"
                className="m-0 text-[18px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]"
              >
                My Data Studio
              </h2>
              <span className="rounded-full border border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] px-2 py-0.5 text-[10.5px] font-mono text-[var(--status-rec-text)]">
                100% client-side
              </span>
              {presetChart && !uploadedData && (
                <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-text)]">
                  From {presetChart.name}
                </span>
              )}
            </div>
            <p className="mt-1 mb-0 text-[12.5px] text-[var(--text-secondary)]">
              Pick the columns you care about and your goal — ChartCraft
              recommends the best chart to show them honestly.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="hidden min-[901px]:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
            >
              {isExpanded ? 'Restore' : 'Expand'}
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close My Data Studio"
              className="w-8 h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer transition-colors"
            >
              ✕
            </button>
          </div>
        </header>

        {/* Goal-steering bar */}
        <div className="px-5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center gap-2 shrink-0">
          <span className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)] mr-1">
            Goal
          </span>
          <button
            type="button"
            aria-pressed={selectedIntent === 'all'}
            onClick={() => handleGoalChange('all')}
            className={`px-2.5 py-1 rounded-full border text-[11.5px] font-medium transition-colors cursor-pointer ${
              selectedIntent === 'all'
                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            Auto-detect
          </button>
          {intents.map((intent) => {
            const active = selectedIntent === intent.id;
            return (
              <button
                key={intent.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleGoalChange(intent.id)}
                className={`px-2.5 py-1 rounded-full border text-[11.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {intent.label}
              </button>
            );
          })}
        </div>

        {/* Column Picker ("Focus columns") strip when a file is loaded */}
        {uploadedData && (
          <div className="px-5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/35 flex flex-wrap items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)] mr-1">
              Focus columns
            </span>
            {uploadedData.profile.columns.map((col) => {
              const isSelected = focusedColumnKeys.includes(col.key);
              const isDimmed =
                (focusedColumnKeys.length > 0 && !isSelected) ||
                (focusedColumnKeys.length === 0 && col.isLikelyId);
              return (
                <button
                  key={col.key}
                  type="button"
                  aria-pressed={isSelected}
                  title={
                    col.isLikelyId
                      ? `${col.label} — detected as ID/code column (deprioritized by default; click to focus anyway)`
                      : `${col.label} (${col.inferredType})`
                  }
                  onClick={() => handleToggleColumnFocus(col.key)}
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[7px] border text-[11.5px] font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : isDimmed
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span>{col.label}</span>
                  <span
                    className={`text-[9.5px] font-mono uppercase px-1 py-0 rounded ${
                      col.isLikelyId
                        ? 'bg-[var(--bg-chart-well)] text-[var(--text-muted)]'
                        : isSelected
                          ? 'bg-[var(--accent)]/20 text-[var(--accent-text)]'
                          : 'bg-[var(--bg-chart-well)] text-[var(--text-muted)]'
                    }`}
                  >
                    {formatColumnTypeTag(col)}
                  </span>
                </button>
              );
            })}
            {focusedColumnKeys.length > 0 ? (
              <button
                type="button"
                onClick={handleResetColumnFocus}
                className="ml-auto px-2 py-0.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
              >
                Reset ({focusedColumnKeys.length} focused)
              </button>
            ) : (
              <span className="ml-auto text-[11px] text-[var(--text-muted)]">
                Click 2–3 columns to narrow
              </span>
            )}
          </div>
        )}

        {/* Main Studio Body */}
        {!uploadedData || !activeSession || !activeProfile ? (
          <div className="flex-1 overflow-y-auto p-6 flex items-center justify-center">
            <div className="w-full max-w-[640px]">
              <YourDataDropzone
                error={uploadError}
                onUploadData={(session) => {
                  setUploadError(null);
                  onUploadData(session);
                }}
                onError={setUploadError}
                onDismissError={() => setUploadError(null)}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 grid grid-cols-1 min-[901px]:grid-cols-[1fr_390px] overflow-y-auto min-[901px]:overflow-hidden">
            {/* Left Live Preview Stage */}
            <div className="p-5 flex flex-col gap-3 min-h-[420px] min-[901px]:min-h-0 min-[901px]:overflow-y-auto">
              {/* Active chart bar + jump to full chart guide */}
              {activeChart && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <h3 className="m-0 text-[15.5px] font-semibold text-[var(--text-primary)] truncate">
                      {activeChart.name}
                    </h3>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-2 py-0.5 text-[10.5px] font-mono text-[var(--text-muted)] shrink-0">
                      {getIntentLabel(activeChart.primaryIntent)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenChartGuide(activeChart.id)}
                    className="px-2.5 py-1 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent-border)] cursor-pointer transition-colors shrink-0"
                  >
                    Open full chart guide →
                  </button>
                </div>
              )}

              {/* File bar + column mapping + aggregation */}
              <YourDataToolbar
                uploadedData={activeSession}
                roleSlots={roleSlots}
                columnMapping={columnMapping}
                aggregation={aggregation}
                showAggregation={showAggregationToggle}
                error={uploadError}
                onMappingChange={handleMappingChange}
                onAggregationChange={setAggregation}
                onUploadData={(session) => {
                  setUploadError(null);
                  onUploadData(session);
                }}
                onClearData={onClearData}
                onError={setUploadError}
                onDismissError={() => setUploadError(null)}
              />

              {/* Interactive ECharts Stage */}
              <div className="flex-1 min-h-[320px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-3 flex flex-col">
                {chartOption ? (
                  <div className="flex-1 min-h-[290px]">
                    <EChartCanvas
                      key={activeChart?.id}
                      option={chartOption}
                      ariaLabel={`${activeChart?.name ?? 'Chart'} preview of ${uploadedData.profile.fileName}`}
                    />
                  </div>
                ) : (
                  <div className="flex-1 min-h-[260px] flex flex-col items-center justify-center text-center px-6 gap-2">
                    <p className="m-0 text-[13.5px] font-medium text-[var(--text-primary)]">
                      {activeChart?.name ?? 'This chart'} needs different
                      columns from your file
                    </p>
                    <p className="m-0 text-[12px] text-[var(--text-secondary)] max-w-[44ch]">
                      Pick matching columns above, or select one of the
                      recommended charts on the right to preview your dataset
                      immediately.
                    </p>
                  </div>
                )}

                {showExploreControls && supportedControls && (
                  <div className="mt-2.5 pt-2.5 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2 text-[11.5px]">
                    <span className="text-[10.5px] font-mono uppercase tracking-[0.05em] text-[var(--text-muted)] mr-1">
                      Tweak view
                    </span>
                    {supportedControls.sort && (
                      <button
                        type="button"
                        onClick={() =>
                          setSortOrder((prev) =>
                            prev === 'none'
                              ? 'desc'
                              : prev === 'desc'
                                ? 'asc'
                                : 'none',
                          )
                        }
                        className={`px-2 py-0.5 rounded-[6px] border font-medium cursor-pointer transition-colors ${
                          sortOrder !== 'none'
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        Sort:{' '}
                        {sortOrder === 'none'
                          ? 'Default'
                          : sortOrder === 'desc'
                            ? 'High → Low'
                            : 'Low → High'}
                      </button>
                    )}
                    {supportedControls.topN && (
                      <button
                        type="button"
                        aria-pressed={topN === 4}
                        onClick={() =>
                          setTopN((prev) => (prev === 4 ? null : 4))
                        }
                        className={`px-2 py-0.5 rounded-[6px] border font-medium cursor-pointer transition-colors ${
                          topN === 4
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        Top 4 + Other
                      </button>
                    )}
                    {supportedControls.logScale && (
                      <button
                        type="button"
                        aria-pressed={effectiveLogScale}
                        disabled={!logScaleAllowed}
                        title={
                          logScaleAllowed
                            ? 'Switch Y axis to log scale'
                            : 'Log scale requires strictly positive values'
                        }
                        onClick={() => setLogScale((prev) => !prev)}
                        className={`px-2 py-0.5 rounded-[6px] border font-medium transition-colors ${
                          !logScaleAllowed
                            ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                            : effectiveLogScale
                              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)] cursor-pointer'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer'
                        }`}
                      >
                        Log scale
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Guided Advisor Rail */}
            <aside className="p-4 border-t min-[901px]:border-t-0 min-[901px]:border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)]/35 min-[901px]:overflow-y-auto">
              <DataProfileInsights
                profile={activeProfile}
                availableCharts={availableCharts}
                activeChartId={activeChart?.id ?? ''}
                selectedIntent={selectedIntent}
                onNavigateChart={handleSelectChartInStudio}
                onApplyDataToGallery={() =>
                  onApplyDataToGallery(selectedIntent, activeProfile)
                }
              />
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
