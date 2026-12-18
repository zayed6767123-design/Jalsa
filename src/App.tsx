import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Gamepad2,
  Play,
  Settings,
  Trophy,
  Users,
} from 'lucide-react';
import { BARA_ALSALFA_CATEGORIES, PLAYER_ACCENTS } from './data/gameData';
import { getThemeById } from './data/themes';
import { APP_VERSION } from './data/version';
import { AppLanguage, AppSettings, GameId, Player, TabId } from './types/game';
import { soundFX } from './utils/sound';
import { setSpeechPreferences } from './utils/speech';
import { initTelemetry, recordGameOpen, setPresenceGame } from './utils/telemetry';
import {
  BaraAlSalfa3DArt,
  Charades3DArt,
  Mafia3DArt,
  SecretWord3DArt,
  Trophy3DArt,
} from './components/GameIllustrations';
import { CountryBackdrop } from './components/CountryBackdrop';
import { BrowserLaunchPrompt } from './components/BrowserLaunchPrompt';

const AdminStatsModal = lazy(() =>
  import('./components/AdminStatsModal').then((m) => ({ default: m.AdminStatsModal }))
);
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
  const [openedGames, setOpenedGames] = useState<Partial<Record<GameId, boolean>>>({});
  const [activeSessionMap, setActiveSessionMap] = useState<Partial<Record<GameId, boolean>>>({});
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showOwnerVault, setShowOwnerVault] = useState(false);
  const secretTapRef = useRef<{ count: number; lastAt: number }>({ count: 0, lastAt: 0 });
  const secretHoldTimerRef = useRef<number | null>(null);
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

  useEffect(() => {
    const cleanup = initTelemetry();
    return () => {
      cleanup();
      if (secretHoldTimerRef.current !== null) {
        window.clearTimeout(secretHoldTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setPresenceGame(activeTab === 'home' && activeGame ? activeGame : 'home');
  }, [activeTab, activeGame]);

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
    setOpenedGames({});
    setActiveSessionMap({});
  };

  const switchTab = (tab: TabId) => {
    soundFX.tap(settings.soundEnabled);
    setActiveTab(tab);
    setActiveGame(null);
  };

  const openGame = (id: GameId) => {
    soundFX.tap(settings.soundEnabled);
    recordGameOpen(id);
    setOpenedGames((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    setActiveGame(id);
    setActiveTab('home');
  };

  const updateSessionState = useCallback((id: GameId, active: boolean) => {
    setActiveSessionMap((prev) => (prev[id] === active ? prev : { ...prev, [id]: active }));
  }, []);

  const onBaraSessionChange = useCallback(
    (active: boolean) => updateSessionState('bara-alsalfa', active),
    [updateSessionState]
  );
  const onSecretWordSessionChange = useCallback(
    (active: boolean) => updateSessionState('secret-word', active),
    [updateSessionState]
  );
  const onCharadesSessionChange = useCallback(
    (active: boolean) => updateSessionState('charades', active),
    [updateSessionState]
  );
  const onMafiaSessionChange = useCallback(
    (active: boolean) => updateSessionState('mafia', active),
    [updateSessionState]
  );

  const toggleLanguage = () => {
    soundFX.tap(settings.soundEnabled);
    const nextLang: AppLanguage = isEn ? 'ar' : 'en';
    setSettings((prev) => ({ ...prev, language: nextLang, voiceURI: 'auto' }));
  };

  const topPlayer =
    players.length > 0 ? [...players].sort((a, b) => b.score - a.score)[0] : null;

  return (
    <div className="min-h-dvh text-[var(--text-main)] flex flex-col relative overflow-x-clip">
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

            {/* How to Play Guide button */}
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
        {openedGames['bara-alsalfa'] && (
          <div className={activeTab === 'home' && activeGame === 'bara-alsalfa' ? 'block' : 'hidden'}>
            <BaraAlSalfaGame
              players={players}
              settings={settings}
              isVisible={activeTab === 'home' && activeGame === 'bara-alsalfa'}
              onAddPlayer={handleAddPlayer}
              onRemovePlayer={handleRemovePlayer}
              onAwardPoint={handleAwardPoint}
              onBack={() => setActiveGame(null)}
              onActiveSessionChange={onBaraSessionChange}
            />
          </div>
        )}
        {openedGames['secret-word'] && (
          <div className={activeTab === 'home' && activeGame === 'secret-word' ? 'block' : 'hidden'}>
            <SecretWordGame
              players={players}
              settings={settings}
              isVisible={activeTab === 'home' && activeGame === 'secret-word'}
              onAddPlayer={handleAddPlayer}
              onRemovePlayer={handleRemovePlayer}
              onAwardPoint={handleAwardPoint}
              onBack={() => setActiveGame(null)}
              onActiveSessionChange={onSecretWordSessionChange}
            />
          </div>
        )}
        {openedGames.charades && (
          <div className={activeTab === 'home' && activeGame === 'charades' ? 'block' : 'hidden'}>
            <CharadesGame
              players={players}
              settings={settings}
              isVisible={activeTab === 'home' && activeGame === 'charades'}
              onAddPlayer={handleAddPlayer}
              onRemovePlayer={handleRemovePlayer}
              onAwardPoint={handleAwardPoint}
              onBack={() => setActiveGame(null)}
              onActiveSessionChange={onCharadesSessionChange}
            />
          </div>
        )}
        {openedGames.mafia && (
          <div className={activeTab === 'home' && activeGame === 'mafia' ? 'block' : 'hidden'}>
            <MafiaGame
              players={players}
              settings={settings}
              isVisible={activeTab === 'home' && activeGame === 'mafia'}
              onAddPlayer={handleAddPlayer}
              onRemovePlayer={handleRemovePlayer}
              onAwardPoint={handleAwardPoint}
              onBack={() => setActiveGame(null)}
              onActiveSessionChange={onMafiaSessionChange}
            />
          </div>
        )}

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
                    <span>
                      {activeSessionMap['bara-alsalfa']
                        ? isEn
                          ? 'Resume'
                          : 'متابعة اللعب'
                        : isEn
                          ? 'Play'
                          : 'العب'}
                    </span>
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
                    <span>
                      {activeSessionMap.mafia
                        ? isEn
                          ? 'Resume'
                          : 'متابعة اللعب'
                        : isEn
                          ? 'Play'
                          : 'العب'}
                    </span>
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
                    <span>
                      {activeSessionMap['secret-word']
                        ? isEn
                          ? 'Resume'
                          : 'متابعة اللعب'
                        : isEn
                          ? 'Play'
                          : 'العب'}
                    </span>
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
                    <span>
                      {activeSessionMap.charades
                        ? isEn
                          ? 'Resume'
                          : 'متابعة اللعب'
                        : isEn
                          ? 'Play'
                          : 'العب'}
                    </span>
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
          className="mt-8 pb-1 text-center text-[11px] font-semibold text-[var(--text-muted)] opacity-70 tracking-wide tabular-nums select-none"
          dir="ltr"
        >
          <span
            onClick={() => {
              const now = Date.now();
              if (now - secretTapRef.current.lastAt > 2500) {
                secretTapRef.current = { count: 1, lastAt: now };
              } else {
                secretTapRef.current = { count: secretTapRef.current.count + 1, lastAt: now };
              }
              if (secretTapRef.current.count >= 5) {
                secretTapRef.current = { count: 0, lastAt: 0 };
                setShowOwnerVault(true);
              }
            }}
            onPointerDown={() => {
              if (secretHoldTimerRef.current !== null) {
                window.clearTimeout(secretHoldTimerRef.current);
              }
              secretHoldTimerRef.current = window.setTimeout(() => {
                secretHoldTimerRef.current = null;
                setShowOwnerVault(true);
              }, 1200);
            }}
            onPointerUp={() => {
              if (secretHoldTimerRef.current !== null) {
                window.clearTimeout(secretHoldTimerRef.current);
                secretHoldTimerRef.current = null;
              }
            }}
            onPointerCancel={() => {
              if (secretHoldTimerRef.current !== null) {
                window.clearTimeout(secretHoldTimerRef.current);
                secretHoldTimerRef.current = null;
              }
            }}
            onPointerLeave={() => {
              if (secretHoldTimerRef.current !== null) {
                window.clearTimeout(secretHoldTimerRef.current);
                secretHoldTimerRef.current = null;
              }
            }}
            className="inline-block px-5 py-2"
          >
            {APP_VERSION}
          </span>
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

      {showOwnerVault && (
        <Suspense fallback={null}>
          <AdminStatsModal
            open={showOwnerVault}
            language={lang}
            onClose={() => setShowOwnerVault(false)}
          />
        </Suspense>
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
