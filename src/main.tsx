import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/barlow-condensed/800.css';
import App from './App';
import { SITE_CONFIG } from './config/siteConfig';
import './index.css';

if (
  import.meta.env.PROD &&
  SITE_CONFIG.analytics.umamiScriptUrl &&
  SITE_CONFIG.analytics.umamiWebsiteId &&
  !document.querySelector('script[data-umami-analytics="true"]')
) {
  const script = document.createElement('script');
  script.defer = true;
  script.src = SITE_CONFIG.analytics.umamiScriptUrl;
  script.dataset.websiteId = SITE_CONFIG.analytics.umamiWebsiteId;
  script.dataset.umamiAnalytics = 'true';
  document.head.appendChild(script);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
