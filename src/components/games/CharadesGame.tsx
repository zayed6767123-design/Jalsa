import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw, Star, VolumeX, Zap } from 'lucide-react';
import { CHARADES_ITEMS } from '../../data/gameData';
import { AppLanguage, AppSettings, CharadesDifficulty, Player } from '../../types/game';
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

interface CharadesGameProps {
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

function getDifficultyBasePoints(difficulty: CharadesDifficulty): number {
  switch (difficulty) {
    case 'hard':
      return 20;
    case 'medium':
      return 15;
    default:
      return 10;
  }
}

function getDifficultyStars(difficulty: CharadesDifficulty): number {
  switch (difficulty) {
    case 'hard':
      return 3;
    case 'medium':
      return 2;
    default:
      return 1;
  }
}

function getDifficultyLabel(difficulty: CharadesDifficulty, lang: AppLanguage): string {
  if (lang === 'en') {
    if (difficulty === 'hard') return 'Hard';
    if (difficulty === 'medium') return 'Medium';
    return 'Easy';
  }
  if (difficulty === 'hard') return 'صعب';
  if (difficulty === 'medium') return 'متوسط';
  return 'سهل';
}

export const CharadesGame: React.FC<CharadesGameProps> = ({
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
    CHARADES_ITEMS.forEach((item) => {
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
      { id: 'all', ar: 'الكل', en: 'All', count: CHARADES_ITEMS.length },
      ...Array.from(map.values()),
    ];
  }, []);

  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [stage, setStage] = useState<Stage>('CATEGORY');
  const [turnIndex, setTurnIndex] = useState(0);
  const [roundCounter, setRoundCounter] = useState(1);
  const [timeExpired, setTimeExpired] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(settings.charadesSeconds);
  const [roundPoints, setRoundPoints] = useState<Record<string, number>>({});
  const [roundReasons, setRoundReasons] = useState<Record<string, string>>({});

  const selectedCategoryObj =
    categories.find((c) => c.id === selectedCategoryId) || categories[0];

  const pool = useMemo(() => {
    return selectedCategoryId === 'all'
      ? CHARADES_ITEMS
      : CHARADES_ITEMS.filter((item) => item.categoryId === selectedCategoryId);
  }, [selectedCategoryId]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const currentItem = pool[currentIndex % Math.max(pool.length, 1)] || CHARADES_ITEMS[0];
  const currentPlayer = players[turnIndex % Math.max(players.length, 1)] || null;
  const otherPlayers = players.filter((p) => p.id !== currentPlayer?.id);

  // Fair points based on acting difficulty + speed bonus
  const basePts = getDifficultyBasePoints(currentItem.difficulty);
  const isFast = !timeExpired && remainingSeconds > settings.charadesSeconds / 2;
  const potentialPoints = timeExpired
    ? Math.max(5, Math.round(basePts / 2))
    : basePts + (isFast ? 5 : 0);
  const isCriticalTime = (remainingSeconds <= 5 && remainingSeconds > 0) || timeExpired;

  const currentPrompt = currentItem.prompt[lang];
  const currentCategoryName = currentItem.category[lang];
  const diffLabel = getDifficultyLabel(currentItem.difficulty, lang);
  const starCount = getDifficultyStars(currentItem.difficulty);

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
      speakText(currentPrompt, undefined, { language: lang });
    }
    return () => {
      stopSpeech();
    };
  }, [stage, isVisible, currentPrompt, settings.autoSpeak, lang]);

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
    setRemainingSeconds(settings.charadesSeconds);
    setCurrentIndex(
      pickUnusedIndex(pool, `charades:${selectedCategoryId}`, (item) => item.id)
    );
    setStage('SHIELD');
  };

  const nextTurnOrResults = (advanceTurn: boolean, keepPlaying = false) => {
    const nextIdx = pickUnusedIndex(
      pool,
      `charades:${selectedCategoryId}`,
      (item) => item.id,
      currentIndex % Math.max(pool.length, 1)
    );
    setCurrentIndex(nextIdx);
    setTimeExpired(false);
    setRemainingSeconds(settings.charadesSeconds);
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

  const handleSelectGuesser = (guesserId: string | null) => {
    soundFX.success(settings.soundEnabled);
    const pts = potentialPoints;
    const actorTag = timeExpired
      ? isEn
        ? `${diffLabel} act after timer (+${pts})`
        : `تمثيل ${diffLabel} بعد الوقت (+${pts})`
      : isFast
        ? isEn
          ? `Fast ${diffLabel} act (+${pts})`
          : `تمثيل ${diffLabel} سريع (+${pts})`
        : isEn
          ? `${diffLabel} act (+${pts})`
          : `تمثيل ${diffLabel} (+${pts})`;

    const updated: Record<string, number> = { ...roundPoints };
    const nextReasons: Record<string, string> = { ...roundReasons };

    if (currentPlayer) {
      onAwardPoint(currentPlayer.id, pts);
      updated[currentPlayer.id] = (updated[currentPlayer.id] || 0) + pts;
      nextReasons[currentPlayer.id] = actorTag;
    }
    if (guesserId) {
      onAwardPoint(guesserId, pts);
      updated[guesserId] = (updated[guesserId] || 0) + pts;
      const guessTag = isFast
        ? isEn
          ? `Fast guess (+${pts})`
          : `عرف المشهد بسرعة (+${pts})`
        : isEn
          ? `Guessed act (+${pts})`
          : `عرف المشهد (+${pts})`;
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
            ? `Turn ${turnIndex + 1} of ${players.length} · ${currentCategoryName}`
            : `الدور ${turnIndex + 1} من ${players.length} · ${currentCategoryName}`,
        };
      default:
        return { step: 4, label: isEn ? 'Final Results' : 'النتائج' };
    }
  };

  const hud = getHudState();

  return (
    <div className="space-y-4">
      <GameHudBar
        title={isEn ? 'Charades' : 'بدون كلام'}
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
      />

      {stage !== 'CATEGORY' && stage !== 'PLAYERS' && stage !== 'RESULTS' && (
        <RoundEditBar
          language={lang}
          soundEnabled={settings.soundEnabled}
          resetKey={stage}
          onEditPlayers={() => {
            stopSpeech();
            setTimeExpired(false);
            setRemainingSeconds(settings.charadesSeconds);
            setStage('PLAYERS');
          }}
          onChangeCategory={() => {
            stopSpeech();
            setTimeExpired(false);
            setRemainingSeconds(settings.charadesSeconds);
            setStage('CATEGORY');
          }}
        />
      )}

      {stage === 'CATEGORY' && (
        <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4">
          <p className="text-xs font-extrabold text-[var(--accent)] mb-1 text-start">
            {isEn ? 'Step 1 · Silent Acting' : 'الخطوة 1 · تمثيل صامت بالحركة'}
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
                      {isEn ? `${cat.count} cards` : `${cat.count} بطاقة`}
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
          dealKey={`ch-shield-${roundCounter}`}
          categoryId={currentItem.categoryId}
          player={currentPlayer}
          language={lang}
          roleLabel={
            isEn
              ? `Turn ${turnIndex + 1} of ${players.length} · ${currentCategoryName}`
              : `دور ${turnIndex + 1} من ${players.length} · ${currentCategoryName}`
          }
          warningText={
            isEn
              ? 'No talking, whispering, or sound effects! Act it out silently.'
              : 'ممنوع الكلام أو الهمس أو أي صوت! مثّل الاسم بطريقتك وحركاتك فقط.'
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
            setRemainingSeconds(settings.charadesSeconds);
            setStage('PLAYING');
          }}
        />
      )}

      {stage === 'PLAYING' && (
        <div
          key={`ch-card-${roundCounter}-${currentItem.id}`}
          className={`animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 flex flex-col items-center text-center gap-4 ${
            isCriticalTime ? 'urgent-card-ring' : ''
          }`}
        >
          <div className="w-full flex items-center justify-between text-xs font-extrabold">
            <div className="inline-flex items-center gap-2 text-[var(--accent)]">
              <CategoryIconBadge categoryId={currentItem.categoryId} size="sm" />
              <span>{currentCategoryName}</span>
              <span className="inline-flex items-center gap-0.5 text-amber-500" aria-label={diffLabel}>
                {Array.from({ length: 3 }, (_, idx) => (
                  <Star
                    key={idx}
                    className={`w-3.5 h-3.5 ${
                      idx < starCount ? 'fill-amber-400 text-amber-400' : 'text-[var(--border-card)]'
                    }`}
                  />
                ))}
              </span>
            </div>
            <span className="tabular-nums inline-flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400">
              {isFast && <Zap className="w-3.5 h-3.5" />}
              <span>
                {isEn ? `+${potentialPoints} pts` : `+${potentialPoints} نقطة`}
              </span>
            </span>
          </div>

          {/* Physical Stage Prompt Playing Card */}
          <div className="w-full rounded-3xl border-2 border-[var(--secondary)]/45 bg-[var(--secondary-soft)] overflow-hidden shadow-md">
            <div className="bg-[var(--secondary)] px-4 py-2 text-white flex items-center justify-center gap-1.5 text-[11px] font-extrabold">
              <VolumeX className="w-3.5 h-3.5" />
              <span>
                {isEn ? 'ACT SILENTLY' : 'تمثيل صامت'}
                {currentPlayer ? ` · ${currentPlayer.name}` : ''}
              </span>
            </div>
            <div className="py-6 px-4 space-y-3">
              <h3 className="font-display-ar text-3xl font-extrabold text-[var(--text-main)] leading-snug">
                {currentPrompt}
              </h3>
              <div>
                <SpeakButton
                  text={currentPrompt}
                  label={isEn ? 'Hear Card' : 'اسمع البطاقة'}
                  language={lang}
                />
              </div>
            </div>
          </div>

          <CircularTimer
            duration={settings.charadesSeconds}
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
                ? "Time's up! (Half points only on guess)"
                : 'انتهى الوقت! (نصف النقاط فقط عند التخمين)'}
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
                {isEn
                  ? `Guessed It! (+${potentialPoints} pts)`
                  : `عرفوها! (+${potentialPoints} نقطة)`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => nextTurnOrResults(false, true)}
              className="btn-arcade-soft min-h-[46px] flex items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Next Card' : 'بطاقة أخرى'}</span>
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
                ? `+${potentialPoints} pts each for actor & guesser`
                : `+${potentialPoints} نقطة لكل من الممثل واللي عرفها`}
            </p>
            <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)] mt-1">
              {isEn ? 'Who guessed the act first?' : 'من اللي عرف التمثيل أولاً؟'}
            </h3>
            <SpeakButton
              text={isEn ? 'Who guessed the act first?' : 'من اللي عرف التمثيل أولاً؟'}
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
            gameId="charades"
            title={isEn ? 'Charades Results' : 'نتائج بدون كلام'}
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
