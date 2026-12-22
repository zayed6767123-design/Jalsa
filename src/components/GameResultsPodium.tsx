import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Home, Image, LayoutGrid, RotateCcw, Share2, Users } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { PLAYER_ACCENTS } from '../data/gameData';
import { AppLanguage, GameId, Player } from '../types/game';
import { shareRoundResult } from '../utils/share';
import { soundFX } from '../utils/sound';
import { ConfettiBurst } from './ConfettiBurst';
import { Trophy3DArt } from './GameIllustrations';
import { VictoryShareModal } from './VictoryShareModal';

interface GameResultsPodiumProps {
  title: string;
  players: Player[];
  gameId?: GameId;
  headlineOverride?: string;
  shareHighlight?: string;
  language?: AppLanguage;
  soundEnabled?: boolean;
  roundPointsMap?: Record<string, number>;
  roundReasonsMap?: Record<string, string>;
  playAgainLabel?: string;
  editPlayersLabel?: string;
  changeCategoryLabel?: string;
  onPlayAgain: () => void;
  onEditPlayers?: () => void;
  onChangeCategory?: () => void;
  onExitToGames: () => void;
}

export const GameResultsPodium: React.FC<GameResultsPodiumProps> = ({
  title,
  players,
  gameId,
  headlineOverride,
  shareHighlight,
  language = 'ar',
  soundEnabled = true,
  roundPointsMap,
  roundReasonsMap,
  playAgainLabel,
  editPlayersLabel,
  changeCategoryLabel,
  onPlayAgain,
  onEditPlayers,
  onChangeCategory,
  onExitToGames,
}) => {
  const { groups, activeGroupId, recordMatch } = useSession();
  const [showShareCard, setShowShareCard] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle');
  const shareTimerRef = useRef<number | null>(null);
  const hasRecordedRef = useRef(false);
  const isEn = language === 'en';

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
    };
  }, []);

  const activeGroupName = useMemo(
    () => groups.find((g) => g.id === activeGroupId)?.name,
    [groups, activeGroupId]
  );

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

  const joiner = isEn ? ' & ' : ' و ';
  const defaultHeadline =
    winners.length === 1
      ? isEn
        ? `Winner: ${winners[0].name}`
        : `الفائز: ${winners[0].name}`
      : winners.length > 1
        ? isEn
          ? `Co-Winners: ${winners.map((w) => w.name).join(joiner)}`
          : `تعادل بالصدارة: ${winners.map((w) => w.name).join(joiner)}`
        : isEn
          ? 'Round Over — No Points Scored'
          : 'انتهت الجولة — لا توجد نقاط';

  const headline = headlineOverride || defaultHeadline;

  const matchPlayers = useMemo(
    () =>
      ranked.map((player, index) => ({
        name: player.name,
        accent: player.accent || PLAYER_ACCENTS[index % PLAYER_ACCENTS.length],
        roundScore: getRoundPts(player),
        totalScore: player.score,
        note: roundReasonsMap?.[player.id],
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [players, roundPointsMap, roundReasonsMap]
  );

  useEffect(() => {
    if (winners.length > 0) {
      soundFX.fanfare(soundEnabled);
    }
  }, [winners.length, soundEnabled]);

  useEffect(() => {
    if (ranked.length === 0 || hasRecordedRef.current) return;
    hasRecordedRef.current = true;
    recordMatch({
      gameId,
      gameTitle: title,
      groupName: activeGroupName,
      headline,
      players: matchPlayers,
    });
  }, [gameId, title, activeGroupName, headline, matchPlayers, ranked.length, recordMatch]);

  const shareSubtitle =
    topRoundScore > 0
      ? isEn
        ? `Top round score: ${topRoundScore} pts`
        : `أعلى رصيد في الجولة: ${topRoundScore} نقطة`
      : undefined;

  const sharePayload = useMemo(
    () => ({
      gameId,
      gameTitle: title,
      headline,
      subtitle: shareSubtitle,
      groupName: activeGroupName,
      players: matchPlayers,
      language,
    }),
    [gameId, title, headline, shareSubtitle, activeGroupName, matchPlayers, language]
  );

  const handleQuickShare = async () => {
    const outcome = await shareRoundResult({
      language,
      soundEnabled,
      gameId,
      gameTitle: title,
      headline,
      highlight: shareHighlight,
      groupName: activeGroupName,
      topPlayers: matchPlayers.map((p) => ({ name: p.name, roundScore: p.roundScore })),
    });
    if (outcome === 'copied') {
      setShareState('copied');
      if (shareTimerRef.current !== null) {
        window.clearTimeout(shareTimerRef.current);
      }
      shareTimerRef.current = window.setTimeout(() => {
        setShareState('idle');
      }, 2400);
    }
  };

  const getRankNumber = (index: number) => {
    const currentPts = getRoundPts(ranked[index]);
    const firstSameIndex = ranked.findIndex((p) => getRoundPts(p) === currentPts);
    return firstSameIndex + 1;
  };

  return (
    <div className="space-y-4">
      <ConfettiBurst active={winners.length > 0} />

      <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-2.5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--secondary-soft)] border border-[var(--secondary)]/25 flex items-center justify-center">
          <Trophy3DArt className="w-12 h-12" />
        </div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--accent)]">
          {title}
          {activeGroupName ? ` · ${activeGroupName}` : ''}
        </p>
        <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
          {defaultHeadline}
        </h3>
        {topRoundScore > 0 && (
          <p className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
            {isEn
              ? `Top round score: ${topRoundScore} pts`
              : `أعلى رصيد في هذه اللعبة: ${topRoundScore} نقطة`}
          </p>
        )}

        <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleQuickShare}
            className="btn-arcade-soft inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-4 text-xs font-extrabold text-[var(--accent)] cursor-pointer"
          >
            {shareState === 'copied' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <Share2 className="w-4 h-4 shrink-0" />
            )}
            <span>
              {shareState === 'copied'
                ? isEn
                  ? 'Copied!'
                  : 'تم نسخ النتيجة!'
                : isEn
                  ? 'Share Result'
                  : 'شارك النتيجة والرابط'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              setShowShareCard(true);
            }}
            className="btn-arcade-soft inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-4 text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
          >
            <Image className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Story Card' : 'بطاقة للستوري'}</span>
          </button>
        </div>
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
                  {(Array.from(player.name || '?')[0] || '?').toUpperCase()}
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

      <div className="space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onPlayAgain();
            }}
            className="btn-arcade min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-3 sm:px-4 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {playAgainLabel || (isEn ? 'Play Again' : 'جولة جديدة')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onExitToGames();
            }}
            className="btn-arcade-soft min-h-[50px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] px-3 sm:px-4 text-sm font-extrabold text-[var(--text-main)] cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span className="truncate">{isEn ? 'Games' : 'الألعاب'}</span>
          </button>
        </div>

        {(onEditPlayers || onChangeCategory) && (
          <div
            className={`grid gap-2.5 ${
              onEditPlayers && onChangeCategory ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {onEditPlayers && (
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  onEditPlayers();
                }}
                className="btn-arcade-soft min-h-[46px] flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs sm:text-sm font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
              >
                <Users className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span className="truncate">
                  {editPlayersLabel || (isEn ? 'Edit Players' : 'تعديل اللاعبين')}
                </span>
              </button>
            )}

            {onChangeCategory && (
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  onChangeCategory();
                }}
                className="btn-arcade-soft min-h-[46px] flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs sm:text-sm font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
              >
                <LayoutGrid className="w-4 h-4 text-[var(--accent)] shrink-0" />
                <span className="truncate">
                  {changeCategoryLabel || (isEn ? 'Change Category' : 'تغيير الفئة')}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      <VictoryShareModal
        open={showShareCard}
        language={language}
        soundEnabled={soundEnabled}
        onClose={() => setShowShareCard(false)}
        payload={sharePayload}
      />
    </div>
  );
};

