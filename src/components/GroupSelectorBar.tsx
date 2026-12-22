import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookmarkPlus, Check, Plus, Trash2, UserPlus, Users, X } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { PLAYER_ACCENTS } from '../data/gameData';
import { AppLanguage, Player } from '../types/game';
import { soundFX } from '../utils/sound';

const PRESET_GROUPS_AR = ['الأصدقاء', 'الأهل', 'الخوال', 'العمام', 'الشلة'];
const PRESET_GROUPS_EN = ['Friends', 'Family', 'Uncles', 'Cousins', 'Squad'];

interface GroupSelectorBarProps {
  players: Player[];
  soundEnabled: boolean;
  language?: AppLanguage;
}

export const GroupSelectorBar: React.FC<GroupSelectorBarProps> = ({
  players,
  soundEnabled,
  language = 'ar',
}) => {
  const {
    groups,
    activeGroupId,
    selectGroup,
    startWithoutGroup,
    createGroup,
    updateGroupMembers,
    deleteGroup,
  } = useSession();

  const isEn = language === 'en';
  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [memberInput, setMemberInput] = useState('');
  const [draftMembers, setDraftMembers] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeGroup = useMemo(
    () => groups.find((g) => g.id === activeGroupId) || null,
    [groups, activeGroupId]
  );

  const hasUnsavedGroupChanges = useMemo(() => {
    if (!activeGroup) return false;
    if (players.length === 0) return false;
    if (activeGroup.members.length !== players.length) return true;
    return players.some((p, idx) => p.name !== activeGroup.members[idx]?.name);
  }, [activeGroup, players]);

  const openPicker = () => {
    soundFX.tap(soundEnabled);
    setError('');
    setConfirmDeleteId(null);
    // If no groups exist yet, jump straight to create form
    setCreating(groups.length === 0);
    setDraftMembers(players.map((p) => p.name));
    setModalOpen(true);
  };

  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [modalOpen]);

  const closeModal = () => {
    setModalOpen(false);
    setCreating(false);
    setGroupName('');
    setMemberInput('');
    setError('');
    setConfirmDeleteId(null);
  };

  const handleAddDraft = () => {
    const cleaned = memberInput.trim();
    if (!cleaned) return;
    if (draftMembers.some((m) => m.toLowerCase() === cleaned.toLowerCase())) {
      setError(isEn ? 'Name already added' : 'هذا الاسم مضاف بالفعل');
      return;
    }
    if (draftMembers.length >= 14) {
      setError(isEn ? 'Max 14 players' : 'الحد الأقصى 14 لاعباً');
      return;
    }
    soundFX.tap(soundEnabled);
    setDraftMembers((prev) => [...prev, cleaned]);
    setMemberInput('');
    setError('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = groupName.trim();
    if (!cleaned) {
      setError(isEn ? 'Enter a group name' : 'اكتب اسم المجموعة أولاً');
      return;
    }
    const pendingName = memberInput.trim();
    let finalNames = [...draftMembers];
    if (
      pendingName &&
      finalNames.length < 14 &&
      !finalNames.some((m) => m.toLowerCase() === pendingName.toLowerCase())
    ) {
      finalNames = [...finalNames, pendingName];
    }
    if (finalNames.length === 0) {
      setError(isEn ? 'Add at least 1 player' : 'أضف لاعباً واحداً على الأقل');
      return;
    }
    const members = finalNames.map((name, idx) => ({
      name,
      accent: PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
    }));
    createGroup(cleaned, members, true);
    soundFX.success(soundEnabled);
    closeModal();
  };

  const presets = isEn ? PRESET_GROUPS_EN : PRESET_GROUPS_AR;

  return (
    <>
      {/* Single clean compact trigger button */}
      <button
        type="button"
        onClick={openPicker}
        className={`min-h-[34px] inline-flex items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
          activeGroup
            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
            : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-[var(--accent)]'
        }`}
      >
        <Users className="w-3.5 h-3.5 shrink-0" />
        <span className="max-w-[96px] truncate">
          {activeGroup
            ? activeGroup.name
            : groups.length > 0
              ? isEn
                ? 'Groups'
                : 'المجموعات'
              : isEn
                ? 'New Group'
                : 'إنشاء مجموعة'}
        </span>
        {hasUnsavedGroupChanges && (
          <span
            className="w-1.5 h-1.5 rounded-full bg-[var(--secondary)] shrink-0"
            aria-hidden="true"
          />
        )}
      </button>

      {/* Clean Modal Sheet (portaled to document.body so parent cards never clip it) */}
      {modalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
            onClick={closeModal}
          >
            <div
              className="w-full max-w-md max-h-[calc(100dvh-2rem)] flex flex-col rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] shadow-2xl text-start overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Fixed Header */}
              <div className="shrink-0 flex items-center justify-between gap-2 px-4 pt-4 pb-3 border-b border-[var(--border-card)]/60">
                <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                  {creating
                    ? isEn
                      ? 'Create Group'
                      : 'إنشاء مجموعة جديدة'
                    : isEn
                      ? 'Choose a Group'
                      : 'اختيار مجموعة'}
                </h3>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label={isEn ? 'Close' : 'إغلاق'}
                  className="w-9 h-9 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!creating ? (
                <>
                  <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2">
                    {groups.map((g) => {
                      const isActive = g.id === activeGroupId;
                      const isConfirming = confirmDeleteId === g.id;
                      return (
                        <div
                          key={g.id}
                          className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 ${
                            isActive
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border-card)] bg-[var(--bg-subtle)]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              soundFX.success(soundEnabled);
                              selectGroup(g.id);
                              closeModal();
                            }}
                            className="flex-1 min-w-0 text-start cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-[var(--text-main)] truncate">
                                {g.name}
                              </span>
                              <span className="tabular-nums text-[10px] font-bold text-[var(--text-muted)] bg-[var(--bg-card)] px-1.5 py-0.5 rounded-md">
                                {g.members.length}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                              {g.members.map((m) => m.name).join(isEn ? ', ' : '، ')}
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              soundFX.tap(soundEnabled);
                              if (isConfirming) {
                                deleteGroup(g.id);
                                setConfirmDeleteId(null);
                                return;
                              }
                              setConfirmDeleteId(g.id);
                              window.setTimeout(
                                () =>
                                  setConfirmDeleteId((cur) => (cur === g.id ? null : cur)),
                                3000
                              );
                            }}
                            aria-label={isEn ? `Delete ${g.name}` : `حذف ${g.name}`}
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 cursor-pointer ${
                              isConfirming
                                ? 'bg-red-600 text-white'
                                : 'text-[var(--text-muted)] hover:text-red-500'
                            }`}
                          >
                            {isConfirming ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="shrink-0 space-y-2 px-4 pt-3 pb-4 border-t border-[var(--border-card)]/60 bg-[var(--bg-card)]">
                    {activeGroup && hasUnsavedGroupChanges && (
                      <button
                        type="button"
                        onClick={() => {
                          updateGroupMembers(
                            activeGroup.id,
                            players.map((p, idx) => ({
                              name: p.name,
                              accent: p.accent || PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
                            }))
                          );
                          soundFX.success(soundEnabled);
                          closeModal();
                        }}
                        className="btn-arcade-soft w-full min-h-[42px] rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-3 text-xs font-extrabold text-[var(--accent)] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {isEn
                            ? `Save current list to "${activeGroup.name}"`
                            : `حفظ الأسماء الحالية في «${activeGroup.name}»`}
                        </span>
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.tap(soundEnabled);
                        startWithoutGroup();
                        closeModal();
                      }}
                      className="btn-arcade-soft min-h-[44px] rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-extrabold text-[var(--text-main)] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 shrink-0" />
                      <span>{isEn ? 'New Names' : 'أسماء جديدة'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.tap(soundEnabled);
                        setDraftMembers(players.map((p) => p.name));
                        setCreating(true);
                      }}
                      className="btn-arcade min-h-[44px] rounded-xl bg-[var(--accent)] px-3 text-xs font-extrabold text-[var(--accent-fg)] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BookmarkPlus className="w-4 h-4 shrink-0" />
                      <span>{isEn ? 'Create Group' : 'مجموعة جديدة'}</span>
                    </button>
                    </div>
                  </div>
                </>
              ) : (
                <form onSubmit={handleCreateSubmit} className="flex-1 min-h-0 flex flex-col">
                  <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {presets.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setGroupName(preset)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                            groupName === preset
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      maxLength={22}
                      value={groupName}
                      onChange={(e) => {
                        setGroupName(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={isEn ? 'Group name...' : 'اسم المجموعة (مثلاً: الخوال)'}
                      className="w-full min-h-[44px] rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                    />

                    <div className="flex items-stretch gap-2">
                      <input
                        type="text"
                        maxLength={18}
                        value={memberInput}
                        onChange={(e) => setMemberInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddDraft();
                          }
                        }}
                        placeholder={isEn ? 'Add player name...' : 'أضف اسم لاعب...'}
                        className="flex-1 min-w-0 min-h-[42px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        onClick={handleAddDraft}
                        className="btn-arcade min-h-[42px] rounded-xl bg-[var(--text-main)] px-3 text-xs font-extrabold text-[var(--bg-card)] cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        <span>{isEn ? 'Add' : 'إضافة'}</span>
                      </button>
                    </div>

                    {draftMembers.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {draftMembers.map((name, idx) => (
                          <span
                            key={`${name}-${idx}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-card)] bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--text-main)]"
                          >
                            <span>{name}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftMembers((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-[var(--text-muted)] hover:text-red-500 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {error && <p className="text-xs font-bold text-red-500">{error}</p>}
                  </div>

                  <div className="shrink-0 flex items-center gap-2 px-4 pt-3 pb-4 border-t border-[var(--border-card)]/60 bg-[var(--bg-card)]">
                    {groups.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setCreating(false)}
                        className="btn-arcade-soft min-h-[44px] rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-4 text-xs font-extrabold text-[var(--text-muted)] cursor-pointer"
                      >
                        {isEn ? 'Back' : 'رجوع'}
                      </button>
                    )}
                    <button
                      type="submit"
                      className="btn-arcade flex-1 min-h-[44px] rounded-xl bg-[var(--accent)] px-4 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
                    >
                      {isEn ? 'Save & Use Group' : 'حفظ واستخدام المجموعة'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
