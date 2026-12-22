import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  OctagonAlert,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { SECRET_WORDS } from '../../data/gameData';
import { AppLanguage, AppSettings, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { speakText, stopSpeech } from '../../utils/speech';
import { pickUnusedIndex } from '../../utils/usedWords';
import { CategoryIconBadge } from '../CategoryArtwork';
import { CircularTimer } from '../CircularTimer';
import { CountdownOverlay } from '../CountdownOverlay';
import { GameHudBar } from '../GameHudBar';
import { GameResultsPodium } from '../GameResultsPodium';
import { GameStepPlayers } from '../GameStepPlayers';
import { PassPhoneShield } from '../PassPhoneShield';
import { RoundEditBar } from '../RoundEditBar';
import { SpeakButton } from '../SpeakButton';

interface SecretWordGameProps {
  players: Player[];
  settings: AppSettings;
  isVisible?: boolean;
  onActiveSessionChange?: (active: boolean) => void;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer?: (id: string, newName: string) => boolean;
  onAwardPoint: (playerId: string, amount?: number) => void;
  onBack: () => void;
}

type Stage =
  | 'CATEGORY'
  | 'PLAYERS'
  | 'SHIELD'
  | 'COUNTDOWN'
  | 'PLAYING'
  | 'PICK_GUESSER'
  | 'RESULTS';

export const SecretWordGame: React.FC<SecretWordGameProps> = ({
  players,
  settings,
  isVisible = true,
  onActiveSessionChange,
  onAddPlayer,
  onRemovePlayer,
  onRenamePlayer,
  onAwardPoint,
  onBack,
}) => {
  const lang: AppLanguage = settings.language || 'ar';
  const isEn = lang === 'en';

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; ar: string; en: string; count: number }>();
    SECRET_WORDS.forEach((item) => {
      const existing = map.get(item.categoryId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.categoryId, {
          id: item.categoryId,
          ar: item.category.ar,
          en: item.category.en,
          count: 1,
        });
      }
    });
    return [
      { id: 'all', ar: 'الكل', en: 'All', count: SECRET_WORDS.length },
      ...Array.from(map.values()),
    ];
  }, []);

  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [showForbidden, setShowForbidden] = useState(true);
  const [stage, setStage] = useState<Stage>('CATEGORY');
  const [turnIndex, setTurnIndex] = useState(0);
  const [roundCounter, setRoundCounter] = useState(1);
  const [timeExpired, setTimeExpired] = useState(false);
  const [buzzerShaking, setBuzzerShaking] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(settings.secretWordSeconds);
  const [roundPoints, setRoundPoints] = useState<Record<string, number>>({});
  const [roundReasons, setRoundReasons] = useState<Record<string, string>>({});

  const selectedCategoryObj =
    categories.find((c) => c.id === selectedCategoryId) || categories[0];

  const pool = useMemo(() => {
    return selectedCategoryId === 'all'
      ? SECRET_WORDS
      : SECRET_WORDS.filter((item) => item.categoryId === selectedCategoryId);
  }, [selectedCategoryId]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const currentItem = pool[currentIndex % Math.max(pool.length, 1)] || SECRET_WORDS[0];
  const currentPlayer = players[turnIndex % Math.max(players.length, 1)] || null;
  const otherPlayers = players.filter((p) => p.id !== currentPlayer?.id);

  // Fair points calculation: +10 base, +5 speed bonus in first half, +5 after timeout
  const isFast = !timeExpired && remainingSeconds > settings.secretWordSeconds / 2;
  const potentialPoints = timeExpired ? 5 : isFast ? 15 : 10;
  const isCriticalTime = (remainingSeconds <= 5 && remainingSeconds > 0) || timeExpired;

  const currentWord = currentItem.word[lang];
  const currentForbidden = currentItem.forbidden[lang];
  const currentCatName = currentItem.category[lang];

  const speechText = showForbidden
    ? isEn
      ? `${currentWord}. Forbidden words: ${currentForbidden.join(', ')}`
      : `${currentWord}. ممنوع تقول: ${currentForbidden.join('، ')}`
    : currentWord;

  useEffect(() => {
    onActiveSessionChange?.(stage !== 'CATEGORY' && stage !== 'RESULTS');
  }, [stage, onActiveSessionChange]);

  useEffect(() => {
    if (!isVisible) {
      stopSpeech();
      if (stage === 'RESULTS') {
        setStage('CATEGORY');
      }
      return;
    }
    if (stage === 'PLAYING' && settings.autoSpeak) {
      speakText(speechText, undefined, { language: lang });
    }
    return () => {
      stopSpeech();
    };
  }, [stage, isVisible, currentItem.id, settings.autoSpeak, speechText, lang]);

  const startSession = () => {
    if (players.length < 2) {
      setStage('PLAYERS');
      return;
    }
    soundFX.cardDeal(settings.soundEnabled);
    setTurnIndex(0);
    setRoundCounter(1);
    setRoundPoints({});
    setRoundReasons({});
    setTimeExpired(false);
    setBuzzerShaking(false);
    setRemainingSeconds(settings.secretWordSeconds);
    setCurrentIndex(
      pickUnusedIndex(pool, `secret:${selectedCategoryId}`, (item) => item.id)
    );
    setStage('SHIELD');
  };

  const nextTurnOrResults = (advanceTurn: boolean, keepPlaying = false) => {
    const nextIdx = pickUnusedIndex(
      pool,
      `secret:${selectedCategoryId}`,
      (item) => item.id,
      currentIndex % Math.max(pool.length, 1)
    );
    setCurrentIndex(nextIdx);
    setTimeExpired(false);
    setBuzzerShaking(false);
    setRemainingSeconds(settings.secretWordSeconds);
    setRoundCounter((c) => c + 1);

    if (advanceTurn) {
      if (turnIndex + 1 >= players.length) {
        setStage('RESULTS');
        return;
      }
      setTurnIndex((t) => t + 1);
    }
    soundFX.cardDeal(settings.soundEnabled);
    setStage(keepPlaying ? 'PLAYING' : 'SHIELD');
  };

  const handleForbiddenSlip = () => {
    if (buzzerShaking) return;
    soundFX.buzzer(settings.soundEnabled);
    triggerHaptic(settings.vibrationEnabled, [80, 40, 120]);
    setBuzzerShaking(true);
    if (currentPlayer) {
      setRoundReasons((prev) => ({
        ...prev,
        [currentPlayer.id]:
          prev[currentPlayer.id] ||
          (isEn ? 'Buzzer! Said forbidden word (0)' : 'جرس المخالفة! نطق كلمة ممنوعة (0)'),
      }));
    }
    window.setTimeout(() => {
      setBuzzerShaking(false);
      nextTurnOrResults(true);
    }, 360);
  };

  const handleSelectGuesser = (guesserId: string | null) => {
    soundFX.success(settings.soundEnabled);
    const pts = potentialPoints;
    const tag = timeExpired
      ? isEn
        ? 'After timer (+5)'
        : 'بعد الوقت (+5)'
      : isFast
        ? isEn
          ? 'Super fast (+15)'
          : 'سرعة فائقة (+15)'
        : isEn
          ? 'Great clue (+10)'
          : 'شرح ناجح (+10)';

    const updated: Record<string, number> = { ...roundPoints };
    const nextReasons: Record<string, string> = { ...roundReasons };

    if (currentPlayer) {
      onAwardPoint(currentPlayer.id, pts);
      updated[currentPlayer.id] = (updated[currentPlayer.id] || 0) + pts;
      nextReasons[currentPlayer.id] = tag;
    }
    if (guesserId) {
      onAwardPoint(guesserId, pts);
      updated[guesserId] = (updated[guesserId] || 0) + pts;
      const guessTag = timeExpired
        ? isEn
          ? 'Late guess (+5)'
          : 'تخمين بعد الوقت (+5)'
        : isFast
          ? isEn
            ? 'Fast guess (+15)'
            : 'تخمين سريع (+15)'
          : isEn
            ? 'Guessed word (+10)'
            : 'عرف الكلمة (+10)';
      nextReasons[guesserId] = nextReasons[guesserId]
        ? `${nextReasons[guesserId]} · ${guessTag}`
        : guessTag;
    }

    setRoundPoints(updated);
    setRoundReasons(nextReasons);
    nextTurnOrResults(true);
  };

  const getHudState = (): { step: number; label: string } => {
    switch (stage) {
      case 'CATEGORY':
        return { step: 1, label: isEn ? 'Choose Category' : 'اختيار التصنيف' };
      case 'PLAYERS':
        return { step: 2, label: isEn ? 'Players Setup' : 'تجهيز اللاعبين' };
      case 'SHIELD':
      case 'COUNTDOWN':
      case 'PLAYING':
      case 'PICK_GUESSER':
        return {
          step: 3,
          label: isEn
            ? `Turn ${turnIndex + 1} of ${players.length} · ${currentCatName}`
            : `الدور ${turnIndex + 1} من ${players.length} · ${currentCatName}`,
        };
      default:
        return { step: 4, label: isEn ? 'Final Results' : 'النتائج' };
    }
  };

  const hud = getHudState();

  return (
    <div className="space-y-4">
      <GameHudBar
        title={isEn ? 'Secret Word' : 'كلمة السر'}
        phaseLabel={hud.label}
        currentStep={hud.step}
        totalSteps={4}
        categoryId={
          stage === 'CATEGORY'
            ? undefined
            : stage === 'PLAYING'
              ? currentItem.categoryId
              : selectedCategoryId
        }
        players={players}
        language={lang}
        onBack={() => {
          stopSpeech();
          if (stage === 'RESULTS') {
            setStage('CATEGORY');
          }
          onBack();
        }}
        rightSlot={
          <button
            type="button"
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              setShowForbidden((v) => !v);
            }}
            className={`btn-arcade-soft min-h-[38px] rounded-xl border-2 px-2.5 py-1 text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              showForbidden
                ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'bg-[var(--bg-subtle)] border-[var(--border-card)] text-[var(--text-muted)]'
            }`}
          >
            {isEn
              ? showForbidden
                ? 'Taboo: On'
                : 'Taboo: Off'
              : showForbidden
                ? 'الممنوعات: نعم'
                : 'الممنوعات: لا'}
          </button>
        }
      />

      {stage !== 'CATEGORY' && stage !== 'PLAYERS' && stage !== 'RESULTS' && (
        <RoundEditBar
          language={lang}
          soundEnabled={settings.soundEnabled}
          resetKey={stage}
          onEditPlayers={() => {
            stopSpeech();
            setTimeExpired(false);
            setBuzzerShaking(false);
            setRemainingSeconds(settings.secretWordSeconds);
            setStage('PLAYERS');
          }}
          onChangeCategory={() => {
            stopSpeech();
            setTimeExpired(false);
            setBuzzerShaking(false);
            setRemainingSeconds(settings.secretWordSeconds);
            setStage('CATEGORY');
          }}
        />
      )}

      {stage === 'CATEGORY' && (
        <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4">
          <p className="text-xs font-extrabold text-[var(--accent)] mb-1 text-start">
            {isEn ? 'Step 1 · Verbal Clues' : 'الخطوة 1 · شرح شفهي'}
          </p>
          <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)] mb-3 text-start">
            {isEn ? 'Choose Category' : 'اختر التصنيف'}
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {categories.map((cat) => {
              const isSelected = cat.id === selectedCategoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setSelectedCategoryId(cat.id);
                    setStage('PLAYERS');
                  }}
                  className={`btn-arcade-soft min-h-[104px] rounded-2xl border-2 p-3.5 text-start cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-card)] bg-[var(--bg-subtle)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div className="w-full flex items-start justify-between gap-2">
                    <CategoryIconBadge categoryId={cat.id} size="md" />
                    <span className="text-[11px] font-bold text-[var(--text-muted)] tabular-nums pt-0.5">
                      {isEn ? `${cat.count} words` : `${cat.count} كلمة`}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="block text-sm font-extrabold text-[var(--text-main)] leading-snug">
                      {cat[lang]}
                    </span>
                    {isSelected && (
                      <span className="block text-[10px] font-extrabold text-[var(--accent)]">
                        {isEn ? 'Current' : 'الفئة الحالية'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {stage === 'PLAYERS' && (
        <div className="animate-card-deal">
          <GameStepPlayers
            players={players}
            minPlayers={2}
            categoryLabel={selectedCategoryObj[lang]}
            categoryId={selectedCategoryId}
            soundEnabled={settings.soundEnabled}
            language={lang}
            onAddPlayer={onAddPlayer}
            onRemovePlayer={onRemovePlayer}
            onRenamePlayer={onRenamePlayer}
            onBackToCategories={() => setStage('CATEGORY')}
            onStartGame={startSession}
          />
        </div>
      )}

      {stage === 'SHIELD' && (
        <PassPhoneShield
          dealKey={`sw-shield-${roundCounter}`}
          categoryId={currentItem.categoryId}
          player={currentPlayer}
          language={lang}
          roleLabel={
            isEn
              ? `Turn ${turnIndex + 1} of ${players.length} · ${currentCatName}`
              : `دور ${turnIndex + 1} من ${players.length} · ${currentCatName}`
          }
          warningText={
            isEn
              ? 'Speak freely to give clues, but NEVER say or hint at any of the forbidden words!'
              : 'تكلّم بحرية لتوصيل الكلمة للمجموعة، لكن إياك تنطق أو تلمّح بأي كلمة من الكلمات الممنوعة!'
          }
          buttonLabel={
            currentPlayer
              ? isEn
                ? `I'm ${currentPlayer.name} — Reveal Card`
                : `أنا ${currentPlayer.name} — اكشف البطاقة`
              : isEn
                ? 'Reveal Card'
                : 'اكشف البطاقة'
          }
          onReveal={() => {
            soundFX.tap(settings.soundEnabled);
            triggerHaptic(settings.vibrationEnabled, 20);
            setStage('COUNTDOWN');
          }}
        />
      )}

      {stage === 'COUNTDOWN' && (
        <CountdownOverlay
          language={lang}
          soundEnabled={settings.soundEnabled}
          vibrationEnabled={settings.vibrationEnabled}
          paused={!isVisible}
          title={
            currentPlayer
              ? isEn
                ? `${currentPlayer.name}'s Turn`
                : `دور ${currentPlayer.name}`
              : undefined
          }
          onComplete={() => {
            soundFX.cardDeal(settings.soundEnabled);
            setTimeExpired(false);
            setRemainingSeconds(settings.secretWordSeconds);
            setStage('PLAYING');
          }}
        />
      )}

      {stage === 'PLAYING' && (
        <div
          key={`sw-card-${roundCounter}-${currentItem.id}`}
          className={`animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 flex flex-col items-center text-center gap-4 ${
            buzzerShaking ? 'animate-screen-shake' : ''
          } ${isCriticalTime ? 'urgent-card-ring' : ''}`}
        >
          <div className="w-full flex items-center justify-between text-xs font-extrabold">
            <span className="inline-flex items-center gap-2 text-[var(--accent)]">
              <CategoryIconBadge categoryId={currentItem.categoryId} size="sm" />
              <span>
                {currentCatName}
                {currentPlayer
                  ? isEn
                    ? ` · Describing: ${currentPlayer.name}`
                    : ` · يشرح: ${currentPlayer.name}`
                  : ''}
              </span>
            </span>
            <span className="tabular-nums inline-flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400">
              {isFast && <Zap className="w-3.5 h-3.5" />}
              <span>
                {isEn ? `+${potentialPoints} pts` : `+${potentialPoints} نقطة`}
              </span>
            </span>
          </div>

          {/* Physical Taboo Playing Card */}
          <div className="w-full rounded-3xl border-2 border-[var(--accent)]/35 bg-[var(--bg-subtle)] overflow-hidden shadow-md">
            <div className="bg-[var(--accent)] px-4 py-3 text-[var(--accent-fg)]">
              <p className="text-[11px] font-bold opacity-85 mb-0.5">
                {isEn ? 'SECRET WORD' : 'كلمة السر'}
              </p>
              <h3 className="font-display-ar text-3xl font-extrabold leading-tight">
                {currentWord}
              </h3>
            </div>

            <div className="p-4 space-y-3">
              {showForbidden && (
                <div>
                  <p className="text-[11px] font-extrabold text-red-500 mb-2 flex items-center justify-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{isEn ? 'FORBIDDEN WORDS' : 'كلمات ممنوع نطقها'}</span>
                  </p>
                  <div className="flex items-center justify-center flex-wrap gap-1.5">
                    {currentForbidden.map((fw) => (
                      <span
                        key={fw}
                        className="rounded-lg border-2 border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-extrabold text-red-600 dark:text-red-400"
                      >
                        {fw}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <SpeakButton
                text={speechText}
                label={isEn ? 'Hear Card' : 'اسمع البطاقة'}
                language={lang}
              />
            </div>
          </div>

          <CircularTimer
            duration={settings.secretWordSeconds}
            autoStart={true}
            externalPaused={!isVisible}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
            language={lang}
            resetKey={`${roundCounter}-${currentItem.id}`}
            onTick={setRemainingSeconds}
            onExpire={() => setTimeExpired(true)}
          />

          {timeExpired && (
            <p className="animate-stamp-in w-full rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs font-extrabold text-red-500">
              {isEn
                ? "Time's up! (+5 pts only if guessed)"
                : 'انتهى الوقت! (+5 نقاط فقط عند التخمين)'}
            </p>
          )}

          <div className="w-full grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                soundFX.success(settings.soundEnabled);
                triggerHaptic(settings.vibrationEnabled, [30, 40, 30]);
                setStage('PICK_GUESSER');
              }}
              className="btn-arcade col-span-2 min-h-[54px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {isEn ? `Got It! (+${potentialPoints} pts)` : `عرفوها! (+${potentialPoints} نقطة)`}
              </span>
            </button>

            {showForbidden && (
              <button
                type="button"
                onClick={handleForbiddenSlip}
                className="btn-arcade-danger col-span-2 min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
              >
                <OctagonAlert className="w-5 h-5 shrink-0" />
                <span>
                  {isEn
                    ? 'BUZZER! Said Forbidden Word (0 pts)'
                    : 'جرس المخالفة! نطق كلمة ممنوعة (0 نقطة)'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => nextTurnOrResults(false, true)}
              className="btn-arcade-soft min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Swap Card' : 'تبديل الكلمة'}</span>
            </button>

            <button
              type="button"
              onClick={() => nextTurnOrResults(true)}
              className="btn-arcade-soft min-h-[46px] rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              {isEn ? 'Skip Turn →' : 'تخطي الدور ←'}
            </button>
          </div>
        </div>
      )}

      {stage === 'PICK_GUESSER' && (
        <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 text-center space-y-4">
          <div className="space-y-1.5">
            <p className="animate-stamp-in inline-block rounded-xl bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {isEn
                ? `+${potentialPoints} pts each for speaker & guesser`
                : `+${potentialPoints} نقطة لكل من الشارح واللي عرفها`}
            </p>
            <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)] mt-1">
              {isEn ? `Who guessed "${currentWord}"?` : `من اللي عرف كلمة «${currentWord}»؟`}
            </h3>
            <SpeakButton
              text={isEn ? `Who guessed ${currentWord}?` : `من اللي عرف كلمة ${currentWord}؟`}
              label={isEn ? 'Listen' : 'اسمع'}
              language={lang}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {otherPlayers.map((p) => (
              <div key={p.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectGuesser(p.id)}
                  className="btn-arcade-soft flex-1 min-h-[50px] rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer truncate"
                >
                  {p.name}
                </button>
                <SpeakButton variant="icon" text={p.name} language={lang} />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleSelectGuesser(null)}
            className="min-h-[40px] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            {isEn ? `Points for ${currentPlayer?.name} only` : `نقاط لـ ${currentPlayer?.name} فقط`}
          </button>
        </div>
      )}

      {stage === 'RESULTS' && (
        <div className="animate-card-deal">
          <GameResultsPodium
            gameId="secret-word"
            title={isEn ? 'Secret Word Results' : 'نتائج كلمة السر'}
            players={players}
            language={lang}
            soundEnabled={settings.soundEnabled}
            roundPointsMap={roundPoints}
            roundReasonsMap={roundReasons}
            onPlayAgain={startSession}
            onEditPlayers={() => setStage('PLAYERS')}
            onChangeCategory={() => setStage('CATEGORY')}
            onExitToGames={() => {
              setStage('CATEGORY');
              onBack();
            }}
          />
        </div>
      )}
    </div>
  );
};
