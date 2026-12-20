import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AudioLines,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Crown,
  ExternalLink,
  Flag,
  Languages,
  Palette,
  Play,
  RotateCcw,
  Share2,
  Smartphone,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { APP_THEMES, getThemeById } from '../data/themes';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { AppLanguage, AppSettings, GameId, ThemeCategory } from '../types/game';
import {
  copyTextSafely as copyTextHelper,
  getGameShareUrl,
  getInviteMessage,
  shareJalsaApp,
} from '../utils/share';
import { soundFX } from '../utils/sound';
import { clearUsedWords, getTotalUsedWordsCount } from '../utils/usedWords';
import {
  getVoicesForLanguage,
  speakText,
  SpeechVoiceOption,
  subscribeVoicesChanged,
} from '../utils/speech';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeEmblem } from './ThemeEmblem';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAllData: () => void;
}

const DEVELOPER_TIKTOK_HANDLE = 'li3btjalsa';
const DEVELOPER_CONTACT_URL = `https://www.tiktok.com/@${DEVELOPER_TIKTOK_HANDLE}`;

const GAME_SOCIAL_ACCOUNTS = [
  {
    id: 'tiktok',
    nameAr: 'تيك توك',
    nameEn: 'TikTok',
    handle: '@li3btjalsa',
    subtitleAr: 'li3bt jalsa · افتح الحساب بالتطبيق',
    subtitleEn: 'li3bt jalsa · Open in TikTok app',
    url: 'https://www.tiktok.com/@li3btjalsa',
    badgeBg: '#111111',
  },
  {
    id: 'youtube',
    nameAr: 'يوتيوب',
    nameEn: 'YouTube',
    handle: '@li3btjalsa',
    subtitleAr: 'فيديوهات وشروحات جلسة · افتح بالتطبيق',
    subtitleEn: 'Videos & clips · Open in YouTube app',
    url: 'https://www.youtube.com/@li3btjalsa',
    badgeBg: '#DC2626',
  },
  {
    id: 'instagram',
    nameAr: 'إنستغرام',
    nameEn: 'Instagram',
    handle: '@li3btjalsa',
    subtitleAr: 'تحديثات وكواليس جلسة · افتح بالتطبيق',
    subtitleEn: 'Updates & behind the scenes · Open in app',
    url: 'https://www.instagram.com/li3btjalsa/',
    badgeBg: '#E1306C',
  },
] as const;

const SocialPlatformIcon: React.FC<{ id: 'tiktok' | 'youtube' | 'instagram' }> = ({ id }) => {
  if (id === 'tiktok') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path
          d="M14.5 3.5V14.2C14.5 16.4 12.7 18.2 10.5 18.2C8.3 18.2 6.5 16.4 6.5 14.2C6.5 12 8.3 10.2 10.5 10.2C10.9 10.2 11.3 10.3 11.7 10.4V7.3C11.3 7.2 10.9 7.2 10.5 7.2C6.6 7.2 3.5 10.3 3.5 14.2C3.5 18.1 6.6 21.2 10.5 21.2C14.4 21.2 17.5 18.1 17.5 14.2V8.9C18.8 9.8 20.3 10.3 21.8 10.4V7.3C19.4 7.1 17.6 5.5 17.2 3.5H14.5Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (id === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="#FFFFFF" />
        <path d="M10 9.2L15.8 12L10 14.8V9.2Z" fill="#DC2626" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="#FFFFFF" strokeWidth="2.1" />
      <circle cx="12" cy="12" r="3.8" stroke="#FFFFFF" strokeWidth="2.1" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="#FFFFFF" />
    </svg>
  );
};

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAllData,
}) => {
  const isOnline = useOnlineStatus();
  const lang: AppLanguage = settings.language || 'ar';
  const isEn = lang === 'en';

  const [shareFeedback, setShareFeedback] = useState<'idle' | 'shared' | 'copied'>('idle');
  const [inviteCopied, setInviteCopied] = useState(false);
  const [copiedGameLink, setCopiedGameLink] = useState<GameId | null>(null);
  const [usedWordsCount, setUsedWordsCount] = useState<number>(() => getTotalUsedWordsCount());
  const [usedWordsResetDone, setUsedWordsResetDone] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [ideaName, setIdeaName] = useState('');
  const [ideaText, setIdeaText] = useState('');
  const [copiedIdea, setCopiedIdea] = useState(false);
  const [voices, setVoices] = useState<SpeechVoiceOption[]>(() => getVoicesForLanguage(lang));

  useEffect(() => {
    setVoices(getVoicesForLanguage(lang));
    return subscribeVoicesChanged(() => {
      setVoices(getVoicesForLanguage(lang));
    });
  }, [lang]);

  const activeTheme = getThemeById(settings.themeId);
  const [themeTab, setThemeTab] = useState<ThemeCategory>(() => activeTheme.category);
  const currentRate = settings.voiceRate ?? 0.97;

  const knobTranslate = (enabled: boolean) => {
    if (!enabled) return 'translate-x-0';
    return isEn ? 'translate-x-5.5' : '-translate-x-5.5';
  };

  const buildPitchMessage = () => {
    const cleanIdea = ideaText.trim();
    const cleanName = ideaName.trim();
    if (isEn) {
      return `Hi! I'd love to build a custom game/app like Jalsa.${cleanName ? `\nName: ${cleanName}` : ''}${cleanIdea ? `\nIdea: ${cleanIdea}` : ''}`;
    }
    return `السلام عليكم، حاب أسوي لعبة مثل «جلسة».${cleanName ? `\nالاسم: ${cleanName}` : ''}${cleanIdea ? `\nالفكرة: ${cleanIdea}` : ''}`;
  };

  const copyTextSafely = async (text: string) => {
    await copyTextHelper(text);
  };

  const handleCopyIdea = async () => {
    soundFX.success(settings.soundEnabled);
    await copyTextSafely(buildPitchMessage());
    setCopiedIdea(true);
    window.setTimeout(() => setCopiedIdea(false), 2500);
  };

  return (
    <div className="space-y-4">
      <div className="text-start">
        <h2 className="font-display-ar text-xl font-bold text-[var(--text-main)]">
          {isEn ? 'Settings' : 'الإعدادات'}
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          {isEn
            ? 'Language, custom theme, voice, timers & contact'
            : 'اللغة، التصميم الخاص، الصوت، المؤقتات، والتواصل معنا'}
        </p>
      </div>

      {/* Language Selector */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
            <Languages className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div className="text-start">
            <h3 className="text-sm font-bold text-[var(--text-main)]">
              {isEn ? 'App Language' : 'لغة التطبيق'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isEn ? 'Full interface, words & voice support' : 'واجهة وكلمات ونطق صوتي كامل'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {(
            [
              { id: 'ar', label: 'العربية' },
              { id: 'en', label: 'English' },
            ] as const
          ).map((opt) => {
            const active = lang === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  onUpdateSettings({ language: opt.id, voiceURI: 'auto' });
                }}
                className={`min-h-[44px] rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-card)] hover:text-[var(--text-main)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* اصنع تصميمك الخاص / Custom Theme */}
      <button
        type="button"
        onClick={() => {
          soundFX.tap(settings.soundEnabled);
          setThemeTab(activeTheme.category);
          setShowThemePicker(true);
        }}
        className="w-full text-start rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3 shadow-sm hover:border-[var(--accent)] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-13 h-11 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0 overflow-hidden">
            {activeTheme.category === 'countries' ? (
              <ThemeEmblem themeId={activeTheme.id} className="w-11 h-7.5" />
            ) : (
              <Palette className="w-5 h-5 text-[var(--accent)]" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[var(--text-main)]">
              {isEn ? 'Customize Your Theme' : 'اصنع تصميمك الخاص'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] truncate">
              {isEn
                ? `Current: ${activeTheme.name.en}${activeTheme.landmark ? ` · ${activeTheme.landmark.en}` : ''}`
                : `التصميم الحالي: ${activeTheme.name.ar}${activeTheme.landmark ? ` · ${activeTheme.landmark.ar}` : ''}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            className="w-7 h-7 rounded-full border border-[var(--border-card)] overflow-hidden flex rotate-45 shadow-inner"
            aria-hidden="true"
          >
            <span className="w-1/2 h-full" style={{ backgroundColor: activeTheme.swatchPrimary }} />
            <span
              className="w-1/2 h-full"
              style={{ backgroundColor: activeTheme.swatchSecondary }}
            />
          </div>
          {isEn ? (
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-[var(--text-muted)]" />
          )}
        </div>
      </button>

      {/* Sound, Vibration & Auto-Speak */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden shadow-sm">
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-start">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[var(--accent)]" />
              ) : (
                <VolumeX className="w-5 h-5 text-[var(--text-muted)]" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">
                {isEn ? 'Sound Effects' : 'المؤثرات الصوتية'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn ? 'Timer, voting & results sounds' : 'أصوات العداد والتصويت والنتائج'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() => {
              const next = !settings.soundEnabled;
              onUpdateSettings({ soundEnabled: next });
              if (next) soundFX.tap(true);
            }}
            className={`min-h-[34px] w-13 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center ${
              settings.soundEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--border-card)]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${knobTranslate(
                settings.soundEnabled
              )}`}
            />
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-start">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">
                {isEn ? 'Haptic Vibration' : 'الاهتزاز التفاعلي'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn ? 'Gentle buzz in final seconds' : 'تنبيه خفيف عند الثواني الأخيرة'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.vibrationEnabled}
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              onUpdateSettings({ vibrationEnabled: !settings.vibrationEnabled });
            }}
            className={`min-h-[34px] w-13 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center ${
              settings.vibrationEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--border-card)]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${knobTranslate(
                settings.vibrationEnabled
              )}`}
            />
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-start">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
              <AudioLines className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">
                {isEn ? 'Auto-Speak for Kids' : 'نطق تلقائي للأطفال'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? 'Reads words aloud automatically (or tap Listen anytime)'
                  : 'ينطق الكلمة تلقائياً عند الكشف (أو اضغط زر اسمع دائماً)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={Boolean(settings.autoSpeak)}
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              onUpdateSettings({ autoSpeak: !settings.autoSpeak });
            }}
            className={`min-h-[34px] w-13 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center ${
              settings.autoSpeak ? 'bg-[var(--accent)]' : 'bg-[var(--border-card)]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${knobTranslate(
                Boolean(settings.autoSpeak)
              )}`}
            />
          </button>
        </div>
      </section>

      {/* Voice Quality & Speed */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AudioLines className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text-main)]">
              {isEn ? 'Voice Quality & Speed' : 'جودة وسرعة الصوت'}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              speakText(
                isEn
                  ? 'Welcome to Jalsa! Get ready to play together.'
                  : 'أهلاً بكم في جلسة! استعدوا للعب.',
                undefined,
                {
                  language: lang,
                  voiceURI: settings.voiceURI,
                  rate: currentRate,
                }
              );
            }}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 text-xs font-bold text-[var(--accent)] hover:opacity-90 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isEn ? 'Test Voice' : 'تجربة الصوت'}</span>
          </button>
        </div>

        <div className="space-y-1.5 text-start">
          <label
            htmlFor="app-voice-select"
            className="block text-xs font-semibold text-[var(--text-muted)]"
          >
            {isEn ? 'Selected Voice' : 'الصوت المختار'}
          </label>
          <select
            id="app-voice-select"
            value={settings.voiceURI || 'auto'}
            onChange={(e) => {
              soundFX.tap(settings.soundEnabled);
              onUpdateSettings({ voiceURI: e.target.value });
            }}
            className="w-full min-h-[44px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="auto">
              {isEn
                ? 'Auto (Best available voice automatically)'
                : 'تلقائي (يختار أفضل صوت متاح تلقائياً)'}
            </option>
            {voices.map((opt) => (
              <option key={opt.voice.voiceURI} value={opt.voice.voiceURI}>
                {opt.label}
              </option>
            ))}
          </select>
          {voices.length === 0 && (
            <p className="text-[11px] text-[var(--text-muted)]">
              {isEn
                ? 'Uses your device built-in speech engine.'
                : 'يعتمد على الصوت المدمج في نظام جوالك.'}
            </p>
          )}
        </div>

        <div className="space-y-1.5 text-start">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            {isEn ? 'Speech Speed' : 'سرعة النطق'}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: isEn ? 'Slow (Kids)' : 'بطيء (للأطفال)', rate: 0.84 },
              { label: isEn ? 'Normal' : 'طبيعي', rate: 0.97 },
              { label: isEn ? 'Fast' : 'سريع', rate: 1.08 },
            ].map((item) => {
              const selected = Math.abs(currentRate - item.rate) < 0.04;
              return (
                <button
                  key={item.rate}
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    onUpdateSettings({ voiceRate: item.rate });
                  }}
                  className={`min-h-[42px] px-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-card)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timers */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-[var(--accent)]" />
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            {isEn ? 'Round Timers' : 'مدة المؤقت'}
          </h3>
        </div>

        <div className="space-y-3 text-start">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? 'Secret Word' : 'كلمة السر'}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[30, 45, 60, 90].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    onUpdateSettings({ secretWordSeconds: sec });
                  }}
                  className={`min-h-[42px] rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    settings.secretWordSeconds === sec
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-card)]'
                  }`}
                >
                  {sec} {isEn ? 's' : 'ث'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              {isEn ? 'Charades' : 'بدون كلام'}
            </span>
            <div className="grid grid-cols-4 gap-2">
              {[45, 60, 90, 120].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    onUpdateSettings({ charadesSeconds: sec });
                  }}
                  className={`min-h-[42px] rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    settings.charadesSeconds === sec
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-card)]'
                  }`}
                >
                  {sec} {isEn ? 's' : 'ث'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Default Mafia Judge Mode */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[var(--secondary-soft)] flex items-center justify-center shrink-0">
            {(settings.mafiaJudgeMode ?? 'human') === 'auto' ? (
              <Bot className="w-5 h-5 text-[var(--secondary)]" />
            ) : (
              <Crown className="w-5 h-5 text-[var(--secondary)]" />
            )}
          </div>
          <div className="text-start">
            <h3 className="text-sm font-bold text-[var(--text-main)]">
              {isEn ? 'Default Mafia Judge Mode' : 'وضع حكم المافيا الافتراضي'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isEn
                ? 'Choose your default mode (can also switch before any round)'
                : 'اختر الوضع المفضّل عند بدء المافيا (وتقدر تغيّره قبل كل جولة)'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              onUpdateSettings({ mafiaJudgeMode: 'human' });
            }}
            className={`min-h-[44px] rounded-2xl flex items-center justify-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer ${
              (settings.mafiaJudgeMode ?? 'human') === 'human'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-card)] hover:text-[var(--text-main)]'
            }`}
          >
            <Crown className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Human Judge' : 'حكم بشري'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              onUpdateSettings({ mafiaJudgeMode: 'auto' });
            }}
            className={`min-h-[44px] rounded-2xl flex items-center justify-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer ${
              (settings.mafiaJudgeMode ?? 'human') === 'auto'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-card)] hover:text-[var(--text-main)]'
            }`}
          >
            <Bot className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Auto Judge' : 'حكم آلي'}</span>
          </button>
        </div>
      </section>

      {/* Anti-Repeat Word Memory */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3 shadow-sm">
        <div className="text-start min-w-0">
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            {isEn ? 'Played Words Memory' : 'منع تكرار الكلمات'}
          </h3>
          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            {isEn
              ? `${usedWordsCount} words remembered as already played`
              : `تم حفظ ${usedWordsCount} كلمة لعدم تكرارها في الجولات القادمة`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.success(settings.soundEnabled);
            clearUsedWords();
            setUsedWordsCount(0);
            setUsedWordsResetDone(true);
            window.setTimeout(() => setUsedWordsResetDone(false), 2400);
          }}
          className="min-h-[42px] flex items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer shrink-0 whitespace-nowrap"
        >
          {usedWordsResetDone ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-emerald-500">{isEn ? 'Reset!' : 'تم التصفير'}</span>
            </>
          ) : (
            <>
              <RotateCcw className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{isEn ? 'Reset' : 'إعادة ضبط'}</span>
            </>
          )}
        </button>
      </section>

      {/* Developer Option (TikTok) */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 shadow-sm">
        <div className="flex items-start gap-3 text-start">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center shrink-0">
            <Code2 className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-[var(--text-main)]">
                {isEn ? 'Developer' : 'المطور'}
              </h3>
              <span className="text-[11px] font-extrabold text-[var(--accent)]" dir="ltr">
                TikTok · @{DEVELOPER_TIKTOK_HANDLE}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {isEn
                ? 'Want to build a custom game like "Jalsa"? Contact the developer on TikTok, explain your idea, at a friendly symbolic price!'
                : 'إذا حاب تسوي لعبة مثل «جلسة»، تواصل مع المطور على تيك توك واشرح له فكرتك وبسعر رمزي لا تخاف.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.tap(settings.soundEnabled);
            setShowDeveloperModal(true);
          }}
          className="btn-arcade w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-xs sm:text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
        >
          <Code2 className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Contact Developer on TikTok' : 'تواصل مع المطور على تيك توك'}</span>
        </button>
      </section>

      {/* Game Social Accounts */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 shadow-sm">
        <div className="text-start space-y-0.5">
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            {isEn ? 'Game Accounts' : 'حسابات اللعبة'}
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            {isEn
              ? 'Tap any platform below to open Jalsa account directly in the app'
              : 'اضغط على أي منصة لفتح حساب اللعبة مباشرة في التطبيق'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {GAME_SOCIAL_ACCOUNTS.map((account) => (
            <a
              key={account.id}
              href={account.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                soundFX.tap(settings.soundEnabled);
              }}
              className="btn-arcade-soft w-full min-h-[56px] rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-[var(--accent)] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0 text-start">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                  style={{ backgroundColor: account.badgeBg }}
                >
                  <SocialPlatformIcon id={account.id} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-[var(--text-main)]">
                      {isEn ? account.nameEn : account.nameAr}
                    </span>
                    <span className="text-xs font-extrabold text-[var(--accent)]" dir="ltr">
                      {account.handle}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {isEn ? account.subtitleEn : account.subtitleAr}
                  </p>
                </div>
              </div>

              <ExternalLink className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            </a>
          ))}
        </div>
      </section>

      {/* PWA Install, Offline & Growth Sharing */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text-main)]">
              {isEn ? 'Install, Share & Invite Friends' : 'التثبيت ونشر اللعبة بين أصدقائك'}
            </h3>
          </div>
          <span className="text-xs font-bold text-emerald-500">
            {isOnline
              ? isEn
                ? 'Offline Ready'
                : 'جاهز للأوفلاين'
              : isEn
                ? 'Offline Active'
                : 'أوفلاين نشط'}
          </span>
        </div>
        <PWAInstallButton variant="full" language={lang} soundEnabled={settings.soundEnabled} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={async () => {
              const outcome = await shareJalsaApp(lang, settings.soundEnabled);
              if (outcome === 'shared' || outcome === 'copied') {
                setShareFeedback(outcome);
                window.setTimeout(() => setShareFeedback('idle'), 2600);
              }
            }}
            className="btn-arcade w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-xs font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            {shareFeedback !== 'idle' ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>
                  {shareFeedback === 'shared'
                    ? isEn
                      ? 'Shared!'
                      : 'تمت المشاركة!'
                    : isEn
                      ? 'Link Copied!'
                      : 'تم نسخ الرابط!'}
                </span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 shrink-0" />
                <span>{isEn ? 'Share App Link' : 'مشاركة رابط اللعبة'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={async () => {
              soundFX.success(settings.soundEnabled);
              await copyTextHelper(getInviteMessage(lang));
              setInviteCopied(true);
              window.setTimeout(() => setInviteCopied(false), 2400);
            }}
            className="btn-arcade-soft w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-4 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
          >
            {inviteCopied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span className="text-emerald-500">
                  {isEn ? 'Invite Copied!' : 'تم نسخ رسالة الدعوة!'}
                </span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span>{isEn ? 'Copy Invite Message' : 'نسخ رسالة دعوة جاهزة'}</span>
              </>
            )}
          </button>
        </div>

        {/* Direct Per-Game Share Links */}
        <div className="pt-2 border-t border-[var(--border-card)] space-y-2 text-start">
          <p className="text-[11px] font-bold text-[var(--text-muted)]">
            {isEn
              ? 'Send a direct link that opens a specific game right away:'
              : 'أرسل رابطاً مباشراً يفتح لعبة محددة فوراً عند أصدقائك:'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'bara-alsalfa', ar: 'برا السالفة', en: 'Out of Loop' },
                { id: 'mafia', ar: 'المافيا', en: 'Mafia' },
                { id: 'secret-word', ar: 'كلمة السر', en: 'Secret Word' },
                { id: 'charades', ar: 'بدون كلام', en: 'Charades' },
              ] as const
            ).map((g) => {
              const isCopied = copiedGameLink === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={async () => {
                    soundFX.success(settings.soundEnabled);
                    await copyTextHelper(getGameShareUrl(g.id));
                    setCopiedGameLink(g.id);
                    window.setTimeout(() => {
                      setCopiedGameLink((cur) => (cur === g.id ? null : cur));
                    }, 2200);
                  }}
                  className="min-h-[40px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-2.5 flex items-center justify-center gap-1.5 text-[11px] font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="text-emerald-500 truncate">
                        {isEn ? 'Copied!' : 'تم النسخ'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[var(--accent)] shrink-0" />
                      <span className="truncate">{isEn ? g.en : g.ar}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clear data */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3 shadow-sm">
        <div className="text-start">
          <h3 className="text-sm font-bold text-[var(--text-main)]">
            {isEn ? 'Clear Saved Data' : 'مسح البيانات المحفوظة'}
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            {isEn ? 'Delete player names and scores' : 'حذف أسماء اللاعبين والنقاط'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.tap(settings.soundEnabled);
            if (!confirmClear) {
              setConfirmClear(true);
              window.setTimeout(() => setConfirmClear(false), 3500);
              return;
            }
            onResetAllData();
            setConfirmClear(false);
          }}
          className={`min-h-[42px] flex items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            confirmClear
              ? 'border-red-500 bg-red-500 text-white'
              : 'border-red-500/30 bg-red-500/10 text-red-500'
          }`}
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{confirmClear ? (isEn ? 'Confirm' : 'تأكيد المسح') : isEn ? 'Clear' : 'مسح'}</span>
        </button>
      </section>

      {/* Theme Picker Modal rendered via Portal above mobile bottom navigation */}
      {showThemePicker &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              setShowThemePicker(false);
            }}
          >
            <div
              className="w-full max-w-md rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-card)] p-4 sm:p-5 shadow-2xl space-y-3 sm:space-y-4 max-h-[84dvh] flex flex-col backdrop-blur-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 shrink-0">
                <div className="text-start min-w-0">
                  <h3 className="font-display-ar text-base sm:text-lg font-extrabold text-[var(--text-main)]">
                    {isEn ? 'Customize Your Theme' : 'اصنع تصميمك الخاص'}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[var(--text-muted)]">
                    {isEn
                      ? 'Choose classic colors or Arab countries with iconic landmark backdrops'
                      : 'اختر الألوان الأساسية أو أي دولة عربية بعلمها وأشهر معلم بالخلفية'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setShowThemePicker(false);
                  }}
                  aria-label={isEn ? 'Close' : 'إغلاق'}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Theme Category Tabs: ألوان | الدول العربية */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setThemeTab('colors');
                  }}
                  className={`min-h-[40px] rounded-xl flex items-center justify-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                    themeTab === 'colors'
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Palette className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Colors (7)' : 'ألوان (7)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setThemeTab('countries');
                  }}
                  className={`min-h-[40px] rounded-xl flex items-center justify-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                    themeTab === 'countries'
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <Flag className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Arab Countries (22)' : 'الدول العربية (22)'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 overflow-y-auto pr-0.5 flex-1 min-h-0">
                {APP_THEMES.filter((t) => t.category === themeTab).map((theme) => {
                  const isSelected = theme.id === activeTheme.id;
                  const isCountry = theme.category === 'countries';

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        soundFX.success(settings.soundEnabled);
                        onUpdateSettings({ themeId: theme.id });
                      }}
                      className={`w-full min-h-[60px] rounded-2xl border-2 p-2.5 sm:p-3 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)] hover:border-[var(--accent)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isCountry ? (
                          <div className="w-15 h-10 sm:w-16 sm:h-11 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0 shadow-md overflow-hidden p-0.5">
                            <ThemeEmblem themeId={theme.id} className="w-full h-full" />
                          </div>
                        ) : (
                          <div
                            className="w-10 h-10 rounded-full border border-black/15 overflow-hidden flex rotate-45 shrink-0 shadow-sm"
                            aria-hidden="true"
                          >
                            <span
                              className="w-1/2 h-full"
                              style={{ backgroundColor: theme.swatchPrimary }}
                            />
                            <span
                              className="w-1/2 h-full"
                              style={{ backgroundColor: theme.swatchSecondary }}
                            />
                          </div>
                        )}

                        <div className="text-start min-w-0 space-y-0.5">
                          <span className="block text-sm font-extrabold text-[var(--text-main)]">
                            {isEn ? theme.name.en : theme.name.ar}
                          </span>
                          {theme.landmark && (
                            <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                              {isEn ? theme.landmark.en : theme.landmark.ar}
                            </p>
                          )}
                        </div>
                      </div>

                      {isSelected && (
                        <span className="w-7 h-7 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center shrink-0 shadow-sm">
                          <Check className="w-4 h-4" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  setShowThemePicker(false);
                }}
                className="btn-arcade w-full min-h-[48px] rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer shrink-0"
              >
                {isEn ? 'Apply Theme' : 'اعتماد التصميم'}
              </button>
            </div>
          </div>,
          document.body
        )}
      {/* Developer Pitch Modal */}
      {showDeveloperModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              setShowDeveloperModal(false);
            }}
          >
            <div
              className="w-full max-w-md rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-card)] p-4 sm:p-5 shadow-2xl space-y-4 max-h-[86dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0 text-start">
                  <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center shrink-0">
                    <Code2 className="w-5 h-5 text-[var(--accent)]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display-ar text-base sm:text-lg font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Build Your Own Game' : 'تواصل مع المطور'}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[var(--text-muted)] leading-snug">
                      {isEn
                        ? 'Pitch your game idea — symbolic, friendly pricing.'
                        : 'اشرح فكرتك وبسعر رمزي لا تخاف!'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setShowDeveloperModal(false);
                  }}
                  aria-label={isEn ? 'Close' : 'إغلاق'}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2.5 text-start">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[var(--text-main)]">
                    {isEn ? 'Your Name (Optional)' : 'اسمك (اختياري)'}
                  </label>
                  <input
                    type="text"
                    value={ideaName}
                    onChange={(e) => setIdeaName(e.target.value)}
                    placeholder={isEn ? 'e.g. Zayed' : 'مثال: زايد'}
                    className="w-full min-w-0 min-h-[44px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-[var(--text-main)]">
                    {isEn ? 'Describe Your Idea' : 'اشرح فكرة لعبتك أو تطبيقك'}
                  </label>
                  <textarea
                    rows={3}
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Write a quick summary of the game you have in mind...'
                        : 'اكتب باختصار فكرة اللعبة أو التطبيق اللي حاب تسويه...'
                    }
                    className="w-full min-w-0 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyIdea}
                  className="btn-arcade-soft min-h-[46px] flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {copiedIdea ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{isEn ? 'Message Copied!' : 'تم نسخ رسالتك!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[var(--accent)] shrink-0" />
                      <span>{isEn ? 'Copy Message' : 'نسخ الفكرة'}</span>
                    </>
                  )}
                </button>

                <a
                  href={DEVELOPER_CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    soundFX.success(settings.soundEnabled);
                    void copyTextSafely(buildPitchMessage());
                  }}
                  className="btn-arcade min-h-[46px] flex items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent)] px-4 text-xs font-extrabold text-[var(--accent-fg)]"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Open TikTok App' : 'فتح حساب المطور (تيك توك)'}</span>
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
