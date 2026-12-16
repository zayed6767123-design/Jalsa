import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw, VolumeX } from 'lucide-react';
import { CHARADES_ITEMS } from '../../data/gameData';
import { AppSettings, CharadesItem, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { speakArabic, stopSpeech } from '../../utils/speech';
import { CircularTimer } from '../CircularTimer';
import { GameResultsPodium } from '../GameResultsPodium';
import { GameStepPlayers } from '../GameStepPlayers';
import { PassPhoneShield } from '../PassPhoneShield';
import { SpeakButton } from '../SpeakButton';

interface CharadesGameProps {
  players: Player[];
  settings: AppSettings;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onAwardPoint: (playerId: string, amount?: number) => void;
  onBack: () => void;
}

type Stage = 'CATEGORY' | 'PLAYERS' | 'SHIELD' | 'PLAYING' | 'PICK_GUESSER' | 'RESULTS';

function getDifficultyBasePoints(difficulty: CharadesItem['difficulty']): number {
  switch (difficulty) {
    case 'صعب':
      return 20;
    case 'متوسط':
      return 15;
    default:
      return 10;
  }
}

export const CharadesGame: React.FC<CharadesGameProps> = ({
  players,
  settings,
  onAddPlayer,
  onRemovePlayer,
  onAwardPoint,
  onBack,
}) => {
  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(CHARADES_ITEMS.map((item) => item.category)))],
    []
  );
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [stage, setStage] = useState<Stage>('CATEGORY');
  const [usedPrompts, setUsedPrompts] = useState<string[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [roundCounter, setRoundCounter] = useState(1);
  const [timeExpired, setTimeExpired] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(settings.charadesSeconds);
  const [roundPoints, setRoundPoints] = useState<Record<string, number>>({});
  const [roundReasons, setRoundReasons] = useState<Record<string, string>>({});

  const pool = useMemo(() => {
    const filtered =
      selectedCategory === 'الكل'
        ? CHARADES_ITEMS
        : CHARADES_ITEMS.filter((item) => item.category === selectedCategory);
    const unused = filtered.filter((item) => !usedPrompts.includes(item.prompt));
    return unused.length > 0 ? unused : filtered;
  }, [selectedCategory, usedPrompts]);

  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.floor(Math.random() * CHARADES_ITEMS.length)
  );

  const currentItem = pool[currentIndex % pool.length] || CHARADES_ITEMS[0];
  const currentPlayer = players[turnIndex % Math.max(players.length, 1)] || null;
  const otherPlayers = players.filter((p) => p.id !== currentPlayer?.id);

  // Fair points based on acting difficulty + speed bonus
  const basePts = getDifficultyBasePoints(currentItem.difficulty);
  const isFast = !timeExpired && remainingSeconds > settings.charadesSeconds / 2;
  const potentialPoints = timeExpired
    ? Math.max(5, Math.round(basePts / 2))
    : basePts + (isFast ? 5 : 0);

  useEffect(() => {
    if (stage === 'PLAYING' && settings.autoSpeak) {
      speakArabic(currentItem.prompt);
    }
    return () => {
      stopSpeech();
    };
  }, [stage, currentItem.prompt, settings.autoSpeak]);

  const startSession = () => {
    soundFX.tap(settings.soundEnabled);
    setTurnIndex(0);
    setRoundCounter(1);
    setRoundPoints({});
    setRoundReasons({});
    setTimeExpired(false);
    setRemainingSeconds(settings.charadesSeconds);
    setCurrentIndex(Math.floor(Math.random() * pool.length));
    setStage('SHIELD');
  };

  const nextTurnOrResults = (advanceTurn: boolean) => {
    setUsedPrompts((prev) => [...prev.slice(-45), currentItem.prompt]);
    setCurrentIndex(Math.floor(Math.random() * pool.length));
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
    setStage('SHIELD');
  };

  const handleSelectGuesser = (guesserId: string | null) => {
    soundFX.success(settings.soundEnabled);
    const pts = potentialPoints;
    const actorTag = timeExpired
      ? `تمثيل ${currentItem.difficulty} بعد الوقت (+${pts})`
      : isFast
        ? `تمثيل ${currentItem.difficulty} سريع (+${pts})`
        : `تمثيل ${currentItem.difficulty} (+${pts})`;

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
      const guessTag = isFast ? `عرف المشهد بسرعة (+${pts})` : `عرف المشهد (+${pts})`;
      nextReasons[guesserId] = nextReasons[guesserId]
        ? `${nextReasons[guesserId]} · ${guessTag}`
        : guessTag;
    }

    setRoundPoints(updated);
    setRoundReasons(nextReasons);
    nextTurnOrResults(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] flex items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الألعاب</span>
        </button>

        <div className="text-center">
          <h2 className="font-display-ar text-base font-bold text-[var(--text-main)]">بدون كلام</h2>
          <p className="text-[11px] text-[var(--text-muted)]">تمثيل حركي صامت بدون صوت</p>
        </div>

        <span className="min-w-[60px] text-left text-xs font-bold text-[var(--accent)] tabular-nums">
          {stage === 'CATEGORY'
            ? '1 / 3'
            : stage === 'PLAYERS'
              ? '2 / 3'
              : stage === 'RESULTS'
                ? 'النتائج'
                : `${turnIndex + 1} / ${players.length}`}
        </span>
      </div>

      {stage === 'CATEGORY' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 shadow-sm">
          <p className="text-xs font-semibold text-[var(--accent)] mb-1">
            الخطوة 1 · تمثيل صامت بالحركة
          </p>
          <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)] mb-3">
            اختر التصنيف
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {categories.map((cat) => {
              const count =
                cat === 'الكل'
                  ? CHARADES_ITEMS.length
                  : CHARADES_ITEMS.filter((i) => i.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setSelectedCategory(cat);
                    setStage('PLAYERS');
                  }}
                  className="min-h-[62px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 text-right hover:border-[var(--accent)] active:scale-[0.98] transition-all cursor-pointer flex flex-col justify-between"
                >
                  <span className="text-sm font-bold text-[var(--text-main)]">{cat}</span>
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                    {count} بطاقة
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {stage === 'PLAYERS' && (
        <GameStepPlayers
          players={players}
          minPlayers={2}
          categoryLabel={selectedCategory}
          soundEnabled={settings.soundEnabled}
          onAddPlayer={onAddPlayer}
          onRemovePlayer={onRemovePlayer}
          onBackToCategories={() => setStage('CATEGORY')}
          onStartGame={startSession}
        />
      )}

      {stage === 'SHIELD' && (
        <PassPhoneShield
          player={currentPlayer}
          roleLabel={`دور ${turnIndex + 1} من ${players.length} · ${currentItem.category}`}
          warningText="ممنوع الكلام أو الهمس أو أي صوت! مثّل الاسم بطريقتك وحركاتك فقط."
          buttonLabel={currentPlayer ? `أنا ${currentPlayer.name} — اكشف البطاقة` : 'اكشف البطاقة'}
          onReveal={() => {
            soundFX.tap(settings.soundEnabled);
            triggerHaptic(settings.vibrationEnabled, 20);
            setTimeExpired(false);
            setRemainingSeconds(settings.charadesSeconds);
            setStage('PLAYING');
          }}
        />
      )}

      {stage === 'PLAYING' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-5 flex flex-col items-center text-center gap-4 shadow-sm">
          <div className="w-full flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--accent)]">
              {currentItem.category} · {currentItem.difficulty}
            </span>
            <span className="tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
              +{potentialPoints} نقطة {isFast ? '⚡ سرعة' : ''}
            </span>
          </div>

          <div className="w-full rounded-2xl bg-[var(--secondary-soft)] border border-[var(--secondary)]/25 py-5 px-4 space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--secondary)]">
              <VolumeX className="w-3.5 h-3.5" />
              <span>
                مثّل بدون صوت{currentPlayer ? ` · يمثّل: ${currentPlayer.name}` : ''}
              </span>
            </div>
            <h3 className="font-display-ar text-3xl font-bold text-[var(--text-main)] leading-snug">
              {currentItem.prompt}
            </h3>
            <div>
              <SpeakButton text={currentItem.prompt} label="اسمع البطاقة" />
            </div>
          </div>

          <CircularTimer
            duration={settings.charadesSeconds}
            autoStart={true}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
            resetKey={`${roundCounter}-${currentItem.prompt}`}
            onTick={setRemainingSeconds}
            onExpire={() => setTimeExpired(true)}
          />

          {timeExpired && (
            <p className="w-full rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs font-bold text-red-500">
              انتهى الوقت! (نصف النقاط فقط عند التخمين)
            </p>
          )}

          <div className="w-full grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundFX.success(settings.soundEnabled);
                triggerHaptic(settings.vibrationEnabled, [30, 40, 30]);
                setStage('PICK_GUESSER');
              }}
              className="col-span-2 min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>عرفوها! (+{potentialPoints} نقطة)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.tap(settings.soundEnabled);
                nextTurnOrResults(false);
              }}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-main)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>بطاقة أخرى</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.tap(settings.soundEnabled);
                nextTurnOrResults(true);
              }}
              className="min-h-[44px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
            >
              تخطي الدور ←
            </button>
          </div>
        </div>
      )}

      {stage === 'PICK_GUESSER' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-5 text-center space-y-4 shadow-sm">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[var(--accent)] tabular-nums">
              +{potentialPoints} نقطة لكل من الممثل واللي عرفها
            </p>
            <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)] mt-1">
              من اللي عرف التمثيل أولاً؟
            </h3>
            <SpeakButton text="من اللي عرف التمثيل أولاً؟" label="اسمع" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {otherPlayers.map((p) => (
              <div key={p.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSelectGuesser(p.id)}
                  className="flex-1 min-h-[48px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer truncate"
                >
                  {p.name}
                </button>
                <SpeakButton variant="icon" text={p.name} />
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleSelectGuesser(null)}
            className="min-h-[40px] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            نقاط لـ {currentPlayer?.name} فقط
          </button>
        </div>
      )}

      {stage === 'RESULTS' && (
        <GameResultsPodium
          title="نتائج بدون كلام"
          players={players}
          roundPointsMap={roundPoints}
          roundReasonsMap={roundReasons}
          onPlayAgain={startSession}
          onExitToGames={onBack}
        />
      )}
    </div>
  );
};
