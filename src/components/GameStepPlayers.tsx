import React, { useState } from 'react';
import { Play, Plus, X } from 'lucide-react';
import { PLAYER_ACCENTS } from '../data/gameData';
import { Player } from '../types/game';
import { soundFX } from '../utils/sound';

interface GameStepPlayersProps {
  players: Player[];
  minPlayers: number;
  categoryLabel: string;
  soundEnabled: boolean;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onBackToCategories: () => void;
  onStartGame: () => void;
}

export const GameStepPlayers: React.FC<GameStepPlayersProps> = ({
  players,
  minPlayers,
  categoryLabel,
  soundEnabled,
  onAddPlayer,
  onRemovePlayer,
  onBackToCategories,
  onStartGame,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setError('اكتب اسم اللاعب أولاً');
      return;
    }
    if (players.length >= 12) {
      setError('الحد الأقصى 12 لاعباً');
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === cleaned.toLowerCase())) {
      setError('هذا الاسم موجود بالفعل');
      return;
    }
    soundFX.success(soundEnabled);
    onAddPlayer(cleaned);
    setNameInput('');
    setError('');
  };

  const canStart = players.length >= minPlayers;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[var(--accent)]">
              الخطوة 2 · التصنيف: {categoryLabel}
            </p>
            <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)]">
              أسماء اللاعبين
            </h3>
          </div>
          <span className="tabular-nums text-xs font-bold text-[var(--text-muted)]">
            {players.length} / 12
          </span>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            maxLength={18}
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (error) setError('');
            }}
            placeholder="اكتب اسم اللاعب..."
            className="flex-1 min-h-[46px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="min-h-[46px] min-w-[46px] flex items-center justify-center gap-1.5 rounded-xl bg-[var(--text-main)] px-4 text-sm font-bold text-[var(--bg-card)] hover:opacity-90 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة</span>
          </button>
        </form>

        {error && <p className="text-xs font-semibold text-red-500">{error}</p>}

        {players.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] text-center py-4">
            أضف {minPlayers} لاعبين على الأقل للبدء
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {players.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                    style={{
                      backgroundColor:
                        p.accent || PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
                    }}
                  >
                    {p.name.slice(0, 1)}
                  </span>
                  <span className="text-xs font-bold text-[var(--text-main)] truncate">
                    {p.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap(soundEnabled);
                    onRemovePlayer(p.id);
                  }}
                  aria-label={`حذف ${p.name}`}
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-500 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBackToCategories}
          className="min-h-[48px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-4 text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
        >
          تغيير الفئة
        </button>

        <button
          type="button"
          disabled={!canStart}
          onClick={onStartGame}
          className="flex-1 min-h-[48px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.98] transition-all cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>
            {canStart
              ? 'ابدأ اللعب الآن'
              : `أضف ${minPlayers - players.length} ${minPlayers - players.length === 1 ? 'لاعب' : 'لاعبين'} للبدء`}
          </span>
        </button>
      </div>
    </div>
  );
};
