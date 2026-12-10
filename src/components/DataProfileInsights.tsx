import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatDatasetTraitBadges,
  type DatasetProfile,
  type TraitBadgeTone,
} from '../domain/dataProfiler';
import { recommendChartsForProfile } from '../domain/datasetMapper';
import type {
  ChartDefinition,
  IntentId,
  RecommendationStatus,
} from '../domain/types';
import { ChartMiniSvg } from './ChartMiniSvg';

const TRAIT_TONE_STYLES: Record<TraitBadgeTone, string> = {
  neutral:
    'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]',
  caution:
    'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]',
  warning:
    'bg-[var(--status-not-bg)] border-[var(--status-not-border)] text-[var(--status-not-text)]',
};

const PILL_STYLES: Record<RecommendationStatus, string> = {
  recommended:
    'bg-[var(--status-rec-bg)] border-[var(--status-rec-border)] text-[var(--status-rec-text)]',
  conditional:
    'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]',
  'not-recommended':
    'bg-[var(--status-not-bg)] border-[var(--status-not-border)] text-[var(--status-not-text)]',
};

interface DataProfileInsightsProps {
  profile: DatasetProfile;
  availableCharts: ChartDefinition[];
  activeChartId: string;
  selectedIntent?: IntentId | 'all';
  onNavigateChart: (chartId: string) => void;
  onApplyDataToGallery: () => void;
}

export function DataProfileInsights({
  profile,
  availableCharts,
  activeChartId,
  selectedIntent = 'all',
  onNavigateChart,
  onApplyDataToGallery,
}: DataProfileInsightsProps) {
  const [justApplied, setJustApplied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setJustApplied(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [profile]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const traitBadges = useMemo(
    () => formatDatasetTraitBadges(profile),
    [profile],
  );

  const topRecommendations = useMemo(
    () =>
      recommendChartsForProfile(profile, {
        charts: availableCharts,
        intent: selectedIntent,
        limit: 3,
      }),
    [profile, availableCharts, selectedIntent],
  );

  const handleScoreGallery = () => {
    onApplyDataToGallery();
    setJustApplied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustApplied(false);
      timerRef.current = null;
    }, 2200);
  };

  return (
    <section
      aria-label="Uploaded data insights"
      className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg-chart-well)] p-3.5 flex flex-col gap-3.5"
    >
      {/* Header + explicit Score Gallery action */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--accent-text)]">
          Your data profile
        </span>
        <button
          type="button"
          onClick={handleScoreGallery}
          className={`px-2.5 py-1 rounded-[7px] border text-[11.5px] font-medium transition-colors cursor-pointer ${
            justApplied
              ? 'border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] text-[var(--status-rec-text)]'
              : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)] hover:bg-[var(--accent)]/25'
          }`}
        >
          {justApplied ? '✓ Applied to gallery' : 'Score gallery with my data'}
        </button>
      </div>

      {/* Plain-English detected trait badges */}
      {traitBadges.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Detected dataset traits"
        >
          {traitBadges.map((badge) => (
            <span
              key={badge.id}
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${TRAIT_TONE_STYLES[badge.tone]}`}
            >
              {badge.label}
            </span>
          ))}
        </div>
      )}

      {/* Key statistical insights */}
      {profile.insights.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <h3 className="m-0 text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--accent-text)]">
            What we found
          </h3>
          <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
            {profile.insights.map((insight) => (
              <li
                key={insight.id}
                className="rounded-[9px] border border-[var(--accent-border)] bg-[var(--accent-soft)]/70 px-3 py-2 text-[12px] leading-[1.4] text-[var(--text-primary)]"
              >
                <strong className="block font-semibold text-[12px] text-[var(--accent-text)]">
                  {insight.title}
                </strong>
                <p className="m-0 mt-0.5 text-[var(--text-secondary)]">
                  {insight.message}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Aha-Checks */}
      <div className="flex flex-col gap-1.5">
        <h3 className="m-0 text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)]">
          Aha-Checks
        </h3>
        {profile.ahaChecks.length === 0 ? (
          <div className="rounded-[9px] border border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] px-3 py-2 text-[12px] leading-[1.4] text-[var(--status-rec-text)] flex items-center gap-2">
            <span aria-hidden="true" className="font-bold">
              ✓
            </span>
            <span>Clean dataset — no common traps detected</span>
          </div>
        ) : (
          <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
            {profile.ahaChecks.map((check) => (
              <li
                key={check.id}
                className={`rounded-[9px] border px-3 py-2 text-[12px] leading-[1.4] ${
                  check.severity === 'warning'
                    ? 'border-[var(--status-cond-border)] bg-[var(--status-cond-bg)] text-[var(--status-cond-text)]'
                    : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                }`}
              >
                <strong className="block font-semibold text-[12px]">
                  {check.title}
                </strong>
                <p className="m-0 mt-0.5 opacity-95">{check.message}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Top-3 chart recommendations */}
      <div className="flex flex-col gap-2">
        <h3 className="m-0 text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)]">
          Top charts for your data
        </h3>
        {topRecommendations.length === 0 ? (
          <div className="rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-[12px] leading-[1.4] text-[var(--text-secondary)]">
            No charts can plot this file yet — add at least one numeric column
            to unlock chart recommendations.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {topRecommendations.map((item) => {
              const isCurrent = item.chart.id === activeChartId;
              const cardContent = (
                <>
                  <div className="w-[68px] h-[40px] rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-[5px] py-1 flex items-center justify-center shrink-0">
                    <ChartMiniSvg chartId={item.chart.id} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <strong
                        className={`text-[13px] font-semibold ${
                          isCurrent
                            ? 'text-[var(--text-primary)]'
                            : 'text-[var(--accent-text)]'
                        }`}
                      >
                        {item.chart.name}
                      </strong>
                      <span
                        className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium leading-none whitespace-nowrap ${PILL_STYLES[item.status]}`}
                      >
                        {item.statusLabel}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-mono leading-none text-[var(--accent-text)] whitespace-nowrap">
                          Viewing now
                        </span>
                      )}
                    </div>
                    <span className="block text-[11.5px] text-[var(--text-secondary)] leading-[1.35] mt-0.5">
                      {item.primaryReason}
                    </span>
                  </div>
                  {!isCurrent && (
                    <span
                      aria-hidden="true"
                      className="text-[var(--accent-text)] text-[14px] shrink-0"
                    >
                      →
                    </span>
                  )}
                </>
              );

              return (
                <button
                  key={item.chart.id}
                  type="button"
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => {
                    if (!isCurrent) {
                      onNavigateChart(item.chart.id);
                    }
                  }}
                  className={
                    isCurrent
                      ? 'w-full rounded-[10px] border border-[var(--accent-border)] bg-[var(--bg-surface)] px-2.5 py-2 grid grid-cols-[68px_1fr] items-center gap-3 text-left cursor-default'
                      : 'w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2 grid grid-cols-[68px_1fr_auto] items-center gap-3 text-left cursor-pointer transition-[border-color,background-color,transform] duration-150 hover:border-[var(--accent-border)] hover:bg-[var(--bg-elevated)] hover:translate-x-0.5'
                  }
                >
                  {cardContent}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
