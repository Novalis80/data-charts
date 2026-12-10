import { describe, expect, it } from 'vitest';
import {
  buildGitHubIssueUrl,
  formatFeedbackMarkdown,
} from '../feedbackUrl';

describe('GitHub Issue Feedback URL Builder', () => {
  it('builds a structured, AI-ready GitHub Issue URL with labels and Compass context', () => {
    const url = buildGitHubIssueUrl('https://github.com/Novalis80/data-charts/', {
      category: 'scoring-tweak',
      title: 'Donut should warn earlier on 6 slices',
      details: 'With 6 similar slices, horizontal bars are much easier to read.',
      compassQuery: '?goal=part-to-whole&categories=medium&chart=donut-chart',
    });

    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe(
      'https://github.com/Novalis80/data-charts/issues/new',
    );
    expect(parsed.searchParams.get('title')).toBe(
      '[Scoring] Donut should warn earlier on 6 slices',
    );
    expect(parsed.searchParams.get('labels')).toBe('feedback,scoring');
    const body = parsed.searchParams.get('body') ?? '';
    expect(body).toContain('### Category\nScoring tweak');
    expect(body).toContain('6 similar slices');
    expect(body).toContain('?goal=part-to-whole&categories=medium&chart=donut-chart');
  });

  it('provides a safe fallback title and omits Compass context when empty', () => {
    const md = formatFeedbackMarkdown({
      category: 'bug-report',
      title: '   ',
      details: 'Gauge needle misaligned.',
      compassQuery: '',
    });
    expect(md).not.toContain('### Compass Context');

    const url = buildGitHubIssueUrl('https://github.com/Novalis80/data-charts', {
      category: 'bug-report',
      title: '',
      details: 'Gauge needle misaligned.',
    });
    const parsed = new URL(url);
    expect(parsed.searchParams.get('title')).toBe('[Bug] ChartCompass feedback');
    expect(parsed.searchParams.get('labels')).toBe('feedback,bug');
  });
});
