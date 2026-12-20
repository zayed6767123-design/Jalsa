import React, { useState } from 'react';
import { Play, Plus, X } from 'lucide-react';
import { PLAYER_ACCENTS } from '../data/gameData';
import { AppLanguage, Player } from '../types/game';
import { soundFX } from '../utils/sound';
import { CategoryIconBadge } from './CategoryArtwork';
import { GroupSelectorBar } from './GroupSelectorBar';

interface GameStepPlayersProps {
  players: Player[];
  minPlayers: number;
  maxPlayers?: number;
  categoryLabel: string;
  categoryId?: string;
  soundEnabled: boolean;
  language?: AppLanguage;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onBackToCategories: () => void;
  onStartGame: () => void;
}

export const GameStepPlayers: React.FC<GameStepPlayersProps> = ({
  players,
  minPlayers,
  maxPlayers = 14,
  categoryLabel,
  categoryId,
  soundEnabled,
  language = 'ar',
  onAddPlayer,
  onRemovePlayer,
  onBackToCategories,
  onStartGame,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState('');
  const isEn = language === 'en';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setError(isEn ? 'Enter a player name first' : 'اكتب اسم اللاعب أولاً');
      return;
    }
    if (players.length >= maxPlayers) {
      setError(isEn ? `Maximum ${maxPlayers} players` : `الحد الأقصى ${maxPlayers} لاعباً`);
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === cleaned.toLowerCase())) {
      setError(isEn ? 'This name already exists' : 'هذا الاسم موجود بالفعل');
      return;
    }
    soundFX.success(soundEnabled);
    onAddPlayer(cleaned);
    setNameInput('');
    setError('');
  };

  const canStart = players.length >= minPlayers;
  const remaining = minPlayers - players.length;

  return (
    <div className="space-y-4">
      <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {categoryId && <CategoryIconBadge categoryId={categoryId} size="md" />}
            <div className="text-start min-w-0">
              <p className="text-xs font-extrabold text-[var(--accent)] truncate">
                {isEn
                  ? `Step 2 · ${categoryLabel}`
                  : `الخطوة 2 · ${categoryLabel}`}
              </p>
              <h3 className="font-display-ar text-base sm:text-lg font-extrabold text-[var(--text-main)] truncate">
                {isEn ? 'Player Names' : 'أسماء اللاعبين'}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <GroupSelectorBar
              players={players}
              soundEnabled={soundEnabled}
              language={language}
            />
            <span className="tabular-nums text-xs font-extrabold text-[var(--text-muted)] shrink-0">
              {players.length} / {maxPlayers}
            </span>
          </div>
        </div>

        <form onSubmit={handleAdd} className="flex items-stretch gap-2 w-full min-w-0">
          <input
            type="text"
            maxLength={18}
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (error) setError('');
            }}
            placeholder={isEn ? 'Enter player name...' : 'اكتب اسم اللاعب...'}
            className="flex-1 min-w-0 w-full min-h-[46px] rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-semibold text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="btn-arcade min-h-[46px] flex items-center justify-center gap-1 rounded-xl bg-[var(--text-main)] px-3 sm:px-4 text-xs sm:text-sm font-extrabold text-[var(--bg-card)] cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Add' : 'إضافة'}</span>
          </button>
        </form>

        {error && <p className="text-xs font-bold text-red-500">{error}</p>}

        {players.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] text-center py-4">
            {isEn
              ? `Add at least ${minPlayers} players to start`
              : `أضف ${minPlayers} لاعبين على الأقل للبدء`}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {players.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-1.5 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-2.5 sm:px-3 py-2 min-w-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                    style={{
                      backgroundColor:
                        p.accent || PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
                    }}
                  >
                    {p.name.slice(0, 1).toUpperCase()}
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
                  aria-label={isEn ? `Remove ${p.name}` : `حذف ${p.name}`}
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-500 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 w-full min-w-0">
        <button
          type="button"
          onClick={() => {
            soundFX.tap(soundEnabled);
            onBackToCategories();
          }}
          className="btn-arcade-soft min-h-[48px] sm:min-h-[50px] rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] px-3 sm:px-4 text-xs sm:text-sm font-extrabold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0 whitespace-nowrap"
        >
          {isEn ? 'Category' : 'تغيير الفئة'}
        </button>

        <button
          type="button"
          disabled={!canStart}
          onClick={onStartGame}
          className="btn-arcade flex-1 min-w-0 min-h-[48px] sm:min-h-[50px] flex items-center justify-center gap-1.5 sm:gap-2 rounded-2xl bg-[var(--accent)] px-3 sm:px-5 text-xs sm:text-sm font-extrabold text-[var(--accent-fg)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <Play className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {canStart
              ? isEn
                ? 'Start Game Now'
                : 'ابدأ اللعب الآن'
              : isEn
                ? `Add ${remaining} more ${remaining === 1 ? 'player' : 'players'}`
                : `أضف ${remaining} ${remaining === 1 ? 'لاعب' : 'لاعبين'} للبدء`}
          </span>
        </button>
      </div>
    </div>
  );
};
