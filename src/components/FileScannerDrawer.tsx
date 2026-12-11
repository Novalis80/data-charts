import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { parseUploadedText } from '../domain/dataParser';
import {
  formatDatasetTraitBadges,
  profileTable,
  type ColumnProfile,
  type DatasetProfile,
  type TraitBadgeTone,
} from '../domain/dataProfiler';
import {
  YourDataDropzone,
  type UploadedDatasetSession,
} from './YourDataPanel';

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const FILE_INPUT_ACCEPT = '.csv,.tsv,.txt,.json,text/csv,application/json';

const TRAIT_TONE_STYLES: Record<TraitBadgeTone, string> = {
  neutral:
    'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]',
  caution:
    'bg-[var(--status-cond-bg)] border-[var(--status-cond-border)] text-[var(--status-cond-text)]',
  warning:
    'bg-[var(--status-not-bg)] border-[var(--status-not-border)] text-[var(--status-not-text)]',
};

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function formatColumnTypeTag(col: ColumnProfile): string {
  if (col.isLikelyId) return 'ID';
  if (col.inferredType === 'date') return 'date';
  if (col.inferredType === 'number') return 'num';
  return 'text';
}

function getDefaultCheckedKeys(profile: DatasetProfile): string[] {
  const nonIds = profile.columns
    .filter((col) => !col.isLikelyId)
    .map((col) => col.key);
  return nonIds.length > 0 ? nonIds : profile.columns.map((col) => col.key);
}

interface FileScannerDrawerProps {
  isOpen: boolean;
  uploadedData: UploadedDatasetSession | null;
  onUploadData: (session: UploadedDatasetSession) => void;
  onClearData: () => void;
  onApplyToCompass: (profile: DatasetProfile) => void;
  onClose: () => void;
}

export function FileScannerDrawer({
  isOpen,
  uploadedData,
  onUploadData,
  onClearData,
  onApplyToCompass,
  onClose,
}: FileScannerDrawerProps) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const [checkedKeys, setCheckedKeys] = useState<string[]>(() =>
    uploadedData ? getDefaultCheckedKeys(uploadedData.profile) : [],
  );
  const [prevUploadedData, setPrevUploadedData] =
    useState<UploadedDatasetSession | null>(uploadedData);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (prevUploadedData !== uploadedData) {
    setPrevUploadedData(uploadedData);
    setUploadError(null);
    setCheckedKeys(
      uploadedData ? getDefaultCheckedKeys(uploadedData.profile) : [],
    );
  }

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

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

      if (event.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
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

  const activeProfile = useMemo<DatasetProfile | null>(() => {
    if (!uploadedData) return null;
    if (checkedKeys.length === 0) return uploadedData.profile;
    return profileTable(uploadedData.table, {
      includedColumnKeys: checkedKeys,
    });
  }, [uploadedData, checkedKeys]);

  const traitBadges = useMemo(
    () => (activeProfile ? formatDatasetTraitBadges(activeProfile) : []),
    [activeProfile],
  );

  const handleReplaceFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setUploadError(
        `"${file.name}" is larger than 10 MB. Trim the file or sample a smaller slice first.`,
      );
      return;
    }
    void file
      .text()
      .then((text) => {
        const table = parseUploadedText(text, file.name);
        const profile = profileTable(table);
        setUploadError(null);
        onUploadData({ table, profile });
      })
      .catch((err) => {
        setUploadError(
          err instanceof Error
            ? err.message
            : 'Could not read that file. Make sure it is valid CSV or JSON.',
        );
      });
  };

  const handleToggleColumn = (key: string) => {
    setCheckedKeys((prev) => {
      if (prev.includes(key)) {
        // Keep at least 1 column selected so diagnostics stay meaningful
        return prev.length > 1 ? prev.filter((k) => k !== key) : prev;
      }
      return [...prev, key];
    });
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="file-scanner-title"
        className="w-full max-w-[460px] h-full bg-[var(--bg-surface)] border-l border-[var(--border-strong)] shadow-[-16px_0_48px_rgba(0,0,0,0.55)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <header className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2
                id="file-scanner-title"
                className="m-0 text-[16.5px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]"
              >
                File Shape Scanner
              </h2>
              <span className="rounded-full border border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] px-2 py-0.5 text-[10px] font-mono text-[var(--status-rec-text)]">
                100% local
              </span>
            </div>
            <p className="mt-1 mb-0 text-[12.5px] leading-[1.4] text-[var(--text-secondary)]">
              Scan a CSV or JSON to spot data traps and auto-fill your Compass
              constraints.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close File Shape Scanner"
            className="w-8 h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            ✕
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {!uploadedData || !activeProfile ? (
            <YourDataDropzone
              error={uploadError}
              onUploadData={(session) => {
                setUploadError(null);
                onUploadData(session);
              }}
              onError={setUploadError}
              onDismissError={() => setUploadError(null)}
            />
          ) : (
            <>
              {/* Step 1: Loaded file bar */}
              <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full bg-[var(--status-rec-text)] shrink-0"
                    />
                    <span
                      title={uploadedData.profile.fileName}
                      className="text-[12.5px] font-medium text-[var(--text-primary)] truncate"
                    >
                      {uploadedData.profile.fileName}
                    </span>
                  </div>
                  <span className="block mt-0.5 text-[11px] font-mono text-[var(--text-muted)]">
                    {uploadedData.profile.rowCount}{' '}
                    {uploadedData.profile.rowCount === 1 ? 'row' : 'rows'} ·{' '}
                    {uploadedData.profile.columnCount}{' '}
                    {uploadedData.profile.columnCount === 1
                      ? 'column'
                      : 'columns'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    ref={replaceInputRef}
                    type="file"
                    accept={FILE_INPUT_ACCEPT}
                    onChange={handleReplaceFile}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => replaceInputRef.current?.click()}
                    className="px-2 py-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer transition-colors"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={onClearData}
                    className="px-2 py-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--status-not-text)] hover:border-[var(--status-not-border)] hover:bg-[var(--status-not-bg)] cursor-pointer transition-colors"
                  >
                    Clear
                  </button>
                </div>
              </div>

              {uploadError && (
                <div
                  role="alert"
                  className="rounded-[9px] border border-[var(--status-not-border)] bg-[var(--status-not-bg)] px-3 py-2 text-[12px] text-[var(--status-not-text)] flex items-center justify-between gap-2"
                >
                  <span>{uploadError}</span>
                  <button
                    type="button"
                    onClick={() => setUploadError(null)}
                    aria-label="Dismiss error"
                    className="text-[11px] underline cursor-pointer shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Step 2: Columns to include (IDs auto-unchecked) */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Columns to check ({checkedKeys.length} of{' '}
                    {uploadedData.profile.columns.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      setCheckedKeys(
                        getDefaultCheckedKeys(uploadedData.profile),
                      )
                    }
                    className="text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer transition-colors"
                  >
                    Reset defaults
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {uploadedData.profile.columns.map((col) => {
                    const checked = checkedKeys.includes(col.key);
                    return (
                      <button
                        key={col.key}
                        type="button"
                        aria-pressed={checked}
                        title={
                          col.isLikelyId
                            ? `${col.label} — detected as ID/code (unchecked by default)`
                            : `${col.label} (${col.inferredType})`
                        }
                        onClick={() => handleToggleColumn(col.key)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] border text-[11.5px] font-medium transition-colors cursor-pointer ${
                          checked
                            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <span aria-hidden="true" className="text-[10px]">
                          {checked ? '✓' : '+'}
                        </span>
                        <span>{col.label}</span>
                        <span className="text-[9.5px] font-mono uppercase opacity-75">
                          {formatColumnTypeTag(col)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Diagnostic Readout */}
              <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-3.5 flex flex-col gap-3.5">
                {traitBadges.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <h3 className="m-0 text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      Detected shape
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {traitBadges.map((badge) => (
                        <span
                          key={badge.id}
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${TRAIT_TONE_STYLES[badge.tone]}`}
                        >
                          {badge.label}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {activeProfile.insights.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <h3 className="m-0 text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--accent-text)]">
                      Patterns spotted
                    </h3>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                      {activeProfile.insights.map((insight) => (
                        <li
                          key={insight.id}
                          className="rounded-[9px] border border-[var(--accent-border)] bg-[var(--accent-soft)]/70 px-3 py-2 text-[12px] leading-[1.4]"
                        >
                          <strong className="block font-semibold text-[var(--accent-text)]">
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

                <div className="flex flex-col gap-1.5">
                  <h3 className="m-0 text-[10.5px] font-mono uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    Data traps (Aha-Checks)
                  </h3>
                  {activeProfile.ahaChecks.length === 0 ? (
                    <div className="rounded-[9px] border border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] px-3 py-2 text-[12px] leading-[1.4] text-[var(--status-rec-text)] flex items-center gap-2">
                      <span aria-hidden="true" className="font-bold">
                        ✓
                      </span>
                      <span>
                        Clean shape — no common chart traps detected in selected
                        columns
                      </span>
                    </div>
                  ) : (
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                      {activeProfile.ahaChecks.map((check) => (
                        <li
                          key={check.id}
                          className={`rounded-[9px] border px-3 py-2 text-[12px] leading-[1.4] ${
                            check.severity === 'warning'
                              ? 'border-[var(--status-cond-border)] bg-[var(--status-cond-bg)] text-[var(--status-cond-text)]'
                              : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          }`}
                        >
                          <strong className="block font-semibold">
                            {check.title}
                          </strong>
                          <p className="m-0 mt-0.5 opacity-95">
                            {check.message}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {uploadedData && activeProfile && (
          <footer className="px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 flex items-center justify-between gap-3 shrink-0">
            <span className="text-[11.5px] text-[var(--text-muted)]">
              Sets Compass constraints from these columns
            </span>
            <button
              type="button"
              onClick={() => {
                onApplyToCompass(activeProfile);
                onClose();
              }}
              className="px-3.5 py-2 rounded-[9px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[12.5px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)]/25 transition-colors cursor-pointer shrink-0"
            >
              Apply to Compass →
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
