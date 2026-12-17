import React from 'react';
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react';
import { AppLanguage, Player } from '../types/game';
import { CategoryIconBadge } from './CategoryArtwork';

interface GameHudBarProps {
  title: string;
  phaseLabel: string;
  currentStep: number;
  totalSteps: number;
  categoryId?: string;
  players?: Player[];
  language?: AppLanguage;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

export const GameHudBar: React.FC<GameHudBarProps> = ({
  title,
  phaseLabel,
  currentStep,
  totalSteps,
  categoryId,
  players = [],
  language = 'ar',
  onBack,
  rightSlot,
}) => {
  const isEn = language === 'en';
  const leader =
    players.length > 0 ? [...players].sort((a, b) => b.score - a.score)[0] : null;
  const hasScore = Boolean(leader && leader.score > 0);

  return (
    <div className="game-surface rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] px-2.5 sm:px-3 py-2 sm:py-2.5 space-y-2">
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onBack}
          className="btn-arcade-soft min-h-[36px] flex items-center gap-1 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-extrabold text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer shrink-0 whitespace-nowrap"
        >
          {isEn ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          <span>{isEn ? 'Games' : 'الألعاب'}</span>
        </button>

        <div className="min-w-0 flex items-center justify-center gap-1.5 sm:gap-2 flex-1">
          {categoryId && <CategoryIconBadge categoryId={categoryId} size="sm" />}
          <div className="min-w-0 text-start">
            <h2 className="font-display-ar text-xs sm:text-base font-extrabold text-[var(--text-main)] truncate leading-tight">
              {title}
            </h2>
            <p className="text-[10px] sm:text-[11px] font-bold text-[var(--accent)] truncate leading-tight">
              {phaseLabel}
            </p>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1">
          {rightSlot ? (
            rightSlot
          ) : hasScore && leader ? (
            <div className="min-h-[36px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-2 py-1 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-[var(--secondary)] shrink-0" />
              <span className="text-[11px] font-extrabold text-[var(--text-main)] max-w-[46px] sm:max-w-[72px] truncate">
                {leader.name}
              </span>
              <span className="tabular-nums text-[11px] font-extrabold text-[var(--accent)]">
                {leader.score}
              </span>
            </div>
          ) : (
            <span className="min-w-[44px] text-end text-xs font-extrabold text-[var(--accent)] tabular-nums">
              {currentStep} / {totalSteps}
            </span>
          )}
        </div>
      </div>

      {/* Segmented Game Stage Track */}
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {Array.from({ length: totalSteps }, (_, idx) => {
          const stepNum = idx + 1;
          const isCompleted = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          return (
            <div
              key={stepNum}
              className="h-1.5 flex-1 rounded-full overflow-hidden bg-[var(--bg-subtle)] border border-[var(--border-card)]/60"
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: isCompleted || isCurrent ? '100%' : '0%',
                  backgroundColor: isCurrent ? 'var(--secondary)' : 'var(--accent)',
                  opacity: isCompleted ? 0.65 : 1,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
