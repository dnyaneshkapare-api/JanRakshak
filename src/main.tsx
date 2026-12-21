import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applyTheme, getInitialTheme} from './components/LanguageThemeControls';

// Apply saved theme immediately on boot
applyTheme(getInitialTheme());

// Early global listener for Google Maps auth / quota / runtime errors
(window as unknown as { gm_authFailure?: () => void }).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-map-error', { detail: 'auth_failure' }));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  origConsoleError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  } else if (
    msg.includes('InvalidKeyMapError') ||
    msg.includes('RefererNotAllowedMapError') ||
    msg.includes('ApiNotActivatedMapError') ||
    msg.includes('BillingNotEnabledMapError') ||
    msg.includes('ApiTargetBlockedMapError') ||
    msg.includes('ApiProjectMapError') ||
    msg.includes('MapIdNotFoundError') ||
    msg.includes('Google Maps JavaScript API error')
  ) {
    window.dispatchEvent(new CustomEvent('gmp-map-error', { detail: msg }));
  }
};

// Register lightweight service worker for offline directory access
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
