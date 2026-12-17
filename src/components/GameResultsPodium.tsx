import React, { useEffect } from 'react';
import { Home, RotateCcw } from 'lucide-react';
import { PLAYER_ACCENTS } from '../data/gameData';
import { AppLanguage, Player } from '../types/game';
import { soundFX } from '../utils/sound';
import { ConfettiBurst } from './ConfettiBurst';
import { Trophy3DArt } from './GameIllustrations';

interface GameResultsPodiumProps {
  title: string;
  players: Player[];
  language?: AppLanguage;
  soundEnabled?: boolean;
  roundPointsMap?: Record<string, number>;
  roundReasonsMap?: Record<string, string>;
  onPlayAgain: () => void;
  onExitToGames: () => void;
}

export const GameResultsPodium: React.FC<GameResultsPodiumProps> = ({
  title,
  players,
  language = 'ar',
  soundEnabled = true,
  roundPointsMap,
  roundReasonsMap,
  onPlayAgain,
  onExitToGames,
}) => {
  const isEn = language === 'en';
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

  useEffect(() => {
    if (winners.length > 0) {
      soundFX.fanfare(soundEnabled);
    }
  }, [winners.length, soundEnabled]);

  const getRankNumber = (index: number) => {
    const currentPts = getRoundPts(ranked[index]);
    const firstSameIndex = ranked.findIndex((p) => getRoundPts(p) === currentPts);
    return firstSameIndex + 1;
  };

  const joiner = isEn ? ' & ' : ' و ';

  return (
    <div className="space-y-4">
      <ConfettiBurst active={winners.length > 0} />

      <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-2.5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--secondary-soft)] border border-[var(--secondary)]/25 flex items-center justify-center">
          <Trophy3DArt className="w-12 h-12" />
        </div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">
          {title}
        </p>
        <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
          {winners.length === 1
            ? isEn
              ? `Winner: ${winners[0].name}`
              : `الفائز: ${winners[0].name}`
            : winners.length > 1
              ? isEn
                ? `Co-Winners: ${winners.map((w) => w.name).join(joiner)}`
                : `تعادل بالصدارة: ${winners.map((w) => w.name).join(joiner)}`
              : isEn
                ? 'Round Over — No Points Scored'
                : 'انتهت الجولة — لا توجد نقاط'}
        </h3>
        {topRoundScore > 0 && (
          <p className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
            {isEn
              ? `Top round score: ${topRoundScore} pts`
              : `أعلى رصيد في هذه اللعبة: ${topRoundScore} نقطة`}
          </p>
        )}
      </div>

      <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden">
        {ranked.map((player, index) => {
          const roundPts = getRoundPts(player);
          const rankNum = getRankNumber(index);
          const isWinner = rankNum === 1 && roundPts > 0;
          const reason = roundReasonsMap?.[player.id];

          return (
            <div
              key={player.id}
              className={`px-4 py-3.5 flex items-center justify-between gap-3 ${
                isWinner ? 'bg-[var(--accent-soft)]' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                    isWinner
                      ? 'bg-[var(--secondary)] text-white shadow-sm'
                      : 'bg-[var(--bg-subtle)] border border-[var(--border-card)] text-[var(--text-muted)]'
                  }`}
                >
                  {rankNum}
                </span>

                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm"
                  style={{
                    backgroundColor:
                      player.accent || PLAYER_ACCENTS[index % PLAYER_ACCENTS.length],
                  }}
                >
                  {player.name.slice(0, 1).toUpperCase()}
                </span>

                <div className="min-w-0 text-start">
                  <p className="text-sm font-bold text-[var(--text-main)] truncate">
                    {player.name}
                  </p>
                  {reason && (
                    <p className="text-[11px] text-[var(--text-muted)] truncate">{reason}</p>
                  )}
                </div>
              </div>

              <div className="text-end shrink-0 tabular-nums">
                <p
                  className={`text-sm font-extrabold ${
                    roundPts > 0 ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {isEn
                    ? `${roundPts > 0 ? `+${roundPts}` : '0'} pts`
                    : roundPts > 0
                      ? `+${roundPts} نقطة`
                      : '0 نقطة'}
                </p>
                <p className="text-[10px] font-semibold text-[var(--text-muted)]">
                  {isEn ? `Total: ${player.score}` : `الإجمالي: ${player.score}`}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            soundFX.tap(soundEnabled);
            onPlayAgain();
          }}
          className="btn-arcade min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-4 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isEn ? 'Play Again' : 'جولة جديدة'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.tap(soundEnabled);
            onExitToGames();
          }}
          className="btn-arcade-soft min-h-[50px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] px-4 text-sm font-extrabold text-[var(--text-main)] cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span>{isEn ? 'Games' : 'الألعاب'}</span>
        </button>
      </div>
    </div>
  );
};
