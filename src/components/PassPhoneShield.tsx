import React from 'react';
import { Eye, Smartphone } from 'lucide-react';
import { AppLanguage, Player } from '../types/game';
import { CategoryArtwork } from './CategoryArtwork';
import { SpeakButton } from './SpeakButton';

interface PassPhoneShieldProps {
  player: Player | null;
  language?: AppLanguage;
  roleLabel: string;
  warningText: string;
  buttonLabel: string;
  onReveal: () => void;
  dealKey?: string | number;
  categoryId?: string;
}

export const PassPhoneShield: React.FC<PassPhoneShieldProps> = ({
  player,
  language = 'ar',
  roleLabel,
  warningText,
  buttonLabel,
  onReveal,
  dealKey,
  categoryId,
}) => {
  const isEn = language === 'en';
  const turnText = player
    ? isEn
      ? `Pass the phone to ${player.name}`
      : `عطوا الجوال لـ ${player.name}`
    : isEn
      ? 'Get ready everyone'
      : 'جهّزوا أنفسكم';

  return (
    <div key={dealKey ?? player?.id ?? roleLabel} className="relative pt-2 pb-1 animate-card-deal">
      {/* Stacked back cards to create physical card-deck depth */}
      <div
        aria-hidden="true"
        className="absolute inset-x-4 top-0 bottom-3 rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] -rotate-1 opacity-80"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-2 top-1 bottom-2 rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] rotate-1 opacity-90"
      />

      {/* Top Dealt Playing Card */}
      <div className="relative game-surface rounded-3xl border-2 border-[var(--accent)]/40 bg-[var(--bg-card)] p-6 text-center flex flex-col items-center justify-center min-h-[300px] overflow-hidden">
        {/* Corner card pips */}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="w-4 h-4 text-[var(--accent)] opacity-45 absolute top-4 start-4"
          fill="currentColor"
        >
          <path d="M12 2L20 12L12 22L4 12Z" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="w-4 h-4 text-[var(--secondary)] opacity-45 absolute bottom-4 end-4"
          fill="currentColor"
        >
          <path d="M12 2L20 12L12 22L4 12Z" />
        </svg>

        <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] border-2 border-[var(--accent)]/30 flex items-center justify-center mb-4 shadow-sm p-2">
          {categoryId ? (
            <CategoryArtwork categoryId={categoryId} className="w-full h-full" />
          ) : (
            <Smartphone className="w-8 h-8 text-[var(--accent)]" />
          )}
        </div>

        <p className="text-xs font-extrabold text-[var(--accent)] mb-1.5">{roleLabel}</p>

        <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)] mb-2">
          {turnText}
        </h3>

        <SpeakButton
          text={turnText}
          label={isEn ? 'Listen' : 'اسمع الدور'}
          language={language}
          className="mb-3"
        />

        <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed mb-6">
          {warningText}
        </p>

        <button
          type="button"
          onClick={onReveal}
          className="btn-arcade w-full sm:w-auto min-w-[230px] min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 py-3 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          <span>{buttonLabel}</span>
        </button>
      </div>
    </div>
  );
};
