import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  FastForward,
  Lock,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Unlock,
  Vote,
  X,
} from 'lucide-react';
import { PLAYER_ACCENTS } from '../../data/gameData';
import { AppLanguage, AppSettings, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { GameHudBar } from '../GameHudBar';
import { GameResultsPodium } from '../GameResultsPodium';
import { Mafia3DArt, MafiaRoleArt } from '../GameIllustrations';

interface MafiaGameProps {
  players: Player[];
  settings: AppSettings;
  isVisible?: boolean;
  onActiveSessionChange?: (active: boolean) => void;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onAwardPoint: (playerId: string, delta?: number) => void;
  onBack: () => void;
}

type Role = 'mafia' | 'doctor' | 'sheikh' | 'citizen';
type Phase =
  | 'setup'
  | 'reveal'
  | 'judge-handoff'
  | 'night'
  | 'morning'
  | 'day'
  | 'vote'
  | 'vote-verdict'
  | 'results';

interface MafiaParticipant {
  player: Player;
  role: Role;
  alive: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getRoleDistribution(count: number): {
  mafia: number;
  doctor: number;
  sheikh: number;
  citizen: number;
} {
  let mafia = 1;
  if (count >= 12) mafia = 4;
  else if (count >= 8) mafia = 3;
  else if (count >= 5) mafia = 2;

  const doctor = 1;
  const sheikh = count >= 4 ? 1 : 0;
  const citizen = Math.max(0, count - mafia - doctor - sheikh);
  return { mafia, doctor, sheikh, citizen };
}

export const MafiaGame: React.FC<MafiaGameProps> = ({
  players,
  settings,
  isVisible = true,
  onActiveSessionChange,
  onAddPlayer,
  onRemovePlayer,
  onAwardPoint,
  onBack,
}) => {
  const lang: AppLanguage = settings.language || 'ar';
  const isEn = lang === 'en';
  const soundEnabled = settings.soundEnabled;

  const [phase, setPhase] = useState<Phase>('setup');
  const [nameInput, setNameInput] = useState('');
  const [formError, setFormError] = useState('');

  // Human Judge ONLY (external host OR one chosen player from the list)
  const [judgePlayerId, setJudgePlayerId] = useState<string | 'external'>('external');

  const [participants, setParticipants] = useState<MafiaParticipant[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [isHoldingCard, setIsHoldingCard] = useState(false);
  const [hasPeekedCard, setHasPeekedCard] = useState(false);

  const [nightNumber, setNightNumber] = useState(1);
  const [judgeShowRoles, setJudgeShowRoles] = useState(false);
  const [mafiaTargetId, setMafiaTargetId] = useState<string | null>(null);
  const [doctorSaveId, setDoctorSaveId] = useState<string | null>(null);
  const [sheikhCheckId, setSheikhCheckId] = useState<string | null>(null);

  const [morningSummary, setMorningSummary] = useState<{
    killedId: string | null;
    savedByDoctor: boolean;
  }>({ killedId: null, savedByDoctor: false });

  const [daySecondsLeft, setDaySecondsLeft] = useState(90);
  const [dayTimerPaused, setDayTimerPaused] = useState(false);
  const dayIntervalRef = useRef<number | null>(null);

  const [voteTallies, setVoteTallies] = useState<Record<string, number>>({});
  const [eliminatedVotePlayerId, setEliminatedVotePlayerId] = useState<string | null>(null);

  const [winningSide, setWinningSide] = useState<'mafia' | 'citizens' | null>(null);
  const [roundPointsMap, setRoundPointsMap] = useState<Record<string, number>>({});

  const effectiveJudgeId = useMemo(() => {
    if (judgePlayerId === 'external') return 'external';
    return players.some((p) => p.id === judgePlayerId) ? judgePlayerId : 'external';
  }, [judgePlayerId, players]);

  const judgePlayer = useMemo(
    () =>
      effectiveJudgeId === 'external'
        ? null
        : players.find((p) => p.id === effectiveJudgeId) || null,
    [effectiveJudgeId, players]
  );

  const activePlayersPool = useMemo(
    () => players.filter((p) => p.id !== effectiveJudgeId),
    [players, effectiveJudgeId]
  );

  const activeCount = activePlayersPool.length;
  const dist = useMemo(() => getRoleDistribution(Math.max(3, activeCount)), [activeCount]);
  const canStart = activeCount >= 3 && activeCount <= 14;

  const roleLabels: Record<Role, string> = {
    mafia: isEn ? 'Mafia' : 'مافيا',
    doctor: isEn ? 'Doctor' : 'طبيب',
    sheikh: isEn ? 'Sheikh' : 'شيخ',
    citizen: isEn ? 'Citizen' : 'مواطن',
  };

  const roleDescriptions: Record<Role, string> = {
    mafia: isEn
      ? 'Eliminate citizens secretly at night and blend in during the day.'
      : 'اختر ضحية بالسر مع المافيا ليلاً، وتظاهر بالبراءة في نقاش النهار.',
    doctor: isEn
      ? 'Point to one person each night to protect them from the Mafia.'
      : 'اختر شخصاً واحداً كل ليلة لإنقاذه من هجوم المافيا (يمكنك حماية نفسك).',
    sheikh: isEn
      ? 'Ask the Judge about one suspect each night to learn if they are Mafia or Citizen.'
      : 'اسأل الحكم عن شخص واحد كل ليلة لتعرف هل هو مافيا أم مواطن بريء.',
    citizen: isEn
      ? 'Watch reactions closely during the day and help vote out the Mafia.'
      : 'راقب ردود الأفعال في النقاش وساهم بالتصويت لإخراج المافيا.',
  };

  useEffect(() => {
    onActiveSessionChange?.(phase !== 'setup' && phase !== 'results');
  }, [phase, onActiveSessionChange]);

  // Auto-pause Day discussion timer when leaving Mafia screen or switching phone apps
  useEffect(() => {
    if (!isVisible && phase === 'day') {
      setDayTimerPaused(true);
    }
  }, [isVisible, phase]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && phase === 'day') {
        setDayTimerPaused(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [phase]);

  // Day discussion countdown timer
  useEffect(() => {
    if (phase !== 'day' || dayTimerPaused || !isVisible) {
      if (dayIntervalRef.current) window.clearInterval(dayIntervalRef.current);
      return;
    }

    dayIntervalRef.current = window.setInterval(() => {
      setDaySecondsLeft((prev) => {
        if (prev <= 1) {
          if (dayIntervalRef.current) window.clearInterval(dayIntervalRef.current);
          soundFX.timeUp(soundEnabled);
          triggerHaptic(settings.vibrationEnabled, [90, 40, 90]);
          return 0;
        }
        if (prev <= 6) {
          soundFX.tick(soundEnabled);
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (dayIntervalRef.current) window.clearInterval(dayIntervalRef.current);
    };
  }, [phase, dayTimerPaused, isVisible, soundEnabled, settings.vibrationEnabled]);

  const handleAddPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) {
      setFormError(isEn ? 'Enter a player name first' : 'اكتب اسم اللاعب أولاً');
      return;
    }
    const maxAllowedTotal = effectiveJudgeId === 'external' ? 14 : 15;
    if (players.length >= maxAllowedTotal) {
      setFormError(
        isEn
          ? 'Maximum 14 active players reached'
          : 'وصلت للحد الأقصى 14 لاعباً فعالاً'
      );
      return;
    }
    if (players.some((p) => p.name.toLowerCase() === cleaned.toLowerCase())) {
      setFormError(isEn ? 'Player name already exists' : 'هذا الاسم موجود بالفعل');
      return;
    }
    soundFX.success(soundEnabled);
    onAddPlayer(cleaned);
    setNameInput('');
    setFormError('');
  };

  const startMafiaRound = () => {
    if (!canStart) return;
    soundFX.cardDeal(soundEnabled);

    const roleBag: Role[] = [
      ...Array(dist.mafia).fill('mafia'),
      ...Array(dist.doctor).fill('doctor'),
      ...Array(dist.sheikh).fill('sheikh'),
      ...Array(dist.citizen).fill('citizen'),
    ];
    const shuffledRoles = shuffle(roleBag);

    const assigned: MafiaParticipant[] = activePlayersPool.map((p, idx) => ({
      player: p,
      role: shuffledRoles[idx],
      alive: true,
    }));

    setParticipants(assigned);
    setRevealIndex(0);
    setIsHoldingCard(false);
    setHasPeekedCard(false);
    setNightNumber(1);
    setJudgeShowRoles(false);
    setMafiaTargetId(null);
    setDoctorSaveId(null);
    setSheikhCheckId(null);
    setMorningSummary({ killedId: null, savedByDoctor: false });
    setVoteTallies({});
    setEliminatedVotePlayerId(null);
    setWinningSide(null);
    setRoundPointsMap({});
    setPhase('reveal');
  };

  const aliveList = useMemo(() => participants.filter((p) => p.alive), [participants]);
  const doctorAlive = aliveList.some((p) => p.role === 'doctor');
  const sheikhAlive = aliveList.some((p) => p.role === 'sheikh');
  const mafiaPartners = useMemo(
    () => participants.filter((p) => p.role === 'mafia'),
    [participants]
  );

  const checkWinCondition = (nextList: MafiaParticipant[]): 'mafia' | 'citizens' | null => {
    const alive = nextList.filter((p) => p.alive);
    const mafiaAliveCount = alive.filter((p) => p.role === 'mafia').length;
    const goodAliveCount = alive.length - mafiaAliveCount;
    if (mafiaAliveCount === 0) return 'citizens';
    if (mafiaAliveCount >= goodAliveCount) return 'mafia';
    return null;
  };

  const finalizeVictory = (winner: 'mafia' | 'citizens', finalList: MafiaParticipant[]) => {
    setWinningSide(winner);
    const ptsMap: Record<string, number> = {};
    finalList.forEach((p) => {
      const won =
        (winner === 'mafia' && p.role === 'mafia') ||
        (winner === 'citizens' && p.role !== 'mafia');
      if (won) {
        const pts = winner === 'mafia' ? 3 : 2;
        ptsMap[p.player.id] = pts;
        onAwardPoint(p.player.id, pts);
      } else {
        ptsMap[p.player.id] = 0;
      }
    });
    setRoundPointsMap(ptsMap);
    setPhase('results');
  };

  const canResolveNight =
    Boolean(mafiaTargetId) &&
    (!doctorAlive || Boolean(doctorSaveId)) &&
    (!sheikhAlive || Boolean(sheikhCheckId));

  const handleResolveNight = () => {
    if (!canResolveNight || !mafiaTargetId) return;
    soundFX.drumroll(soundEnabled);

    const saved = doctorAlive && doctorSaveId === mafiaTargetId;
    const killedId = saved ? null : mafiaTargetId;

    const updated = participants.map((p) =>
      killedId && p.player.id === killedId ? { ...p, alive: false } : p
    );

    setParticipants(updated);
    setMorningSummary({ killedId, savedByDoctor: saved });
    setJudgeShowRoles(false);
    setPhase('morning');

    window.setTimeout(() => {
      if (saved) {
        soundFX.success(soundEnabled);
      } else {
        soundFX.buzzer(soundEnabled);
      }
    }, 380);
  };

  const handleProceedFromMorning = () => {
    soundFX.tap(soundEnabled);
    const winner = checkWinCondition(participants);
    if (winner) {
      finalizeVictory(winner, participants);
      return;
    }
    setDaySecondsLeft(90);
    setDayTimerPaused(false);
    setPhase('day');
  };

  const handleOpenVoting = () => {
    soundFX.tap(soundEnabled);
    const initVotes: Record<string, number> = {};
    aliveList.forEach((p) => {
      initVotes[p.player.id] = 0;
    });
    setVoteTallies(initVotes);
    setPhase('vote');
  };

  const adjustVote = (playerId: string, delta: number) => {
    soundFX.tap(soundEnabled);
    setVoteTallies((prev) => ({
      ...prev,
      [playerId]: Math.max(0, (prev[playerId] ?? 0) + delta),
    }));
  };

  const voteLeaderInfo = useMemo(() => {
    let maxVotes = 0;
    aliveList.forEach((p) => {
      const v = voteTallies[p.player.id] ?? 0;
      if (v > maxVotes) maxVotes = v;
    });
    if (maxVotes === 0) return { maxVotes: 0, leaders: [] as MafiaParticipant[] };
    const leaders = aliveList.filter((p) => (voteTallies[p.player.id] ?? 0) === maxVotes);
    return { maxVotes, leaders };
  }, [aliveList, voteTallies]);

  const handleEliminateByVote = (targetId: string) => {
    soundFX.stamp(soundEnabled);
    const updated = participants.map((p) =>
      p.player.id === targetId ? { ...p, alive: false } : p
    );
    setParticipants(updated);
    setEliminatedVotePlayerId(targetId);
    setPhase('vote-verdict');
  };

  const handleSkipVoteElimination = () => {
    soundFX.tap(soundEnabled);
    setEliminatedVotePlayerId(null);
    setPhase('vote-verdict');
  };

  const handleAfterVoteVerdict = () => {
    soundFX.tap(soundEnabled);
    const winner = checkWinCondition(participants);
    if (winner) {
      finalizeVictory(winner, participants);
      return;
    }
    setNightNumber((n) => n + 1);
    setMafiaTargetId(null);
    setDoctorSaveId(null);
    setSheikhCheckId(null);
    setJudgeShowRoles(false);
    setPhase('night');
  };

  const startHolding = () => {
    if (!isHoldingCard) {
      soundFX.flip(soundEnabled);
      setIsHoldingCard(true);
      setHasPeekedCard(true);
    }
  };

  const stopHolding = () => {
    setIsHoldingCard(false);
  };

  const handleNextReveal = () => {
    soundFX.tap(soundEnabled);
    setIsHoldingCard(false);
    setHasPeekedCard(false);
    if (revealIndex + 1 < participants.length) {
      setRevealIndex((i) => i + 1);
    } else {
      setPhase('judge-handoff');
    }
  };

  const stageTitle = isEn ? 'Mafia' : 'المافيا';
  const stageBadge =
    phase === 'setup'
      ? isEn
        ? 'Setup · 3–14 Players'
        : 'الإعداد · 3–14 لاعب'
      : phase === 'reveal'
        ? isEn
          ? `Roles · ${revealIndex + 1}/${participants.length}`
          : `الأدوار · ${revealIndex + 1}/${participants.length}`
        : phase === 'judge-handoff'
          ? isEn
            ? 'Judge Ready'
            : 'تسليم الحكم'
          : phase === 'night'
            ? isEn
              ? `Night ${nightNumber}`
              : `الليلة ${nightNumber}`
            : phase === 'morning'
              ? isEn
                ? `Morning ${nightNumber}`
                : `صباح ${nightNumber}`
              : phase === 'day'
                ? isEn
                  ? 'Day Debate'
                  : 'نقاش النهار'
                : phase === 'vote' || phase === 'vote-verdict'
                  ? isEn
                    ? 'City Vote'
                    : 'التصويت'
                  : isEn
                    ? 'Results'
                    : 'النتائج';

  const hudStep =
    phase === 'setup'
      ? 1
      : phase === 'reveal' || phase === 'judge-handoff'
        ? 2
        : phase === 'night' || phase === 'morning'
          ? 3
          : phase === 'day' || phase === 'vote' || phase === 'vote-verdict'
            ? 4
            : 5;

  const currentRevealParticipant = participants[revealIndex];
  const sheikhInspectTarget = participants.find((p) => p.player.id === sheikhCheckId) || null;
  const voteEliminatedParticipant =
    participants.find((p) => p.player.id === eliminatedVotePlayerId) || null;

  return (
    <div className="space-y-4">
      <GameHudBar
        title={stageTitle}
        phaseLabel={stageBadge}
        currentStep={hudStep}
        totalSteps={5}
        players={players}
        language={lang}
        onBack={() => {
          soundFX.tap(soundEnabled);
          onBack();
        }}
      />

      {/* PHASE 1: SETUP WITH MANDATORY HUMAN JUDGE AT TOP */}
      {phase === 'setup' && (
        <div className="space-y-4">
          {/* Top Judge Selector Box */}
          <div className="game-surface rounded-3xl border-2 border-[var(--secondary)]/45 bg-[var(--bg-card)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[var(--secondary-soft)] flex items-center justify-center shrink-0">
                  <MafiaRoleArt role="judge" className="w-8 h-8" />
                </div>
                <div className="text-start min-w-0">
                  <h3 className="font-display-ar text-base font-extrabold text-[var(--text-main)]">
                    {isEn ? 'Game Judge (Host)' : 'حكم اللعبة'}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {isEn
                      ? 'The Judge runs Night turns & Day voting on this phone'
                      : 'الحكم يدير الليل والتصويت من الجوال بدون كشف الأسرار'}
                  </p>
                </div>
              </div>
            </div>

            {/* External Judge vs Player-from-list */}
            <div className="space-y-2 text-start">
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  setJudgePlayerId('external');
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
                      : 'أو اختر أحد اللاعبين المضافين ليكون هو الحكم:'}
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
                            setJudgePlayerId(p.id);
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
          </div>

          {/* Active Players Management (3 to 14 active players) */}
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4 overflow-hidden">
            <div className="flex items-center justify-between gap-2">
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
              <span
                className={`tabular-nums text-xs font-extrabold shrink-0 ${
                  canStart ? 'text-emerald-500' : 'text-[var(--text-muted)]'
                }`}
              >
                {activeCount} / 14
              </span>
            </div>

            <form onSubmit={handleAddPlayerSubmit} className="flex items-stretch gap-2 w-full min-w-0">
              <input
                type="text"
                maxLength={18}
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (formError) setFormError('');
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

            {formError && <p className="text-xs font-bold text-red-500">{formError}</p>}

            {players.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] text-center py-4">
                {isEn
                  ? 'Add 3 to 14 players to start Mafia'
                  : 'أضف من 3 إلى 14 لاعباً للبدء (أقل من 3 لا تبدأ اللعبة)'}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {players.map((p, idx) => {
                  const isJudge = effectiveJudgeId === p.id;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 ${
                        isJudge
                          ? 'border-[var(--secondary)] bg-[var(--secondary-soft)]'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                          style={{
                            backgroundColor:
                              p.accent || PLAYER_ACCENTS[idx % PLAYER_ACCENTS.length],
                          }}
                        >
                          {isJudge ? <Crown className="w-3.5 h-3.5" /> : p.name.slice(0, 1).toUpperCase()}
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
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.tap(soundEnabled);
                          if (judgePlayerId === p.id) setJudgePlayerId('external');
                          onRemovePlayer(p.id);
                        }}
                        aria-label={isEn ? `Remove ${p.name}` : `حذف ${p.name}`}
                        className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-500 cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Live Role Distribution Strip (Responsive 2x2 mobile, 4-col desktop) */}
            <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] p-3 text-start space-y-2">
              <p className="text-[11px] font-extrabold text-[var(--text-muted)]">
                {isEn
                  ? `Role Balance (${Math.max(3, activeCount)} active players)`
                  : `توزيع الأدوار (${Math.max(3, activeCount)} لاعبين مشاركين)`}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                {(['mafia', 'doctor', 'sheikh', 'citizen'] as Role[]).map((r) => (
                  <div
                    key={r}
                    className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] p-2 flex flex-col items-center gap-1"
                  >
                    <MafiaRoleArt role={r} className="w-6 h-6" />
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">
                      {roleLabels[r]}
                    </span>
                    <span className="text-xs font-extrabold text-[var(--text-main)] tabular-nums">
                      {dist[r]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!canStart}
            onClick={startMafiaRound}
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
      )}

      {/* PHASE 2: PRIVATE HOLD-TO-PEEK 3D ROLE CARDS */}
      {phase === 'reveal' && currentRevealParticipant && (
        <div className="space-y-4">
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 text-center space-y-2">
            <p className="text-xs font-extrabold text-[var(--accent)]">
              {isEn ? 'Pass phone privately to' : 'مرّر الجوال بالسر إلى'}
            </p>
            <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
              {currentRevealParticipant.player.name}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isEn
                ? 'Press and hold the card below to reveal your secret role'
                : 'اضغط مطولاً على البطاقة بالأسفل لكشف دورك السري'}
            </p>
          </div>

          <div
            className="perspective-1000 select-none touch-none"
            onPointerDown={startHolding}
            onPointerUp={stopHolding}
            onPointerLeave={stopHolding}
            onPointerCancel={stopHolding}
          >
            <div
              className={`relative w-full min-h-[250px] preserve-3d cursor-pointer ${
                isHoldingCard ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front Cover */}
              <div className="backface-hidden absolute inset-0 rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] game-surface p-6 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center">
                  <Lock className="w-7 h-7 text-[var(--accent)]" />
                </div>
                <p className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                  {isEn ? 'Hold to Peek Role' : 'اضغط مطولاً لرؤية دورك'}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {isEn ? 'Keep screen hidden from others' : 'تأكد أن لا أحد يشاهد الشاشة معك'}
                </p>
              </div>

              {/* Back Role Reveal */}
              <div
                className={`backface-hidden rotate-y-180 absolute inset-0 rounded-3xl border-2 p-6 flex flex-col items-center justify-center gap-3 text-center shadow-xl ${
                  currentRevealParticipant.role === 'mafia'
                    ? 'border-red-500 bg-red-950/95 text-white'
                    : 'border-[var(--accent)] bg-[var(--bg-card)] text-[var(--text-main)]'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-black/15 flex items-center justify-center">
                  <MafiaRoleArt role={currentRevealParticipant.role} className="w-13 h-13" />
                </div>
                <h4 className="font-display-ar text-2xl font-extrabold">
                  {roleLabels[currentRevealParticipant.role]}
                </h4>
                <p className="text-xs opacity-90 max-w-xs leading-relaxed">
                  {roleDescriptions[currentRevealParticipant.role]}
                </p>

                {/* Show fellow Mafia partner(s) so teammates know each other */}
                {currentRevealParticipant.role === 'mafia' && mafiaPartners.length > 1 && (
                  <div className="rounded-xl bg-black/30 border border-red-400/35 px-3 py-2 text-xs font-bold text-red-100">
                    {isEn ? 'Mafia Team: ' : 'فريقك في المافيا: '}
                    {mafiaPartners
                      .filter((m) => m.player.id !== currentRevealParticipant.player.id)
                      .map((m) => m.player.name)
                      .join(isEn ? ', ' : '، ')}
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!hasPeekedCard}
            onClick={handleNextReveal}
            className="btn-arcade w-full min-h-[52px] rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            {revealIndex + 1 < participants.length
              ? isEn
                ? 'Hide & Pass to Next Player'
                : 'إخفاء وتمرير للاعب التالي'
              : isEn
                ? 'All Ready · Hand Phone to Judge'
                : 'الكل جاهز · سلّم الجوال للحكم'}
          </button>
        </div>
      )}

      {/* PHASE 3: HANDOFF TO HUMAN JUDGE PRIVATELY */}
      {phase === 'judge-handoff' && (
        <div className="game-surface rounded-3xl border-2 border-[var(--secondary)]/50 bg-[var(--bg-card)] p-6 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--secondary-soft)] flex items-center justify-center">
            <MafiaRoleArt role="judge" className="w-12 h-12" />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-extrabold text-[var(--secondary)]">
              {isEn ? 'Judge Privacy Lock' : 'تسليم القيادة للحكم'}
            </p>
            <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
              {judgePlayer
                ? isEn
                  ? `Hand the phone to Judge ${judgePlayer.name}`
                  : `سلّم الجوال للحكم: ${judgePlayer.name}`
                : isEn
                  ? 'Hand the phone to the Judge'
                  : 'سلّم الجوال للحكم ليبدأ الليل'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
              {isEn
                ? 'Tell everyone to close their eyes. Only the Judge opens the Night Command Board.'
                : 'اطلب من جميع اللاعبين إغلاق عيونهم، ثم افتح لوحة الحكم الليلية وحدك.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.flip(soundEnabled);
              setPhase('night');
            }}
            className="btn-arcade w-full min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            <Moon className="w-4 h-4" />
            <span>{isEn ? 'I Am the Judge · Start Night 1' : 'أنا الحكم · ابدأ الليلة الأولى'}</span>
          </button>
        </div>
      )}

      {/* PHASE 4: INTERACTIVE HUMAN JUDGE NIGHT BOARD */}
      {phase === 'night' && (
        <div className="space-y-4">
          {/* Night Header + Private Judge Role Peek Toggle */}
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 flex items-center justify-center shrink-0">
                <Moon className="w-5 h-5 text-indigo-400" />
              </div>
              <div className="text-start min-w-0">
                <h3 className="font-display-ar text-base font-extrabold text-[var(--text-main)]">
                  {isEn ? `Night ${nightNumber} · Judge Board` : `الليلة ${nightNumber} · لوحة الحكم`}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {isEn
                    ? 'Everyone eyes closed · Follow each step silently'
                    : 'الكل مغمّض · وجّه الأدوار بالترتيب وسجّل اختياراتهم'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                soundFX.tap(soundEnabled);
                setJudgeShowRoles((v) => !v);
              }}
              className={`min-h-[40px] flex items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-extrabold cursor-pointer shrink-0 ${
                judgeShowRoles
                  ? 'border-[var(--secondary)] bg-[var(--secondary-soft)] text-[var(--secondary)]'
                  : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)]'
              }`}
            >
              {judgeShowRoles ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{judgeShowRoles ? (isEn ? 'Hide Roles' : 'إخفاء الأدوار') : isEn ? 'Show Roles' : 'عرض الأدوار'}</span>
            </button>
          </div>

          {/* Optional Judge Private Role Cheat Sheet */}
          {judgeShowRoles && (
            <div className="rounded-3xl border-2 border-[var(--secondary)]/45 bg-[var(--bg-card)] p-4 space-y-2.5 animate-card-deal">
              <p className="text-xs font-extrabold text-[var(--secondary)] text-start">
                {isEn ? 'Judge Secret Role Sheet' : 'ورقة الحكم السرية (تذكير بالأدوار)'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {participants.map((p) => (
                  <div
                    key={p.player.id}
                    className={`rounded-xl border px-2.5 py-2 flex items-center justify-between gap-2 text-xs ${
                      !p.alive
                        ? 'opacity-45 border-[var(--border-card)] bg-[var(--bg-subtle)] line-through'
                        : p.role === 'mafia'
                          ? 'border-red-500/50 bg-red-500/10'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span className="font-bold text-[var(--text-main)] truncate">{p.player.name}</span>
                    <span className="font-extrabold text-[11px] text-[var(--accent)] shrink-0">
                      {roleLabels[p.role]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1: MAFIA WAKES UP */}
          <div className="game-surface rounded-3xl border-2 border-red-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <MafiaRoleArt role="mafia" className="w-8 h-8" />
                <div>
                  <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                    {isEn ? '1. Wake Mafia · Pick Victim' : '١. تصحى المافيا وتأشّر على الضحية'}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isEn
                      ? 'Tap who the Mafia pointed to eliminate tonight'
                      : 'اضغط على اللاعب اللي اختارته المافيا'}
                  </p>
                </div>
              </div>
              {mafiaTargetId && <CheckCircle2 className="w-5 h-5 text-red-500 shrink-0" />}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {aliveList
                .filter((p) => p.role !== 'mafia')
                .map((p) => {
                  const selected = mafiaTargetId === p.player.id;
                  return (
                    <button
                      key={p.player.id}
                      type="button"
                      onClick={() => {
                        soundFX.tap(soundEnabled);
                        setMafiaTargetId(p.player.id);
                      }}
                      className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
                        selected
                          ? 'border-red-500 bg-red-500 text-white shadow-sm'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-red-400'
                      }`}
                    >
                      {p.player.name}
                    </button>
                  );
                })}
            </div>
          </div>

          {/* STEP 2: DOCTOR WAKES UP */}
          {doctorAlive && (
            <div className="game-surface rounded-3xl border-2 border-emerald-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MafiaRoleArt role="doctor" className="w-8 h-8" />
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                      {isEn ? '2. Wake Doctor · Protect One Player' : '٢. يصحى الطبيب ويأشّر على من ينقذه'}
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn
                        ? 'If Doctor matches Mafia target, nobody dies tonight'
                        : 'لو اختار نفس ضحية المافيا، ينقذه في الصباح'}
                    </p>
                  </div>
                </div>
                {doctorSaveId && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {aliveList.map((p) => {
                  const selected = doctorSaveId === p.player.id;
                  return (
                    <button
                      key={p.player.id}
                      type="button"
                      onClick={() => {
                        soundFX.tap(soundEnabled);
                        setDoctorSaveId(p.player.id);
                      }}
                      className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
                        selected
                          ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-emerald-400'
                      }`}
                    >
                      {p.player.name}
                    </button>
                  );
                })}
              </div>

              {doctorSaveId && mafiaTargetId && doctorSaveId === mafiaTargetId && (
                <p className="text-xs font-extrabold text-emerald-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {isEn
                      ? 'Great save! Doctor protected the Mafia target!'
                      : 'إنقاذ ممتاز! الطبيب حمى ضحية المافيا هذه الليلة!'}
                  </span>
                </p>
              )}
            </div>
          )}

          {/* STEP 3: SHEIKH WAKES UP */}
          {sheikhAlive && (
            <div className="game-surface rounded-3xl border-2 border-[var(--accent)]/40 bg-[var(--bg-card)] p-4 space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MafiaRoleArt role="sheikh" className="w-8 h-8" />
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                      {isEn ? '3. Wake Sheikh · Investigate 1 Suspect' : '٣. يصحى الشيخ ويسأل عن شخص'}
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn
                        ? 'Tap who Sheikh asks about, then silently signal Mafia or Innocent'
                        : 'اضغط على الشخص لتظهر لك الإجابة الفورية وتأشّر للشيخ بالصمت'}
                    </p>
                  </div>
                </div>
                {sheikhCheckId && <CheckCircle2 className="w-5 h-5 text-[var(--accent)] shrink-0" />}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {aliveList
                  .filter((p) => p.role !== 'sheikh')
                  .map((p) => {
                    const selected = sheikhCheckId === p.player.id;
                    return (
                      <button
                        key={p.player.id}
                        type="button"
                        onClick={() => {
                          soundFX.tap(soundEnabled);
                          setSheikhCheckId(p.player.id);
                        }}
                        className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                            : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {p.player.name}
                      </button>
                    );
                  })}
              </div>

              {sheikhInspectTarget && (
                <div
                  className={`rounded-2xl border-2 p-3.5 text-center space-y-1 animate-stamp-in ${
                    sheikhInspectTarget.role === 'mafia'
                      ? 'border-red-500 bg-red-500/15 text-red-500'
                      : 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                  }`}
                >
                  <p className="text-xs font-bold text-[var(--text-main)]">
                    {sheikhInspectTarget.player.name}
                  </p>
                  <p className="font-display-ar text-lg font-extrabold">
                    {sheikhInspectTarget.role === 'mafia'
                      ? isEn
                        ? 'MAFIA! (Signal negative to Sheikh)'
                        : 'مافيا! (أشّر للشيخ أنه مافيا)'
                      : isEn
                        ? 'CITIZEN / INNOCENT (Signal thumbs up)'
                        : 'مواطن بريء (أشّر للشيخ أنه بريء)'}
                  </p>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={!canResolveNight}
            onClick={handleResolveNight}
            className="btn-arcade w-full min-h-[54px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Sun className="w-4 h-4" />
            <span>
              {canResolveNight
                ? isEn
                  ? 'Announce Morning Result'
                  : 'أعلن الصباح واكشف النتيجة'
                : isEn
                  ? 'Complete all Night steps above first'
                  : 'أكمل خطوات الليل بالأعلى أولاً'}
            </span>
          </button>
        </div>
      )}

      {/* PHASE 5: MORNING ANNOUNCEMENT */}
      {phase === 'morning' && (
        <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5 animate-card-deal">
          <div
            className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center ${
              morningSummary.savedByDoctor
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'bg-red-500/15 text-red-500'
            }`}
          >
            {morningSummary.savedByDoctor ? (
              <ShieldCheck className="w-9 h-9" />
            ) : (
              <ShieldAlert className="w-9 h-9" />
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[var(--accent)]">
              {isEn ? `Morning of Day ${nightNumber}` : `صباح اليوم ${nightNumber}`}
            </p>
            {morningSummary.savedByDoctor ? (
              <>
                <h3 className="font-display-ar text-2xl font-extrabold text-emerald-500">
                  {isEn ? 'Everyone Survived Tonight!' : 'نجا الجميع هذه الليلة!'}
                </h3>
                <p className="text-sm text-[var(--text-muted)]">
                  {isEn
                    ? 'The Doctor predicted the attack and saved the target in time.'
                    : 'توقّع الطبيب ضحية المافيا وأنقذه في اللحظة الحاسمة!'}
                </p>
              </>
            ) : (
              <>
                <h3 className="font-display-ar text-2xl font-extrabold text-red-500">
                  {isEn
                    ? `${participants.find((p) => p.player.id === morningSummary.killedId)?.player.name || ''} Was Eliminated!`
                    : `خرج ${participants.find((p) => p.player.id === morningSummary.killedId)?.player.name || ''} هذه الليلة!`}
                </h3>
                <p className="text-sm text-[var(--text-muted)]">
                  {isEn
                    ? 'Time to debate and expose who is behind this!'
                    : 'حان وقت النقاش والشك لكشف المافيا بالتصويت.'}
                </p>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleProceedFromMorning}
            className="btn-arcade w-full min-h-[52px] rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            {isEn ? 'Continue to Day Discussion' : 'ابدأ نقاش النهار'}
          </button>
        </div>
      )}

      {/* PHASE 6: DAY DEBATE WITH LIVE TIMER */}
      {phase === 'day' && (
        <div className="space-y-4">
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-[var(--accent)]">
              <Sun className="w-5 h-5" />
              <span className="text-xs font-extrabold">
                {isEn ? 'Day Discussion Timer' : 'وقت نقاش النهار'}
              </span>
            </div>

            <p
              className={`font-display-ar text-5xl font-extrabold tabular-nums ${
                daySecondsLeft <= 10 ? 'text-red-500 animate-countdown-pop' : 'text-[var(--text-main)]'
              }`}
            >
              {daySecondsLeft}
              <span className="text-lg ms-1">{isEn ? 's' : 'ث'}</span>
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  setDayTimerPaused((p) => !p);
                }}
                className="btn-arcade-soft min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
              >
                {dayTimerPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                <span>
                  {dayTimerPaused
                    ? isEn
                      ? 'Resume'
                      : 'استئناف'
                    : isEn
                      ? 'Pause'
                      : 'إيقاف مؤقت'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.tap(soundEnabled);
                  setDaySecondsLeft((s) => s + 30);
                }}
                className="btn-arcade-soft min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isEn ? '+30s' : '+30 ثانية'}</span>
              </button>
            </div>
          </div>

          {/* Live Roster Status */}
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-2.5 text-start">
            <p className="text-xs font-extrabold text-[var(--text-muted)]">
              {isEn
                ? `Alive Players (${aliveList.length})`
                : `اللاعبون الأحياء الآن (${aliveList.length})`}
            </p>
            <div className="flex flex-wrap gap-2">
              {participants.map((p) => (
                <span
                  key={p.player.id}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
                    p.alive
                      ? 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)]'
                      : 'border-red-500/25 bg-red-500/10 text-red-500 line-through opacity-75'
                  }`}
                >
                  {p.player.name}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenVoting}
            className="btn-arcade w-full min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            <Vote className="w-4 h-4" />
            <span>{isEn ? 'Start City Vote' : 'بدء التصويت والقرار'}</span>
          </button>
        </div>
      )}

      {/* PHASE 7: FAST LIVE TABLE VOTE TALLY FOR JUDGE */}
      {phase === 'vote' && (
        <div className="space-y-4">
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-3 text-start">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                  {isEn ? 'Count Votes Together' : 'فرز الأصوات على الطاولة'}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  {isEn
                    ? 'Tap + as players raise their hands for each suspect'
                    : 'سجّل أصوات المجموعة بالضغط على + بجانب كل متهم، أو استبعِد مباشرة'}
                </p>
              </div>
              <Vote className="w-6 h-6 text-[var(--accent)] shrink-0" />
            </div>

            <div className="space-y-2">
              {aliveList.map((p) => {
                const count = voteTallies[p.player.id] ?? 0;
                const isTop =
                  voteLeaderInfo.maxVotes > 0 && count === voteLeaderInfo.maxVotes;
                return (
                  <div
                    key={p.player.id}
                    className={`rounded-2xl border-2 p-3 flex items-center justify-between gap-3 transition-colors ${
                      isTop
                        ? 'border-red-500/60 bg-red-500/10'
                        : 'border-[var(--border-card)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-sm font-extrabold text-[var(--text-main)] truncate">
                        {p.player.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustVote(p.player.id, -1)}
                        aria-label={isEn ? 'Decrease vote' : 'إنقاص صوت'}
                        className="w-9 h-9 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] flex items-center justify-center text-[var(--text-main)] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span className="w-8 text-center text-base font-extrabold tabular-nums text-[var(--text-main)]">
                        {count}
                      </span>

                      <button
                        type="button"
                        onClick={() => adjustVote(p.player.id, 1)}
                        aria-label={isEn ? 'Increase vote' : 'زيادة صوت'}
                        className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Judge Elimination Action */}
          <div className="space-y-2.5">
            {voteLeaderInfo.leaders.length === 1 && (
              <button
                type="button"
                onClick={() => handleEliminateByVote(voteLeaderInfo.leaders[0].player.id)}
                className="btn-arcade-danger w-full min-h-[52px] rounded-2xl bg-red-600 text-sm font-extrabold text-white cursor-pointer"
              >
                {isEn
                  ? `Eliminate ${voteLeaderInfo.leaders[0].player.name} (${voteLeaderInfo.maxVotes} votes)`
                  : `استبعاد ${voteLeaderInfo.leaders[0].player.name} (${voteLeaderInfo.maxVotes} أصوات)`}
              </button>
            )}

            {voteLeaderInfo.leaders.length > 1 && (
              <div className="rounded-2xl border-2 border-amber-500/45 bg-amber-500/10 p-3 text-center text-xs font-extrabold text-amber-500">
                {isEn
                  ? `Tie between ${voteLeaderInfo.leaders.map((l) => l.player.name).join(' & ')} — Revote or skip elimination`
                  : `تعادل في الأصوات بين: ${voteLeaderInfo.leaders.map((l) => l.player.name).join(' و ')}`}
              </div>
            )}

            <button
              type="button"
              onClick={handleSkipVoteElimination}
              className="btn-arcade-soft w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
            >
              <FastForward className="w-4 h-4" />
              <span>{isEn ? 'Skip Elimination (Go to Next Night)' : 'تخطي الاستبعاد والانتقال لليل'}</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 8: DRAMATIC VOTE VERDICT STAMP */}
      {phase === 'vote-verdict' && (
        <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5 animate-stamp-in">
          {voteEliminatedParticipant ? (
            <>
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center">
                <MafiaRoleArt role={voteEliminatedParticipant.role} className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[var(--accent)]">
                  {isEn ? 'City Verdict' : 'قرار التصويت'}
                </p>
                <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
                  {voteEliminatedParticipant.player.name}
                </h3>
                <p
                  className={`font-display-ar text-lg font-extrabold ${
                    voteEliminatedParticipant.role === 'mafia'
                      ? 'text-emerald-500'
                      : 'text-red-500'
                  }`}
                >
                  {voteEliminatedParticipant.role === 'mafia'
                    ? isEn
                      ? 'Exposed: Was MAFIA!'
                      : 'كفو! كان فعلاً من المافيا!'
                    : isEn
                      ? `Was Innocent (${roleLabels[voteEliminatedParticipant.role]})`
                      : `كان بريئاً (${roleLabels[voteEliminatedParticipant.role]})!`}
                </p>
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-subtle)] flex items-center justify-center">
                <Unlock className="w-7 h-7 text-[var(--text-muted)]" />
              </div>
              <h3 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
                {isEn ? 'No One Was Eliminated Today' : 'لم يُستبعد أحد في هذه الجولة'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn ? 'Night falls over the city again...' : 'يسدل الليل ستاره على المدينة من جديد...'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={handleAfterVoteVerdict}
            className="btn-arcade w-full min-h-[52px] rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            {isEn ? 'Continue' : 'متابعة'}
          </button>
        </div>
      )}

      {/* PHASE 9: VICTORY REVEAL + ROLE SUMMARY + PODIUM */}
      {phase === 'results' && winningSide && (
        <div className="space-y-4">
          <div className="game-surface rounded-3xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] p-5 text-center space-y-3 animate-stamp-in">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--bg-card)] flex items-center justify-center">
              <MafiaRoleArt role={winningSide === 'mafia' ? 'mafia' : 'citizen'} className="w-10 h-10" />
            </div>
            <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
              {winningSide === 'mafia'
                ? isEn
                  ? 'Mafia Wins the City!'
                  : 'فازت المافيا وسيطرت على المدينة!'
                : isEn
                  ? 'Citizens Win & Exposed the Mafia!'
                  : 'فاز المواطنون وانتصرت العدالة!'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isEn
                ? 'Full secret roles revealed below:'
                : 'كشف جميع الأدوار السرية في هذه الجولة:'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-start pt-1">
              {participants.map((p) => (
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
            title={stageTitle}
            players={participants.map((p) => p.player)}
            language={lang}
            soundEnabled={soundEnabled}
            roundPointsMap={roundPointsMap}
            roundReasonsMap={Object.fromEntries(
              participants.map((p) => [p.player.id, roleLabels[p.role]])
            )}
            onPlayAgain={() => setPhase('setup')}
            onExitToGames={onBack}
          />
        </div>
      )}
    </div>
  );
};
