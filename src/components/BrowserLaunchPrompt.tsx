import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Share,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppLanguage } from '../types/game';
import { copyTextSafely, shareJalsaApp } from '../utils/share';
import { soundFX } from '../utils/sound';
import { JalsaLogo } from './JalsaLogo';

interface BrowserLaunchPromptProps {
  open: boolean;
  language: AppLanguage;
  soundEnabled: boolean;
  onPlayInBrowser: () => void;
  onToggleLanguage: () => void;
}

export const BrowserLaunchPrompt: React.FC<BrowserLaunchPromptProps> = ({
  open,
  language,
  soundEnabled,
  onPlayInBrowser,
  onToggleLanguage,
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isIOSChrome,
    isIOSOtherBrowser,
    isXiaomi,
    isInAppBrowser,
    isNonChromeAndroid,
    chromeIntentUrl,
    install,
  } = usePWAInstall();
  const [showInstallSteps, setShowInstallSteps] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'shared' | 'copied'>('idle');
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!open || isInstalled) {
    return null;
  }

  const isEn = language === 'en';
  const needsChromeSwitch = (isInAppBrowser || isNonChromeAndroid) && !isIOS;

  const handleDownloadClick = async () => {
    soundFX.tap(soundEnabled);
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onPlayInBrowser();
        return;
      }
    }
    setShowInstallSteps((prev) => !prev);
  };

  const handleCopyLink = async () => {
    soundFX.tap(soundEnabled);
    const ok = await copyTextSafely(window.location.href);
    if (ok) {
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2200);
    }
  };

  const handleShareClick = async () => {
    const result = await shareJalsaApp(language, soundEnabled);
    if (result === 'shared' || result === 'copied') {
      setShareFeedback(result);
      window.setTimeout(() => setShareFeedback('idle'), 2600);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-md p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="jalsa-launch-title"
    >
      <div className="game-surface animate-card-deal w-full max-w-md rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92dvh] overflow-y-auto">
        {/* Top quick controls: language + dismiss */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="btn-arcade-soft min-h-[36px] min-w-[40px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-2.5 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
          >
            {isEn ? 'عربي' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onPlayInBrowser();
            }}
            aria-label={isEn ? 'Continue in browser' : 'المتابعة في المتصفح'}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hero Identity */}
        <div className="flex flex-col items-center text-center space-y-2.5">
          <JalsaLogo size="lg" showText={false} language={language} />
          <div className="space-y-1">
            <h2
              id="jalsa-launch-title"
              className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]"
            >
              {isEn ? 'Welcome to Jalsa' : 'أهلاً بك في جلسة'}
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)] leading-relaxed">
              {isEn
                ? 'Choose how you want to play: install as a full standalone app or jump right in on the browser.'
                : 'اختر طريقتك المفضلة: نزّل اللعبة كتطبيق مستقل على جوالك أو العب مباشرة على المتصفح.'}
            </p>
          </div>
        </div>

        {/* Main 2 Options */}
        <div className="space-y-3">
          {/* Option 1: Download / Install App on Phone */}
          <button
            type="button"
            onClick={handleDownloadClick}
            className="btn-arcade w-full min-h-[58px] rounded-2xl bg-[var(--accent)] px-4 py-3 text-[var(--accent-fg)] flex items-center justify-between gap-3 cursor-pointer text-start"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-black/15 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-extrabold">
                  {isIOS
                    ? isEn
                      ? 'Add App to iPhone Home Screen'
                      : 'تثبيت التطبيق على آيفون'
                    : isEn
                      ? 'Download App on Your Phone'
                      : 'تنزيل التطبيق على هاتفك'}
                </span>
                <span className="block text-[11px] opacity-90 truncate">
                  {isIOS
                    ? isEn
                      ? '3 quick taps · Opens full-screen offline'
                      : '٣ خطوات بسيطة · يفتح كتطبيق مستقل بدون نت'
                    : isEn
                      ? 'Opens full-screen like a native app · Offline'
                      : 'يفتح كتطبيق طبيعي بدون متصفح · أوفلاين'}
                </span>
              </div>
            </div>
            <Smartphone className="w-4 h-4 shrink-0 opacity-85" />
          </button>

          {/* Smart Platform-Specific Steps when browser requires manual 2-tap install or Chrome switch */}
          {showInstallSteps && (
            <div className="rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--bg-subtle)] p-4 text-start space-y-2.5 animate-card-deal">
              <p className="text-xs font-extrabold text-[var(--accent)] flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {needsChromeSwitch
                    ? isEn
                      ? 'Open in Chrome to install as a standalone app'
                      : 'افتح اللعبة في Google Chrome للتثبيت كتطبيق مستقل'
                    : isInAppBrowser && isIOS
                      ? isEn
                        ? 'Open in Safari first to install'
                        : 'افتح الرابط في Safari أولاً للتثبيت'
                      : isIOS && isIOSChrome
                        ? isEn
                          ? 'Add Jalsa from Chrome on iPhone (iOS 16.4+)'
                          : 'إضافة جلسة من Chrome على آيفون'
                        : isIOS
                          ? isEn
                            ? 'Install cleanly on iPhone / iPad'
                            : 'تثبيت التطبيق على iPhone بدون متصفح'
                          : isEn
                            ? 'Install cleanly on Android / Chrome'
                            : 'تثبيت التطبيق على هاتفك'}
                </span>
              </p>

              {needsChromeSwitch ? (
                <div className="space-y-2">
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Built-in phone browsers create page shortcuts instead of real apps. Tap below to open in Chrome and install it standalone:'
                      : 'هذا المتصفح ينشئ اختصار صفحة فقط بدل تطبيق مستقل. اضغط هنا للفتح في Chrome وتثبيتها كلعبة كاملة:'}
                  </p>
                  {chromeIntentUrl && (
                    <a
                      href={chromeIntentUrl}
                      className="btn-arcade w-full min-h-[42px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{isEn ? 'Open in Google Chrome' : 'فتح في Google Chrome'}</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full min-h-[38px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{isEn ? 'Copied!' : 'تم النسخ!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>{isEn ? 'Copy link' : 'نسخ الرابط'}</span>
                      </>
                    )}
                  </button>
                  {isXiaomi && (
                    <p className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2 text-[11px] text-[var(--text-muted)] leading-relaxed">
                      {isEn
                        ? 'Redmi / Xiaomi tip: If no icon appears, enable "Home screen shortcuts" permission for Chrome in Settings → Apps.'
                        : 'ملاحظة لأجهزة ريدمي وشاومي: إذا لم تظهر الأيقونة، فعّل صلاحية «اختصارات الشاشة الرئيسية» لمتصفح Chrome من الإعدادات ← التطبيقات.'}
                    </p>
                  )}
                </div>
              ) : isInAppBrowser && isIOS ? (
                <div className="space-y-2">
                  <ol className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
                    <li>
                      {isEn
                        ? '1. Tap the menu (⋯ or Share) and choose "Open in Safari" (or copy the link below).'
                        : '١. اضغط على القائمة (⋯ أو مشاركة) واختر «فتح في Safari» (أو انسخ الرابط أدناه).'}
                    </li>
                    <li>
                      {isEn
                        ? '2. Then tap Share → "Add to Home Screen" → "Add".'
                        : '٢. بعدها اضغط مشاركة ← «إضافة إلى الصفحة الرئيسية» ← «إضافة».'}
                    </li>
                  </ol>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full min-h-[38px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{isEn ? 'Copied!' : 'تم النسخ!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>{isEn ? 'Copy link for Safari' : 'نسخ الرابط لفتحه في Safari'}</span>
                      </>
                    )}
                  </button>
                </div>
              ) : isIOS && isIOSChrome ? (
                <div className="space-y-2">
                  <ol className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
                    <li className="flex items-start gap-1.5">
                      <span className="font-extrabold text-[var(--text-main)]">١.</span>
                      <span>
                        {isEn ? (
                          <>
                            Tap <strong className="text-[var(--text-main)]">Share</strong>{' '}
                            <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" /> inside the
                            top address bar in Chrome.
                          </>
                        ) : (
                          <>
                            اضغط زر <strong className="text-[var(--text-main)]">المشاركة</strong>{' '}
                            <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" /> داخل شريط
                            العنوان بالأعلى في Chrome.
                          </>
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="font-extrabold text-[var(--text-main)]">٢.</span>
                      <span>
                        {isEn ? (
                          <>
                            Scroll down, choose{' '}
                            <strong className="text-[var(--text-main)]">Add to Home Screen</strong>,
                            then tap <strong className="text-[var(--text-main)]">Add</strong>.
                          </>
                        ) : (
                          <>
                            انزل للأسفل واختر{' '}
                            <strong className="text-[var(--text-main)]">إضافة إلى الصفحة الرئيسية</strong>{' '}
                            ثم اضغط <strong className="text-[var(--text-main)]">إضافة</strong>.
                          </>
                        )}
                      </span>
                    </li>
                  </ol>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="w-full min-h-[38px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{isEn ? 'Copied!' : 'تم النسخ!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>{isEn ? 'Missing? Copy link for Safari' : 'لم يظهر؟ انسخ الرابط لـ Safari'}</span>
                      </>
                    )}
                  </button>
                </div>
              ) : isIOS ? (
                <div className="space-y-2">
                  <ol className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
                    <li className="flex items-start gap-1.5">
                      <span className="font-extrabold text-[var(--text-main)]">١.</span>
                      <span>
                        {isEn ? (
                          <>
                            Tap <strong className="text-[var(--text-main)]">Share</strong>{' '}
                            <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" /> in Safari.
                          </>
                        ) : (
                          <>
                            اضغط زر <strong className="text-[var(--text-main)]">المشاركة</strong>{' '}
                            <Share className="w-3.5 h-3.5 inline text-[var(--accent)]" /> في متصفح Safari.
                          </>
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="font-extrabold text-[var(--text-main)]">٢.</span>
                      <span>
                        {isEn ? (
                          <>
                            Tap <strong className="text-[var(--text-main)]">Add to Home Screen</strong>{' '}
                            (keep "Open as Web App" on if shown), then tap{' '}
                            <strong className="text-[var(--text-main)]">Add</strong>.
                          </>
                        ) : (
                          <>
                            اختر <strong className="text-[var(--text-main)]">إضافة إلى الصفحة الرئيسية</strong>{' '}
                            (تأكد من تفعيل «فتح كتطبيق ويب» إن ظهر) ثم{' '}
                            <strong className="text-[var(--text-main)]">إضافة</strong>.
                          </>
                        )}
                      </span>
                    </li>
                  </ol>
                  {isIOSOtherBrowser && (
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="w-full min-h-[38px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedUrl ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{isEn ? 'Copied!' : 'تم النسخ!'}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
                          <span>{isEn ? 'Copy link for Safari' : 'نسخ الرابط لفتحه في Safari'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <ol className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
                    <li>
                      {isEn
                        ? '1. Tap the Chrome menu (⋮) at the top corner.'
                        : '١. اضغط على قائمة المتصفح (⋮) بالأعلى.'}
                    </li>
                    <li>
                      {isEn
                        ? '2. Tap "Add to Home screen" → choose "Install" (not "Create shortcut").'
                        : '٢. اختر «تثبيت التطبيق» أو «إضافة للشاشة الرئيسية» ← ثم اختر «تثبيت» وليس «اختصار».'}
                    </li>
                  </ol>
                  {isXiaomi && (
                    <p className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2 text-[11px] text-[var(--text-muted)] leading-relaxed">
                      {isEn
                        ? 'Redmi / Xiaomi tip: If no icon appears, enable "Home screen shortcuts" permission for Chrome in Settings → Apps.'
                        : 'ملاحظة لأجهزة ريدمي وشاومي: إذا لم تظهر الأيقونة، فعّل صلاحية «اختصارات الشاشة الرئيسية» لمتصفح Chrome من الإعدادات ← التطبيقات.'}
                    </p>
                  )}
                  {chromeIntentUrl && (
                    <a
                      href={chromeIntentUrl}
                      className="w-full min-h-[38px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-main)] flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>{isEn ? 'Re-open in Chrome' : 'إعادة الفتح في Chrome'}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Option 2: Play directly in Browser */}
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onPlayInBrowser();
            }}
            className="btn-arcade-soft w-full min-h-[54px] rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-4 py-3 text-[var(--text-main)] hover:border-[var(--accent)] flex items-center justify-between gap-3 cursor-pointer text-start"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-[var(--accent)]" />
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-extrabold">
                  {isEn ? 'Play on Browser' : 'اللعب على المتصفح'}
                </span>
                <span className="block text-[11px] text-[var(--text-muted)] truncate">
                  {isEn ? 'Start playing immediately now' : 'ابدأ اللعب فوراً بدون تنزيل'}
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Bottom Option 3: Share Website */}
        <div className="pt-3 border-t border-[var(--border-card)]">
          <button
            type="button"
            onClick={handleShareClick}
            className="w-full min-h-[44px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-4 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {shareFeedback !== 'idle' ? (
              <>
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-emerald-500">
                  {shareFeedback === 'shared'
                    ? isEn
                      ? 'Shared!'
                      : 'تمت المشاركة!'
                    : isEn
                      ? 'Website link copied! Ready to share'
                      : 'تم نسخ رابط الموقع للمشاركة!'}
                </span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span>{isEn ? 'Share Website with Friends' : 'مشاركة الموقع مع أصدقائك'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
