import React, { useState } from 'react';
import { Bot, Check, CheckCircle2, Crown, Pencil, Play, Plus, X } from 'lucide-react';
import { PLAYER_ACCENTS } from '../../../data/gameData';
import { AppLanguage, Player } from '../../../types/game';
import { soundFX } from '../../../utils/sound';
import { Mafia3DArt, MafiaRoleArt } from '../../GameIllustrations';
import { GroupSelectorBar } from '../../GroupSelectorBar';
import { MafiaRole } from './mafiaUtils';

interface MafiaSetupViewProps {
  players: Player[];
  language: AppLanguage;
  soundEnabled: boolean;
  judgeMode: 'human' | 'auto';
  effectiveJudgeId: string | 'external';
  activeCount: number;
  canStart: boolean;
  dist: Record<MafiaRole, number>;
  roleLabels: Record<MafiaRole, string>;
  nameInput: string;
  formError: string;
  onNameInputChange: (val: string) => void;
  onSelectJudgeMode: (mode: 'human' | 'auto') => void;
  onSelectJudge: (id: string | 'external') => void;
  onAddPlayerSubmit: (e: React.FormEvent) => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer?: (id: string, newName: string) => boolean;
  onStartRound: () => void;
}

export const MafiaSetupView: React.FC<MafiaSetupViewProps> = ({
  players,
  language,
  soundEnabled,
  judgeMode,
  effectiveJudgeId,
  activeCount,
  canStart,
  dist,
  roleLabels,
  nameInput,
  formError,
  onNameInputChange,
  onSelectJudgeMode,
  onSelectJudge,
  onAddPlayerSubmit,
  onRemovePlayer,
  onRenamePlayer,
  onStartRound,
}) => {
  const isEn = language === 'en';
  const isAuto = judgeMode === 'auto';
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [editError, setEditError] = useState('');

  const startEditing = (player: Player) => {
    soundFX.tap(soundEnabled);
    setEditingId(player.id);
    setEditingValue(player.name);
    setEditError('');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingValue('');
    setEditError('');
  };

  const commitEditing = (player: Player) => {
    if (!onRenamePlayer) {
      cancelEditing();
      return;
    }
    const cleaned = editingValue.trim();
    if (!cleaned) {
      setEditError(isEn ? 'Enter a valid player name' : 'اكتب اسماً صحيحاً للاعب');
      return;
    }
    if (
      cleaned.toLowerCase() !== player.name.toLowerCase() &&
      players.some((p) => p.id !== player.id && p.name.toLowerCase() === cleaned.toLowerCase())
    ) {
      setEditError(isEn ? 'This name already exists' : 'هذا الاسم موجود بالفعل');
      return;
    }
    const ok = onRenamePlayer(player.id, cleaned);
    if (!ok) {
      setEditError(isEn ? 'Could not update name' : 'تعذر تعديل الاسم');
      return;
    }
    soundFX.success(soundEnabled);
    setEditingId(null);
    setEditingValue('');
    setEditError('');
  };

  return (
    <div className="space-y-4">
      {/* Top Judge Mode Toggle + Human Judge Selector */}
      <div className="game-surface rounded-3xl border-2 border-[var(--secondary)]/45 bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[var(--secondary-soft)] flex items-center justify-center shrink-0">
              {isAuto ? (
                <Bot className="w-6 h-6 text-[var(--secondary)]" />
              ) : (
                <MafiaRoleArt role="judge" className="w-8 h-8" />
              )}
            </div>
            <div className="text-start min-w-0">
              <h3 className="font-display-ar text-base font-extrabold text-[var(--text-main)]">
                {isEn ? 'Choose Judge Mode' : 'نوع الحكم'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isAuto
                  ? isEn
                    ? 'Auto Judge: everyone plays eyes open, passing the phone'
                    : 'حكم آلي: الكل يلعب ويمرر الجوال مثل برا السالفة'
                  : isEn
                    ? 'Human Judge runs Night turns & Day voting on this phone'
                    : 'حكم بشري يدير الليل والتصويت بدون كشف الأسرار'}
              </p>
            </div>
          </div>
        </div>

        {/* Segmented Human / Auto Toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)]">
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onSelectJudgeMode('human');
            }}
            className={`min-h-[42px] rounded-xl px-2.5 flex items-center justify-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer ${
              !isAuto
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Crown className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Human Judge' : 'حكم بشري'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              onSelectJudgeMode('auto');
            }}
            className={`min-h-[42px] rounded-xl px-2.5 flex items-center justify-center gap-1.5 text-xs font-extrabold transition-all cursor-pointer ${
              isAuto
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Bot className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Auto Judge' : 'حكم آلي'}</span>
          </button>
        </div>

        {isAuto ? (
          <div className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3 text-start space-y-1">
            <p className="text-xs font-extrabold text-[var(--accent)]">
              {isEn ? 'How Auto Judge works' : 'كيف يشتغل الحكم الآلي؟'}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {isEn
                ? 'Nobody closes their eyes! Pass the phone privately on each Night turn and vote secretly during the Day. Even Citizens get a harmless screen so roles never leak.'
                : 'ما أحد يغمض عيونه! تمررون الجوال بالسر في الليل مثل برا السالفة، والجوال يحسب القتل والإنقاذ والتسكيت والكشف والتصويت تلقائياً.'}
            </p>
          </div>
        ) : (
          /* External Judge vs Player-from-list */
          <div className="space-y-2 text-start">
            <button
              type="button"
              onClick={() => {
                soundFX.tap(soundEnabled);
                onSelectJudge('external');
              }}
              className={`w-full min-h-[44px] rounded-2xl border-2 px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-extrabold transition-all cursor-pointer ${
                effectiveJudgeId === 'external'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Crown className="w-4 h-4 shrink-0" />
                <span>
                  {isEn
                    ? 'External Judge (Phone holder hosts, does not play)'
                    : 'حكم خارجي (صاحب الجوال يحكم بدون ما يلعب)'}
                </span>
              </span>
              {effectiveJudgeId === 'external' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            </button>

            {players.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-[var(--text-muted)]">
                  {isEn
                    ? 'Or pick one player from the list to be the Judge:'
                    : 'أو اضغط على اسم أحد اللاعبين ليكون هو الحكم:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {players.map((p) => {
                    const isJudge = effectiveJudgeId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          soundFX.tap(soundEnabled);
                          onSelectJudge(p.id);
                        }}
                        className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isJudge
                            ? 'border-[var(--secondary)] bg-[var(--secondary)] text-white shadow-sm'
                            : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {isJudge && <Crown className="w-3.5 h-3.5" />}
                        <span>{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Players Management (3 to 14 active players) */}
      <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
              <Mafia3DArt className="w-9 h-9" />
            </div>
            <div className="text-start min-w-0">
              <p className="text-xs font-extrabold text-[var(--accent)] truncate">
                {isEn ? '3 min · 14 max active players' : 'أقل من 3 لا تبدأ · حتى 14 لاعب'}
              </p>
              <h3 className="font-display-ar text-base sm:text-lg font-extrabold text-[var(--text-main)] truncate">
                {isEn ? 'Active Players' : 'اللاعبون المشاركون'}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <GroupSelectorBar
              players={players}
              soundEnabled={soundEnabled}
              language={language}
            />
            <span
              className={`tabular-nums text-xs font-extrabold shrink-0 ${
                canStart ? 'text-emerald-500' : 'text-[var(--text-muted)]'
              }`}
            >
              {activeCount} / 14
            </span>
          </div>
        </div>

        <form onSubmit={onAddPlayerSubmit} className="flex items-stretch gap-2 w-full min-w-0">
          <input
            type="text"
            maxLength={18}
            value={nameInput}
            onChange={(e) => onNameInputChange(e.target.value)}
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

        {(formError || editError) && (
          <p className="text-xs font-bold text-red-500">{editError || formError}</p>
        )}

        {players.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] text-center py-4">
            {isEn
              ? 'Add 3 to 14 players to start Mafia'
              : 'أضف من 3 إلى 14 لاعباً للبدء (أقل من 3 لا تبدأ اللعبة)'}
          </p>
        ) : (
          <div className="space-y-2">
            {onRenamePlayer && (
              <p className="text-[11px] font-semibold text-[var(--text-muted)] text-start">
                {isEn
                  ? 'Tap any name or the edit icon to rename without losing points.'
                  : 'اضغط على أي اسم أو أيقونة القلم لتعديله بدون فقدان النقاط.'}
              </p>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {players.map((p, idx) => {
                const isJudge = effectiveJudgeId === p.id;
                const isEditing = editingId === p.id;
                if (isEditing) {
                  return (
                    <div
                      key={p.id}
                      className="col-span-2 sm:col-span-3 flex items-center gap-1.5 rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-2.5 py-1.5 min-w-0"
                    >
                      <input
                        type="text"
                        maxLength={18}
                        autoFocus
                        value={editingValue}
                        onChange={(e) => {
                          setEditingValue(e.target.value);
                          if (editError) setEditError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commitEditing(p);
                          } else if (e.key === 'Escape') {
                            e.preventDefault();
                            cancelEditing();
                          }
                        }}
                        aria-label={isEn ? `Rename ${p.name}` : `تعديل اسم ${p.name}`}
                        className="flex-1 min-w-0 min-h-[38px] rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] px-2.5 text-sm font-bold text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        onClick={() => commitEditing(p)}
                        aria-label={isEn ? 'Save name' : 'حفظ الاسم'}
                        className="w-9 h-9 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditing}
                        aria-label={isEn ? 'Cancel rename' : 'إلغاء التعديل'}
                        className="w-9 h-9 rounded-lg border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                }

                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-1 rounded-xl border-2 px-2 sm:px-2.5 py-2 min-w-0 ${
                      isJudge
                        ? 'border-[var(--secondary)] bg-[var(--secondary-soft)]'
                        : 'border-[var(--border-card)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onRenamePlayer && startEditing(p)}
                      disabled={!onRenamePlayer}
                      className={`flex items-center gap-1.5 min-w-0 flex-1 text-start ${
                        onRenamePlayer ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                        style={{
                          backgroundColor:
                            p.accent || PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
                        }}
                      >
                        {isJudge ? (
                          <Crown className="w-3.5 h-3.5" />
                        ) : (
                          (Array.from(p.name || '?')[0] || '?').toUpperCase()
                        )}
                      </span>
                      <div className="min-w-0 text-start">
                        <span className="block text-xs font-bold text-[var(--text-main)] truncate">
                          {p.name}
                        </span>
                        {isJudge && (
                          <span className="block text-[10px] font-extrabold text-[var(--secondary)]">
                            {isEn ? 'Judge' : 'الحكم'}
                          </span>
                        )}
                      </div>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {onRenamePlayer && (
                        <button
                          type="button"
                          onClick={() => startEditing(p)}
                          aria-label={isEn ? `Edit ${p.name}` : `تعديل ${p.name}`}
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer shrink-0"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.tap(soundEnabled);
                          if (editingId === p.id) cancelEditing();
                          onRemovePlayer(p.id);
                        }}
                        aria-label={isEn ? `Remove ${p.name}` : `حذف ${p.name}`}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-500 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Live Role Distribution Strip */}
        <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] p-3 text-start space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-[11px] font-extrabold text-[var(--text-muted)]">
              {isEn
                ? `Role Balance (${Math.max(3, activeCount)} active players)`
                : `توزيع الأدوار (${Math.max(3, activeCount)} لاعبين مشاركين)`}
            </p>
            <span className="text-[10px] font-bold text-[var(--accent)]">
              {activeCount <= 4
                ? isEn
                  ? '3–4 players: Mafia only'
                  : '3–4 لاعبين: مافيا فقط'
                : activeCount <= 6
                  ? isEn
                    ? '5–6 players: Mafia + Silencer'
                    : '5–6 لاعبين: مافيا + تسكيت'
                  : isEn
                    ? '7+ players: Mafia Mayor joins'
                    : '7+ لاعبين: تنضم عمدة المافيا'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            {(
              [
                'mafia',
                'mafia_silencer',
                'mafia_mayor',
                'doctor',
                'sheikh',
                'sniper',
                'citizen',
              ] as MafiaRole[]
            ).map((r) => {
              const activeRole = dist[r] > 0;
              return (
                <div
                  key={r}
                  className={`rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] p-2 flex flex-col items-center gap-1 ${
                    activeRole ? '' : 'opacity-45'
                  }`}
                >
                  <MafiaRoleArt role={r} className="w-6 h-6" />
                  <span className="text-[10px] font-bold text-[var(--text-muted)] leading-tight">
                    {roleLabels[r]}
                  </span>
                  <span className="text-xs font-extrabold text-[var(--text-main)] tabular-nums">
                    {dist[r]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!canStart}
        onClick={onStartRound}
        className="btn-arcade w-full min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 text-sm font-extrabold text-[var(--accent-fg)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
      >
        <Play className="w-4 h-4 fill-current" />
        <span>
          {activeCount < 3
            ? isEn
              ? `Need at least 3 active players (${3 - activeCount} more)`
              : `أقل من 3 لاعبين ما تبدأ (أضف ${3 - activeCount} على الأقل)`
            : activeCount > 14
              ? isEn
                ? 'Maximum 14 active players allowed'
                : 'الحد الأقصى 14 لاعباً مشاركاً'
              : isEn
                ? 'Deal Secret Roles'
                : 'وزّع الأدوار السرية'}
        </span>
      </button>
    </div>
  );
};
