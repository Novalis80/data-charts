import type { EChartsCoreOption } from 'echarts/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EChartCanvas } from '../charts/EChartCanvas';
import {
  buildChartOption,
  buildComparisonOption,
} from '../charts/optionBuilders';
import { getComparisonScenario } from '../data/comparisonScenarios';
import {
  getSampleDatasetForChart,
  hasInteractiveChart,
} from '../data/sampleDatasets';
import type { ColumnRole, TabularDataset } from '../domain/dataset';
import {
  buildTabularDatasetFromMapping,
  getChartRoleSlots,
  isMappingComplete,
  suggestColumnMapping,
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
  ChartEvaluation,
  RecommendationStatus,
} from '../domain/types';
import { ChartMiniSvg } from './ChartMiniSvg';
import { DataProfileInsights } from './DataProfileInsights';
import {
  YourDataDropzone,
  YourDataToolbar,
  type UploadedDatasetSession,
} from './YourDataPanel';

const PILL_STYLES: Record<RecommendationStatus, string> = {
  recommended:
    'bg-[var(--status-rec-bg)] border-[var(--status-rec-border)] text-[var(--status-rec-text)]',
  conditional:
    'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]',
  'not-recommended':
    'bg-[var(--status-not-bg)] border-[var(--status-not-border)] text-[var(--status-not-text)]',
};

const CALLOUT_STYLES: Record<RecommendationStatus, string> = {
  recommended:
    'bg-[var(--status-rec-bg)] border-[var(--status-rec-border)] text-[var(--status-rec-text)]',
  conditional:
    'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]',
  'not-recommended':
    'bg-[var(--status-not-bg)] border-[var(--status-not-border)] text-[var(--status-not-text)]',
};

interface ResolvedSemanticLink {
  key: string;
  relationLabel: string;
  target: ChartDefinition;
  note: string;
}

interface InspectorDrawerProps {
  evaluation: ChartEvaluation | null;
  availableCharts: ChartDefinition[];
  uploadedData: UploadedDatasetSession | null;
  initialPreviewMode?: 'explore' | 'data';
  onUploadData: (session: UploadedDatasetSession) => void;
  onClearData: () => void;
  onApplyDataToGallery: () => void;
  onClose: () => void;
  onNavigateChart: (chartId: string) => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function InspectorDrawer({
  evaluation,
  availableCharts,
  uploadedData,
  initialPreviewMode = 'explore',
  onUploadData,
  onClearData,
  onApplyDataToGallery,
  onClose,
  onNavigateChart,
}: InspectorDrawerProps) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const isOpen = evaluation !== null;

  const [previewMode, setPreviewMode] = useState<
    'explore' | 'compare' | 'data'
  >('explore');
  const [comparisonSide, setComparisonSide] = useState<'bad' | 'good'>('bad');
  const [sortOrder, setSortOrder] = useState<SortOrder>('none');
  const [topN, setTopN] = useState<number | null>(null);
  const [logScale, setLogScale] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [briefTab, setBriefTab] = useState<'tradeoffs' | 'rules' | 'mistakes'>(
    'tradeoffs',
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const chartId = evaluation?.chart.id ?? null;
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>(() =>
    chartId && uploadedData
      ? suggestColumnMapping(chartId, uploadedData.profile)
      : {},
  );
  const [prevChartId, setPrevChartId] = useState<string | null>(chartId);
  const [prevUploadedData, setPrevUploadedData] =
    useState<UploadedDatasetSession | null>(uploadedData);

  if (prevChartId !== chartId || prevUploadedData !== uploadedData) {
    const chartChanged = prevChartId !== chartId;
    const uploadChanged = prevUploadedData !== uploadedData;

    if (chartChanged) {
      setPrevChartId(chartId);
      if (
        !(previewMode === 'data' && uploadedData !== null && chartId !== null)
      ) {
        setPreviewMode(
          chartId !== null && initialPreviewMode === 'data'
            ? 'data'
            : 'explore',
        );
      }
      setComparisonSide('bad');
      setSortOrder('none');
      setTopN(null);
      setLogScale(false);
      setBriefTab('tradeoffs');
      setUploadError(null);
      if (chartId === null) {
        setIsExpanded(false);
      }
    }

    if (uploadChanged) {
      setPrevUploadedData(uploadedData);
      setUploadError(null);
      setSortOrder('none');
      setTopN(null);
      setLogScale(false);
    }

    if (chartId && uploadedData) {
      setColumnMapping(suggestColumnMapping(chartId, uploadedData.profile));
    } else {
      setColumnMapping({});
    }
  }

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return undefined;
    }
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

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
        onClose();
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !drawerRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !drawerRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const chart = evaluation?.chart ?? null;

  const sampleDataset = useMemo(
    () => (chart ? getSampleDatasetForChart(chart.id) : undefined),
    [chart],
  );

  const comparisonScenario = useMemo(
    () => (chart ? getComparisonScenario(chart.id) : undefined),
    [chart],
  );

  const supportedControls = useMemo(
    () =>
      chart
        ? getSupportedPreviewControls(chart.id)
        : { sort: false, topN: false, logScale: false },
    [chart],
  );

  const roleSlots = useMemo(
    () => (chart ? getChartRoleSlots(chart.id) : []),
    [chart],
  );

  const mappingComplete = useMemo(
    () =>
      chart && uploadedData
        ? isMappingComplete(chart.id, columnMapping)
        : false,
    [chart, uploadedData, columnMapping],
  );

  const missingRequiredSlots = useMemo(
    () =>
      roleSlots.filter((slot) => {
        if (!slot.required) return false;
        const assigned = columnMapping[slot.role];
        return typeof assigned !== 'string' || assigned.length === 0;
      }),
    [roleSlots, columnMapping],
  );

  const mappedUploadResult = useMemo<{
    dataset: TabularDataset | null;
    error: string | null;
  }>(() => {
    if (!chart || !uploadedData || !mappingComplete) {
      return { dataset: null, error: null };
    }
    try {
      return {
        dataset: buildTabularDatasetFromMapping(
          uploadedData.table,
          uploadedData.profile,
          chart.id,
          columnMapping,
        ),
        error: null,
      };
    } catch (err) {
      return {
        dataset: null,
        error:
          err instanceof Error
            ? err.message
            : 'Could not map these columns to this chart.',
      };
    }
  }, [chart, uploadedData, mappingComplete, columnMapping]);

  const activePreviewMode: 'explore' | 'compare' | 'data' =
    previewMode === 'data'
      ? 'data'
      : previewMode === 'compare' && comparisonScenario
        ? 'compare'
        : 'explore';

  const activeBaseDataset =
    activePreviewMode === 'data'
      ? (mappedUploadResult.dataset ?? undefined)
      : sampleDataset;

  const topNAllowed = Boolean(
    activeBaseDataset && activeBaseDataset.rows.length > 4,
  );
  const effectiveTopN = topNAllowed ? topN : null;

  const transformedDataset = useMemo(() => {
    if (!activeBaseDataset) return undefined;
    return transformTabularDataset(activeBaseDataset, {
      sortOrder: supportedControls.sort ? sortOrder : 'none',
      topN: supportedControls.topN ? effectiveTopN : null,
    });
  }, [activeBaseDataset, supportedControls, sortOrder, effectiveTopN]);

  const logScaleAllowed = useMemo(
    () => (transformedDataset ? canUseLogScale(transformedDataset) : false),
    [transformedDataset],
  );

  const chartOptionResult = useMemo<{
    option: EChartsCoreOption | null;
    error: string | null;
  }>(() => {
    if (!chart) return { option: null, error: null };

    if (activePreviewMode === 'compare' && comparisonScenario) {
      return {
        option: buildComparisonOption(comparisonScenario, comparisonSide, {
          reducedMotion,
        }),
        error: null,
      };
    }

    if (!transformedDataset) {
      return { option: null, error: mappedUploadResult.error };
    }

    try {
      return {
        option: buildChartOption(chart.id, transformedDataset, {
          logScale: supportedControls.logScale && logScale && logScaleAllowed,
          reducedMotion,
        }),
        error: null,
      };
    } catch (err) {
      return {
        option: null,
        error:
          err instanceof Error
            ? err.message
            : 'Could not render this chart with the selected columns.',
      };
    }
  }, [
    chart,
    activePreviewMode,
    comparisonScenario,
    comparisonSide,
    transformedDataset,
    mappedUploadResult.error,
    supportedControls.logScale,
    logScale,
    logScaleAllowed,
    reducedMotion,
  ]);

  const handleMappingChange = (role: ColumnRole, columnKey: string | null) => {
    setColumnMapping((prev) => ({
      ...prev,
      [role]: columnKey,
    }));
  };

  const handleUploadSuccess = (session: UploadedDatasetSession) => {
    setUploadError(null);
    onUploadData(session);
  };

  const handleClearUpload = () => {
    setUploadError(null);
    onClearData();
  };

  const semanticLinks = useMemo<ResolvedSemanticLink[]>(() => {
    if (!chart) return [];
    const links: ResolvedSemanticLink[] = [];

    for (const item of chart.relationships.betterAlternativeWhen) {
      const target = getChartById(item.chartId);
      if (!target) continue;
      links.push({
        key: `better-${item.chartId}`,
        relationLabel: 'Better alternative when',
        target,
        note: item.condition,
      });
    }

    for (const item of chart.relationships.oftenConfusedWith) {
      const target = getChartById(item.chartId);
      if (!target) continue;
      links.push({
        key: `confused-${item.chartId}`,
        relationLabel: 'Often confused with',
        target,
        note: item.difference,
      });
    }

    for (const item of chart.relationships.scalesBetterTo) {
      const target = getChartById(item.chartId);
      if (!target) continue;
      links.push({
        key: `scales-${item.chartId}`,
        relationLabel: 'Scales better to',
        target,
        note: item.when,
      });
    }

    for (const variantId of chart.relationships.variants) {
      const target = getChartById(variantId);
      if (!target) continue;
      links.push({
        key: `variant-${variantId}`,
        relationLabel: 'Variant',
        target,
        note: target.summary,
      });
    }

    return links;
  }, [chart]);

  if (!evaluation || !chart) {
    return null;
  }

  const intentLabel = getIntentLabel(chart.primaryIntent);
  const fitEyebrow =
    evaluation.status === 'recommended'
      ? 'Why it fits your current filters'
      : evaluation.status === 'conditional'
        ? 'Why it needs caution under your current filters'
        : 'Why it dropped under your current filters';

  return (
    <div
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className={`fixed inset-0 z-50 bg-[#050912]/72 backdrop-blur-[6px] flex items-center justify-center ${
        isExpanded ? 'p-0' : 'p-0 min-[901px]:p-6'
      }`}
    >
      <section
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspector-chart-title"
        className={`bg-[var(--bg-surface)] flex flex-col overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.55)] transition-[width,height,border-radius] duration-200 ease-out ${
          isExpanded
            ? 'w-screen h-screen rounded-none border-0'
            : 'w-screen h-screen rounded-none border-0 min-[901px]:w-full min-[901px]:max-w-[1120px] min-[901px]:h-[min(86vh,780px)] min-[901px]:rounded-[18px] min-[901px]:border min-[901px]:border-[var(--border-strong)]'
        }`}
      >
        <header className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[#0F1626]/45 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                id="inspector-chart-title"
                className="text-[20px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)]"
              >
                {chart.name}
              </h2>
              <span
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${PILL_STYLES[evaluation.status]}`}
              >
                {evaluation.statusLabel}
              </span>
              <span className="text-[11.5px] font-mono text-[var(--text-muted)]">
                {intentLabel}
              </span>
            </div>
            {/* Evergreen general description — always visible even when chart drops */}
            <p className="mt-1.5 text-[13px] leading-[1.45] text-[var(--text-secondary)] max-w-[74ch]">
              {chart.summary}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-pressed={isExpanded}
              title={
                isExpanded
                  ? 'Restore centered workspace'
                  : 'Expand to full-screen workspace'
              }
              className="hidden min-[901px]:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-colors"
            >
              <span aria-hidden="true">{isExpanded ? '⤡' : '⤢'}</span>
              <span>{isExpanded ? 'Restore' : 'Expand'}</span>
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="w-8 h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] grid place-items-center text-[15px] cursor-pointer shrink-0 transition-colors"
            >
              ✕
            </button>
          </div>
        </header>

        <div className="flex-1 min-h-0 grid grid-cols-1 min-[901px]:grid-cols-[minmax(0,1.32fr)_minmax(320px,0.88fr)] overflow-y-auto min-[901px]:overflow-hidden">
          {/* LEFT STAGE: Pinned Interactive ECharts Canvas + Mode & Data Controls */}
          <div className="px-5 py-[18px] border-b min-[901px]:border-b-0 min-[901px]:border-r border-[var(--border-subtle)] flex flex-col gap-3 min-h-0 min-[901px]:overflow-y-auto">
            {sampleDataset && (
              <>
                {/* Mode header: Explore vs. Bad vs. Good vs. Your Data */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div
                    role="tablist"
                    aria-label="Preview mode"
                    className="inline-flex items-center rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-0.5"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activePreviewMode === 'explore'}
                      onClick={() => setPreviewMode('explore')}
                      className={`px-2.5 py-1 rounded-[7px] text-[12px] font-medium transition-colors cursor-pointer ${
                        activePreviewMode === 'explore'
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      Explore
                    </button>
                    {comparisonScenario && (
                      <button
                        type="button"
                        role="tab"
                        aria-selected={activePreviewMode === 'compare'}
                        onClick={() => setPreviewMode('compare')}
                        className={`px-2.5 py-1 rounded-[7px] text-[12px] font-medium transition-colors cursor-pointer ${
                          activePreviewMode === 'compare'
                            ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                        }`}
                      >
                        Bad vs. Good
                      </button>
                    )}
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activePreviewMode === 'data'}
                      onClick={() => setPreviewMode('data')}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] text-[12px] font-medium transition-colors cursor-pointer ${
                        activePreviewMode === 'data'
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                      }`}
                    >
                      <span>Your Data</span>
                      {uploadedData && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[var(--status-rec-text)]"
                        />
                      )}
                    </button>
                  </div>

                  <span className="text-[11.5px] text-[var(--text-muted)] truncate max-w-[300px]">
                    {activePreviewMode === 'data'
                      ? uploadedData
                        ? uploadedData.profile.fileName
                        : '100% local in browser'
                      : activePreviewMode === 'compare' && comparisonScenario
                        ? comparisonScenario.dataset.title
                        : sampleDataset.title}
                  </span>
                </div>

                {/* Your Data file summary + column mapping toolbar */}
                {activePreviewMode === 'data' && uploadedData && (
                  <YourDataToolbar
                    uploadedData={uploadedData}
                    roleSlots={roleSlots}
                    columnMapping={columnMapping}
                    error={uploadError}
                    onMappingChange={handleMappingChange}
                    onUploadData={handleUploadSuccess}
                    onClearData={handleClearUpload}
                    onError={setUploadError}
                    onDismissError={() => setUploadError(null)}
                  />
                )}

                {/* Bad vs. Good toggle strip */}
                {activePreviewMode === 'compare' && comparisonScenario && (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={comparisonSide === 'bad'}
                      onClick={() => setComparisonSide('bad')}
                      className={`rounded-[9px] border px-3 py-2 text-left transition-colors cursor-pointer ${
                        comparisonSide === 'bad'
                          ? 'bg-[var(--status-not-bg)] border-[var(--status-not-border)] text-[var(--status-not-text)]'
                          : 'bg-[var(--bg-chart-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="block text-[10px] font-mono uppercase tracking-[0.06em] opacity-85">
                        Bad
                      </span>
                      <span className="block text-[12px] font-medium leading-[1.3] mt-0.5 truncate">
                        {comparisonScenario.bad.label}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={comparisonSide === 'good'}
                      onClick={() => setComparisonSide('good')}
                      className={`rounded-[9px] border px-3 py-2 text-left transition-colors cursor-pointer ${
                        comparisonSide === 'good'
                          ? 'bg-[var(--status-rec-bg)] border-[var(--status-rec-border)] text-[var(--status-rec-text)]'
                          : 'bg-[var(--bg-chart-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span className="block text-[10px] font-mono uppercase tracking-[0.06em] opacity-85">
                        Good
                      </span>
                      <span className="block text-[12px] font-medium leading-[1.3] mt-0.5 truncate">
                        {comparisonScenario.good.label}
                      </span>
                    </button>
                  </div>
                )}

                {/* Live ECharts Canvas (or Dropzone / Missing-Column Guidance in Your Data mode) */}
                <div className="flex-1 min-h-[280px] min-[901px]:min-h-[320px] rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-3.5">
                  {activePreviewMode === 'data' && !uploadedData ? (
                    <YourDataDropzone
                      error={uploadError}
                      onUploadData={handleUploadSuccess}
                      onError={setUploadError}
                      onDismissError={() => setUploadError(null)}
                    />
                  ) : activePreviewMode === 'data' &&
                    (!mappingComplete || !chartOptionResult.option) ? (
                    <div className="h-full min-h-[250px] rounded-[11px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)]/45 px-5 py-6 flex flex-col items-center justify-center text-center gap-2">
                      <span className="rounded-full border border-[var(--status-cond-border)] bg-[var(--status-cond-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--status-cond-text)]">
                        Column needed
                      </span>
                      <h3 className="m-0 text-[14.5px] font-semibold text-[var(--text-primary)]">
                        {missingRequiredSlots.length > 0
                          ? `Select a column for ${missingRequiredSlots
                              .map((slot) => slot.label)
                              .join(' and ')}`
                          : 'Unable to preview with current column mapping'}
                      </h3>
                      <p className="m-0 max-w-[44ch] text-[12.5px] leading-[1.45] text-[var(--text-secondary)]">
                        {missingRequiredSlots.length > 0
                          ? `${chart.name} requires ${missingRequiredSlots
                              .map((slot) => slot.label.toLowerCase())
                              .join(
                                ' and ',
                              )} to plot your file. Choose a column from the dropdowns above, or pick a related chart on the right.`
                          : (chartOptionResult.error ??
                            'Try choosing a different column combination above.')}
                      </p>
                    </div>
                  ) : (
                    chartOptionResult.option && (
                      <EChartCanvas
                        key={chart.id}
                        option={chartOptionResult.option}
                        ariaLabel={
                          activePreviewMode === 'data' && uploadedData
                            ? `${chart.name} preview using ${uploadedData.profile.fileName}`
                            : activePreviewMode === 'compare' &&
                                comparisonScenario
                              ? `${chart.name} ${comparisonSide === 'bad' ? 'bad' : 'good'} example: ${comparisonScenario[comparisonSide].label}`
                              : `${chart.name} interactive preview: ${sampleDataset.title}`
                        }
                      />
                    )
                  )}
                </div>

                {/* Explore & Your Data interactive data controls */}
                {(activePreviewMode === 'explore' ||
                  (activePreviewMode === 'data' &&
                    Boolean(chartOptionResult.option))) &&
                  (supportedControls.sort ||
                    supportedControls.topN ||
                    supportedControls.logScale) && (
                    <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3 py-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      {supportedControls.sort && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono uppercase tracking-[0.04em] text-[var(--text-muted)]">
                            Sort
                          </span>
                          <div className="inline-flex rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
                            {(
                              [
                                { value: 'none', label: 'Default' },
                                { value: 'desc', label: 'High → Low' },
                                { value: 'asc', label: 'Low → High' },
                              ] as const
                            ).map((item) => (
                              <button
                                key={item.value}
                                type="button"
                                aria-pressed={sortOrder === item.value}
                                onClick={() => setSortOrder(item.value)}
                                className={`px-2 py-0.5 rounded-[5px] text-[11.5px] transition-colors cursor-pointer ${
                                  sortOrder === item.value
                                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-medium'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {supportedControls.topN && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono uppercase tracking-[0.04em] text-[var(--text-muted)]">
                            Show
                          </span>
                          <div className="inline-flex rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
                            <button
                              type="button"
                              aria-pressed={effectiveTopN === null}
                              onClick={() => setTopN(null)}
                              className={`px-2 py-0.5 rounded-[5px] text-[11.5px] transition-colors cursor-pointer ${
                                effectiveTopN === null
                                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-medium'
                                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              All
                            </button>
                            <button
                              type="button"
                              disabled={!topNAllowed}
                              title={
                                !topNAllowed
                                  ? 'Already 4 or fewer categories'
                                  : 'Keep top 4 categories and group the rest into Other'
                              }
                              aria-pressed={effectiveTopN === 4}
                              onClick={() => setTopN(4)}
                              className={`px-2 py-0.5 rounded-[5px] text-[11.5px] transition-colors ${
                                !topNAllowed
                                  ? 'text-[var(--text-muted)] opacity-50 cursor-not-allowed'
                                  : effectiveTopN === 4
                                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-medium cursor-pointer'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer'
                              }`}
                            >
                              Top 4
                            </button>
                          </div>
                        </div>
                      )}

                      {supportedControls.logScale && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!logScaleAllowed}
                            aria-pressed={logScale && logScaleAllowed}
                            title={
                              logScaleAllowed
                                ? 'Toggle logarithmic value axis'
                                : 'Log scale requires all values to be greater than zero'
                            }
                            onClick={() => setLogScale((prev) => !prev)}
                            className={`px-2.5 py-1 rounded-[7px] border text-[11.5px] transition-colors ${
                              !logScaleAllowed
                                ? 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] opacity-55 cursor-not-allowed'
                                : logScale
                                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-medium cursor-pointer'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer'
                            }`}
                          >
                            Log scale
                          </button>
                          {!logScaleAllowed && (
                            <span className="text-[11px] text-[var(--text-muted)]">
                              Needs all values &gt; 0
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                {/* Bad vs. Good plain-English explanation callout */}
                {activePreviewMode === 'compare' && comparisonScenario && (
                  <div
                    className={`rounded-[10px] border px-3.5 py-2.5 text-[12.5px] leading-[1.45] flex flex-col gap-1 ${
                      comparisonSide === 'bad'
                        ? CALLOUT_STYLES['not-recommended']
                        : CALLOUT_STYLES.recommended
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="font-semibold text-[12.5px]">
                        {comparisonSide === 'bad'
                          ? `Why this breaks: ${comparisonScenario.bad.label}`
                          : `Why this works: ${comparisonScenario.good.label}`}
                      </strong>
                      <span className="text-[10.5px] font-mono opacity-80 whitespace-nowrap">
                        Same dataset
                      </span>
                    </div>
                    <p className="m-0 opacity-95">
                      {comparisonScenario[comparisonSide].explanation}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* RIGHT RAIL: Data Profile Insights (Your Data mode) or Honest Fit Callout + Tabbed Brief + Semantic Links */}
          <div className="px-5 pt-[18px] pb-7 min-[901px]:overflow-y-auto flex flex-col gap-4">
            {activePreviewMode === 'data' && uploadedData ? (
              <DataProfileInsights
                profile={uploadedData.profile}
                availableCharts={availableCharts}
                activeChartId={chart.id}
                onNavigateChart={onNavigateChart}
                onApplyDataToGallery={onApplyDataToGallery}
              />
            ) : (
              /* Honest Fit / Drop Reason Callout (separate from evergreen summary) */
              <div
                className={`rounded-[12px] border px-3.5 py-3 text-[12.5px] leading-[1.45] flex flex-col gap-1.5 ${CALLOUT_STYLES[evaluation.status]}`}
              >
                <span className="text-[10px] font-mono uppercase tracking-[0.06em] opacity-85">
                  {fitEyebrow}
                </span>
                <p className="m-0">{evaluation.primaryReason}</p>
                {evaluation.warnings.length > 1 && (
                  <ul className="m-0 pl-4 list-disc text-[12px] opacity-90 flex flex-col gap-1">
                    {evaluation.warnings.slice(1).map((warning) => (
                      <li key={`${warning.trigger}-${warning.message}`}>
                        {warning.message}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Option B: Compact Tabbed Brief (Do & Don't | Strengths & Limits | Common Mistakes) */}
            <div>
              <div
                role="tablist"
                aria-label="Chart guidance sections"
                className="flex items-center gap-1 border-b border-[var(--border-subtle)] mb-3"
              >
                {(
                  [
                    { id: 'tradeoffs', label: 'Strengths & Limits' },
                    { id: 'rules', label: "Do & Don't" },
                    { id: 'mistakes', label: 'Common Mistakes' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={briefTab === tab.id}
                    onClick={() => setBriefTab(tab.id)}
                    className={`px-2.5 py-2 text-[12px] font-medium border-b-2 -mb-px transition-colors cursor-pointer ${
                      briefTab === tab.id
                        ? 'border-[var(--accent)] text-[var(--accent-text)]'
                        : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {briefTab === 'rules' && (
                <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-3 text-[12.5px] text-[var(--text-secondary)]">
                  <div>
                    <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--status-rec-text)] mb-1.5">
                      Do
                    </h3>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                      {chart.dos.map((item) => (
                        <li key={item} className="flex gap-1.5">
                          <span
                            aria-hidden="true"
                            className="text-[var(--status-rec-text)] font-bold"
                          >
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-[var(--border-subtle)] pt-2.5">
                    <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--status-not-text)] mb-1.5">
                      Don&apos;t
                    </h3>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                      {chart.donts.map((item) => (
                        <li key={item} className="flex gap-1.5">
                          <span
                            aria-hidden="true"
                            className="text-[var(--status-not-text)] font-bold"
                          >
                            ✕
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {briefTab === 'tradeoffs' && (
                <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-3 text-[12.5px] text-[var(--text-secondary)]">
                  <div>
                    <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--status-rec-text)] mb-1.5">
                      Strengths
                    </h3>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                      {chart.pros.map((item) => (
                        <li key={item} className="flex gap-1.5">
                          <span
                            aria-hidden="true"
                            className="text-[var(--status-rec-text)] font-bold"
                          >
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-[var(--border-subtle)] pt-2.5">
                    <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--status-cond-text)] mb-1.5">
                      Watch out for
                    </h3>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                      {chart.cons.map((item) => (
                        <li key={item} className="flex gap-1.5">
                          <span
                            aria-hidden="true"
                            className="text-[var(--status-cond-text)] font-bold"
                          >
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {briefTab === 'mistakes' && (
                <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-3 text-[12.5px] text-[var(--text-secondary)]">
                  <div>
                    <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--status-cond-text)] mb-1.5">
                      Common Mistakes
                    </h3>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                      {chart.commonMistakes.map((item) => (
                        <li key={item} className="flex gap-1.5">
                          <span
                            aria-hidden="true"
                            className="text-[var(--status-cond-text)] font-bold"
                          >
                            !
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Semantic Link Cards */}
            {semanticLinks.length > 0 && (
              <div>
                <h3 className="text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)] mb-2">
                  Related charts &amp; alternatives
                </h3>
                <div className="flex flex-col gap-2">
                  {semanticLinks.map((link) => {
                    const isInteractive = hasInteractiveChart(link.target.id);
                    const content = (
                      <>
                        <div className="w-[68px] h-[40px] rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-[5px] py-1 flex items-center justify-center shrink-0">
                          <ChartMiniSvg chartId={link.target.id} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10.5px] font-mono uppercase tracking-[0.04em] text-[var(--text-muted)]">
                              {link.relationLabel}
                            </span>
                            {!isInteractive && (
                              <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.2 text-[10px] font-mono text-[var(--text-muted)]">
                                Planned
                              </span>
                            )}
                          </div>
                          <strong
                            className={`block text-[13px] font-semibold mt-0.5 ${
                              isInteractive
                                ? 'text-[var(--accent-text)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {link.target.name}
                          </strong>
                          <span className="block text-[12px] text-[var(--text-secondary)] leading-[1.35]">
                            {link.note}
                          </span>
                        </div>
                        {isInteractive ? (
                          <span
                            aria-hidden="true"
                            className="text-[var(--accent-text)] text-[14px] shrink-0"
                          >
                            →
                          </span>
                        ) : (
                          <span className="w-3 shrink-0" aria-hidden="true" />
                        )}
                      </>
                    );

                    if (isInteractive) {
                      return (
                        <button
                          key={link.key}
                          type="button"
                          onClick={() => onNavigateChart(link.target.id)}
                          className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-2.5 py-2 grid grid-cols-[68px_1fr_auto] items-center gap-3 text-left cursor-pointer transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-border)] hover:bg-[var(--bg-elevated)] hover:translate-x-0.5"
                        >
                          {content}
                        </button>
                      );
                    }

                    return (
                      <div
                        key={link.key}
                        className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)]/70 px-2.5 py-2 grid grid-cols-[68px_1fr_auto] items-center gap-3 text-left opacity-80"
                      >
                        {content}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
