import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  SAMPLE_UPLOAD_FILES,
  type SampleUploadFile,
} from '../data/sampleUploadFiles';
import {
  DataParseError,
  parseUploadedText,
  type ParsedTable,
} from '../domain/dataParser';
import { profileTable, type DatasetProfile } from '../domain/dataProfiler';
import type { ColumnRole, ColumnValueType } from '../domain/dataset';
import type {
  AggregationMode,
  ChartRoleSlot,
  ColumnMapping,
} from '../domain/datasetMapper';

export interface UploadedDatasetSession {
  table: ParsedTable;
  profile: DatasetProfile;
}

export const MAX_UPLOAD_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const FILE_INPUT_ACCEPT = '.csv,.tsv,.txt,.json,text/csv,application/json';

function formatTypeHint(type: ColumnValueType): string {
  if (type === 'number') return 'number';
  if (type === 'date') return 'date';
  return 'text';
}

function toPlainErrorMessage(err: unknown): string {
  if (err instanceof DataParseError) {
    return err.message;
  }
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message;
  }
  return 'Could not read this file. Try a standard CSV or JSON file.';
}

async function readAndParseFile(file: File): Promise<UploadedDatasetSession> {
  if (file.size > MAX_UPLOAD_FILE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    throw new DataParseError(
      `"${file.name}" is too large (${sizeMb} MB). Upload a CSV or JSON file under 10 MB.`,
    );
  }

  let text: string;
  try {
    text = await file.text();
  } catch {
    throw new DataParseError(
      `Could not read "${file.name}" from your device. Please try selecting the file again.`,
    );
  }

  const table = parseUploadedText(text, file.name);
  const profile = profileTable(table);
  return { table, profile };
}

function parseSampleFile(sample: SampleUploadFile): UploadedDatasetSession {
  const table = parseUploadedText(sample.content, sample.fileName);
  const profile = profileTable(table);
  return { table, profile };
}

interface UploadErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

function UploadErrorBanner({ message, onDismiss }: UploadErrorBannerProps) {
  return (
    <div
      role="alert"
      className="w-full rounded-[9px] border border-[var(--status-not-border)] bg-[var(--status-not-bg)] px-3 py-2 text-[12px] leading-[1.4] text-[var(--status-not-text)] flex items-start justify-between gap-2.5 text-left"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="shrink-0 opacity-80 hover:opacity-100 cursor-pointer text-[13px] leading-none px-0.5"
      >
        ✕
      </button>
    </div>
  );
}

interface YourDataDropzoneProps {
  error: string | null;
  onUploadData: (session: UploadedDatasetSession) => void;
  onError: (message: string) => void;
  onDismissError: () => void;
}

export function YourDataDropzone({
  error,
  onUploadData,
  onError,
  onDismissError,
}: YourDataDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const session = await readAndParseFile(file);
      onUploadData(session);
    } catch (err) {
      onError(toPlainErrorMessage(err));
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    void handleFile(file);
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const handleSampleClick = (sample: SampleUploadFile) => {
    try {
      const session = parseSampleFile(sample);
      onUploadData(session);
    } catch (err) {
      onError(toPlainErrorMessage(err));
    }
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`h-full min-h-[250px] rounded-[11px] border border-dashed px-5 py-6 flex flex-col items-center justify-center text-center gap-3.5 transition-colors ${
        isDragging
          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-canvas)]/55'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={FILE_INPUT_ACCEPT}
        onChange={handleInputChange}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />

      <div
        aria-hidden="true"
        className="w-10 h-10 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] grid place-items-center text-[var(--accent-text)]"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 13V4.5" />
          <path d="M6.5 8L10 4.5L13.5 8" />
          <path d="M3.5 13.5V15C3.5 15.83 4.17 16.5 5 16.5H15C15.83 16.5 16.5 15.83 16.5 15V13.5" />
        </svg>
      </div>

      <div className="max-w-[44ch]">
        <h3 className="m-0 text-[14.5px] font-semibold text-[var(--text-primary)]">
          {isDragging
            ? 'Drop file to preview in this chart'
            : 'Drop a CSV or JSON file here'}
        </h3>
        <p className="mt-1 mb-0 text-[12.5px] leading-[1.45] text-[var(--text-secondary)]">
          Analyzed 100% locally in your browser — your data never leaves your
          device. Supports comma or semicolon CSV, European decimals
          (1.234,50), and JSON arrays up to 10 MB.
        </p>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="px-3.5 py-1.5 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[12.5px] font-medium text-[var(--accent-text)] hover:bg-[var(--accent)]/25 cursor-pointer transition-colors"
      >
        Choose CSV or JSON file
      </button>

      {error && (
        <div className="w-full max-w-[460px]">
          <UploadErrorBanner message={error} onDismiss={onDismissError} />
        </div>
      )}

      <div className="w-full max-w-[460px] border-t border-[var(--border-subtle)] pt-3.5 mt-0.5 flex flex-col items-center gap-2">
        <span className="text-[11px] font-mono uppercase tracking-[0.05em] text-[var(--text-muted)]">
          Or try a built-in sample
        </span>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {SAMPLE_UPLOAD_FILES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              title={sample.description}
              onClick={() => handleSampleClick(sample)}
              className="px-2.5 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-colors"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface YourDataToolbarProps {
  uploadedData: UploadedDatasetSession;
  roleSlots: ChartRoleSlot[];
  columnMapping: ColumnMapping;
  aggregation?: AggregationMode;
  showAggregation?: boolean;
  error: string | null;
  onMappingChange: (role: ColumnRole, columnKey: string | null) => void;
  onAggregationChange?: (mode: AggregationMode) => void;
  onUploadData: (session: UploadedDatasetSession) => void;
  onClearData: () => void;
  onError: (message: string) => void;
  onDismissError: () => void;
}

const AGGREGATION_OPTIONS: { mode: AggregationMode; label: string }[] = [
  { mode: 'sum', label: 'Sum' },
  { mode: 'avg', label: 'Avg' },
  { mode: 'count', label: 'Count' },
  { mode: 'raw', label: 'Raw' },
];

export function YourDataToolbar({
  uploadedData,
  roleSlots,
  columnMapping,
  aggregation = 'raw',
  showAggregation = false,
  error,
  onMappingChange,
  onAggregationChange,
  onUploadData,
  onClearData,
  onError,
  onDismissError,
}: YourDataToolbarProps) {
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const { profile } = uploadedData;

  const handleReplaceChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    void readAndParseFile(file)
      .then((session) => {
        onUploadData(session);
      })
      .catch((err) => {
        onError(toPlainErrorMessage(err));
      });
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Loaded file summary pill bar */}
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[var(--status-rec-text)] shrink-0"
          />
          <span
            title={profile.fileName}
            className="text-[12.5px] font-medium text-[var(--text-primary)] truncate max-w-[210px]"
          >
            {profile.fileName}
          </span>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-mono uppercase text-[var(--text-muted)] shrink-0">
            {profile.format}
          </span>
          <span className="text-[11px] font-mono text-[var(--text-muted)] whitespace-nowrap">
            {profile.rowCount} {profile.rowCount === 1 ? 'row' : 'rows'} ·{' '}
            {profile.columnCount}{' '}
            {profile.columnCount === 1 ? 'column' : 'columns'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <input
            ref={replaceInputRef}
            type="file"
            accept={FILE_INPUT_ACCEPT}
            onChange={handleReplaceChange}
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => replaceInputRef.current?.click()}
            className="px-2 py-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-colors"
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

      {error && (
        <UploadErrorBanner message={error} onDismiss={onDismissError} />
      )}

      {/* Per-slot column mapping strip */}
      {roleSlots.length > 0 && (
        <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3 py-2 flex flex-wrap items-center gap-x-3.5 gap-y-2">
          {roleSlots.map((slot) => {
            const matchingColumns = profile.columns.filter((col) =>
              slot.acceptedTypes.includes(col.inferredType),
            );
            const currentValue = columnMapping[slot.role] ?? '';
            const isMissingRequired = slot.required && currentValue === '';
            const selectId = `column-map-${slot.role}`;

            return (
              <div
                key={slot.role}
                className="flex items-center gap-1.5 min-w-0"
              >
                <label
                  htmlFor={selectId}
                  className={`text-[11px] font-medium whitespace-nowrap ${
                    isMissingRequired
                      ? 'text-[var(--status-cond-text)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {slot.label}
                </label>
                <select
                  id={selectId}
                  value={currentValue}
                  onChange={(event) => {
                    const nextVal = event.target.value;
                    onMappingChange(slot.role, nextVal === '' ? null : nextVal);
                  }}
                  className={`h-7 max-w-[190px] rounded-[6px] border bg-[var(--bg-canvas)] px-2 text-[11.5px] text-[var(--text-primary)] cursor-pointer transition-colors ${
                    isMissingRequired
                      ? 'border-[var(--status-cond-border)]'
                      : 'border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {!slot.required && <option value="">None</option>}
                  {matchingColumns.length === 0 ? (
                    <option
                      value={slot.required ? '' : '__no_matching_column__'}
                      disabled
                    >
                      No matching column
                    </option>
                  ) : (
                    <>
                      {slot.required && currentValue === '' && (
                        <option value="">Select column…</option>
                      )}
                      {matchingColumns.map((col) => (
                        <option key={col.key} value={col.key}>
                          {col.label} ({formatTypeHint(col.inferredType)})
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>
            );
          })}

          {showAggregation && onAggregationChange && (
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-[11px] font-medium text-[var(--text-secondary)] whitespace-nowrap">
                Group by
              </span>
              <div
                role="group"
                aria-label="Row aggregation"
                className="inline-flex rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
              >
                {AGGREGATION_OPTIONS.map((opt) => {
                  const active = aggregation === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onAggregationChange(opt.mode)}
                      className={`px-2 py-0.5 rounded-[5px] text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
