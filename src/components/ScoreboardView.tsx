import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Check,
  Clock,
  Minus,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { PLAYER_ACCENTS } from '../data/gameData';
import { AppLanguage, MatchRecord, Player } from '../types/game';
import { soundFX } from '../utils/sound';
import { Trophy3DArt } from './GameIllustrations';
import { VictoryShareModal } from './VictoryShareModal';

const PRESET_GROUPS_AR = ['الأصدقاء', 'الأهل', 'الخوال', 'العمام', 'الشلة', 'زملاء الدوام'];
const PRESET_GROUPS_EN = ['Friends', 'Family', 'Uncles', 'Cousins', 'Squad', 'Coworkers'];

type BoardTab = 'scores' | 'groups' | 'history';

interface ScoreboardViewProps {
  players: Player[];
  soundEnabled: boolean;
  language?: AppLanguage;
  onUpdateScore: (playerId: string, delta: number) => void;
  onResetScores: () => void;
  onGoToGames: () => void;
}

export const ScoreboardView: React.FC<ScoreboardViewProps> = ({
  players,
  soundEnabled,
  language = 'ar',
  onUpdateScore,
  onResetScores,
  onGoToGames,
}) => {
  const {
    groups,
    activeGroupId,
    matchHistory,
    selectGroup,
    startWithoutGroup,
    createGroup,
    renameGroup,
    deleteGroup,
    deleteMatch,
    clearMatchHistory,
  } = useSession();

  const [tab, setTab] = useState<BoardTab>('scores');
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmDeleteGroupId, setConfirmDeleteGroupId] = useState<string | null>(null);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editGroupName, setEditGroupName] = useState('');

  // Create new group modal state inside Groups tab
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newMemberInput, setNewMemberInput] = useState('');
  const [draftMembers, setDraftMembers] = useState<string[]>([]);
  const [groupError, setGroupError] = useState('');

  const [shareRecord, setShareRecord] = useState<MatchRecord | null>(null);

  useEffect(() => {
    if (!showCreateModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showCreateModal]);

  const isEn = language === 'en';
  const ranked = useMemo(() => [...players].sort((a, b) => b.score - a.score), [players]);
  const topScore = ranked.length > 0 ? ranked[0].score : 0;
  const leaders = ranked.filter((p) => p.score === topScore && topScore > 0);
  const activeGroup = groups.find((g) => g.id === activeGroupId) || null;

  // All-time top winners computed from match history
  const historyChampions = useMemo(() => {
    const winsMap = new Map<string, { name: string; wins: number; accent: string }>();
    matchHistory.forEach((m) => {
      const top = m.players.reduce((max, p) => Math.max(max, p.roundScore), 0);
      if (top <= 0) return;
      m.players
        .filter((p) => p.roundScore === top)
        .forEach((winner) => {
          const key = winner.name.trim().toLowerCase();
          const prev = winsMap.get(key);
          winsMap.set(key, {
            name: winner.name,
            wins: (prev?.wins ?? 0) + 1,
            accent: winner.accent || prev?.accent || PLAYER_ACCENTS[0],
          });
        });
    });
    return [...winsMap.values()].sort((a, b) => b.wins - a.wins).slice(0, 5);
  }, [matchHistory]);

  const handleAddDraftMember = () => {
    const cleaned = newMemberInput.trim();
    if (!cleaned) return;
    if (draftMembers.some((m) => m.toLowerCase() === cleaned.toLowerCase())) {
      setGroupError(isEn ? 'Name already added' : 'هذا الاسم مضاف بالفعل');
      return;
    }
    if (draftMembers.length >= 14) {
      setGroupError(isEn ? 'Max 14 players per group' : 'الحد الأقصى 14 لاعباً للمجموعة');
      return;
    }
    soundFX.tap(soundEnabled);
    setDraftMembers((prev) => [...prev, cleaned]);
    setNewMemberInput('');
    setGroupError('');
  };

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = newGroupName.trim();
    if (!cleanedName) {
      setGroupError(isEn ? 'Enter a group name' : 'اكتب اسم المجموعة أولاً');
      return;
    }
    const pendingName = newMemberInput.trim();
    let finalDraft = [...draftMembers];
    if (
      pendingName &&
      finalDraft.length < 14 &&
      !finalDraft.some((m) => m.toLowerCase() === pendingName.toLowerCase())
    ) {
      finalDraft = [...finalDraft, pendingName];
    }
    const membersSource =
      finalDraft.length > 0 ? finalDraft : players.map((p) => p.name);
    if (membersSource.length === 0) {
      setGroupError(isEn ? 'Add at least 1 player name' : 'أضف اسماً واحداً على الأقل للمجموعة');
      return;
    }
    createGroup(
      cleanedName,
      membersSource.map((name, idx) => ({
        name,
        accent: PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
      }))
    );
    soundFX.success(soundEnabled);
    setNewGroupName('');
    setDraftMembers([]);
    setNewMemberInput('');
    setGroupError('');
    setShowCreateModal(false);
  };

  const sharePayload = useMemo(
    () =>
      shareRecord
        ? {
            gameId: shareRecord.gameId,
            gameTitle: shareRecord.gameTitle,
            headline: shareRecord.headline,
            groupName: shareRecord.groupName,
            players: shareRecord.players,
            playedAt: shareRecord.playedAt,
            language,
          }
        : null,
    [shareRecord, language]
  );

  const presets = isEn ? PRESET_GROUPS_EN : PRESET_GROUPS_AR;

  return (
    <div className="space-y-4">
      {/* Sub-navigation tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-1.5">
        {(
          [
            { id: 'scores' as BoardTab, label: isEn ? 'Scores' : 'النقاط', icon: Award },
            {
              id: 'groups' as BoardTab,
              label: isEn ? `Groups (${groups.length})` : `المجموعات (${groups.length})`,
              icon: Users,
            },
            {
              id: 'history' as BoardTab,
              label: isEn ? `History (${matchHistory.length})` : `السجل (${matchHistory.length})`,
              icon: Clock,
            },
          ]
        ).map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                soundFX.tap(soundEnabled);
                setTab(id);
              }}
              className={`min-h-[40px] rounded-xl px-2 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: LIVE SCORES */}
      {tab === 'scores' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-start">
              <h2 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
                {isEn ? 'Best Scores' : 'أفضل النقاط'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {activeGroup
                  ? isEn
                    ? `Active group: ${activeGroup.name}`
                    : `المجموعة الحالية: ${activeGroup.name}`
                  : isEn
                    ? 'Live player rankings across your session'
                    : 'ترتيب اللاعبين المباشر خلال الجلسة'}
              </p>
            </div>

            {players.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  if (!confirmReset) {
                    setConfirmReset(true);
                    window.setTimeout(() => setConfirmReset(false), 3500);
                    return;
                  }
                  onResetScores();
                  setConfirmReset(false);
                }}
                className={`btn-arcade-soft min-h-[38px] flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  confirmReset
                    ? 'border-red-600 bg-red-600 text-white'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  {confirmReset
                    ? isEn
                      ? 'Confirm Reset'
                      : 'اضغط للتأكيد'
                    : isEn
                      ? 'Reset'
                      : 'تصفير'}
                </span>
              </button>
            )}
          </div>

          {players.length === 0 ? (
            <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-7 text-center space-y-3">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center">
                <Trophy3DArt className="w-12 h-12" />
              </div>
              <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {isEn ? 'No Scores Yet' : 'لا توجد نقاط مسجلة بعد'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                {isEn
                  ? 'Start any game, pick a saved group or add new names—your points will appear here automatically.'
                  : 'ابدأ أي لعبة، اختر مجموعة محفوظة أو أضف أسماء جديدة، وستظهر نقاطكم هنا تلقائياً.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  onGoToGames();
                }}
                className="btn-arcade min-h-[48px] inline-flex items-center justify-center rounded-2xl bg-[var(--accent)] px-6 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                {isEn ? 'Choose a Game' : 'اختر لعبة وابدأ'}
              </button>
            </div>
          ) : (
            <>
              {leaders.length > 0 && (
                <div className="btn-arcade rounded-3xl bg-[var(--accent)] p-5 text-[var(--accent-fg)] flex items-center justify-between gap-4">
                  <div className="space-y-0.5 text-start">
                    <p className="text-xs font-bold opacity-85">
                      {leaders.length > 1
                        ? isEn
                          ? 'Shared Lead'
                          : 'صدارة مشتركة'
                        : isEn
                          ? 'Top Scorer'
                          : 'صاحب أحسن نقاط'}
                    </p>
                    <h3 className="font-display-ar text-xl font-extrabold">
                      {leaders.map((l) => l.name).join(isEn ? ' & ' : ' و ')}
                    </h3>
                    <p className="text-xs font-bold opacity-90 tabular-nums">
                      {isEn ? `${topScore} pts` : `${topScore} نقطة`}
                    </p>
                  </div>
                  <div className="w-14 h-14 rounded-2xl bg-black/15 flex items-center justify-center shrink-0">
                    <Trophy3DArt className="w-10 h-10" />
                  </div>
                </div>
              )}

              <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] divide-y divide-[var(--border-card)] overflow-hidden">
                {ranked.map((player, index) => {
                  const isFirst = index === 0 && player.score > 0;
                  return (
                    <div
                      key={player.id}
                      className="px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3"
                    >
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-xs font-extrabold tabular-nums shrink-0 ${
                            isFirst
                              ? 'bg-[var(--secondary)] text-white'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          {isFirst ? <Award className="w-4 h-4" /> : index + 1}
                        </div>

                        <span
                          className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                          style={{
                            backgroundColor:
                              player.accent || PLAYER_ACCENTS[index % PLAYER_ACCENTS.length],
                          }}
                        >
                          {player.name.slice(0, 1).toUpperCase()}
                        </span>

                        <p className="text-xs sm:text-sm font-bold text-[var(--text-main)] truncate">
                          {player.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.tap(soundEnabled);
                            onUpdateScore(player.id, -5);
                          }}
                          aria-label={
                            isEn
                              ? `Subtract 5 points from ${player.name}`
                              : `إنقاص 5 نقاط من ${player.name}`
                          }
                          className="btn-arcade-soft min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>

                        <span className="min-w-[32px] sm:min-w-[38px] text-center text-xs sm:text-sm font-extrabold text-[var(--accent)] tabular-nums">
                          {player.score}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            soundFX.success(soundEnabled);
                            onUpdateScore(player.id, 5);
                          }}
                          aria-label={
                            isEn
                              ? `Add 5 points to ${player.name}`
                              : `إضافة 5 نقاط لـ ${player.name}`
                          }
                          className="btn-arcade-soft min-h-[36px] min-w-[36px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: SAVED GROUPS */}
      {tab === 'groups' && (
        <div className="space-y-4 text-start">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
                {isEn ? 'Saved Groups' : 'المجموعات المحفوظة'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? 'Reusable player squads for quick game setup'
                  : 'مجموعات جاهزة للعب السريع بأي جولة'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.tap(soundEnabled);
                setDraftMembers(players.map((p) => p.name));
                setGroupError('');
                setShowCreateModal(true);
              }}
              className="btn-arcade min-h-[40px] rounded-xl bg-[var(--accent)] px-3.5 text-xs font-extrabold text-[var(--accent-fg)] flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{isEn ? 'New Group' : 'إنشاء مجموعة'}</span>
            </button>
          </div>

          {groups.length === 0 && (
            <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-7 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)]">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {isEn ? 'No Saved Groups Yet' : 'ما عندك مجموعات محفوظة بعد'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                {isEn
                  ? 'Save squads like Friends, Family, or Uncles to load their names in one tap.'
                  : 'احفظ أسماء الأصدقاء أو الأهل أو الخوال أو العمام واستدعِهم بضغطة وحدة.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  setDraftMembers(players.map((p) => p.name));
                  setGroupError('');
                  setShowCreateModal(true);
                }}
                className="btn-arcade min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent)] px-6 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isEn ? 'Create Group' : 'إنشاء مجموعة'}</span>
              </button>
            </div>
          )}

          {/* Create Group Modal */}
          {showCreateModal &&
            typeof document !== 'undefined' &&
            createPortal(
              <div
                className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
                onClick={() => setShowCreateModal(false)}
              >
                <form
                  onSubmit={handleCreateGroupSubmit}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md max-h-[calc(100dvh-2rem)] flex flex-col rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] shadow-2xl text-start overflow-hidden"
                >
                  <div className="shrink-0 flex items-center justify-between gap-2 px-4 pt-4 pb-3 border-b border-[var(--border-card)]/60">
                    <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Create New Group' : 'إنشاء مجموعة جديدة'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      aria-label={isEn ? 'Close' : 'إغلاق'}
                      className="w-9 h-9 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {presets.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setNewGroupName(preset)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                            newGroupName === preset
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                              : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      maxLength={22}
                      value={newGroupName}
                      onChange={(e) => {
                        setNewGroupName(e.target.value);
                        if (groupError) setGroupError('');
                      }}
                      placeholder={
                        isEn ? 'Group name (e.g. Friends)...' : 'اسم المجموعة (مثلاً: الخوال)...'
                      }
                      className="w-full min-h-[44px] rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                    />

                    <div className="flex items-stretch gap-2">
                      <input
                        type="text"
                        maxLength={18}
                        value={newMemberInput}
                        onChange={(e) => setNewMemberInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddDraftMember();
                          }
                        }}
                        placeholder={isEn ? 'Add player name...' : 'أضف اسم لاعب للمجموعة...'}
                        className="flex-1 min-w-0 min-h-[42px] rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-xs font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                      />
                      <button
                        type="button"
                        onClick={handleAddDraftMember}
                        className="btn-arcade min-h-[42px] rounded-xl bg-[var(--text-main)] px-3.5 text-xs font-extrabold text-[var(--bg-card)] cursor-pointer shrink-0 flex items-center gap-1"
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

                    {groupError && <p className="text-xs font-bold text-red-500">{groupError}</p>}
                  </div>

                  <div className="shrink-0 px-4 pt-3 pb-4 border-t border-[var(--border-card)]/60 bg-[var(--bg-card)]">
                    <button
                      type="submit"
                      className="btn-arcade w-full min-h-[46px] rounded-2xl bg-[var(--accent)] px-4 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
                    >
                      {isEn ? 'Save Group' : 'حفظ المجموعة'}
                    </button>
                  </div>
                </form>
              </div>,
              document.body
            )}

          {/* Existing Groups List */}
          {groups.length > 0 && (
            <div className="space-y-2.5">
              {groups.map((group) => {
                const isActive = group.id === activeGroupId;
                const isEditing = editingGroupId === group.id;
                const isDeleting = confirmDeleteGroupId === group.id;

                return (
                  <div
                    key={group.id}
                    className={`game-surface rounded-2xl border-2 bg-[var(--bg-card)] p-4 space-y-2.5 ${
                      isActive ? 'border-[var(--accent)]' : 'border-[var(--border-card)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <input
                            type="text"
                            maxLength={22}
                            value={editGroupName}
                            onChange={(e) => setEditGroupName(e.target.value)}
                            className="flex-1 min-w-0 min-h-[36px] rounded-lg border border-[var(--accent)] bg-[var(--bg-subtle)] px-2.5 text-xs font-bold text-[var(--text-main)]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editGroupName.trim()) {
                                renameGroup(group.id, editGroupName.trim());
                                soundFX.success(soundEnabled);
                              }
                              setEditingGroupId(null);
                            }}
                            className="w-8 h-8 rounded-lg bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-display-ar text-base font-extrabold text-[var(--text-main)] truncate">
                              {group.name}
                            </h4>
                            <span className="tabular-nums rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                              {isEn
                                ? `${group.members.length} players`
                                : `${group.members.length} لاعبين`}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.tap(soundEnabled);
                            setEditingGroupId(group.id);
                            setEditGroupName(group.name);
                          }}
                          aria-label={isEn ? 'Rename group' : 'إعادة تسمية المجموعة'}
                          className="w-8 h-8 rounded-lg border border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.tap(soundEnabled);
                            if (isDeleting) {
                              deleteGroup(group.id);
                              setConfirmDeleteGroupId(null);
                              return;
                            }
                            setConfirmDeleteGroupId(group.id);
                            window.setTimeout(
                              () =>
                                setConfirmDeleteGroupId((cur) =>
                                  cur === group.id ? null : cur
                                ),
                              3200
                            );
                          }}
                          aria-label={isEn ? 'Delete group' : 'حذف المجموعة'}
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                            isDeleting
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-red-500'
                          }`}
                        >
                          {isDeleting ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {group.members.map((m, idx) => (
                        <span
                          key={`${m.name}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-card)] px-2 py-1 text-[11px] font-bold text-[var(--text-main)]"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                m.accent || PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
                            }}
                          />
                          <span>{m.name}</span>
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.success(soundEnabled);
                        selectGroup(group.id);
                        onGoToGames();
                      }}
                      className={`btn-arcade-soft w-full min-h-[42px] rounded-xl px-4 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
                        isActive
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>
                        {isEn
                          ? `Play with "${group.name}"`
                          : `العب بمجموعة "${group.name}"`}
                      </span>
                    </button>
                  </div>
                );
              })}

              {activeGroup && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap(soundEnabled);
                    startWithoutGroup();
                  }}
                  className="w-full min-h-[42px] rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  {isEn
                    ? 'Switch to temporary new names (without group)'
                    : 'التبديل لأسماء مؤقتة جديدة (بدون حفظ مجموعة)'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MATCH HISTORY */}
      {tab === 'history' && (
        <div className="space-y-4 text-start">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
                {isEn ? 'Match History' : 'سجل الجولات'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? 'Every completed round is saved automatically on your device.'
                  : 'كل جولة تخلص تنحفظ تلقائياً في جهازك مع بطاقة النتيجة.'}
              </p>
            </div>

            {matchHistory.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  if (!confirmClearHistory) {
                    setConfirmClearHistory(true);
                    window.setTimeout(() => setConfirmClearHistory(false), 3500);
                    return;
                  }
                  clearMatchHistory();
                  setConfirmClearHistory(false);
                }}
                className={`btn-arcade-soft min-h-[36px] flex items-center gap-1 rounded-xl border-2 px-3 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  confirmClearHistory
                    ? 'border-red-600 bg-red-600 text-white'
                    : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {confirmClearHistory
                    ? isEn
                      ? 'Confirm'
                      : 'تأكيد المسح'
                    : isEn
                      ? 'Clear'
                      : 'مسح الكل'}
                </span>
              </button>
            )}
          </div>

          {historyChampions.length > 0 && (
            <div className="game-surface rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-2.5">
              <p className="text-xs font-extrabold text-[var(--accent)]">
                {isEn ? 'All-Time Most Wins' : 'أكثر اللاعبين فوزاً في السجل'}
              </p>
              <div className="flex flex-wrap gap-2">
                {historyChampions.map((champ, idx) => (
                  <div
                    key={`${champ.name}-${idx}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 py-1.5"
                  >
                    <span
                      className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ backgroundColor: champ.accent }}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-xs font-extrabold text-[var(--text-main)]">
                      {champ.name}
                    </span>
                    <span className="text-[11px] font-extrabold text-[var(--accent)] tabular-nums">
                      {isEn ? `${champ.wins}W` : `${champ.wins} فوز`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchHistory.length === 0 ? (
            <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-7 text-center space-y-2.5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)]">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {isEn ? 'No Rounds Recorded Yet' : 'لا توجد جولات مسجلة بعد'}
              </h3>
              <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                {isEn
                  ? 'Finish any round in Out of the Loop, Mafia, Secret Word, or Charades to see it here.'
                  : 'كمّل أي جولة في برا السالفة أو المافيا أو كلمة السر أو بدون كلام ورح تنحفظ هنا تلقائياً.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {matchHistory.map((record) => {
                const dateLabel = new Date(record.playedAt).toLocaleString(
                  isEn ? 'en-US' : 'ar-EG',
                  { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
                );
                return (
                  <div
                    key={record.id}
                    className="game-surface rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="rounded-lg bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--accent)]">
                            {record.gameTitle}
                          </span>
                          {record.groupName && (
                            <span className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-card)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                              {record.groupName}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display-ar text-sm sm:text-base font-extrabold text-[var(--text-main)]">
                          {record.headline}
                        </h4>
                        <p className="text-[11px] text-[var(--text-muted)]">{dateLabel}</p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.tap(soundEnabled);
                            setShareRecord(record);
                          }}
                          aria-label={isEn ? 'Share result card' : 'مشاركة بطاقة النتيجة'}
                          className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/30 flex items-center justify-center text-[var(--accent)] cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.tap(soundEnabled);
                            deleteMatch(record.id);
                          }}
                          aria-label={isEn ? 'Delete record' : 'حذف السجل'}
                          className="w-8 h-8 rounded-lg border border-[var(--border-card)] bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-muted)] hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {record.players.slice(0, 6).map((p, idx) => (
                        <span
                          key={`${record.id}-${p.name}-${idx}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-card)] px-2 py-1 text-[11px] font-bold text-[var(--text-main)] tabular-nums"
                        >
                          <span>{p.name}</span>
                          <span className="text-[var(--accent)]">
                            {p.roundScore > 0 ? `+${p.roundScore}` : '0'}
                          </span>
                        </span>
                      ))}
                      {record.players.length > 6 && (
                        <span className="inline-flex items-center rounded-lg bg-[var(--bg-subtle)] px-2 py-1 text-[11px] font-bold text-[var(--text-muted)]">
                          +{record.players.length - 6}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <VictoryShareModal
        open={Boolean(shareRecord)}
        language={language}
        soundEnabled={soundEnabled}
        onClose={() => setShareRecord(null)}
        payload={sharePayload}
      />
    </div>
  );
};
