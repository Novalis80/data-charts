export type FeedbackCategory =
  | 'chart-suggestion'
  | 'scoring-tweak'
  | 'bug-report'
  | 'general';

export interface FeedbackDraft {
  category: FeedbackCategory;
  title: string;
  details: string;
  compassQuery?: string;
}

export interface FeedbackCategoryMeta {
  id: FeedbackCategory;
  label: string;
  githubLabel: string;
  titlePrefix: string;
  placeholder: string;
}

export const FEEDBACK_CATEGORIES: FeedbackCategoryMeta[] = [
  {
    id: 'chart-suggestion',
    label: 'Chart suggestion',
    githubLabel: 'chart-suggestion',
    titlePrefix: '[Chart]',
    placeholder:
      'Which chart type or Bad vs. Good comparison should we add, and what real-world case does it help with?',
  },
  {
    id: 'scoring-tweak',
    label: 'Scoring tweak',
    githubLabel: 'scoring',
    titlePrefix: '[Scoring]',
    placeholder:
      'Which chart felt scored too high or too low under your constraints, and why?',
  },
  {
    id: 'bug-report',
    label: 'Bug report',
    githubLabel: 'bug',
    titlePrefix: '[Bug]',
    placeholder:
      'What did you expect to happen, what happened instead, and which browser/device were you using?',
  },
  {
    id: 'general',
    label: 'General feedback',
    githubLabel: 'feedback',
    titlePrefix: '[Feedback]',
    placeholder:
      'Share ideas, UX rough edges, or anything else that would make ChartCompass more useful.',
  },
];

function getCategoryMeta(category: FeedbackCategory): FeedbackCategoryMeta {
  return (
    FEEDBACK_CATEGORIES.find((item) => item.id === category) ??
    FEEDBACK_CATEGORIES[3]
  );
}

export function formatFeedbackMarkdown(draft: FeedbackDraft): string {
  const meta = getCategoryMeta(draft.category);
  const cleanDetails = draft.details.trim() || '_No additional details provided._';
  const lines = [
    `### Category`,
    meta.label,
    '',
    `### Details`,
    cleanDetails,
  ];

  if (draft.compassQuery && draft.compassQuery.trim() !== '') {
    lines.push('', `### Compass Context`, `\`${draft.compassQuery.trim()}\``);
  }

  lines.push('', '---', '_Submitted via ChartCompass Beta Feedback_');
  return lines.join('\n');
}

export function buildGitHubIssueUrl(
  repoUrl: string,
  draft: FeedbackDraft,
): string {
  const base = repoUrl.replace(/\/+$/, '');
  const meta = getCategoryMeta(draft.category);
  const cleanTitle = draft.title.trim();
  const fullTitle = cleanTitle
    ? `${meta.titlePrefix} ${cleanTitle}`
    : `${meta.titlePrefix} ChartCompass feedback`;

  const params = new URLSearchParams();
  params.set('title', fullTitle);
  params.set('labels', `feedback,${meta.githubLabel}`);
  params.set('body', formatFeedbackMarkdown(draft));

  return `${base}/issues/new?${params.toString()}`;
}
