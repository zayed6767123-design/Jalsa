import React, { useEffect, useState } from 'react';
import {
  AudioLines,
  Check,
  ChevronLeft,
  Copy,
  ExternalLink,
  MessageSquareHeart,
  Palette,
  Play,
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
import { AppSettings } from '../types/game';
import { soundFX } from '../utils/sound';
import {
  ArabicVoiceOption,
  getArabicVoices,
  speakArabic,
  subscribeVoicesChanged,
} from '../utils/speech';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAllData: () => void;
}

const SNAPCHAT_HANDLE = 't67i9l';
const SNAPCHAT_URL = `https://www.snapchat.com/add/${SNAPCHAT_HANDLE}`;

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAllData,
}) => {
  const isOnline = useOnlineStatus();
  const [copiedSnap, setCopiedSnap] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [arabicVoices, setArabicVoices] = useState<ArabicVoiceOption[]>(() => getArabicVoices());

  useEffect(() => {
    setArabicVoices(getArabicVoices());
    return subscribeVoicesChanged(() => {
      setArabicVoices(getArabicVoices());
    });
  }, []);

  const activeTheme = getThemeById(settings.themeId);
  const currentRate = settings.voiceRate ?? 0.97;

  const handleCopySnap = async () => {
    soundFX.success(settings.soundEnabled);
    try {
      await navigator.clipboard.writeText(SNAPCHAT_HANDLE);
    } catch {
      const el = document.createElement('textarea');
      el.value = SNAPCHAT_HANDLE;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedSnap(true);
    window.setTimeout(() => setCopiedSnap(false), 2500);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display-ar text-xl font-bold text-[var(--text-main)]">الإعدادات</h2>
        <p className="text-xs text-[var(--text-muted)]">
          التصميم الخاص، الصوت، المؤقتات، والتواصل معنا
        </p>
      </div>

      {/* اصنع تصميمك الخاص */}
      <button
        type="button"
        onClick={() => {
          soundFX.tap(settings.soundEnabled);
          setShowThemePicker(true);
        }}
        className="w-full text-right rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3 shadow-sm hover:border-[var(--accent)] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
            <Palette className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[var(--text-main)]">اصنع تصميمك الخاص</h3>
            <p className="text-xs text-[var(--text-muted)] truncate">
              التصميم الحالي: {activeTheme.name}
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
          <ChevronLeft className="w-4 h-4 text-[var(--text-muted)]" />
        </div>
      </button>

      {/* Sound & Vibration */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden shadow-sm">
        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-[var(--accent)]" />
              ) : (
                <VolumeX className="w-5 h-5 text-[var(--text-muted)]" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">المؤثرات الصوتية</h3>
              <p className="text-xs text-[var(--text-muted)]">أصوات العداد والتصويت والنتائج</p>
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
            className={`min-h-[34px] w-13 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
              settings.soundEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--border-card)]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.soundEnabled ? '-translate-x-5.5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">الاهتزاز التفاعلي</h3>
              <p className="text-xs text-[var(--text-muted)]">تنبيه خفيف عند الثواني الأخيرة</p>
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
            className={`min-h-[34px] w-13 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
              settings.vibrationEnabled ? 'bg-[var(--accent)]' : 'bg-[var(--border-card)]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.vibrationEnabled ? '-translate-x-5.5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
              <AudioLines className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--text-main)]">نطق تلقائي للأطفال</h3>
              <p className="text-xs text-[var(--text-muted)]">
                ينطق الكلمة تلقائياً عند الكشف (أو اضغط زر اسمع دائماً)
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
            className={`min-h-[34px] w-13 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
              settings.autoSpeak ? 'bg-[var(--accent)]' : 'bg-[var(--border-card)]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.autoSpeak ? '-translate-x-5.5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Voice Quality & Speed for Kids / Non-readers */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AudioLines className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text-main)]">جودة وسرعة الصوت العربي</h3>
          </div>

          <button
            type="button"
            onClick={() => {
              speakArabic('أهلاً بكم في جلسة! استعدوا للعب.', undefined, {
                voiceURI: settings.voiceURI,
                rate: currentRate,
              });
            }}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 text-xs font-bold text-[var(--accent)] hover:opacity-90 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>تجربة الصوت</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="arabic-voice-select"
            className="block text-xs font-semibold text-[var(--text-muted)]"
          >
            الصوت المختار
          </label>
          <select
            id="arabic-voice-select"
            value={settings.voiceURI || 'auto'}
            onChange={(e) => {
              soundFX.tap(settings.soundEnabled);
              onUpdateSettings({ voiceURI: e.target.value });
            }}
            className="w-full min-h-[44px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
          >
            <option value="auto">تلقائي (يختار أفضل صوت متاح تلقائياً)</option>
            {arabicVoices.map((opt) => (
              <option key={opt.voice.voiceURI} value={opt.voice.voiceURI}>
                {opt.label}
              </option>
            ))}
          </select>
          {arabicVoices.length === 0 && (
            <p className="text-[11px] text-[var(--text-muted)]">
              يعتمد على الصوت العربي المدمج في نظام جوالك.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-[var(--text-muted)]">سرعة النطق</span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'بطيء (للأطفال)', rate: 0.84 },
              { label: 'طبيعي', rate: 0.97 },
              { label: 'سريع', rate: 1.08 },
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
                  className={`min-h-[42px] rounded-xl text-xs font-bold transition-colors cursor-pointer ${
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
          <h3 className="text-sm font-bold text-[var(--text-main)]">مدة المؤقت</h3>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">كلمة السر</span>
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
                  {sec} ث
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">بدون كلام</span>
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
                  {sec} ث
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Suggestions with Snapchat t67i9l */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFFC00] border border-black/10 flex items-center justify-center shrink-0">
            <MessageSquareHeart className="w-5 h-5 text-[#11131A]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-main)]">التواصل والاقتراحات</h3>
            <p className="text-xs text-[var(--text-muted)]">
              عندك أفكار ألعاب مناسبة لـ «جلسة»؟ تواصل معي
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">حساب سناب شات</p>
            <p className="text-base font-extrabold text-[var(--text-main)] tracking-wide" dir="ltr">
              @{SNAPCHAT_HANDLE}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySnap}
              className="min-h-[42px] flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] px-3.5 text-xs font-bold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
            >
              {copiedSnap ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>نسخ</span>
                </>
              )}
            </button>

            <a
              href={SNAPCHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-[#FFFC00] border border-black/10 px-4 text-xs font-extrabold text-[#11131A] hover:bg-[#F5F200] whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>فتح سناب شات</span>
            </a>
          </div>
        </div>
      </section>

      {/* PWA Install & Offline */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-bold text-[var(--text-main)]">التشغيل أوفلاين والتثبيت</h3>
          </div>
          <span className="text-xs font-bold text-emerald-500">
            {isOnline ? 'جاهز للأوفلاين' : 'أوفلاين نشط'}
          </span>
        </div>
        <PWAInstallButton variant="full" />
      </section>

      {/* Clear data */}
      <section className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-[var(--text-main)]">مسح البيانات المحفوظة</h3>
          <p className="text-xs text-[var(--text-muted)]">حذف أسماء اللاعبين والنقاط</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!confirmClear) {
              setConfirmClear(true);
              window.setTimeout(() => setConfirmClear(false), 3500);
              return;
            }
            soundFX.tap(settings.soundEnabled);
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
          <span>{confirmClear ? 'تأكيد المسح' : 'مسح'}</span>
        </button>
      </section>

      {/* Theme Picker Modal ("اصنع تصميمك الخاص") */}
      {showThemePicker && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowThemePicker(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[var(--bg-card)] border border-[var(--border-card)] p-5 shadow-2xl space-y-4 max-h-[85dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)]">
                  اصنع تصميمك الخاص
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  اختر دمج اللونين المفضل لديك لتغيير شكل التطبيق
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowThemePicker(false)}
                aria-label="إغلاق"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {APP_THEMES.map((theme) => {
                const isSelected = theme.id === activeTheme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      soundFX.success(settings.soundEnabled);
                      onUpdateSettings({ themeId: theme.id });
                    }}
                    className={`w-full min-h-[58px] rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-card)] bg-[var(--bg-subtle)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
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
                      <span className="text-sm font-bold text-[var(--text-main)] truncate">
                        {theme.name}
                      </span>
                    </div>

                    {isSelected && (
                      <span className="w-7 h-7 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center shrink-0">
                        <Check className="w-4 h-4" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowThemePicker(false)}
              className="w-full min-h-[48px] rounded-2xl bg-[var(--accent)] text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
            >
              اعتماد التصميم
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
