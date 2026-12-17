import React, { useMemo, useState } from 'react';
import { Award, Minus, Plus, RotateCcw } from 'lucide-react';
import { PLAYER_ACCENTS } from '../data/gameData';
import { AppLanguage, Player } from '../types/game';
import { soundFX } from '../utils/sound';
import { Trophy3DArt } from './GameIllustrations';

interface ScoreboardViewProps {
  players: Player[];
  soundEnabled: boolean;
  language?: AppLanguage;
  onUpdateScore: (playerId: string, delta: number) => void;
  onResetScores: () => void;
  onGoToGames: () => void;
}

export const ScoreboardView: React.FC<ScoreboardViewProps> = ({
  players,
  soundEnabled,
  language = 'ar',
  onUpdateScore,
  onResetScores,
  onGoToGames,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const isEn = language === 'en';

  const ranked = useMemo(() => [...players].sort((a, b) => b.score - a.score), [players]);
  const topScore = ranked.length > 0 ? ranked[0].score : 0;
  const leaders = ranked.filter((p) => p.score === topScore && topScore > 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="text-start">
          <h2 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
            {isEn ? 'Best Scores' : 'أفضل النقاط'}
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            {isEn ? 'Live player rankings across your session' : 'ترتيب اللاعبين المباشر خلال الجلسة'}
          </p>
        </div>

        {players.length > 0 && (
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              if (!confirmReset) {
                setConfirmReset(true);
                window.setTimeout(() => setConfirmReset(false), 3500);
                return;
              }
              onResetScores();
              setConfirmReset(false);
            }}
            className={`btn-arcade-soft min-h-[38px] flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
              confirmReset
                ? 'border-red-600 bg-red-600 text-white'
                : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {confirmReset ? (isEn ? 'Confirm Reset' : 'اضغط للتأكيد') : isEn ? 'Reset' : 'تصفير'}
            </span>
          </button>
        )}
      </div>

      {players.length === 0 ? (
        <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-7 text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center">
            <Trophy3DArt className="w-12 h-12" />
          </div>
          <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
            {isEn ? 'No Scores Yet' : 'لا توجد نقاط مسجلة بعد'}
          </h3>
          <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
            {isEn
              ? 'Start any game, pick a category and add player names—your points will appear here automatically.'
              : 'ابدأ أي لعبة، اختر التصنيف ثم أضف أسماء اللاعبين، وستظهر نقاطكم هنا تلقائياً.'}
          </p>
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onGoToGames();
            }}
            className="btn-arcade min-h-[48px] inline-flex items-center justify-center rounded-2xl bg-[var(--accent)] px-6 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            {isEn ? 'Choose a Game' : 'اختر لعبة وابدأ'}
          </button>
        </div>
      ) : (
        <>
          {leaders.length > 0 && (
            <div className="btn-arcade rounded-3xl bg-[var(--accent)] p-5 text-[var(--accent-fg)] flex items-center justify-between gap-4">
              <div className="space-y-0.5 text-start">
                <p className="text-xs font-bold opacity-85">
                  {leaders.length > 1
                    ? isEn
                      ? 'Shared Lead'
                      : 'صدارة مشتركة'
                    : isEn
                      ? 'Top Scorer'
                      : 'صاحب أحسن نقاط'}
                </p>
                <h3 className="font-display-ar text-xl font-extrabold">
                  {leaders.map((l) => l.name).join(isEn ? ' & ' : ' و ')}
                </h3>
                <p className="text-xs font-bold opacity-90 tabular-nums">
                  {isEn ? `${topScore} pts` : `${topScore} نقطة`}
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-black/15 flex items-center justify-center shrink-0">
                <Trophy3DArt className="w-10 h-10" />
              </div>
            </div>
          )}

          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden">
            {ranked.map((player, index) => {
              const isFirst = index === 0 && player.score > 0;
              return (
                <div
                  key={player.id}
                  className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3"
                >
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                        isFirst
                          ? 'bg-[var(--secondary)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {isFirst ? <Award className="w-4 h-4" /> : index + 1}
                    </div>

                    <span
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{
                        backgroundColor:
                          player.accent || PLAYER_ACCENTS[index % PLAYER_ACCENTS.length],
                      }}
                    >
                      {player.name.slice(0, 1).toUpperCase()}
                    </span>

                    <p className="text-xs sm:text-sm font-bold text-[var(--text-main)] truncate">
                      {player.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.tap(soundEnabled);
                        onUpdateScore(player.id, -5);
                      }}
                      aria-label={isEn ? `Subtract 5 points from ${player.name}` : `إنقاص 5 نقاط من ${player.name}`}
                      className="btn-arcade-soft min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <span className="min-w-[32px] sm:min-w-[38px] text-center text-xs sm:text-sm font-extrabold text-[var(--accent)] tabular-nums">
                      {player.score}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.success(soundEnabled);
                        onUpdateScore(player.id, 5);
                      }}
                      aria-label={isEn ? `Add 5 points to ${player.name}` : `إضافة 5 نقاط لـ ${player.name}`}
                      className="btn-arcade-soft min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
