import React from 'react';
import { Crown, Home, RotateCcw } from 'lucide-react';
import { PLAYER_ACCENTS } from '../data/gameData';
import { Player } from '../types/game';

interface GameResultsPodiumProps {
  title: string;
  players: Player[];
  roundPointsMap?: Record<string, number>;
  roundReasonsMap?: Record<string, string>;
  onPlayAgain: () => void;
  onExitToGames: () => void;
}

export const GameResultsPodium: React.FC<GameResultsPodiumProps> = ({
  title,
  players,
  roundPointsMap,
  roundReasonsMap,
  onPlayAgain,
  onExitToGames,
}) => {
  const getRoundPts = (player: Player) =>
    roundPointsMap ? (roundPointsMap[player.id] ?? 0) : player.score;

  // Rank strictly by this game's earned points first, then overall cumulative score as tie-breaker
  const ranked = [...players].sort((a, b) => {
    const diff = getRoundPts(b) - getRoundPts(a);
    if (diff !== 0) return diff;
    return b.score - a.score;
  });

  const topRoundScore = ranked.length > 0 ? getRoundPts(ranked[0]) : 0;
  const winners =
    topRoundScore > 0 ? ranked.filter((p) => getRoundPts(p) === topRoundScore) : [];

  // Dense/standard competition ranking (ties share the same rank number)
  const getRankNumber = (index: number) => {
    const currentPts = getRoundPts(ranked[index]);
    const firstSameIndex = ranked.findIndex((p) => getRoundPts(p) === currentPts);
    return firstSameIndex + 1;
  };

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-2.5 shadow-sm">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--secondary-soft)] flex items-center justify-center">
          <Crown className="w-6 h-6 text-[var(--secondary)]" />
        </div>
        <p className="text-xs font-semibold text-[var(--accent)]">{title}</p>
        <h3 className="font-display-ar text-2xl font-bold text-[var(--text-main)]">
          {winners.length === 1
            ? `الفائز: ${winners[0].name}`
            : winners.length > 1
              ? `تعادل بالصدارة: ${winners.map((w) => w.name).join(' و ')}`
              : 'انتهت الجولة — لا توجد نقاط'}
        </h3>
        {topRoundScore > 0 && (
          <p className="text-xs text-[var(--text-muted)] tabular-nums">
            أعلى رصيد في هذه اللعبة: {topRoundScore} نقطة
          </p>
        )}
      </div>

      <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden shadow-sm">
        {ranked.map((player, index) => {
          const roundPts = getRoundPts(player);
          const rankNum = getRankNumber(index);
          const isWinner = rankNum === 1 && roundPts > 0;
          const reason = roundReasonsMap?.[player.id];

          return (
            <div key={player.id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                    isWinner
                      ? 'bg-[var(--secondary)] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {rankNum}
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

                <div className="min-w-0 text-right">
                  <p className="text-sm font-bold text-[var(--text-main)] truncate">
                    {player.name}
                  </p>
                  {reason && (
                    <p className="text-[11px] text-[var(--text-muted)] truncate">{reason}</p>
                  )}
                </div>
              </div>

              <div className="text-left shrink-0 tabular-nums">
                <p
                  className={`text-sm font-bold ${
                    roundPts > 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {roundPts > 0 ? `+${roundPts} نقطة` : '0 نقطة'}
                </p>
                <p className="text-[10px] text-[var(--text-muted)]">الإجمالي: {player.score}</p>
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
