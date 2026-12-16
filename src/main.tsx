import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import { App } from './app/App';
import { initPrivacyAnalytics } from './utils/analytics';

if (typeof window !== 'undefined') {
  try {
    const redirect = sessionStorage.getItem('ghp_redirect');
    if (redirect) {
      sessionStorage.removeItem('ghp_redirect');
      window.history.replaceState(null, '', redirect);
    }
  } catch {
    // ignore storage access issues
  }

  initPrivacyAnalytics();

  if ('serviceWorker' in navigator) {
    registerSW({ immediate: true });
  }
}

const rootEl = document.getElementById('root')!;
const appNode = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, appNode);
} else {
  createRoot(rootEl).render(appNode);
}
