import React from 'react';
import { Eye, Smartphone } from 'lucide-react';
import { Player } from '../types/game';
import { SpeakButton } from './SpeakButton';

interface PassPhoneShieldProps {
  player: Player | null;
  roleLabel: string;
  warningText: string;
  buttonLabel: string;
  onReveal: () => void;
}

export const PassPhoneShield: React.FC<PassPhoneShieldProps> = ({
  player,
  roleLabel,
  warningText,
  buttonLabel,
  onReveal,
}) => {
  const turnText = player ? `عطوا الجوال لـ ${player.name}` : 'جهّزوا أنفسكم';

  return (
    <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center flex flex-col items-center justify-center min-h-[280px] shadow-sm">
      <div className="w-14 h-14 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mb-4">
        <Smartphone className="w-7 h-7 text-[var(--accent)]" />
      </div>

      <p className="text-xs font-semibold text-[var(--accent)] mb-1.5">{roleLabel}</p>

      <h3 className="font-display-ar text-2xl font-bold text-[var(--text-main)] mb-2">
        {turnText}
      </h3>

      <SpeakButton text={turnText} label="اسمع الدور" className="mb-3" />

      <p className="text-sm text-[var(--text-muted)] max-w-sm leading-relaxed mb-5">
        {warningText}
      </p>

      <button
        type="button"
        onClick={onReveal}
        className="w-full sm:w-auto min-w-[220px] min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer"
      >
        <Eye className="w-4 h-4" />
        <span>{buttonLabel}</span>
      </button>
    </div>
  );
};
