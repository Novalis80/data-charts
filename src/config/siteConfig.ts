/**
 * Central site & legal configuration for ChartCompass.
 * Replace the placeholder legal fields below before publishing publicly.
 */
export const SITE_CONFIG = {
  appName: 'ChartCompass',
  statusLabel: 'BETA',
  githubRepoUrl: 'https://github.com/Novalis80/data-charts',
  legal: {
    operatorName: '[Your Full Name / Company]',
    streetAddress: '[Street and House Number]',
    postalCityCountry: '[Postal Code, City, Country]',
    // Split across user + domain so the literal address is assembled in JS only when the Impressum modal opens
    emailUser: 'hello',
    emailDomain: 'example.com',
    hostingProvider: '[Your Hosting Provider, e.g. Vercel / Netlify / Cloudflare Pages]',
  },
} as const;
