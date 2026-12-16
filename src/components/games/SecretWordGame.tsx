import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, MessageSquareWarning, RefreshCw } from 'lucide-react';
import { SECRET_WORDS } from '../../data/gameData';
import { AppSettings, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { speakArabic, stopSpeech } from '../../utils/speech';
import { CircularTimer } from '../CircularTimer';
import { GameResultsPodium } from '../GameResultsPodium';
import { GameStepPlayers } from '../GameStepPlayers';
import { PassPhoneShield } from '../PassPhoneShield';
import { SpeakButton } from '../SpeakButton';

interface SecretWordGameProps {
  players: Player[];
  settings: AppSettings;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onAwardPoint: (playerId: string, amount?: number) => void;
  onBack: () => void;
}

type Stage = 'CATEGORY' | 'PLAYERS' | 'SHIELD' | 'PLAYING' | 'PICK_GUESSER' | 'RESULTS';

export const SecretWordGame: React.FC<SecretWordGameProps> = ({
  players,
  settings,
  onAddPlayer,
  onRemovePlayer,
  onAwardPoint,
  onBack,
}) => {
  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(SECRET_WORDS.map((item) => item.category)))],
    []
  );
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [showForbidden, setShowForbidden] = useState(true);
  const [stage, setStage] = useState<Stage>('CATEGORY');
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [roundCounter, setRoundCounter] = useState(1);
  const [timeExpired, setTimeExpired] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(settings.secretWordSeconds);
  const [roundPoints, setRoundPoints] = useState<Record<string, number>>({});
  const [roundReasons, setRoundReasons] = useState<Record<string, string>>({});

  const pool = useMemo(() => {
    const filtered =
      selectedCategory === 'الكل'
        ? SECRET_WORDS
        : SECRET_WORDS.filter((item) => item.category === selectedCategory);
    const unused = filtered.filter((item) => !usedWords.includes(item.word));
    return unused.length > 0 ? unused : filtered;
  }, [selectedCategory, usedWords]);

  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.floor(Math.random() * SECRET_WORDS.length)
  );

  const currentItem = pool[currentIndex % pool.length] || SECRET_WORDS[0];
  const currentPlayer = players[turnIndex % Math.max(players.length, 1)] || null;
  const otherPlayers = players.filter((p) => p.id !== currentPlayer?.id);

  // Fair points calculation: +10 base, +5 speed bonus if guessed in first half, +5 if after timeout
  const isFast = !timeExpired && remainingSeconds > settings.secretWordSeconds / 2;
  const potentialPoints = timeExpired ? 5 : isFast ? 15 : 10;

  const speechText = showForbidden
    ? `${currentItem.word}. ممنوع تقول: ${currentItem.forbidden.join('، ')}`
    : currentItem.word;

  useEffect(() => {
    if (stage === 'PLAYING' && settings.autoSpeak) {
      speakArabic(speechText);
    }
    return () => {
      stopSpeech();
    };
  }, [stage, currentItem.word, settings.autoSpeak, speechText]);

  const startSession = () => {
    soundFX.tap(settings.soundEnabled);
    setTurnIndex(0);
    setRoundCounter(1);
    setRoundPoints({});
    setRoundReasons({});
    setTimeExpired(false);
    setRemainingSeconds(settings.secretWordSeconds);
    setCurrentIndex(Math.floor(Math.random() * pool.length));
    setStage('SHIELD');
  };

  const nextTurnOrResults = (advanceTurn: boolean) => {
    setUsedWords((prev) => [...prev.slice(-50), currentItem.word]);
    setCurrentIndex(Math.floor(Math.random() * pool.length));
    setTimeExpired(false);
    setRemainingSeconds(settings.secretWordSeconds);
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

  const handleForbiddenSlip = () => {
    soundFX.timeUp(settings.soundEnabled);
    triggerHaptic(settings.vibrationEnabled, [60, 40, 60]);
    if (currentPlayer) {
      setRoundReasons((prev) => ({
        ...prev,
        [currentPlayer.id]: prev[currentPlayer.id] || 'نطق كلمة ممنوعة (0)',
      }));
    }
    nextTurnOrResults(true);
  };

  const handleSelectGuesser = (guesserId: string | null) => {
    soundFX.success(settings.soundEnabled);
    const pts = potentialPoints;
    const tag = timeExpired ? 'بعد الوقت (+5)' : isFast ? 'سرعة فائقة (+15)' : 'شرح ناجح (+10)';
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
        ? 'تخمين بعد الوقت (+5)'
        : isFast
          ? 'تخمين سريع (+15)'
          : 'عرف الكلمة (+10)';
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
          <h2 className="font-display-ar text-base font-bold text-[var(--text-main)]">كلمة السر</h2>
          <p className="text-[11px] text-[var(--text-muted)]">شرح بالكلام بدون نطق الممنوعات</p>
        </div>

        <button
          type="button"
          onClick={() => setShowForbidden((v) => !v)}
          className={`min-h-[38px] rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
            showForbidden
              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'bg-[var(--bg-card)] border border-[var(--border-card)] text-[var(--text-muted)]'
          }`}
        >
          {showForbidden ? 'الممنوعات: نعم' : 'الممنوعات: لا'}
        </button>
      </div>

      {stage === 'CATEGORY' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 shadow-sm">
          <p className="text-xs font-semibold text-[var(--accent)] mb-1">الخطوة 1 · شرح شفهي</p>
          <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)] mb-3">
            اختر التصنيف
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {categories.map((cat) => {
              const count =
                cat === 'الكل'
                  ? SECRET_WORDS.length
                  : SECRET_WORDS.filter((w) => w.category === cat).length;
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
                    {count} كلمة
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
          warningText="تكلّم بحرية لتوصيل الكلمة للمجموعة، لكن إياك تنطق أي كلمة من الكلمات الممنوعة الثلاث!"
          buttonLabel={currentPlayer ? `أنا ${currentPlayer.name} — اكشف الكلمة` : 'اكشف الكلمة'}
          onReveal={() => {
            soundFX.tap(settings.soundEnabled);
            triggerHaptic(settings.vibrationEnabled, 20);
            setTimeExpired(false);
            setRemainingSeconds(settings.secretWordSeconds);
            setStage('PLAYING');
          }}
        />
      )}

      {stage === 'PLAYING' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-5 flex flex-col items-center text-center gap-4 shadow-sm">
          <div className="w-full flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--accent)]">
              {currentItem.category}
              {currentPlayer ? ` · يشرح: ${currentPlayer.name}` : ''}
            </span>
            <span className="tabular-nums font-bold text-emerald-600 dark:text-emerald-400">
              +{potentialPoints} نقطة {isFast ? '⚡ سرعة' : ''}
            </span>
          </div>

          <div className="w-full rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] py-5 px-4 space-y-3">
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-1">كلمة السر (اشرحها بالكلام)</p>
              <h3 className="font-display-ar text-3xl font-bold text-[var(--text-main)]">
                {currentItem.word}
              </h3>
            </div>

            {showForbidden && (
              <div className="pt-3 border-t border-[var(--border-card)]">
                <p className="text-[11px] font-bold text-[var(--secondary)] mb-1.5 flex items-center justify-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>كلمات ممنوع نطقها</span>
                </p>
                <div className="flex items-center justify-center flex-wrap gap-2 text-sm font-bold text-[var(--text-main)]">
                  {currentItem.forbidden.map((fw, idx) => (
                    <React.Fragment key={fw}>
                      <span>{fw}</span>
                      {idx < currentItem.forbidden.length - 1 && (
                        <span className="text-[var(--text-muted)]" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}

            <SpeakButton text={speechText} label="اسمع الكلمة" />
          </div>

          <CircularTimer
            duration={settings.secretWordSeconds}
            autoStart={true}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
            resetKey={`${roundCounter}-${currentItem.word}`}
            onTick={setRemainingSeconds}
            onExpire={() => setTimeExpired(true)}
          />

          {timeExpired && (
            <p className="w-full rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs font-bold text-red-500">
              انتهى الوقت! (+5 نقاط فقط عند التخمين)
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

            {showForbidden && (
              <button
                type="button"
                onClick={handleForbiddenSlip}
                className="col-span-2 min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-bold text-red-500 hover:bg-red-500/15 cursor-pointer"
              >
                <MessageSquareWarning className="w-4 h-4" />
                <span>نطق كلمة ممنوعة! (انحرقت — 0 نقطة)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundFX.tap(settings.soundEnabled);
                nextTurnOrResults(false);
              }}
              className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-main)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>تبديل الكلمة</span>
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
              +{potentialPoints} نقطة لكل من الشارح واللي عرفها
            </p>
            <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)] mt-1">
              من اللي عرف كلمة «{currentItem.word}»؟
            </h3>
            <SpeakButton text={`من اللي عرف كلمة ${currentItem.word}؟`} label="اسمع" />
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
          title="نتائج كلمة السر"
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
