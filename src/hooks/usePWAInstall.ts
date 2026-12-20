import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function detectStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const isStandaloneDisplay =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: fullscreen)').matches ||
    window.matchMedia?.('(display-mode: minimal-ui)').matches;
  const isIOSStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  const isTWA = typeof document !== 'undefined' && document.referrer.includes('android-app://');
  return Boolean(isStandaloneDisplay || isIOSStandalone || isTWA);
}

export function detectIOSDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return (
    /iphone|ipad|ipod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

export function detectAndroidDevice(): boolean {
  if (typeof window === 'undefined' || detectIOSDevice()) return false;
  return /android/i.test(window.navigator.userAgent || '');
}

export function detectIOSChrome(): boolean {
  if (!detectIOSDevice()) return false;
  return /CriOS/i.test(window.navigator.userAgent || '');
}

export function detectIOSOtherBrowser(): boolean {
  if (!detectIOSDevice() || detectIOSChrome()) return false;
  return /(FxiOS|EdgiOS|OPiOS|DuckDuckGo)/i.test(window.navigator.userAgent || '');
}

export function detectXiaomiDevice(): boolean {
  if (!detectAndroidDevice()) return false;
  const ua = window.navigator.userAgent || '';
  return /(redmi|xiaomi|poco|miui|m2\d{3}|2\d{3}[a-z0-9]{4,})/i.test(ua);
}

export function detectInAppBrowser(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  return /(Snapchat|Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Telegram|BytedanceWebview|musical_ly|TikTok|Twitter|Line\/)/i.test(
    ua
  );
}

export function detectNonChromeAndroidBrowser(): boolean {
  if (!detectAndroidDevice()) return false;
  const ua = window.navigator.userAgent || '';
  return /(MiuiBrowser|XiaoMi|HiBrowser|Phoenix|PHX|UCBrowser|HeyTapBrowser|VivoBrowser|OppoBrowser|HuaweiBrowser|Opera|OPR\/)/i.test(
    ua
  );
}

export function getChromeIntentUrl(): string | null {
  if (typeof window === 'undefined' || !detectAndroidDevice()) return null;
  const { host, pathname, search } = window.location;
  if (!host) return null;
  const cleanPath = `${pathname || '/'}${search || ''}`;
  return `intent://${host}${cleanPath}#Intent;scheme=https;package=com.android.chrome;end`;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    if (typeof window !== 'undefined' && window.__jalsaDeferredPrompt) {
      return window.__jalsaDeferredPrompt as BeforeInstallPromptEvent;
    }
    return null;
  });
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectStandaloneMode());
  const [isIOS] = useState<boolean>(() => detectIOSDevice());
  const [isIOSChrome] = useState<boolean>(() => detectIOSChrome());
  const [isIOSOtherBrowser] = useState<boolean>(() => detectIOSOtherBrowser());
  const [isAndroid] = useState<boolean>(() => detectAndroidDevice());
  const [isXiaomi] = useState<boolean>(() => detectXiaomiDevice());
  const [isInAppBrowser] = useState<boolean>(() => detectInAppBrowser());
  const [isNonChromeAndroid] = useState<boolean>(() => detectNonChromeAndroidBrowser());
  const [chromeIntentUrl] = useState<string | null>(() => getChromeIntentUrl());

  useEffect(() => {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const checkInstalled = () => {
      setIsInstalled(detectStandaloneMode());
    };

    checkInstalled();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      window.__jalsaDeferredPrompt = e;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      window.__jalsaDeferredPrompt = null;
      setDeferredPrompt(null);
    };

    mediaQuery.addEventListener?.('change', checkInstalled);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      mediaQuery.removeEventListener?.('change', checkInstalled);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    const promptEvent =
      deferredPrompt ||
      (typeof window !== 'undefined'
        ? (window.__jalsaDeferredPrompt as BeforeInstallPromptEvent | null)
        : null);
    if (!promptEvent) return false;
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        window.__jalsaDeferredPrompt = null;
        setDeferredPrompt(null);
        return true;
      }
    } catch {
      // Browser blocked or invalidated the prompt; caller will show manual steps
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isIOSChrome,
    isIOSOtherBrowser,
    isAndroid,
    isXiaomi,
    isInAppBrowser,
    isNonChromeAndroid,
    chromeIntentUrl,
    install,
  };
}
