import React from 'react';
import { AppLanguage, Player } from '../../../types/game';
import { MafiaRoleArt } from '../../GameIllustrations';
import { GameResultsPodium } from '../../GameResultsPodium';
import { MafiaParticipant, MafiaRole } from './mafiaUtils';

interface MafiaResultsViewProps {
  stageTitle: string;
  winningSide: 'mafia' | 'citizens';
  participants: MafiaParticipant[];
  livePlayers?: Player[];
  language: AppLanguage;
  soundEnabled: boolean;
  roundPointsMap: Record<string, number>;
  roleLabels: Record<MafiaRole, string>;
  onPlayAgain: () => void;
  onEditSetup?: () => void;
  onExitToGames: () => void;
}

export const MafiaResultsView: React.FC<MafiaResultsViewProps> = ({
  stageTitle,
  winningSide,
  participants,
  livePlayers,
  language,
  soundEnabled,
  roundPointsMap,
  roleLabels,
  onPlayAgain,
  onEditSetup,
  onExitToGames,
}) => {
  const isEn = language === 'en';
  const resolvedParticipants = participants.map((p) => {
    const live = livePlayers?.find((lp) => lp.id === p.player.id);
    return live ? { ...p, player: live } : p;
  });

  const headline =
    winningSide === 'mafia'
      ? isEn
        ? 'Mafia Wins the City!'
        : 'فازت المافيا وسيطرت على المدينة!'
      : isEn
        ? 'Citizens Win & Exposed the Mafia!'
        : 'فاز المواطنون وانتصرت العدالة!';

  return (
    <div className="space-y-4">
      <div className="game-surface rounded-3xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] p-5 text-center space-y-3 animate-stamp-in">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-card)] flex items-center justify-center">
          <MafiaRoleArt role={winningSide === 'mafia' ? 'mafia' : 'citizen'} className="w-10 h-10" />
        </div>
        <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
          {headline}
        </h3>
        <p className="text-xs text-[var(--text-muted)]">
          {isEn
            ? 'Full secret roles revealed below:'
            : 'كشف جميع الأدوار السرية في هذه الجولة:'}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-start pt-1">
          {resolvedParticipants.map((p) => (
            <div
              key={p.player.id}
              className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] p-2.5 flex items-center gap-2"
            >
              <MafiaRoleArt role={p.role} className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[var(--text-main)] truncate">
                  {p.player.name}
                </p>
                <p className="text-[10px] font-bold text-[var(--accent)]">
                  {roleLabels[p.role]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <GameResultsPodium
        gameId="mafia"
        title={stageTitle}
        headlineOverride={headline}
        players={resolvedParticipants.map((p) => p.player)}
        language={language}
        soundEnabled={soundEnabled}
        roundPointsMap={roundPointsMap}
        roundReasonsMap={Object.fromEntries(
          resolvedParticipants.map((p) => [p.player.id, roleLabels[p.role]])
        )}
        onPlayAgain={onPlayAgain}
        onEditPlayers={onEditSetup}
        editPlayersLabel={isEn ? 'Edit Players & Judge' : 'تعديل اللاعبين والحكم'}
        onExitToGames={onExitToGames}
      />
    </div>
  );
};
