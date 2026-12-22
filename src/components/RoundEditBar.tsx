import React, { useEffect, useState } from 'react';
import { LayoutGrid, SlidersHorizontal, Users, X } from 'lucide-react';
import { AppLanguage } from '../types/game';
import { soundFX } from '../utils/sound';

interface RoundEditBarProps {
  language: AppLanguage;
  soundEnabled: boolean;
  resetKey: string;
  editPlayersLabel?: string;
  changeCategoryLabel?: string;
  onEditPlayers: () => void;
  onChangeCategory?: () => void;
}

export const RoundEditBar: React.FC<RoundEditBarProps> = ({
  language,
  soundEnabled,
  resetKey,
  editPlayersLabel,
  changeCategoryLabel,
  onEditPlayers,
  onChangeCategory,
}) => {
  const [open, setOpen] = useState(false);
  const isEn = language === 'en';

  useEffect(() => {
    setOpen(false);
  }, [resetKey]);

  if (!open) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundFX.tap(soundEnabled);
            setOpen(true);
          }}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)]/90 px-2.5 text-[11px] font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span>
            {onChangeCategory
              ? isEn
                ? 'Edit Players / Category'
                : 'تعديل اللاعبين أو الفئة'
              : isEn
                ? 'Edit Players / Settings'
                : 'تعديل اللاعبين والإعدادات'}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="game-surface rounded-2xl border-2 border-[var(--accent)]/45 bg-[var(--bg-card)] p-3 space-y-2.5 animate-card-deal">
      <div className="flex items-start justify-between gap-2">
        <div className="text-start min-w-0">
          <p className="text-xs font-extrabold text-[var(--text-main)]">
            {isEn ? 'Leave this round to edit?' : 'تعديل الجولة الحالية؟'}
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isEn
              ? 'All player scores and saved groups stay intact.'
              : 'كل النقاط والمجموعات المحفوظة تبقى كما هي بدون مسح.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.tap(soundEnabled);
            setOpen(false);
          }}
          aria-label={isEn ? 'Close' : 'إغلاق'}
          className="w-8 h-8 rounded-lg border border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className={`grid gap-2 ${onChangeCategory ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <button
          type="button"
          onClick={() => {
            soundFX.tap(soundEnabled);
            setOpen(false);
            onEditPlayers();
          }}
          className="btn-arcade-soft min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
        >
          <Users className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span className="truncate">
            {editPlayersLabel || (isEn ? 'Edit Players' : 'تعديل اللاعبين')}
          </span>
        </button>

        {onChangeCategory && (
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              setOpen(false);
              onChangeCategory();
            }}
            className="btn-arcade-soft min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
            <span className="truncate">
              {changeCategoryLabel || (isEn ? 'Change Category' : 'تغيير الفئة')}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
