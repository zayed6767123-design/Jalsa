import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppLanguage } from '../types/game';

import { soundFX } from '../utils/sound';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full' | 'banner';
  language?: AppLanguage;
  soundEnabled?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  language = 'ar',
  soundEnabled = true,
}) => {
  const { isInstallable, isInstalled, isIOS, isInAppBrowser, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const isEn = language === 'en';

  // When running as an installed standalone app on the phone, hide install UI
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    soundFX.tap(soundEnabled);
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const guideModal =
    showGuide &&
    typeof document !== 'undefined' &&
    createPortal(
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
        onClick={() => setShowGuide(false)}
      >
      <div
        className="w-full max-w-sm rounded-3xl bg-[var(--bg-card)] p-6 shadow-2xl border border-[var(--border-card)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)]">
            {isEn
              ? isInAppBrowser
                ? 'Open in Phone Browser First'
                : isIOS
                  ? 'Install Jalsa on iPhone'
                  : 'Install Jalsa as an App'
              : isInAppBrowser
                ? 'افتح الرابط في متصفح جوالك أولاً'
                : isIOS
                  ? 'تثبيت جلسة على iPhone'
                  : 'تثبيت جلسة كتطبيق على هاتفك'}
          </h3>
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              setShowGuide(false);
            }}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label={isEn ? 'Close' : 'إغلاق'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isInAppBrowser ? (
          <ol className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
            <li className="flex items-start gap-2.5">
              <span className="tabular-nums font-bold text-[var(--accent)]">1.</span>
              <span>
                {isEn
                  ? 'Tap the menu (⋯ or Share) in this app and choose "Open in Safari" or "Open in Chrome".'
                  : 'اضغط القائمة (⋯ أو مشاركة) واختر «فتح في Chrome» أو «فتح في Safari».'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="tabular-nums font-bold text-[var(--accent)]">2.</span>
              <span>
                {isEn
                  ? 'Then install Jalsa from there so it opens full-screen without browser bars.'
                  : 'بعدها اضغط تثبيت التطبيق ليفتح كبرنامج مستقل بدون شريط المتصفح.'}
              </span>
            </li>
          </ol>
        ) : isIOS ? (
          <ol className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
            <li className="flex items-start gap-2.5">
              <span className="tabular-nums font-bold text-[var(--accent)]">1.</span>
              <span>
                {isEn ? (
                  <>
                    Tap the{' '}
                    <strong className="text-[var(--text-main)] inline-flex items-center gap-1">
                      Share <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" />
                    </strong>{' '}
                    button in Safari.
                  </>
                ) : (
                  <>
                    اضغط على زر{' '}
                    <strong className="text-[var(--text-main)] inline-flex items-center gap-1">
                      المشاركة <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" />
                    </strong>{' '}
                    في سفاري.
                  </>
                )}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="tabular-nums font-bold text-[var(--accent)]">2.</span>
              <span>
                {isEn ? (
                  <>
                    Choose <strong className="text-[var(--text-main)]">Add to Home Screen</strong>{' '}
                    to play standalone offline anytime.
                  </>
                ) : (
                  <>
                    اختر <strong className="text-[var(--text-main)]">إضافة إلى الصفحة الرئيسية</strong>{' '}
                    ليعمل كتطبيق مستقل بدون إنترنت أو متصفح.
                  </>
                )}
              </span>
            </li>
          </ol>
        ) : (
          <div className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
            <ol className="space-y-2.5">
              <li className="flex items-start gap-2.5">
                <span className="tabular-nums font-bold text-[var(--accent)]">1.</span>
                <span>
                  {isEn
                    ? 'Open the site directly in Chrome on your phone (not an in-app browser).'
                    : 'افتح التطبيق مباشرة من رابط الموقع في متصفح Chrome على هاتفك.'}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="tabular-nums font-bold text-[var(--accent)]">2.</span>
                <span>
                  {isEn ? (
                    <>
                      Tap the browser menu (⋮), choose{' '}
                      <strong className="text-[var(--text-main)]">Add to Home screen</strong> →{' '}
                      <strong className="text-[var(--text-main)]">Install</strong> (not Create
                      shortcut) so it opens standalone without Chrome.
                    </>
                  ) : (
                    <>
                      اضغط قائمة المتصفح (⋮) ثم اختر{' '}
                      <strong className="text-[var(--text-main)]">تثبيت التطبيق (Install)</strong>{' '}
                      وليس «إنشاء اختصار»، ليفتح كتطبيق مستقل بدون متصفح.
                    </>
                  )}
                </span>
              </li>
            </ol>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            soundFX.tap(soundEnabled);
            setShowGuide(false);
          }}
          className="mt-5 w-full min-h-[46px] rounded-2xl bg-[var(--accent)] py-2.5 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
        >
          {isEn ? 'Got it' : 'فهمت'}
        </button>
      </div>
    </div>,
    document.body
  );

  if (variant === 'banner') {
    return (
      <>
        <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-3.5 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <div className="min-w-0 text-start">
              <p className="text-xs font-bold text-[var(--text-main)] truncate">
                {isEn ? 'Install Jalsa on your phone' : 'ثبّت «جلسة» كتطبيق على هاتفك'}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">
                {isEn
                  ? 'Standalone app icon · Plays 100% offline'
                  : 'أيقونة مستقلة · يعمل أوفلاين بدون إنترنت'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallClick}
            className="min-h-[42px] flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-[var(--accent-fg)] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isEn ? 'Install' : 'تثبيت'}</span>
          </button>
        </div>
        {guideModal}
      </>
    );
  }

  if (variant === 'full') {
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Install App on Your Phone' : 'تثبيت التطبيق على هاتفك'}</span>
        </button>
        {guideModal}
      </>
    );
  }

  if (!isInstallable && !isIOS) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="min-h-[38px] flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-fg)] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isEn ? 'Install' : 'تثبيت'}</span>
      </button>
      {guideModal}
    </>
  );
};
