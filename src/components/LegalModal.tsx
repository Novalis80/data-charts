import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';

export type LegalTab = 'impressum' | 'privacy';

interface LegalModalProps {
  activeTab: LegalTab | null;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
}

export function LegalModal({
  activeTab,
  onChangeTab,
  onClose,
}: LegalModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const isOpen = activeTab !== null;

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

  if (!activeTab) return null;

  const { legal } = SITE_CONFIG;
  const contactEmail = `${legal.emailUser}@${legal.emailDomain}`;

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
        aria-labelledby="legal-modal-title"
        className="w-full max-w-[620px] max-h-[86vh] rounded-[16px] border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden flex flex-col"
      >
        <header className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 flex items-start sm:items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <h2
              id="legal-modal-title"
              className="m-0 text-[16.5px] font-semibold text-[var(--text-primary)]"
            >
              {activeTab === 'impressum'
                ? 'Impressum (Legal Notice)'
                : 'Privacy Notice (Datenschutz)'}
            </h2>
            <div
              role="tablist"
              aria-label="Legal sections"
              className="inline-flex rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] p-0.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'impressum'}
                onClick={() => onChangeTab('impressum')}
                className={`px-2.5 py-1 rounded-[6px] text-[11.5px] font-medium cursor-pointer transition-colors ${
                  activeTab === 'impressum'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Impressum
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'privacy'}
                onClick={() => onChangeTab('privacy')}
                className={`px-2.5 py-1 rounded-[6px] text-[11.5px] font-medium cursor-pointer transition-colors ${
                  activeTab === 'privacy'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Privacy
              </button>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close legal notice"
            className="w-8 h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-chart-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            ✕
          </button>
        </header>

        <div className="p-5 overflow-y-auto text-[13px] leading-[1.6] text-[var(--text-secondary)] flex flex-col gap-4">
          {activeTab === 'impressum' ? (
            <>
              <div>
                <h3 className="m-0 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Information pursuant to § 5 DDG
                </h3>
                <p className="m-0">
                  {legal.operatorName}
                  <br />
                  {legal.streetAddress}
                  <br />
                  {legal.postalCityCountry}
                </p>
              </div>

              <div>
                <h3 className="m-0 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Contact
                </h3>
                <p className="m-0">
                  Email:{' '}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-[var(--accent-text)] hover:underline"
                  >
                    {contactEmail}
                  </a>
                </p>
              </div>

              <div>
                <h3 className="m-0 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  Liability for Content &amp; External Links
                </h3>
                <p className="m-0">
                  {SITE_CONFIG.appName} is provided as a free interactive
                  guidance tool during its public Beta. All chart guidelines and
                  heuristic checks are compiled with care, but we make no
                  warranty regarding completeness or fitness for a specific
                  business decision. External links (such as GitHub Issues) lead
                  to third-party services outside our control.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-[10px] border border-[var(--status-rec-border)] bg-[var(--status-rec-bg)] px-3.5 py-2.5 text-[12.5px] text-[var(--status-rec-text)]">
                <strong>100% local file analysis:</strong> Any CSV or JSON file
                you scan in {SITE_CONFIG.appName} is parsed and profiled
                entirely inside your browser. Your data is never uploaded,
                logged, or transmitted to any server.
              </div>

              <div>
                <h3 className="m-0 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  1. Controller (Verantwortlicher)
                </h3>
                <p className="m-0">
                  {legal.operatorName}, {legal.streetAddress},{' '}
                  {legal.postalCityCountry} · Email: {contactEmail}
                </p>
              </div>

              <div>
                <h3 className="m-0 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  2. Hosting &amp; Server Access Logs
                </h3>
                <p className="m-0">
                  When you load this static web application, our hosting
                  provider ({legal.hostingProvider}) may temporarily process
                  standard server access logs (IP address, timestamp, requested
                  path, browser user-agent) to deliver the site securely and
                  reliably (Art. 6(1)(f) GDPR).
                </p>
              </div>

              <div>
                <h3 className="m-0 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  3. Cookie-Free Analytics &amp; Local Fonts
                </h3>
                <p className="m-0">
                  {SITE_CONFIG.appName} uses privacy-friendly, cookie-free
                  analytics (Umami) to measure aggregated page visits and time
                  spent on the page. No cookies are set, no personal data or
                  uploaded file contents are collected, and visitors are never
                  tracked across sites. All display fonts are bundled locally so
                  no external font CDN requests occur.
                </p>
              </div>

              <div>
                <h3 className="m-0 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
                  4. External Feedback via GitHub Issues
                </h3>
                <p className="m-0">
                  Choosing &ldquo;Open GitHub Issue&rdquo; in the Feedback
                  dialog opens an external page on GitHub (GitHub, Inc.). No
                  data is sent until you explicitly click that link and submit
                  the issue on GitHub under GitHub&apos;s privacy policy.
                </p>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
