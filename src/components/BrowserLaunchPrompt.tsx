import React, { useState } from 'react';
import {
  Check,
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
import { shareJalsaApp } from '../utils/share';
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
  const { isInstallable, isInstalled, isIOS, isInAppBrowser, install } = usePWAInstall();
  const [showInstallSteps, setShowInstallSteps] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<'idle' | 'shared' | 'copied'>('idle');

  if (!open || isInstalled) {
    return null;
  }

  const isEn = language === 'en';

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
                  {isEn ? 'Download App on Your Phone' : 'تنزيل التطبيق على هاتفك'}
                </span>
                <span className="block text-[11px] opacity-90 truncate">
                  {isEn
                    ? 'Opens full-screen like a native app · Offline'
                    : 'يفتح كتطبيق طبيعي بدون متصفح · أوفلاين'}
                </span>
              </div>
            </div>
            <Smartphone className="w-4 h-4 shrink-0 opacity-85" />
          </button>

          {/* Smart Platform-Specific Steps when browser requires manual 2-tap install */}
          {showInstallSteps && (
            <div className="rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--bg-subtle)] p-4 text-start space-y-2.5 animate-card-deal">
              <p className="text-xs font-extrabold text-[var(--accent)] flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isInAppBrowser
                    ? isEn
                      ? 'Open in Safari / Chrome first to install'
                      : 'افتح الرابط في متصفح جوالك أولاً للتثبيت'
                    : isIOS
                      ? isEn
                        ? 'Install cleanly on iPhone / iPad'
                        : 'تثبيت التطبيق على iPhone بدون متصفح'
                      : isEn
                        ? 'Install cleanly on Android / Chrome'
                        : 'تثبيت التطبيق على هاتفك'}
                </span>
              </p>

              {isInAppBrowser ? (
                <ol className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
                  <li>
                    {isEn
                      ? '1. Tap the menu (⋯ or Share) inside this chat app and choose "Open in Safari" or "Open in Chrome".'
                      : '١. اضغط على القائمة (⋯ أو مشاركة) داخل التطبيق واختر «فتح في Chrome» أو «فتح في Safari».'}
                  </li>
                  <li>
                    {isEn
                      ? '2. Then tap "Install App / Add to Home Screen" so it launches full-screen as a real app.'
                      : '٢. بعدها اختر «تثبيت التطبيق / إضافة للشاشة الرئيسية» ليفتح معك كتطبيق مستقل بدون متصفح.'}
                  </li>
                </ol>
              ) : isIOS ? (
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
                          — opens standalone without Safari bars!
                        </>
                      ) : (
                        <>
                          اختر <strong className="text-[var(--text-main)]">إضافة إلى الصفحة الرئيسية</strong>{' '}
                          — وسيفتح بعدها كتطبيق مستقل بدون شريط متصفح!
                        </>
                      )}
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
                  <li>
                    {isEn
                      ? '1. Tap the browser menu (⋮) at the top corner.'
                      : '١. اضغط على قائمة المتصفح (⋮) بالأعلى.'}
                  </li>
                  <li>
                    {isEn
                      ? '2. Tap "Add to Home screen" → choose "Install" (not "Create shortcut") so it opens full-screen without Chrome.'
                      : '٢. اختر «تثبيت التطبيق» أو «إضافة للشاشة الرئيسية» ← ثم اختر «تثبيت (Install)» وليس «اختصار» ليفتح بدون متصفح.'}
                  </li>
                </ol>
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
