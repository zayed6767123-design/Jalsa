import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { SECRET_WORDS } from '../../data/gameData';
import { AppSettings, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { CircularTimer } from '../CircularTimer';
import { GameResultsPodium } from '../GameResultsPodium';
import { GameStepPlayers } from '../GameStepPlayers';
import { PassPhoneShield } from '../PassPhoneShield';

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
  const [roundPoints, setRoundPoints] = useState<Record<string, number>>({});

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

  const startSession = () => {
    soundFX.tap(settings.soundEnabled);
    setTurnIndex(0);
    setRoundCounter(1);
    setRoundPoints({});
    setTimeExpired(false);
    setCurrentIndex(Math.floor(Math.random() * pool.length));
    setStage('SHIELD');
  };

  const nextTurnOrResults = (advanceTurn: boolean) => {
    setUsedWords((prev) => [...prev.slice(-40), currentItem.word]);
    setCurrentIndex(Math.floor(Math.random() * pool.length));
    setTimeExpired(false);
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
    const updated: Record<string, number> = { ...roundPoints };
    if (currentPlayer) {
      onAwardPoint(currentPlayer.id, 1);
      updated[currentPlayer.id] = (updated[currentPlayer.id] || 0) + 1;
    }
    if (guesserId) {
      onAwardPoint(guesserId, 1);
      updated[guesserId] = (updated[guesserId] || 0) + 1;
    }
    setRoundPoints(updated);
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
          <p className="text-[11px] text-[var(--text-muted)]">اشرح الكلمة بدون نطق الممنوعات</p>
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
          <p className="text-xs font-semibold text-[var(--accent)] mb-1">الخطوة 1</p>
          <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)] mb-3">
            اختر التصنيف
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  setSelectedCategory(cat);
                  setStage('PLAYERS');
                }}
                className="min-h-[58px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 text-right hover:border-[var(--accent)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-between"
              >
                <span className="text-sm font-bold text-[var(--text-main)]">{cat}</span>
                <span className="text-xs text-[var(--accent)]">←</span>
              </button>
            ))}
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
          warningText="تأكد أن محد يشوف الشاشة غيرك! اشرح الكلمة للمجموعة بدون نطق الكلمات الممنوعة."
          buttonLabel={currentPlayer ? `أنا ${currentPlayer.name} — اكشف الكلمة` : 'اكشف الكلمة'}
          onReveal={() => {
            soundFX.tap(settings.soundEnabled);
            triggerHaptic(settings.vibrationEnabled, 20);
            setTimeExpired(false);
            setStage('PLAYING');
          }}
        />
      )}

      {stage === 'PLAYING' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-5 flex flex-col items-center text-center gap-5 shadow-sm">
          <div className="text-xs font-semibold text-[var(--accent)]">
            {currentItem.category}
            {currentPlayer ? ` · يشرح: ${currentPlayer.name}` : ''}
          </div>

          <div className="w-full rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] py-5 px-4">
            <p className="text-xs text-[var(--text-muted)] mb-1">كلمة السر</p>
            <h3 className="font-display-ar text-3xl font-bold text-[var(--text-main)]">
              {currentItem.word}
            </h3>

            {showForbidden && (
              <div className="mt-4 pt-3 border-t border-[var(--border-card)]">
                <p className="text-[11px] font-bold text-[var(--secondary)] mb-1">
                  كلمات ممنوع نطقها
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
          </div>

          <CircularTimer
            duration={settings.secretWordSeconds}
            autoStart={true}
            soundEnabled={settings.soundEnabled}
            vibrationEnabled={settings.vibrationEnabled}
            resetKey={`${roundCounter}-${currentItem.word}`}
            onExpire={() => setTimeExpired(true)}
          />

          {timeExpired && (
            <p className="w-full rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs font-bold text-red-500">
              انتهى الوقت!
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
              <span>عرفوها! (+نقطة)</span>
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
          <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)]">
            من اللي عرف كلمة «{currentItem.word}»؟
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {otherPlayers.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectGuesser(p.id)}
                className="min-h-[48px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer truncate"
              >
                {p.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleSelectGuesser(null)}
            className="min-h-[40px] text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            نقطة لـ {currentPlayer?.name} فقط
          </button>
        </div>
      )}

      {stage === 'RESULTS' && (
        <GameResultsPodium
          title="نتائج كلمة السر"
          players={players}
          roundPointsMap={roundPoints}
          onPlayAgain={startSession}
          onExitToGames={onBack}
        />
      )}
    </div>
  );
};
