import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Gamepad2,
  Play,
  Settings,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { BARA_ALSALFA_CATEGORIES, PLAYER_ACCENTS } from './data/gameData';
import { getThemeById } from './data/themes';
import { APP_VERSION } from './data/version';
import { AppLanguage, AppSettings, GameId, Player, TabId } from './types/game';
import { soundFX } from './utils/sound';
import { setSpeechPreferences } from './utils/speech';
import {
  BaraAlSalfa3DArt,
  Charades3DArt,
  Mafia3DArt,
  SecretWord3DArt,
  Trophy3DArt,
} from './components/GameIllustrations';
import { CountryBackdrop } from './components/CountryBackdrop';
import { BrowserLaunchPrompt } from './components/BrowserLaunchPrompt';
import { GamesGuideModal } from './components/GamesGuideModal';
import { JalsaLogo } from './components/JalsaLogo';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { detectStandaloneMode } from './hooks/usePWAInstall';
import { ScoreboardView } from './components/ScoreboardView';
import { SettingsView } from './components/SettingsView';
import { BaraAlSalfaGame } from './components/games/BaraAlSalfaGame';
import { SecretWordGame } from './components/games/SecretWordGame';
import { CharadesGame } from './components/games/CharadesGame';
import { MafiaGame } from './components/games/MafiaGame';

const STORAGE_KEYS = {
  players: 'jalsa_players_v2',
  settings: 'jalsa_settings_v3',
};

const DEFAULT_SETTINGS: AppSettings = {
  language: 'ar',
  soundEnabled: true,
  vibrationEnabled: true,
  autoSpeak: false,
  voiceURI: 'auto',
  voiceRate: 0.97,
  secretWordSeconds: 60,
  charadesSeconds: 60,
  themeId: 'indigo-coral',
};

export default function App() {
  const [players, setPlayers] = useState<Player[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.players);
      return saved ? (JSON.parse(saved) as Player[]) : [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.settings);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [showSnapModal, setShowSnapModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedSnap, setCopiedSnap] = useState(false);
  const [showLaunchPrompt, setShowLaunchPrompt] = useState<boolean>(() => {
    if (detectStandaloneMode()) return false;
    try {
      return sessionStorage.getItem('jalsa_browser_entered') !== '1';
    } catch {
      return true;
    }
  });

  const handleEnterInBrowser = () => {
    setShowLaunchPrompt(false);
    try {
      sessionStorage.setItem('jalsa_browser_entered', '1');
    } catch {
      // Ignore storage errors
    }
  };

  const lang: AppLanguage = settings.language || 'ar';
  const isEn = lang === 'en';

  useEffect(() => {
    const theme = getThemeById(settings.themeId);
    const root = document.documentElement;
    root.setAttribute('data-theme', theme.id);
    root.setAttribute('data-theme-category', theme.category);
    Object.entries(theme.vars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme.vars['--bg-app']);
    }
  }, [settings.themeId]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = isEn ? 'ltr' : 'rtl';
    document.title = isEn
      ? 'Jalsa — Offline Party Games | جلسة'
      : 'جلسة — ألعاب الجماعة بدون نت | Jalsa Party Game';
  }, [lang, isEn]);

  useEffect(() => {
    setSpeechPreferences({
      voiceURI: settings.voiceURI,
      rate: settings.voiceRate,
      language: lang,
    });
  }, [settings.voiceURI, settings.voiceRate, lang]);

  const handleCopySnap = async () => {
    soundFX.success(settings.soundEnabled);
    try {
      await navigator.clipboard.writeText('t67i9l');
    } catch {
      const el = document.createElement('textarea');
      el.value = 't67i9l';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedSnap(true);
    window.setTimeout(() => setCopiedSnap(false), 2500);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.players, JSON.stringify(players));
    } catch {
      // Ignore storage quota errors
    }
  }, [players]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const handleAddPlayer = (name: string) => {
    setPlayers((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        score: 0,
        accent: PLAYER_ACCENTS[prev.length % PLAYER_ACCENTS.length],
      },
    ]);
  };

  const handleRemovePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAwardPoint = (playerId: string, delta = 1) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, score: Math.max(0, p.score + delta) } : p))
    );
  };

  const handleResetScores = () => {
    setPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
  };

  const handleResetAllData = () => {
    setPlayers([]);
    setSettings((prev) => ({ ...DEFAULT_SETTINGS, language: prev.language }));
    setActiveGame(null);
  };

  const switchTab = (tab: TabId) => {
    soundFX.tap(settings.soundEnabled);
    setActiveTab(tab);
    setActiveGame(null);
  };

  const openGame = (id: GameId) => {
    soundFX.tap(settings.soundEnabled);
    setActiveGame(id);
    setActiveTab('home');
  };

  const toggleLanguage = () => {
    soundFX.tap(settings.soundEnabled);
    const nextLang: AppLanguage = isEn ? 'ar' : 'en';
    setSettings((prev) => ({ ...prev, language: nextLang, voiceURI: 'auto' }));
  };

  const topPlayer =
    players.length > 0 ? [...players].sort((a, b) => b.score - a.score)[0] : null;

  const renderActiveGame = () => {
    switch (activeGame) {
      case 'bara-alsalfa':
        return (
          <BaraAlSalfaGame
            players={players}
            settings={settings}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onAwardPoint={handleAwardPoint}
            onBack={() => setActiveGame(null)}
          />
        );
      case 'secret-word':
        return (
          <SecretWordGame
            players={players}
            settings={settings}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onAwardPoint={handleAwardPoint}
            onBack={() => setActiveGame(null)}
          />
        );
      case 'charades':
        return (
          <CharadesGame
            players={players}
            settings={settings}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onAwardPoint={handleAwardPoint}
            onBack={() => setActiveGame(null)}
          />
        );
      case 'mafia':
        return (
          <MafiaGame
            players={players}
            settings={settings}
            onAddPlayer={handleAddPlayer}
            onRemovePlayer={handleRemovePlayer}
            onAwardPoint={handleAwardPoint}
            onBack={() => setActiveGame(null)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-dvh text-[var(--text-main)] flex flex-col relative">
      <CountryBackdrop themeId={settings.themeId} />

      {/* Compact Sticky Top App Bar */}
      <header
        className="sticky top-0 z-30 h-14 backdrop-blur-md border-b border-[var(--border-card)]"
        style={{ backgroundColor: 'var(--bg-header)' }}
      >
        <div className="max-w-4xl mx-auto h-full px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => switchTab('home')}
            className="cursor-pointer shrink-0"
          >
            <JalsaLogo size="sm" showText={true} language={lang} />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-[var(--text-muted)]">
            <button
              type="button"
              onClick={() => switchTab('home')}
              className={`hover:text-[var(--text-main)] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'home' ? 'text-[var(--accent)]' : ''
              }`}
            >
              {isEn ? 'Games' : 'الألعاب'}
            </button>
            <button
              type="button"
              onClick={() => switchTab('scoreboard')}
              className={`hover:text-[var(--text-main)] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'scoreboard' ? 'text-[var(--accent)]' : ''
              }`}
            >
              {isEn ? 'Best Scores' : 'أفضل النقاط'}
            </button>
            <button
              type="button"
              onClick={() => switchTab('settings')}
              className={`hover:text-[var(--text-main)] transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'settings' ? 'text-[var(--accent)]' : ''
              }`}
            >
              {isEn ? 'Settings' : 'الإعدادات'}
            </button>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton variant="compact" language={lang} soundEnabled={settings.soundEnabled} />
            </div>

            {/* Quick 1-tap AR / EN toggle */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={isEn ? 'التبديل إلى العربية' : 'Switch to English'}
              className="btn-arcade-soft min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-1.5 sm:px-2 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer shrink-0"
            >
              {isEn ? 'ع' : 'EN'}
            </button>

            {/* How to Play Guide button right beside Snapchat */}
            <button
              type="button"
              onClick={() => {
                soundFX.tap(settings.soundEnabled);
                setShowGuideModal(true);
              }}
              aria-label={isEn ? 'How to play all games' : 'شرح الألعاب بالتفصيل'}
              title={isEn ? 'How to play' : 'شرح الألعاب'}
              className="btn-arcade-soft min-h-[36px] min-w-[36px] sm:min-h-[38px] flex items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--border-card)] bg-[var(--accent-soft)] px-2 sm:px-2.5 text-xs font-extrabold text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer shrink-0"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{isEn ? 'Guide' : 'الشرح'}</span>
            </button>

            {/* Snapchat primary button beside Guide */}
            <button
              type="button"
              onClick={() => {
                soundFX.tap(settings.soundEnabled);
                setShowSnapModal(true);
              }}
              aria-label={isEn ? 'Game ideas via Snapchat' : 'اقتراحات الألعاب عبر سناب شات'}
              className="btn-arcade-soft min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-xl bg-[#FFFC00] border-2 border-black/15 text-[#11131A] hover:bg-[#F3F000] cursor-pointer shrink-0"
            >
              <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 sm:w-5 sm:h-5" fill="currentColor" aria-hidden="true">
                <path d="M12.166 2c2.596 0 4.654 1.662 4.97 4.49.112.99.048 2.092-.014 2.917-.012.164.087.318.248.359.354.09.751.01 1.091-.158.245-.12.536-.082.717.122.248.28.18.71-.14.922-.476.314-1.08.532-1.456.83-.217.173-.253.478-.093.704.745 1.051 1.773 1.98 3.047 2.416.365.125.575.505.456.872-.166.512-.81.797-1.49.946-.471.104-.844.364-.958.823-.091.367-.372.642-.747.694-.774.107-1.466.332-2.093.777-.78.554-1.693 1.055-3.443 1.055s-2.663-.5-3.443-1.055c-.627-.445-1.319-.67-2.093-.777-.375-.052-.656-.327-.747-.694-.114-.459-.487-.719-.958-.823-.68-.149-1.324-.434-1.49-.946-.119-.367.091-.747.456-.872 1.274-.436 2.302-1.365 3.047-2.416.16-.226.124-.531-.093-.704-.376-.298-.98-.516-1.456-.83-.32-.212-.388-.642-.14-.922.181-.204.472-.242.717-.122.34.168.737.248 1.091.158.161-.041.26-.195.248-.359-.062-.825-.126-1.927-.014-2.917C7.512 3.662 9.57 2 12.166 2Z" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => switchTab('scoreboard')}
              aria-label={isEn ? 'Players & Scores' : 'اللاعبون والنقاط'}
              className="btn-arcade-soft min-h-[36px] sm:min-h-[38px] flex items-center gap-1 sm:gap-1.5 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-2 sm:px-2.5 py-1.5 text-xs font-extrabold text-[var(--text-main)] cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span className="tabular-nums">{players.length}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-3 sm:px-4 pt-3.5 sm:pt-4 pb-24 md:pb-10">
        {activeTab === 'home' && activeGame && renderActiveGame()}

        {activeTab === 'home' && !activeGame && (
          <div className="space-y-4">
            <div className="flex items-end justify-between gap-3 pt-1">
              <div className="text-start">
                <h1 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
                  {isEn ? 'Pick Your Game' : 'اختر اللعبة'}
                </h1>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {isEn
                    ? '100% offline on one phone · Pick a topic, add players & play'
                    : 'أوفلاين على جوال واحد · اختر الفئة ثم الأسماء وابدأ اللعب'}
                </p>
              </div>
            </div>

            {/* Prominent Install Banner on Website (auto-hidden when installed as PWA) */}
            <PWAInstallButton variant="banner" language={lang} soundEnabled={settings.soundEnabled} />

            {/* Tactile 3D Party Game Cards (Spacious 1-col on small phones, 2x2 on tablet/desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
              {/* Featured 3D Hero Card: برا السالفة / Out of the Loop */}
              <button
                type="button"
                onClick={() => openGame('bara-alsalfa')}
                className="btn-arcade text-start rounded-3xl bg-[var(--accent)] p-4 sm:p-5 text-[var(--accent-fg)] cursor-pointer flex flex-col justify-between min-h-[150px] sm:min-h-[196px] relative overflow-hidden"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="rounded-2xl bg-black/15 p-1.5 backdrop-blur-xs">
                    <BaraAlSalfa3DArt className="w-12 h-12 sm:w-13 sm:h-13" />
                  </div>
                  <span className="rounded-xl bg-black/20 px-2.5 py-1 text-[11px] font-extrabold">
                    {isEn ? '3+ Players' : '3+ لاعبين'}
                  </span>
                </div>

                <div className="space-y-1 mt-3">
                  <h2 className="font-display-ar text-lg sm:text-xl font-extrabold">
                    {isEn ? 'Out of the Loop' : 'برا السالفة'}
                  </h2>
                  <p className="text-xs opacity-90 leading-relaxed">
                    {isEn
                      ? 'One player has no clue! Ask smart questions and expose them.'
                      : 'واحد منكم ما يعرف الموضوع! اسألوا بعض وصوتوا لكشفه.'}
                  </p>
                </div>

                <div className="pt-2.5 sm:pt-3 mt-2.5 sm:mt-3 border-t border-current/20 flex items-center justify-between text-xs font-extrabold">
                  <span>
                    {isEn
                      ? `${BARA_ALSALFA_CATEGORIES.length} categories`
                      : `${BARA_ALSALFA_CATEGORIES.length} تصنيفات`}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-black/20 px-2.5 py-1">
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isEn ? 'Play' : 'العب'}</span>
                  </span>
                </div>
              </button>

              {/* المافيا / Mafia (Judge Guided) */}
              <button
                type="button"
                onClick={() => openGame('mafia')}
                className="game-surface btn-arcade-soft text-start rounded-3xl border-2 border-[var(--secondary)]/45 bg-[var(--bg-card)] p-4 sm:p-5 hover:border-[var(--accent)] cursor-pointer flex flex-col justify-between min-h-[150px] sm:min-h-[196px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="rounded-2xl bg-[var(--secondary-soft)] p-1.5">
                    <Mafia3DArt className="w-12 h-12 sm:w-13 sm:h-13" />
                  </div>
                  <span className="rounded-xl bg-[var(--secondary)] text-white px-2.5 py-1 text-[11px] font-extrabold tabular-nums">
                    {isEn ? '3–14 Players' : '3–14 لاعب'}
                  </span>
                </div>

                <div className="space-y-1 mt-3">
                  <h2 className="font-display-ar text-lg sm:text-xl font-extrabold text-[var(--text-main)]">
                    {isEn ? 'Mafia' : 'المافيا'}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Human Judge leads Night & Day! Mafia, Doctor, Sheikh & live voting.'
                      : 'بقيادة الحكم: مافيا، طبيب، شيخ، نقاش نهار وتصويت سريع.'}
                  </p>
                </div>

                <div className="pt-2.5 sm:pt-3 mt-2.5 sm:mt-3 border-t border-[var(--border-card)] flex items-center justify-between text-xs font-extrabold text-[var(--accent)]">
                  <span>{isEn ? 'Judge Mode' : 'بقيادة الحكم'}</span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-2.5 py-1">
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isEn ? 'Play' : 'العب'}</span>
                  </span>
                </div>
              </button>

              {/* كلمة السر / Secret Word */}
              <button
                type="button"
                onClick={() => openGame('secret-word')}
                className="game-surface btn-arcade-soft text-start rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 sm:p-5 hover:border-[var(--accent)] cursor-pointer flex flex-col justify-between min-h-[144px] sm:min-h-[196px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="rounded-2xl bg-[var(--secondary-soft)] p-1.5">
                    <SecretWord3DArt className="w-11 h-11 sm:w-12 sm:h-12" />
                  </div>
                  <span className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-card)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--text-muted)] tabular-nums">
                    {settings.secretWordSeconds} {isEn ? 's' : 'ث'}
                  </span>
                </div>

                <div className="space-y-1 mt-3">
                  <h2 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                    {isEn ? 'Secret Word' : 'كلمة السر'}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Describe the secret word without saying 7 forbidden clues.'
                      : 'اشرح الكلمة بدون نطق 7 كلمات ممنوعة.'}
                  </p>
                </div>

                <div className="pt-2.5 mt-2 border-t border-[var(--border-card)] flex items-center justify-between text-xs font-extrabold text-[var(--accent)]">
                  <span>{isEn ? '2+ Players' : '2+ لاعبين'}</span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-2.5 py-1">
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isEn ? 'Play' : 'العب'}</span>
                  </span>
                </div>
              </button>

              {/* بدون كلام / Charades */}
              <button
                type="button"
                onClick={() => openGame('charades')}
                className="game-surface btn-arcade-soft text-start rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 sm:p-5 hover:border-[var(--accent)] cursor-pointer flex flex-col justify-between min-h-[144px] sm:min-h-[196px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="rounded-2xl bg-[var(--accent-soft)] p-1.5">
                    <Charades3DArt className="w-11 h-11 sm:w-12 sm:h-12" />
                  </div>
                  <span className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-card)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--text-muted)] tabular-nums">
                    {settings.charadesSeconds} {isEn ? 's' : 'ث'}
                  </span>
                </div>

                <div className="space-y-1 mt-3">
                  <h2 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                    {isEn ? 'Charades' : 'بدون كلام'}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Act out the card silently with pure movement.'
                      : 'مثّل الاسم بالإشارة والحركة بدون صوت.'}
                  </p>
                </div>

                <div className="pt-2.5 mt-2 border-t border-[var(--border-card)] flex items-center justify-between text-xs font-extrabold text-[var(--accent)]">
                  <span>{isEn ? '2+ Players' : '2+ لاعبين'}</span>
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-2.5 py-1">
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isEn ? 'Play' : 'العب'}</span>
                  </span>
                </div>
              </button>
            </div>

            {/* Compact Scoreboard Summary Strip */}
            {topPlayer && topPlayer.score > 0 && (
              <button
                type="button"
                onClick={() => switchTab('scoreboard')}
                className="game-surface btn-arcade-soft w-full rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-3 flex items-center justify-between gap-3 hover:border-[var(--accent)] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[var(--secondary-soft)] flex items-center justify-center shrink-0">
                    <Trophy3DArt className="w-8 h-8" />
                  </div>
                  <div className="text-start min-w-0">
                    <p className="text-[11px] font-bold text-[var(--text-muted)]">
                      {isEn ? 'Current Leader' : 'المتصدر الحالي'}
                    </p>
                    <p className="text-sm font-extrabold text-[var(--text-main)] truncate">
                      {topPlayer.name} ·{' '}
                      <span className="text-[var(--accent)] tabular-nums">
                        {isEn ? `${topPlayer.score} pts` : `${topPlayer.score} نقطة`}
                      </span>
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-[var(--accent)] shrink-0">
                  {isEn ? 'Rankings →' : 'الترتيب ←'}
                </span>
              </button>
            )}
          </div>
        )}

        {activeTab === 'scoreboard' && (
          <ScoreboardView
            players={players}
            soundEnabled={settings.soundEnabled}
            language={lang}
            onUpdateScore={handleAwardPoint}
            onResetScores={handleResetScores}
            onGoToGames={() => switchTab('home')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onResetAllData={handleResetAllData}
          />
        )}

        <footer
          className="mt-8 pb-1 text-center text-[11px] font-semibold text-[var(--text-muted)] opacity-70 tracking-wide tabular-nums"
          dir="ltr"
        >
          {APP_VERSION}
        </footer>
      </main>

      <OfflineIndicator language={lang} />

      <BrowserLaunchPrompt
        open={showLaunchPrompt}
        language={lang}
        soundEnabled={settings.soundEnabled}
        onPlayInBrowser={handleEnterInBrowser}
        onToggleLanguage={toggleLanguage}
      />

      <GamesGuideModal
        open={showGuideModal}
        language={lang}
        soundEnabled={settings.soundEnabled}
        onClose={() => setShowGuideModal(false)}
        onSelectGame={(id) => openGame(id)}
      />

      {/* Snapchat Ideas Modal */}
      {showSnapModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => {
            soundFX.tap(settings.soundEnabled);
            setShowSnapModal(false);
          }}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[var(--bg-card)] p-6 shadow-2xl border-2 border-[var(--border-card)] text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-2xl bg-[#FFFC00] border border-black/10 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6 text-[#11131A]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12.166 2c2.596 0 4.654 1.662 4.97 4.49.112.99.048 2.092-.014 2.917-.012.164.087.318.248.359.354.09.751.01 1.091-.158.245-.12.536-.082.717.122.248.28.18.71-.14.922-.476.314-1.08.532-1.456.83-.217.173-.253.478-.093.704.745 1.051 1.773 1.98 3.047 2.416.365.125.575.505.456.872-.166.512-.81.797-1.49.946-.471.104-.844.364-.958.823-.091.367-.372.642-.747.694-.774.107-1.466.332-2.093.777-.78.554-1.693 1.055-3.443 1.055s-2.663-.5-3.443-1.055c-.627-.445-1.319-.67-2.093-.777-.375-.052-.656-.327-.747-.694-.114-.459-.487-.719-.958-.823-.68-.149-1.324-.434-1.49-.946-.119-.367.091-.747.456-.872 1.274-.436 2.302-1.365 3.047-2.416.16-.226.124-.531-.093-.704-.376-.298-.98-.516-1.456-.83-.32-.212-.388-.642-.14-.922.181-.204.472-.242.717-.122.34.168.737.248 1.091.158.161-.041.26-.195.248-.359-.062-.825-.126-1.927-.014-2.917C7.512 3.662 9.57 2 12.166 2Z" />
                </svg>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  setShowSnapModal(false);
                }}
                aria-label={isEn ? 'Close' : 'إغلاق'}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {isEn
                  ? 'Got fun game ideas for Jalsa?'
                  : 'عندك أفكار ألعاب مناسبة لـ «جلسة»؟'}
              </h3>
              <p className="text-sm font-bold text-[var(--accent)]">
                {isEn ? 'Message me!' : 'تواصل معي'}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] px-4 py-3">
              <p className="text-[11px] text-[var(--text-muted)]">
                {isEn ? 'Snapchat' : 'حساب سناب شات'}
              </p>
              <p className="text-lg font-extrabold text-[var(--text-main)] tracking-wide" dir="ltr">
                @t67i9l
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopySnap}
                className="btn-arcade-soft min-h-[46px] flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
              >
                {copiedSnap ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>{isEn ? 'Copied' : 'تم النسخ'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[var(--accent)]" />
                    <span>{isEn ? 'Copy Handle' : 'نسخ الحساب'}</span>
                  </>
                )}
              </button>

              <a
                href="https://www.snapchat.com/add/t67i9l"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => soundFX.tap(settings.soundEnabled)}
                className="btn-arcade min-h-[46px] flex items-center justify-center gap-1.5 rounded-2xl bg-[#FFFC00] border border-black/10 text-xs font-extrabold text-[#11131A] hover:bg-[#F3F000]"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{isEn ? 'Open Snapchat' : 'فتح سناب شات'}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label={isEn ? 'Main Navigation' : 'التنقل الرئيسي'}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md border-t border-[var(--border-card)] pb-safe"
        style={{ backgroundColor: 'var(--bg-header)' }}
      >
        <div className="grid grid-cols-3 items-center h-15">
          <button
            type="button"
            onClick={() => switchTab('home')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              activeTab === 'home' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <Gamepad2 className="w-5 h-5" />
            <span className="text-[11px] font-bold">{isEn ? 'Games' : 'الألعاب'}</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('scoreboard')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              activeTab === 'scoreboard' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[11px] font-bold">{isEn ? 'Scores' : 'النقاط'}</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('settings')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              activeTab === 'settings' ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[11px] font-bold">{isEn ? 'Settings' : 'الإعدادات'}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
