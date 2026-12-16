import React from 'react';
import { Crown, Home, RotateCcw } from 'lucide-react';
import { PLAYER_ACCENTS } from '../data/gameData';
import { Player } from '../types/game';

interface GameResultsPodiumProps {
  title: string;
  players: Player[];
  roundPointsMap?: Record<string, number>;
  onPlayAgain: () => void;
  onExitToGames: () => void;
}

export const GameResultsPodium: React.FC<GameResultsPodiumProps> = ({
  title,
  players,
  roundPointsMap,
  onPlayAgain,
  onExitToGames,
}) => {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  const topScore = ranked[0]?.score ?? 0;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-3 shadow-sm">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--secondary-soft)] flex items-center justify-center">
          <Crown className="w-6 h-6 text-[var(--secondary)]" />
        </div>
        <p className="text-xs font-semibold text-[var(--accent)]">{title}</p>
        <h3 className="font-display-ar text-2xl font-bold text-[var(--text-main)]">
          {topScore > 0 ? `أحسن نقاط: ${ranked[0].name}` : 'ملخص النقاط'}
        </h3>
        {topScore > 0 && (
          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            المتصدر برصيد {topScore} نقطة
          </p>
        )}
      </div>

      <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden shadow-sm">
        {ranked.map((player, index) => {
          const gained = roundPointsMap?.[player.id] ?? 0;
          return (
            <div key={player.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                    index === 0 && player.score > 0
                      ? 'bg-[var(--secondary)] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {index + 1}
                </span>

                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{
                    backgroundColor:
                      player.accent || PLAYER_ACCENTS[index % PLAYER_ACCENTS.length],
                  }}
                >
                  {player.name.slice(0, 1)}
                </span>

                <span className="text-sm font-bold text-[var(--text-main)] truncate">
                  {player.name}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                {gained > 0 && (
                  <span className="text-xs font-bold text-emerald-500">+{gained}</span>
                )}
                <span className="text-sm font-bold text-[var(--accent)]">
                  {player.score} نقطة
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>جولة جديدة</span>
        </button>

        <button
          type="button"
          onClick={onExitToGames}
          className="min-h-[48px] flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-4 text-sm font-bold text-[var(--text-main)] hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>الألعاب</span>
        </button>
      </div>
    </div>
  );
};
