import React, { useMemo, useState } from 'react';
import { Award, Crown, Minus, Plus, RotateCcw, Trophy } from 'lucide-react';
import { PLAYER_ACCENTS } from '../data/gameData';
import { Player } from '../types/game';
import { soundFX } from '../utils/sound';

interface ScoreboardViewProps {
  players: Player[];
  soundEnabled: boolean;
  onUpdateScore: (playerId: string, delta: number) => void;
  onResetScores: () => void;
  onGoToGames: () => void;
}

export const ScoreboardView: React.FC<ScoreboardViewProps> = ({
  players,
  soundEnabled,
  onUpdateScore,
  onResetScores,
  onGoToGames,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const ranked = useMemo(() => [...players].sort((a, b) => b.score - a.score), [players]);
  const topScore = ranked.length > 0 ? ranked[0].score : 0;
  const leaders = ranked.filter((p) => p.score === topScore && topScore > 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display-ar text-xl font-bold text-[var(--text-main)]">
            أفضل النقاط
          </h2>
          <p className="text-xs text-[var(--text-muted)]">ترتيب اللاعبين المباشر خلال الجلسة</p>
        </div>

        {players.length > 0 && (
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                window.setTimeout(() => setConfirmReset(false), 3500);
                return;
              }
              soundFX.tap(soundEnabled);
              onResetScores();
              setConfirmReset(false);
            }}
            className={`min-h-[40px] flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              confirmReset
                ? 'border-red-500 bg-red-500 text-white'
                : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{confirmReset ? 'اضغط للتأكيد' : 'تصفير'}</span>
          </button>
        )}
      </div>

      {players.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-7 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center">
            <Trophy className="w-6 h-6 text-[var(--accent)]" />
          </div>
          <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)]">
            لا توجد نقاط مسجلة بعد
          </h3>
          <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
            ابدأ أي لعبة، اختر التصنيف ثم أضف أسماء اللاعبين، وستظهر نقاطكم هنا تلقائياً.
          </p>
          <button
            type="button"
            onClick={onGoToGames}
            className="min-h-[46px] inline-flex items-center justify-center rounded-2xl bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
          >
            اختر لعبة وابدأ
          </button>
        </div>
      ) : (
        <>
          {leaders.length > 0 && (
            <div className="rounded-3xl bg-[var(--accent)] p-5 text-[var(--accent-fg)] flex items-center justify-between gap-4 shadow-sm">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold opacity-85">
                  {leaders.length > 1 ? 'صدارة مشتركة' : 'صاحب أحسن نقاط'}
                </p>
                <h3 className="font-display-ar text-xl font-bold">
                  {leaders.map((l) => l.name).join(' و ')}
                </h3>
                <p className="text-xs opacity-90 tabular-nums">{topScore} نقطة</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-black/15 flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6" />
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden shadow-sm">
            {ranked.map((player, index) => {
              const isFirst = index === 0 && player.score > 0;
              return (
                <div
                  key={player.id}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                        isFirst
                          ? 'bg-[var(--secondary)] text-white'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {isFirst ? <Award className="w-4 h-4" /> : index + 1}
                    </div>

                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{
                        backgroundColor:
                          player.accent || PLAYER_ACCENTS[index % PLAYER_ACCENTS.length],
                      }}
                    >
                      {player.name.slice(0, 1)}
                    </span>

                    <p className="text-sm font-bold text-[var(--text-main)] truncate">
                      {player.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.tap(soundEnabled);
                        onUpdateScore(player.id, -5);
                      }}
                      aria-label={`إنقاص 5 نقاط من ${player.name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <span className="min-w-[38px] text-center text-sm font-bold text-[var(--accent)] tabular-nums">
                      {player.score}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.success(soundEnabled);
                        onUpdateScore(player.id, 5);
                      }}
                      aria-label={`إضافة 5 نقاط لـ ${player.name}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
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
