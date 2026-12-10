/**
 * Central site & legal configuration for ChartCompass.
 * Replace the placeholder legal fields below before publishing publicly.
 */
export const SITE_CONFIG = {
  appName: 'ChartCompass',
  statusLabel: 'BETA',
  githubRepoUrl: 'https://github.com/Novalis80/data-charts',
  analytics: {
    // Cookie-free Umami analytics (loaded only in production builds; swap URL + ID to self-host)
    umamiScriptUrl: 'https://cloud.umami.is/script.js',
    umamiWebsiteId: '1649399f-bad1-4950-92b7-664eba3833f2',
  },
  legal: {
    operatorName: 'Benjamin Bellersen',
    streetAddress: 'Deventerweg 25',
    postalCityCountry: '48317 Drensteinfurt',
    // Split across user + domain so the literal address is assembled in JS only when the Impressum modal opens
    emailUser: 'contact',
    emailDomain: 'chartcompass.dev',
    hostingProvider: 'all-inkl.com',
  },
} as const;
