import { useEffect, useMemo, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import {
  buildGitHubIssueUrl,
  FEEDBACK_CATEGORIES,
  formatFeedbackMarkdown,
  type FeedbackCategory,
} from '../domain/feedbackUrl';

interface FeedbackModalProps {
  isOpen: boolean;
  compassQuery: string;
  onClose: () => void;
}

export function FeedbackModal({
  isOpen,
  compassQuery,
  onClose,
}: FeedbackModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  const [category, setCategory] =
    useState<FeedbackCategory>('chart-suggestion');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const activeCategoryMeta = useMemo(
    () =>
      FEEDBACK_CATEGORIES.find((c) => c.id === category) ??
      FEEDBACK_CATEGORIES[0],
    [category],
  );

  const draft = useMemo(
    () => ({
      category,
      title,
      details,
      compassQuery: includeContext ? compassQuery : '',
    }),
    [category, title, details, includeContext, compassQuery],
  );

  const issueUrl = useMemo(
    () => buildGitHubIssueUrl(SITE_CONFIG.githubRepoUrl, draft),
    [draft],
  );

  const handleCopyMarkdown = () => {
    const text = `# ${activeCategoryMeta.titlePrefix} ${title.trim() || 'ChartCompass feedback'}\n\n${formatFeedbackMarkdown(draft)}`;
    const markCopied = () => {
      setCopied(true);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 2000);
    };
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      void navigator.clipboard
        .writeText(text)
        .then(markCopied)
        .catch(markCopied);
    } else {
      markCopied();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px] p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-title"
        className="w-full max-w-[540px] rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden flex flex-col"
      >
        <header className="px-5 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2
                id="feedback-modal-title"
                className="m-0 text-[17px] font-semibold text-[var(--text-primary)]"
              >
                Send Feedback
              </h2>
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.05em] text-[var(--accent-text)]">
                GitHub Issues
              </span>
            </div>
            <p className="mt-1 mb-0 text-[12.5px] text-[var(--text-secondary)]">
              Report bugs, suggest new charts, or challenge a scoring rule. Your
              feedback opens as a structured GitHub Issue.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close feedback dialog"
            className="w-8 h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            ✕
          </button>
        </header>

        <div className="p-5 flex flex-col gap-4">
          {/* Category pills */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] font-mono uppercase tracking-[0.05em] text-[var(--text-muted)]">
              Category
            </span>
            <div
              role="group"
              aria-label="Feedback category"
              className="flex flex-wrap gap-1.5"
            >
              {FEEDBACK_CATEGORIES.map((item) => {
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(item.id)}
                    className={`px-2.5 py-1 rounded-full border text-[12px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary title */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="feedback-title-input"
              className="text-[11px] font-mono uppercase tracking-[0.05em] text-[var(--text-muted)]"
            >
              Short summary
            </label>
            <input
              id="feedback-title-input"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Add Marimekko chart or adjust Donut threshold"
              className="w-full rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3 py-2 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-border)] focus:outline-none"
            />
          </div>

          {/* Details */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="feedback-details-input"
              className="text-[11px] font-mono uppercase tracking-[0.05em] text-[var(--text-muted)]"
            >
              Details
            </label>
            <textarea
              id="feedback-details-input"
              rows={4}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder={activeCategoryMeta.placeholder}
              className="w-full rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3 py-2 text-[13px] leading-[1.45] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-border)] focus:outline-none resize-y"
            />
          </div>

          {/* Optional Compass state attachment */}
          {compassQuery && (
            <label className="flex items-start gap-2 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] px-3 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(event) => setIncludeContext(event.target.checked)}
                className="mt-0.5 accent-[var(--accent)] cursor-pointer"
              />
              <span className="text-[12px] text-[var(--text-secondary)] leading-[1.35]">
                Attach current Compass filters &amp; chart{' '}
                <code className="text-[11px] font-mono text-[var(--accent-text)] break-all">
                  {compassQuery}
                </code>
              </span>
            </label>
          )}
        </div>

        <footer className="px-5 py-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className={`px-3 py-1.5 rounded-[8px] border text-[12px] font-medium transition-colors cursor-pointer ${
              copied
                ? 'border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] text-[var(--status-rec-text)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            {copied ? '✓ Copied Markdown' : 'Copy formatted feedback'}
          </button>

          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px] border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[12.5px] font-semibold text-[var(--accent-text)] hover:bg-[var(--accent)]/25 no-underline transition-colors"
          >
            <span>Open GitHub Issue →</span>
          </a>
        </footer>
      </section>
    </div>
  );
}
