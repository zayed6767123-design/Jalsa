import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';
import '@fontsource/readex-pro/400.css';
import '@fontsource/readex-pro/500.css';
import '@fontsource/readex-pro/600.css';
import '@fontsource/readex-pro/700.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

// Capture Chrome/Android install prompt as early as possible before React mounts
declare global {
  interface Window {
    __jalsaDeferredPrompt?: Event | null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    window.__jalsaDeferredPrompt = e;
  });

  // Prevent browser pinch-to-zoom, Safari gesture zoom, and browser long-press menu
  const preventEvent = (e: Event) => e.preventDefault();
  document.addEventListener('gesturestart', preventEvent, { passive: false });
  document.addEventListener('gesturechange', preventEvent, { passive: false });
  document.addEventListener('gestureend', preventEvent, { passive: false });
  document.addEventListener(
    'touchmove',
    (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  window.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
      }
    },
    { passive: false }
  );
  document.addEventListener('contextmenu', (e: MouseEvent) => {
    const target = e.target;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      return;
    }
    e.preventDefault();
  });
}

registerSW({
  immediate: true,
  onNeedReload() {
    try {
      const now = Date.now();
      const last = Number(sessionStorage.getItem('jalsa_sw_reload_at') || '0');
      if (now - last < 15000) return;
      sessionStorage.setItem('jalsa_sw_reload_at', String(now));
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  },
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
