import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, ExternalLink, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppLanguage } from '../types/game';
import { copyTextSafely } from '../utils/share';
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
  const {
    isInstallable,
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
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  const isEn = language === 'en';

  // When running as an installed standalone app on the phone, hide install UI
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    soundFX.tap(soundEnabled);
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    soundFX.tap(soundEnabled);
    const ok = await copyTextSafely(window.location.href);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const needsChromeSwitch = (isInAppBrowser || isNonChromeAndroid) && !isIOS;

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
                ? needsChromeSwitch || isInAppBrowser
                  ? 'Open in Phone Browser First'
                  : isIOS
                    ? 'Install Jalsa on iPhone'
                    : 'Install Jalsa as an App'
                : needsChromeSwitch || isInAppBrowser
                  ? 'افتح الرابط في متصفح جوالك أولاً'
                  : isIOS
                    ? 'تثبيت جلسة على iPhone'
                    : 'تثبيت جلسة كتطبيق مستقل'}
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

          {needsChromeSwitch ? (
            <div className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
              <p>
                {isEn
                  ? 'This browser creates shortcuts instead of a real app. Open Jalsa in Google Chrome to install it standalone:'
                  : 'هذا المتصفح ينشئ اختصار صفحة فقط بدل تطبيق مستقل. افتح جلسة في Google Chrome لتتثبت كلعبة مستقلة:'}
              </p>
              {chromeIntentUrl && (
                <a
                  href={chromeIntentUrl}
                  className="btn-arcade w-full min-h-[46px] rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-bold text-sm flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Open in Google Chrome' : 'فتح في Google Chrome للتثبيت'}</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>{isEn ? 'Link copied!' : 'تم نسخ الرابط!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Copy website link' : 'نسخ رابط اللعبة'}</span>
                  </>
                )}
              </button>
              {isXiaomi && (
                <p className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-card)] p-2.5 text-[11px] leading-relaxed">
                  {isEn
                    ? 'Redmi / Xiaomi tip: If no icon appears after installing, enable "Home screen shortcuts" permission for Chrome in Settings → Apps.'
                    : 'ملاحظة لأجهزة ريدمي وشاومي: إذا لم تظهر الأيقونة بعد التثبيت، فعّل صلاحية «اختصارات الشاشة الرئيسية» لمتصفح Chrome من إعدادات الجوال ← التطبيقات.'}
                </p>
              )}
            </div>
          ) : isInAppBrowser && isIOS ? (
            <div className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
              <p>
                {isEn
                  ? 'Apple only allows adding standalone apps from Safari or Chrome (not inside chat/social apps):'
                  : 'آيفون لا يسمح بتثبيت التطبيق من داخل تطبيقات المحادثة والتواصل مباشرة. افتح الرابط أولاً:'}
              </p>
              <ol className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">1.</span>
                  <span>
                    {isEn
                      ? 'Tap the menu (⋯ or Share) and choose "Open in Safari" (or copy the link below and paste it in Safari).'
                      : 'اضغط القائمة (⋯ أو مشاركة) واختر «فتح في Safari» (أو انسخ الرابط والصقه في Safari).'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">2.</span>
                  <span>
                    {isEn
                      ? 'Tap Share → "Add to Home Screen" → "Add".'
                      : 'بعدها اضغط مشاركة ← «إضافة إلى الصفحة الرئيسية» ← «إضافة» ليفتح كتطبيق مستقل.'}
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>{isEn ? 'Link copied!' : 'تم نسخ الرابط!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Copy link for Safari' : 'نسخ الرابط لفتحه في Safari'}</span>
                  </>
                )}
              </button>
            </div>
          ) : isIOS && isIOSChrome ? (
            <div className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
              <p className="text-xs">
                {isEn
                  ? 'Apple blocks automatic install popups on iPhone, so add it in 3 quick taps from Chrome (iOS 16.4+):'
                  : 'آبل تمنع نافذة التثبيت التلقائية على آيفون، لكن تقدر تضيفها من Chrome بثلاث ضغطات (على إصدار iOS 16.4 فأحدث):'}
              </p>
              <ol className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">1.</span>
                  <span>
                    {isEn ? (
                      <>
                        Tap the{' '}
                        <strong className="text-[var(--text-main)] inline-flex items-center gap-1">
                          Share <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" />
                        </strong>{' '}
                        icon inside the address bar at the top.
                      </>
                    ) : (
                      <>
                        اضغط أيقونة{' '}
                        <strong className="text-[var(--text-main)] inline-flex items-center gap-1">
                          المشاركة <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" />
                        </strong>{' '}
                        الموجودة داخل شريط العنوان بالأعلى.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">2.</span>
                  <span>
                    {isEn ? (
                      <>
                        Scroll down and tap{' '}
                        <strong className="text-[var(--text-main)]">Add to Home Screen</strong>.
                      </>
                    ) : (
                      <>
                        انزل للأسفل واختر{' '}
                        <strong className="text-[var(--text-main)]">إضافة إلى الصفحة الرئيسية</strong>.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">3.</span>
                  <span>
                    {isEn ? (
                      <>
                        Tap <strong className="text-[var(--text-main)]">Add</strong> — it will appear
                        as a full-screen offline app icon.
                      </>
                    ) : (
                      <>
                        اضغط <strong className="text-[var(--text-main)]">إضافة</strong> — وستظهر كأيقونة
                        تطبيق مستقل بدون شريط متصفح وبدون نت.
                      </>
                    )}
                  </span>
                </li>
              </ol>
              <p className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-card)] p-2.5 text-[11px] leading-relaxed">
                {isEn
                  ? 'If "Add to Home Screen" does not show in Chrome, copy the link and open it in Safari.'
                  : 'إذا لم يظهر خيار «إضافة إلى الصفحة الرئيسية» في Chrome، انسخ الرابط وافتحه في Safari.'}
              </p>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>{isEn ? 'Link copied!' : 'تم نسخ الرابط!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Copy link for Safari' : 'نسخ الرابط لفتحه في Safari'}</span>
                  </>
                )}
              </button>
            </div>
          ) : isIOS ? (
            <div className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
              <p className="text-xs">
                {isEn
                  ? isIOSOtherBrowser
                    ? 'For best results on iPhone, open this link in Safari or Chrome and follow these steps:'
                    : 'Apple blocks automatic install popups on iPhone, so add Jalsa manually in 3 quick taps:'
                  : isIOSOtherBrowser
                    ? 'لأفضل نتيجة على آيفون، افتح الرابط في Safari أو Chrome واتبع الخطوات التالية:'
                    : 'آبل تمنع نافذة التثبيت التلقائية على كل أجهزة آيفون، لكن التثبيت يدوي وبسيط في ٣ خطوات:'}
              </p>
              <ol className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">1.</span>
                  <span>
                    {isEn ? (
                      <>
                        Tap the{' '}
                        <strong className="text-[var(--text-main)] inline-flex items-center gap-1">
                          Share <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" />
                        </strong>{' '}
                        button in Safari (bottom bar).
                      </>
                    ) : (
                      <>
                        اضغط زر{' '}
                        <strong className="text-[var(--text-main)] inline-flex items-center gap-1">
                          المشاركة <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" />
                        </strong>{' '}
                        في سفاري (أسفل الشاشة).
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">2.</span>
                  <span>
                    {isEn ? (
                      <>
                        Scroll down and choose{' '}
                        <strong className="text-[var(--text-main)]">Add to Home Screen</strong>.
                      </>
                    ) : (
                      <>
                        انزل للأسفل واختر{' '}
                        <strong className="text-[var(--text-main)]">إضافة إلى الصفحة الرئيسية</strong>.
                      </>
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">3.</span>
                  <span>
                    {isEn ? (
                      <>
                        Keep <strong className="text-[var(--text-main)]">Open as Web App</strong> on
                        (if shown) and tap <strong className="text-[var(--text-main)]">Add</strong>.
                      </>
                    ) : (
                      <>
                        تأكد أن خيار <strong className="text-[var(--text-main)]">فتح كتطبيق ويب</strong>{' '}
                        مفعّل (إن ظهر) ثم اضغط <strong className="text-[var(--text-main)]">إضافة</strong>.
                      </>
                    )}
                  </span>
                </li>
              </ol>
              {isIOSOtherBrowser && (
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>{isEn ? 'Link copied!' : 'تم نسخ الرابط!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[var(--accent)]" />
                      <span>{isEn ? 'Copy link for Safari' : 'نسخ الرابط لفتحه في Safari'}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed text-start">
              <ol className="space-y-2.5">
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">1.</span>
                  <span>
                    {isEn
                      ? 'Tap the Chrome menu (⋮) at the top corner.'
                      : 'اضغط قائمة المتصفح (⋮) بالأعلى.'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="tabular-nums font-bold text-[var(--accent)]">2.</span>
                  <span>
                    {isEn ? (
                      <>
                        Choose <strong className="text-[var(--text-main)]">Add to Home screen</strong> →{' '}
                        <strong className="text-[var(--text-main)]">Install</strong> (not Create shortcut).
                      </>
                    ) : (
                      <>
                        اختر <strong className="text-[var(--text-main)]">تثبيت التطبيق</strong> (أو إضافة للشاشة الرئيسية ← <strong className="text-[var(--text-main)]">تثبيت</strong> وليس إنشاء اختصار).
                      </>
                    )}
                  </span>
                </li>
              </ol>
              {isXiaomi && (
                <p className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-card)] p-2.5 text-[11px] leading-relaxed">
                  {isEn
                    ? 'Redmi / Xiaomi tip: If the icon does not appear, enable "Home screen shortcuts" permission for Chrome in Settings → Apps.'
                    : 'ملاحظة لأجهزة ريدمي وشاومي: إذا لم تظهر الأيقونة بعد التثبيت، فعّل صلاحية «اختصارات الشاشة الرئيسية» لمتصفح Chrome من إعدادات الجوال ← التطبيقات.'}
                </p>
              )}
              {chromeIntentUrl && (
                <a
                  href={chromeIntentUrl}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>{isEn ? 'Re-open directly in Chrome' : 'إعادة الفتح في Chrome'}</span>
                </a>
              )}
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
          <span>
            {isIOS
              ? isEn
                ? 'Add App to iPhone Home Screen'
                : 'طريقة التثبيت على آيفون'
              : isEn
                ? 'Install App on Your Phone'
                : 'تثبيت التطبيق على هاتفك'}
          </span>
        </button>
        {guideModal}
      </>
    );
  }

  if (!isInstallable && !isIOS && !isAndroid && !needsChromeSwitch) return null;

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="min-h-[38px] flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--accent-fg)] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{isIOS ? (isEn ? 'Add App' : 'تثبيت') : isEn ? 'Install' : 'تثبيت'}</span>
      </button>
      {guideModal}
    </>
  );
};
