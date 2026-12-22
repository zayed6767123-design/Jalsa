import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Crown,
  Eye,
  EyeOff,
  FastForward,
  Lock,
  MicOff,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Trophy,
  Unlock,
  Vote,
  X,
} from 'lucide-react';
import { AppLanguage, AppSettings, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { speakText, stopSpeech } from '../../utils/speech';
import { GameHudBar } from '../GameHudBar';
import { MafiaRoleArt } from '../GameIllustrations';
import { RoundEditBar } from '../RoundEditBar';
import { AutoNightTurnResult, MafiaAutoNightView } from './mafia/MafiaAutoNightView';
import { MafiaAutoVoteView } from './mafia/MafiaAutoVoteView';
import { MafiaResultsView } from './mafia/MafiaResultsView';
import { MafiaSetupView } from './mafia/MafiaSetupView';
import {
  MafiaParticipant as Participant,
  MafiaPhase as Phase,
  MafiaRole as Role,
  getRoleDescriptions,
  getRoleDistribution,
  getRoleLabels,
  isMafiaTeam,
  resolveMafiaVotes,
  shuffle,
} from './mafia/mafiaUtils';

interface MafiaGameProps {
  players: Player[];
  settings: AppSettings;
  isVisible?: boolean;
  onActiveSessionChange?: (active: boolean) => void;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer?: (id: string, newName: string) => boolean;
  onAwardPoint: (playerId: string, delta?: number) => void;
  onBack: () => void;
}

type MafiaParticipant = Participant;

export const MafiaGame: React.FC<MafiaGameProps> = ({
  players,
  settings,
  isVisible = true,
  onActiveSessionChange,
  onAddPlayer,
  onRemovePlayer,
  onRenamePlayer,
  onAwardPoint,
  onBack,
}) => {
  const lang: AppLanguage = settings.language || 'ar';
  const isEn = lang === 'en';
  const soundEnabled = settings.soundEnabled;

  const [phase, setPhase] = useState<Phase>('setup');
  const [nameInput, setNameInput] = useState('');
  const [formError, setFormError] = useState('');

  // Judge mode: Human Judge OR Auto Judge (eyes-open pass-and-play)
  const [judgeMode, setJudgeMode] = useState<'human' | 'auto'>(
    settings.mafiaJudgeMode ?? 'human'
  );
  const [judgePlayerId, setJudgePlayerId] = useState<string | 'external'>('external');

  useEffect(() => {
    if (phase === 'setup' && settings.mafiaJudgeMode) {
      setJudgeMode(settings.mafiaJudgeMode);
    }
  }, [phase, settings.mafiaJudgeMode]);

  const [participants, setParticipants] = useState<MafiaParticipant[]>([]);
  const [revealIndex, setRevealIndex] = useState(0);
  const [isHoldingCard, setIsHoldingCard] = useState(false);
  const [hasPeekedCard, setHasPeekedCard] = useState(false);

  const [nightNumber, setNightNumber] = useState(1);
  const [judgeShowRoles, setJudgeShowRoles] = useState(false);
  const [mafiaTargetId, setMafiaTargetId] = useState<string | null>(null);
  const [silenceTargetId, setSilenceTargetId] = useState<string | null>(null);
  const [doctorSaveId, setDoctorSaveId] = useState<string | null>(null);
  const [sheikhCheckId, setSheikhCheckId] = useState<string | null>(null);
  const [sniperDecision, setSniperDecision] = useState<string | null>(null); // 'skip' or target playerId
  const [sniperShotUsed, setSniperShotUsed] = useState(false);
  const [silencedPlayerId, setSilencedPlayerId] = useState<string | null>(null);

  // Auto-Judge night collection state
  const [autoNightIndex, setAutoNightIndex] = useState(0);
  const [autoMafiaVotes, setAutoMafiaVotes] = useState<Record<string, string>>({});
  const [autoSilenceId, setAutoSilenceId] = useState<string | null>(null);
  const [autoDoctorSaveId, setAutoDoctorSaveId] = useState<string | null>(null);
  const [autoSniperDecision, setAutoSniperDecision] = useState<string | null>(null);

  const [morningSummary, setMorningSummary] = useState<{
    mafiaKilledId: string | null;
    sniperKilledId: string | null;
    savedByDoctor: boolean;
    silencedId: string | null;
  }>({
    mafiaKilledId: null,
    sniperKilledId: null,
    savedByDoctor: false,
    silencedId: null,
  });

  const [daySecondsLeft, setDaySecondsLeft] = useState(90);
  const [dayTimerPaused, setDayTimerPaused] = useState(false);
  const dayIntervalRef = useRef<number | null>(null);

  const [voteTallies, setVoteTallies] = useState<Record<string, number>>({});
  const [eliminatedVotePlayerId, setEliminatedVotePlayerId] = useState<string | null>(null);

  const [winningSide, setWinningSide] = useState<'mafia' | 'citizens' | null>(null);
  const [roundPointsMap, setRoundPointsMap] = useState<Record<string, number>>({});

  const effectiveJudgeId = useMemo(() => {
    if (judgeMode === 'auto') return 'external';
    if (judgePlayerId === 'external') return 'external';
    return players.some((p) => p.id === judgePlayerId) ? judgePlayerId : 'external';
  }, [judgeMode, judgePlayerId, players]);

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

  const roleLabels = getRoleLabels(isEn);
  const roleDescriptions = getRoleDescriptions(isEn);

  useEffect(() => {
    onActiveSessionChange?.(phase !== 'setup' && phase !== 'results');
  }, [phase, onActiveSessionChange]);

  // Auto-pause Day discussion timer and silence morning announcement when leaving Mafia screen
  useEffect(() => {
    if (!isVisible) {
      stopSpeech();
      if (phase === 'day') {
        setDayTimerPaused(true);
      } else if (phase === 'results') {
        setPhase('setup');
      }
    }
    return () => {
      stopSpeech();
    };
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
    if (!canStart) {
      setPhase('setup');
      return;
    }
    soundFX.cardDeal(soundEnabled);

    const roleBag: Role[] = [
      ...Array(dist.mafia_mayor).fill('mafia_mayor'),
      ...Array(dist.mafia_silencer).fill('mafia_silencer'),
      ...Array(dist.mafia).fill('mafia'),
      ...Array(dist.doctor).fill('doctor'),
      ...Array(dist.sheikh).fill('sheikh'),
      ...Array(dist.sniper).fill('sniper'),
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
    setSilenceTargetId(null);
    setDoctorSaveId(null);
    setSheikhCheckId(null);
    setSniperDecision(null);
    setSniperShotUsed(false);
    setSilencedPlayerId(null);
    setAutoNightIndex(0);
    setAutoMafiaVotes({});
    setAutoSilenceId(null);
    setAutoDoctorSaveId(null);
    setAutoSniperDecision(null);
    setMorningSummary({
      mafiaKilledId: null,
      sniperKilledId: null,
      savedByDoctor: false,
      silencedId: null,
    });
    setDaySecondsLeft(90);
    setDayTimerPaused(false);
    setVoteTallies({});
    setEliminatedVotePlayerId(null);
    setWinningSide(null);
    setRoundPointsMap({});
    setPhase('reveal');
  };

  const aliveList = useMemo(() => participants.filter((p) => p.alive), [participants]);
  const mayorAlive = aliveList.some((p) => p.role === 'mafia_mayor');
  const silencerAlive = aliveList.some((p) => p.role === 'mafia_silencer');
  const hitmanAlive = aliveList.some((p) => p.role === 'mafia');
  const doctorAlive = aliveList.some((p) => p.role === 'doctor');
  const sheikhAlive = aliveList.some((p) => p.role === 'sheikh');
  const sniperAlive = aliveList.some((p) => p.role === 'sniper');

  const checkWinCondition = (nextList: MafiaParticipant[]): 'mafia' | 'citizens' | null => {
    const alive = nextList.filter((p) => p.alive);
    const mafiaAliveCount = alive.filter((p) => isMafiaTeam(p.role)).length;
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
        (winner === 'mafia' && isMafiaTeam(p.role)) ||
        (winner === 'citizens' && !isMafiaTeam(p.role));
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
    (!silencerAlive || Boolean(silenceTargetId)) &&
    (!doctorAlive || Boolean(doctorSaveId)) &&
    (!sheikhAlive || Boolean(sheikhCheckId)) &&
    (!sniperAlive || sniperShotUsed || Boolean(sniperDecision));

  const handleResolveNight = () => {
    if (!canResolveNight || !mafiaTargetId) return;
    soundFX.drumroll(soundEnabled);

    const saved = Boolean(doctorAlive && doctorSaveId === mafiaTargetId);
    const mafiaKilledId = saved ? null : mafiaTargetId;

    const sniperFired = Boolean(
      sniperAlive && !sniperShotUsed && sniperDecision && sniperDecision !== 'skip'
    );
    const sniperKilledId = sniperFired ? sniperDecision : null;

    const deadTonight = new Set<string>();
    if (mafiaKilledId) deadTonight.add(mafiaKilledId);
    if (sniperKilledId) deadTonight.add(sniperKilledId);

    const updated = participants.map((p) =>
      deadTonight.has(p.player.id) ? { ...p, alive: false } : p
    );

    if (sniperFired) {
      setSniperShotUsed(true);
    }

    const effectiveSilencedId =
      silencerAlive && silenceTargetId && !deadTonight.has(silenceTargetId)
        ? silenceTargetId
        : null;

    setParticipants(updated);
    setSilencedPlayerId(effectiveSilencedId);
    setMorningSummary({
      mafiaKilledId,
      sniperKilledId,
      savedByDoctor: saved,
      silencedId: effectiveSilencedId,
    });
    setJudgeShowRoles(false);
    setPhase('morning');

    window.setTimeout(() => {
      if (deadTonight.size === 0) {
        soundFX.success(soundEnabled);
      } else {
        soundFX.buzzer(soundEnabled);
      }
    }, 380);
  };

  const announceMorningSpeech = (
    updated: MafiaParticipant[],
    mafiaKilledId: string | null,
    sniperKilledId: string | null,
    silencedId: string | null
  ) => {
    if (!settings.autoSpeak) return;
    const mafiaName = updated.find((p) => p.player.id === mafiaKilledId)?.player.name;
    const sniperName = updated.find((p) => p.player.id === sniperKilledId)?.player.name;
    const mutedName = updated.find((p) => p.player.id === silencedId)?.player.name;
    let msg = isEn ? 'Morning has arrived. ' : 'طلع الصباح. ';
    if (!mafiaKilledId && !sniperKilledId) {
      msg += isEn ? 'Everyone survived tonight!' : 'نجا الجميع هذه الليلة!';
    } else {
      if (mafiaName) {
        msg += isEn
          ? `${mafiaName} was eliminated. `
          : `تم قتل ${mafiaName} هذه الليلة. `;
      }
      if (sniperName && sniperName !== mafiaName) {
        msg += isEn
          ? `${sniperName} was shot by the sniper. `
          : `وخرج ${sniperName} برصاصة القناص. `;
      }
    }
    if (mutedName) {
      msg += isEn
        ? `${mutedName} is silenced today.`
        : `وتم تسكيت ${mutedName} اليوم.`;
    }
    speakText(msg, undefined, { language: lang });
  };

  const handleAutoNightTurnComplete = (playerId: string, result: AutoNightTurnResult) => {
    const nextMafiaVotes = result.mafiaVoteId
      ? { ...autoMafiaVotes, [playerId]: result.mafiaVoteId }
      : autoMafiaVotes;
    const nextSilenceId = result.silenceTargetId ?? autoSilenceId;
    const nextDoctorId = result.doctorSaveId ?? autoDoctorSaveId;
    const nextSniperDecision = result.sniperDecision ?? autoSniperDecision;

    if (autoNightIndex + 1 < aliveList.length) {
      setAutoMafiaVotes(nextMafiaVotes);
      setAutoSilenceId(nextSilenceId);
      setAutoDoctorSaveId(nextDoctorId);
      setAutoSniperDecision(nextSniperDecision);
      setAutoNightIndex((idx) => idx + 1);
      return;
    }

    // Resolve the full night automatically
    soundFX.drumroll(soundEnabled);
    const chosenMafiaTarget = resolveMafiaVotes(nextMafiaVotes, participants);
    const saved = Boolean(doctorAlive && chosenMafiaTarget && nextDoctorId === chosenMafiaTarget);
    const mafiaKilledId = chosenMafiaTarget && !saved ? chosenMafiaTarget : null;

    const sniperFired = Boolean(
      sniperAlive && !sniperShotUsed && nextSniperDecision && nextSniperDecision !== 'skip'
    );
    const sniperKilledId = sniperFired ? nextSniperDecision : null;

    const deadTonight = new Set<string>();
    if (mafiaKilledId) deadTonight.add(mafiaKilledId);
    if (sniperKilledId) deadTonight.add(sniperKilledId);

    const updated = participants.map((p) =>
      deadTonight.has(p.player.id) ? { ...p, alive: false } : p
    );

    if (sniperFired) {
      setSniperShotUsed(true);
    }

    const effectiveSilencedId =
      silencerAlive && nextSilenceId && !deadTonight.has(nextSilenceId)
        ? nextSilenceId
        : null;

    setParticipants(updated);
    setSilencedPlayerId(effectiveSilencedId);
    setMorningSummary({
      mafiaKilledId,
      sniperKilledId,
      savedByDoctor: saved,
      silencedId: effectiveSilencedId,
    });
    setAutoNightIndex(0);
    setAutoMafiaVotes({});
    setAutoSilenceId(null);
    setAutoDoctorSaveId(null);
    setAutoSniperDecision(null);
    setPhase('morning');

    window.setTimeout(() => {
      if (deadTonight.size === 0) {
        soundFX.success(soundEnabled);
      } else {
        soundFX.buzzer(soundEnabled);
      }
      announceMorningSpeech(updated, mafiaKilledId, sniperKilledId, effectiveSilencedId);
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
    if (judgeMode === 'auto') {
      setPhase('auto-vote');
      return;
    }
    const initVotes: Record<string, number> = {};
    aliveList.forEach((p) => {
      initVotes[p.player.id] = 0;
    });
    setVoteTallies(initVotes);
    setPhase('vote');
  };

  const adjustVote = (playerId: string, delta: number) => {
    setVoteTallies((prev) => {
      const currentTotal = Object.values(prev).reduce((sum, v) => sum + v, 0);
      const currentCount = prev[playerId] ?? 0;
      if (delta > 0 && currentTotal >= aliveList.length) {
        return prev;
      }
      const nextCount = Math.max(0, Math.min(aliveList.length, currentCount + delta));
      if (nextCount === currentCount) return prev;
      soundFX.tap(soundEnabled);
      return {
        ...prev,
        [playerId]: nextCount,
      };
    });
  };

  const totalVotesCast = useMemo(
    () => aliveList.reduce((sum, p) => sum + (voteTallies[p.player.id] ?? 0), 0),
    [aliveList, voteTallies]
  );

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
    setSilenceTargetId(null);
    setDoctorSaveId(null);
    setSheikhCheckId(null);
    setSniperDecision(null);
    setSilencedPlayerId(null);
    setJudgeShowRoles(false);
    if (judgeMode === 'auto') {
      setAutoNightIndex(0);
      setAutoMafiaVotes({});
      setAutoSilenceId(null);
      setAutoDoctorSaveId(null);
      setAutoSniperDecision(null);
      setPhase('auto-night');
    } else {
      setPhase('night');
    }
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
    } else if (judgeMode === 'auto') {
      setAutoNightIndex(0);
      setAutoMafiaVotes({});
      setAutoSilenceId(null);
      setAutoDoctorSaveId(null);
      setAutoSniperDecision(null);
      setPhase('auto-night');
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
          : phase === 'night' || phase === 'auto-night'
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
                : phase === 'vote' || phase === 'auto-vote' || phase === 'vote-verdict'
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
        : phase === 'night' || phase === 'auto-night' || phase === 'morning'
          ? 3
          : phase === 'day' || phase === 'vote' || phase === 'auto-vote' || phase === 'vote-verdict'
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
          stopSpeech();
          if (phase === 'results') {
            setPhase('setup');
          }
          onBack();
        }}
      />

      {phase !== 'setup' && phase !== 'results' && (
        <RoundEditBar
          language={lang}
          soundEnabled={soundEnabled}
          resetKey={phase}
          editPlayersLabel={isEn ? 'Edit Players & Judge' : 'تعديل اللاعبين والحكم'}
          onEditPlayers={() => {
            stopSpeech();
            setDayTimerPaused(true);
            setIsHoldingCard(false);
            setPhase('setup');
          }}
        />
      )}

      {/* PHASE 1: SETUP WITH MANDATORY HUMAN JUDGE & SAVED GROUPS */}
      {phase === 'setup' && (
        <MafiaSetupView
          players={players}
          language={lang}
          soundEnabled={soundEnabled}
          judgeMode={judgeMode}
          effectiveJudgeId={effectiveJudgeId}
          activeCount={activeCount}
          canStart={canStart}
          dist={dist}
          roleLabels={roleLabels}
          nameInput={nameInput}
          formError={formError}
          onNameInputChange={(val) => {
            setNameInput(val);
            if (formError) setFormError('');
          }}
          onSelectJudgeMode={(mode) => {
            setJudgeMode(mode);
            if (mode === 'auto') setJudgePlayerId('external');
          }}
          onSelectJudge={(id) => setJudgePlayerId(id)}
          onAddPlayerSubmit={handleAddPlayerSubmit}
          onRemovePlayer={(id) => {
            if (judgePlayerId === id) setJudgePlayerId('external');
            onRemovePlayer(id);
          }}
          onRenamePlayer={onRenamePlayer}
          onStartRound={startMafiaRound}
        />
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

              {/* Back Role Reveal — Mafia teammates stay completely hidden */}
              <div
                className={`backface-hidden rotate-y-180 absolute inset-0 rounded-3xl border-2 p-6 flex flex-col items-center justify-center gap-3 text-center shadow-xl ${
                  isMafiaTeam(currentRevealParticipant.role)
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
                {currentRevealParticipant.role === 'sniper' && (
                  <div className="rounded-xl bg-sky-500/15 border border-sky-500/35 px-3 py-1.5 text-[11px] font-extrabold text-sky-400">
                    {isEn ? '1 Bullet Only · Whole Match' : 'رصاصة واحدة فقط · طوال اللعبة'}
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
              : judgeMode === 'auto'
                ? isEn
                  ? 'All Ready · Start Auto Night 1'
                  : 'الكل جاهز · ابدأ الليلة الأولى (حكم آلي)'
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
                        : isMafiaTeam(p.role)
                          ? 'border-red-500/50 bg-red-500/10'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span className="font-bold text-[var(--text-main)] truncate">{p.player.name}</span>
                    <span
                      className={`font-extrabold text-[11px] shrink-0 ${
                        isMafiaTeam(p.role) ? 'text-red-500' : 'text-[var(--accent)]'
                      }`}
                    >
                      {roleLabels[p.role]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1: MAFIA MAYOR & MAFIA KILL */}
          <div className="game-surface rounded-3xl border-2 border-red-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <MafiaRoleArt role={mayorAlive ? 'mafia_mayor' : 'mafia'} className="w-8 h-8" />
                <div>
                  <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                    {mayorAlive
                      ? hitmanAlive || silencerAlive
                        ? isEn
                          ? 'Wake Mafia Mayor & Mafia · Choose Victim'
                          : 'تصحى عمدة المافيا والمافيا لاختيار الضحية'
                        : isEn
                          ? 'Wake Mafia Mayor · Choose Victim'
                          : 'تصحى عمدة المافيا وتختار الضحية'
                      : participants.some((p) => p.role === 'mafia_mayor')
                        ? isEn
                          ? 'Wake Surviving Mafia · Choose Victim'
                          : 'تصحى المافيا المتبقية لاختيار الضحية'
                        : isEn
                          ? 'Wake Mafia · Choose Victim'
                          : 'تصحى المافيا لاختيار الضحية'}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {mayorAlive
                      ? isEn
                        ? 'Mafia Mayor leads the kill choice with the Mafia team'
                        : 'عمدة المافيا تقرر من يُقتل مع فريق المافيا هذه الليلة'
                      : isEn
                        ? 'Tap who the Mafia chose to eliminate tonight'
                        : 'اضغط على اللاعب الذي اختارته المافيا للقتل الليلة'}
                  </p>
                </div>
              </div>
              {mafiaTargetId && <CheckCircle2 className="w-5 h-5 text-red-500 shrink-0" />}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {aliveList
                .filter((p) => !isMafiaTeam(p.role))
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

          {/* STEP 2: SILENCER MAFIA */}
          {silencerAlive && (
            <div className="game-surface rounded-3xl border-2 border-rose-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MafiaRoleArt role="mafia_silencer" className="w-8 h-8" />
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                      {isEn
                        ? 'Wake Silencer Mafia · Silence 1 Player'
                        : 'تصحى مافيا التسكيت وتختار لاعباً لتسكيته'}
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn
                        ? 'Silenced player cannot talk during tomorrow debate (can still vote)'
                        : 'المُسكَت ممنوع يتكلم طوال نقاش النهار القادم، ويشارك بالتصويت فقط'}
                    </p>
                  </div>
                </div>
                {silenceTargetId && <CheckCircle2 className="w-5 h-5 text-rose-500 shrink-0" />}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {aliveList
                  .filter((p) => !isMafiaTeam(p.role))
                  .map((p) => {
                    const selected = silenceTargetId === p.player.id;
                    return (
                      <button
                        key={p.player.id}
                        type="button"
                        onClick={() => {
                          soundFX.tap(soundEnabled);
                          setSilenceTargetId(p.player.id);
                        }}
                        className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
                          selected
                            ? 'border-rose-500 bg-rose-500 text-white shadow-sm'
                            : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-rose-400'
                        }`}
                      >
                        {p.player.name}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* STEP 3: DOCTOR WAKES UP */}
          {doctorAlive && (
            <div className="game-surface rounded-3xl border-2 border-emerald-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MafiaRoleArt role="doctor" className="w-8 h-8" />
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Wake Doctor · Protect One Player' : 'يصحى الطبيب ويأشّر على من ينقذه'}
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {isEn
                        ? 'If Doctor matches Mafia target, Mafia kill fails tonight'
                        : 'لو اختار نفس ضحية المافيا، ينقذه من قتل المافيا في الصباح'}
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

          {/* STEP 4: SHEIKH WAKES UP */}
          {sheikhAlive && (
            <div className="game-surface rounded-3xl border-2 border-[var(--accent)]/40 bg-[var(--bg-card)] p-4 space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MafiaRoleArt role="sheikh" className="w-8 h-8" />
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Wake Sheikh · Investigate 1 Suspect' : 'يصحى الشيخ ويسأل عن شخص'}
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
                    isMafiaTeam(sheikhInspectTarget.role)
                      ? 'border-red-500 bg-red-500/15 text-red-500'
                      : 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                  }`}
                >
                  <p className="text-xs font-bold text-[var(--text-main)]">
                    {sheikhInspectTarget.player.name}
                  </p>
                  <p className="font-display-ar text-lg font-extrabold">
                    {isMafiaTeam(sheikhInspectTarget.role)
                      ? isEn
                        ? `MAFIA (${roleLabels[sheikhInspectTarget.role]})! Signal Mafia to Sheikh`
                        : `مافيا (${roleLabels[sheikhInspectTarget.role]})! أشّر للشيخ أنه مافيا`
                      : isEn
                        ? 'GOOD TEAM / INNOCENT (Signal thumbs up)'
                        : 'من الصالحين / بريء (أشّر للشيخ أنه بريء)'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: CITIZEN SNIPER (1 BULLET FOR ENTIRE MATCH) */}
          {sniperAlive && (
            <div className="game-surface rounded-3xl border-2 border-sky-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MafiaRoleArt role="sniper" className="w-8 h-8" />
                  <div>
                    <h4 className="text-sm font-extrabold text-[var(--text-main)]">
                      {isEn
                        ? 'Wake Citizen Sniper · 1 Bullet Per Match'
                        : 'يصحى قناص الصالحين (طلقة واحدة طوال اللعبة)'}
                    </h4>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {sniperShotUsed
                        ? isEn
                          ? 'Sniper already fired their single shot earlier in this match.'
                          : 'استنفد القناص طلقته الوحيدة في ليلة سابقة — لا توقظه الآن.'
                        : isEn
                          ? 'Sniper may save the bullet for later OR shoot 1 player right now (once only).'
                          : 'يقدر القناص يحفظ طلقته أو يقتل لاعباً واحداً فوراً (مرة واحدة فقط حتى تنتهي اللعبة).'}
                    </p>
                  </div>
                </div>
                {(sniperShotUsed || sniperDecision) && (
                  <CheckCircle2 className="w-5 h-5 text-sky-500 shrink-0" />
                )}
              </div>

              {!sniperShotUsed && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.tap(soundEnabled);
                      setSniperDecision('skip');
                    }}
                    className={`w-full min-h-[44px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      sniperDecision === 'skip'
                        ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                        : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-sky-400'
                    }`}
                  >
                    <span>
                      {isEn
                        ? 'Save Bullet (Do Not Shoot Tonight)'
                        : 'حفظ الرصاصة (لا يطلق هذه الليلة)'}
                    </span>
                    {sniperDecision === 'skip' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  </button>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {aliveList
                      .filter((p) => p.role !== 'sniper')
                      .map((p) => {
                        const selected = sniperDecision === p.player.id;
                        return (
                          <button
                            key={p.player.id}
                            type="button"
                            onClick={() => {
                              soundFX.tap(soundEnabled);
                              setSniperDecision(p.player.id);
                            }}
                            className={`min-h-[44px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1.5 truncate ${
                              selected
                                ? 'border-red-600 bg-red-600 text-white shadow-sm'
                                : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-sky-400'
                            }`}
                          >
                            <Crosshair className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{p.player.name}</span>
                          </button>
                        );
                      })}
                  </div>
                </>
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

      {/* PHASE 4B: AUTO-JUDGE EYES-OPEN PASS-AND-PLAY NIGHT */}
      {phase === 'auto-night' && (
        <MafiaAutoNightView
          nightNumber={nightNumber}
          aliveList={aliveList}
          allParticipants={participants}
          turnIndex={autoNightIndex}
          sniperShotUsed={sniperShotUsed}
          language={lang}
          soundEnabled={soundEnabled}
          vibrationEnabled={settings.vibrationEnabled}
          roleLabels={roleLabels}
          onCompleteTurn={handleAutoNightTurnComplete}
        />
      )}

      {/* PHASE 5: MORNING ANNOUNCEMENT + IMMEDIATE FAIR END-OF-GAME CHECK */}
      {phase === 'morning' && (() => {
        const morningWinner = checkWinCondition(participants);
        const morningAlive = participants.filter((p) => p.alive);
        const morningMafiaAlive = morningAlive.filter((p) => isMafiaTeam(p.role)).length;
        const morningGoodAlive = morningAlive.length - morningMafiaAlive;
        const mafiaKilledName = participants.find(
          (p) => p.player.id === morningSummary.mafiaKilledId
        )?.player.name;
        const sniperKilledName = participants.find(
          (p) => p.player.id === morningSummary.sniperKilledId
        )?.player.name;
        const silencedName = participants.find(
          (p) => p.player.id === morningSummary.silencedId
        )?.player.name;
        const bothHitSame =
          Boolean(morningSummary.mafiaKilledId) &&
          morningSummary.mafiaKilledId === morningSummary.sniperKilledId;
        const anyoneDied =
          Boolean(morningSummary.mafiaKilledId) || Boolean(morningSummary.sniperKilledId);

        return (
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5 animate-card-deal">
            <div
              className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center ${
                !anyoneDied
                  ? 'bg-emerald-500/15 text-emerald-500'
                  : 'bg-red-500/15 text-red-500'
              }`}
            >
              {!anyoneDied ? (
                <ShieldCheck className="w-9 h-9" />
              ) : (
                <ShieldAlert className="w-9 h-9" />
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-[var(--accent)]">
                {isEn ? `Morning of Day ${nightNumber}` : `صباح اليوم ${nightNumber}`}
              </p>

              {morningSummary.savedByDoctor && !morningSummary.sniperKilledId && (
                <>
                  <h3 className="font-display-ar text-2xl font-extrabold text-emerald-500">
                    {isEn ? 'Everyone Survived Tonight!' : 'نجا الجميع هذه الليلة!'}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">
                    {isEn
                      ? 'The Doctor predicted the Mafia attack and saved the target in time.'
                      : 'توقّع الطبيب ضحية المافيا وأنقذه في اللحظة الحاسمة!'}
                  </p>
                </>
              )}

              {morningSummary.savedByDoctor && morningSummary.sniperKilledId && (
                <p className="text-xs font-extrabold text-emerald-500">
                  {isEn
                    ? 'Doctor blocked the Mafia attack tonight!'
                    : 'توقّع الطبيب ضحية المافيا وأنقذها من القتل!'}
                </p>
              )}

              {morningSummary.mafiaKilledId && (
                <h3 className="font-display-ar text-2xl font-extrabold text-red-500">
                  {bothHitSame
                    ? isEn
                      ? `${mafiaKilledName} Was Eliminated by Both Mafia & Sniper!`
                      : `خرج ${mafiaKilledName} برصاص المافيا والقناص معاً!`
                    : isEn
                      ? `${mafiaKilledName} Was Eliminated!`
                      : `تم قتل ${mafiaKilledName} هذه الليلة!`}
                </h3>
              )}

              {morningSummary.sniperKilledId && !bothHitSame && (
                <div className="rounded-2xl border-2 border-sky-500/40 bg-sky-500/10 p-3 space-y-0.5">
                  <p className="text-xs font-extrabold text-sky-500 flex items-center justify-center gap-1.5">
                    <Crosshair className="w-4 h-4" />
                    <span>{isEn ? 'Citizen Sniper Fired!' : 'قناص الصالحين أطلق رصاصته الوحيدة!'}</span>
                  </p>
                  <p className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                    {isEn
                      ? `${sniperKilledName} Was Shot by the Sniper!`
                      : `تم إخراج ${sniperKilledName} برصاصة القناص!`}
                  </p>
                </div>
              )}

              {silencedName && (
                <div className="rounded-2xl border-2 border-rose-500/40 bg-rose-500/10 p-3 space-y-0.5">
                  <p className="text-xs font-extrabold text-rose-500 flex items-center justify-center gap-1.5">
                    <MicOff className="w-4 h-4" />
                    <span>{isEn ? 'Silenced Today' : 'تسكيت اليوم'}</span>
                  </p>
                  <p className="text-sm font-extrabold text-[var(--text-main)]">
                    {isEn
                      ? `${silencedName} is silenced and cannot speak during Day debate!`
                      : `تم تسكيت ${silencedName} — ممنوع يتكلم طوال نقاش النهار!`}
                  </p>
                </div>
              )}

              {/* Live team balance status */}
              <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--text-muted)] tabular-nums">
                <span>
                  {isEn
                    ? `Alive: ${morningAlive.length} · Citizens: ${morningGoodAlive} · Mafia: ${morningMafiaAlive}`
                    : `الأحياء: ${morningAlive.length} (الصالحون ${morningGoodAlive} · المافيا ${morningMafiaAlive})`}
                </span>
              </div>

              {morningWinner ? (
                <div
                  className={`rounded-2xl border-2 p-4 space-y-1 animate-stamp-in ${
                    morningWinner === 'mafia'
                      ? 'border-red-500 bg-red-500/15 text-red-500'
                      : 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                  }`}
                >
                  <p className="font-display-ar text-lg font-extrabold flex items-center justify-center gap-2">
                    <Trophy className="w-5 h-5" />
                    <span>
                      {morningWinner === 'mafia'
                        ? isEn
                          ? 'Game Over — Mafia Wins!'
                          : 'انتهت اللعبة — فازت المافيا!'
                        : isEn
                          ? 'Game Over — Citizens Win!'
                          : 'انتهت اللعبة — فاز الصالحون!'}
                    </span>
                  </p>
                  <p className="text-xs font-bold text-[var(--text-main)]">
                    {morningWinner === 'mafia'
                      ? isEn
                        ? `Mafia matched or outnumbered Citizens (${morningMafiaAlive} vs ${morningGoodAlive}).`
                        : `تساوى عدد المافيا مع الصالحين أو تفوقوا عليهم (${morningMafiaAlive} مقابل ${morningGoodAlive}).`
                      : isEn
                        ? 'All Mafia members have been eliminated!'
                        : 'تم القضاء على جميع أفراد المافيا بنجاح!'}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">
                  {isEn
                    ? 'Time to debate and expose who is behind this!'
                    : 'حان وقت النقاش والشك لكشف المافيا بالتصويت.'}
                </p>
              )}
            </div>

            {morningWinner ? (
              <button
                type="button"
                onClick={() => {
                  soundFX.success(soundEnabled);
                  finalizeVictory(morningWinner, participants);
                }}
                className="btn-arcade w-full min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>
                  {isEn ? 'View Final Results & Roles' : 'عرض النتيجة النهائية وكشف الأدوار'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleProceedFromMorning}
                className="btn-arcade w-full min-h-[52px] rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                {isEn ? 'Continue to Day Discussion' : 'ابدأ نقاش النهار'}
              </button>
            )}
          </div>
        );
      })()}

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

          {/* Silenced Player Notice During Day Debate */}
          {silencedPlayerId &&
            participants.some((p) => p.alive && p.player.id === silencedPlayerId) && (
              <div className="game-surface rounded-2xl border-2 border-rose-500/45 bg-rose-500/10 p-3.5 flex items-center gap-3 text-start">
                <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0">
                  <MicOff className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-rose-500">
                    {isEn ? 'Silenced Player This Round' : 'ممنوع من الكلام هذه الجولة'}
                  </p>
                  <p className="text-sm font-extrabold text-[var(--text-main)] truncate">
                    {participants.find((p) => p.player.id === silencedPlayerId)?.player.name}{' '}
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      {isEn ? '(Votes only, no speaking)' : '(يصوّت فقط بدون كلام)'}
                    </span>
                  </p>
                </div>
              </div>
            )}

          {/* Live Roster Status */}
          <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-2.5 text-start">
            <p className="text-xs font-extrabold text-[var(--text-muted)]">
              {isEn
                ? `Alive Players (${aliveList.length})`
                : `اللاعبون الأحياء الآن (${aliveList.length})`}
            </p>
            <div className="flex flex-wrap gap-2">
              {participants.map((p) => {
                const isMutedToday = p.alive && p.player.id === silencedPlayerId;
                return (
                  <span
                    key={p.player.id}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1.5 ${
                      !p.alive
                        ? 'border-red-500/25 bg-red-500/10 text-red-500 line-through opacity-75'
                        : isMutedToday
                          ? 'border-rose-500/50 bg-rose-500/15 text-rose-500'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)]'
                    }`}
                  >
                    {isMutedToday && <MicOff className="w-3.5 h-3.5 shrink-0" />}
                    <span>{p.player.name}</span>
                  </span>
                );
              })}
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
                    ? `Tap + as alive players vote (max ${aliveList.length} votes total)`
                    : `سجّل أصوات الأحياء بالضغط على + (الحد الأقصى ${aliveList.length} أصوات بعدد اللاعبين)`}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)] tabular-nums shrink-0">
                {totalVotesCast} / {aliveList.length}
              </div>
            </div>

            <div className="space-y-2">
              {aliveList.map((p) => {
                const count = voteTallies[p.player.id] ?? 0;
                const isTop =
                  voteLeaderInfo.maxVotes > 0 && count === voteLeaderInfo.maxVotes;
                const atVoteLimit = totalVotesCast >= aliveList.length;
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
                        disabled={count <= 0}
                        onClick={() => adjustVote(p.player.id, -1)}
                        aria-label={isEn ? 'Decrease vote' : 'إنقاص صوت'}
                        className="w-9 h-9 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] flex items-center justify-center text-[var(--text-main)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span className="w-8 text-center text-base font-extrabold tabular-nums text-[var(--text-main)]">
                        {count}
                      </span>

                      <button
                        type="button"
                        disabled={atVoteLimit}
                        onClick={() => adjustVote(p.player.id, 1)}
                        aria-label={isEn ? 'Increase vote' : 'زيادة صوت'}
                        className="w-9 h-9 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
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
                  ? `Eliminate ${voteLeaderInfo.leaders[0].player.name} (${voteLeaderInfo.maxVotes} ${voteLeaderInfo.maxVotes === 1 ? 'vote' : 'votes'})`
                  : `استبعاد ${voteLeaderInfo.leaders[0].player.name} (${voteLeaderInfo.maxVotes === 1 ? 'صوت واحد' : voteLeaderInfo.maxVotes === 2 ? 'صوتان' : voteLeaderInfo.maxVotes <= 10 ? `${voteLeaderInfo.maxVotes} أصوات` : `${voteLeaderInfo.maxVotes} صوتاً`})`}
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

      {/* PHASE 7B: AUTO-JUDGE SECRET PASS-AND-PLAY CITY VOTE */}
      {phase === 'auto-vote' && (
        <MafiaAutoVoteView
          aliveList={aliveList}
          language={lang}
          soundEnabled={soundEnabled}
          vibrationEnabled={settings.vibrationEnabled}
          onEliminate={handleEliminateByVote}
          onSkipElimination={handleSkipVoteElimination}
        />
      )}

      {/* PHASE 8: DRAMATIC VOTE VERDICT STAMP + IMMEDIATE FAIR WIN DETECTION */}
      {phase === 'vote-verdict' && (() => {
        const verdictWinner = checkWinCondition(participants);
        const verdictAlive = participants.filter((p) => p.alive);
        const verdictMafiaAlive = verdictAlive.filter((p) => isMafiaTeam(p.role)).length;
        const verdictGoodAlive = verdictAlive.length - verdictMafiaAlive;

        return (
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
                      isMafiaTeam(voteEliminatedParticipant.role)
                        ? 'text-emerald-500'
                        : 'text-red-500'
                    }`}
                  >
                    {isMafiaTeam(voteEliminatedParticipant.role)
                      ? isEn
                        ? `Exposed: Was MAFIA (${roleLabels[voteEliminatedParticipant.role]})!`
                        : `كفو! كان فعلاً من المافيا (${roleLabels[voteEliminatedParticipant.role]})!`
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
                {!verdictWinner && (
                  <p className="text-xs text-[var(--text-muted)]">
                    {isEn
                      ? 'Night falls over the city again...'
                      : 'يسدل الليل ستاره على المدينة من جديد...'}
                  </p>
                )}
              </div>
            )}

            <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--text-muted)] tabular-nums">
              <span>
                {isEn
                  ? `Alive: ${verdictAlive.length} · Citizens: ${verdictGoodAlive} · Mafia: ${verdictMafiaAlive}`
                  : `الأحياء: ${verdictAlive.length} (الصالحون ${verdictGoodAlive} · المافيا ${verdictMafiaAlive})`}
              </span>
            </div>

            {verdictWinner && (
              <div
                className={`rounded-2xl border-2 p-4 space-y-1 animate-stamp-in ${
                  verdictWinner === 'mafia'
                    ? 'border-red-500 bg-red-500/15 text-red-500'
                    : 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
                }`}
              >
                <p className="font-display-ar text-lg font-extrabold flex items-center justify-center gap-2">
                  <Trophy className="w-5 h-5" />
                  <span>
                    {verdictWinner === 'mafia'
                      ? isEn
                        ? 'Game Over — Mafia Wins!'
                        : 'انتهت اللعبة — فازت المافيا!'
                      : isEn
                        ? 'Game Over — Citizens Win!'
                        : 'انتهت اللعبة — فاز الصالحون!'}
                  </span>
                </p>
                <p className="text-xs font-bold text-[var(--text-main)]">
                  {verdictWinner === 'mafia'
                    ? isEn
                      ? `Mafia matched or outnumbered Citizens (${verdictMafiaAlive} vs ${verdictGoodAlive}).`
                      : `تساوى عدد المافيا مع الصالحين أو تفوقوا عليهم (${verdictMafiaAlive} مقابل ${verdictGoodAlive}).`
                    : isEn
                      ? 'All Mafia members have been eliminated!'
                      : 'تم القضاء على جميع أفراد المافيا بنجاح!'}
                </p>
              </div>
            )}

            {verdictWinner ? (
              <button
                type="button"
                onClick={() => {
                  soundFX.success(soundEnabled);
                  finalizeVictory(verdictWinner, participants);
                }}
                className="btn-arcade w-full min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                <Trophy className="w-4 h-4" />
                <span>
                  {isEn ? 'View Final Results & Roles' : 'عرض النتيجة النهائية وكشف الأدوار'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAfterVoteVerdict}
                className="btn-arcade w-full min-h-[52px] rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                {isEn ? 'Continue to Next Night' : 'متابعة لليل التالي'}
              </button>
            )}
          </div>
        );
      })()}

      {/* PHASE 9: VICTORY REVEAL + ROLE SUMMARY + PODIUM */}
      {phase === 'results' && winningSide && (
        <MafiaResultsView
          stageTitle={stageTitle}
          winningSide={winningSide}
          participants={participants}
          livePlayers={players}
          language={lang}
          soundEnabled={soundEnabled}
          roundPointsMap={roundPointsMap}
          roleLabels={roleLabels}
          onPlayAgain={startMafiaRound}
          onEditSetup={() => setPhase('setup')}
          onExitToGames={() => {
            setPhase('setup');
            onBack();
          }}
        />
      )}
    </div>
  );
};
