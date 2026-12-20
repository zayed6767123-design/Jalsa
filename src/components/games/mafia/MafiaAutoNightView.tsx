import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Crosshair,
  Eye,
  MicOff,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { AppLanguage } from '../../../types/game';
import { soundFX, triggerHaptic } from '../../../utils/sound';
import { MafiaRoleArt } from '../../GameIllustrations';
import { PassPhoneShield } from '../../PassPhoneShield';
import { MafiaParticipant, MafiaRole, isMafiaTeam } from './mafiaUtils';

export interface AutoNightTurnResult {
  mafiaVoteId?: string;
  silenceTargetId?: string;
  doctorSaveId?: string;
  sheikhCheckId?: string;
  sniperDecision?: string;
}

interface MafiaAutoNightViewProps {
  nightNumber: number;
  aliveList: MafiaParticipant[];
  allParticipants: MafiaParticipant[];
  turnIndex: number;
  sniperShotUsed: boolean;
  language: AppLanguage;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  roleLabels: Record<MafiaRole, string>;
  onCompleteTurn: (playerId: string, result: AutoNightTurnResult) => void;
}

export const MafiaAutoNightView: React.FC<MafiaAutoNightViewProps> = ({
  nightNumber,
  aliveList,
  allParticipants,
  turnIndex,
  sniperShotUsed,
  language,
  soundEnabled,
  vibrationEnabled,
  roleLabels,
  onCompleteTurn,
}) => {
  const isEn = language === 'en';
  const current = aliveList[turnIndex];
  const isLast = turnIndex + 1 >= aliveList.length;

  const [shieldOpen, setShieldOpen] = useState(true);
  const [primaryPick, setPrimaryPick] = useState<string | null>(null);
  const [silencePick, setSilencePick] = useState<string | null>(null);
  const [sheikhRevealedId, setSheikhRevealedId] = useState<string | null>(null);

  useEffect(() => {
    setShieldOpen(true);
    setPrimaryPick(null);
    setSilencePick(null);
    setSheikhRevealedId(null);
  }, [nightNumber, turnIndex, current?.player.id]);

  if (!current) return null;

  const role = current.role;
  const isMafia = isMafiaTeam(role);
  const isSilencer = role === 'mafia_silencer';
  const isDoctor = role === 'doctor';
  const isSheikh = role === 'sheikh';
  const isSniperActive = role === 'sniper' && !sniperShotUsed;

  const aliveMafiaTeammates = allParticipants.filter(
    (p) => p.player.id !== current.player.id && isMafiaTeam(p.role)
  );
  const aliveNonMafia = aliveList.filter((p) => !isMafiaTeam(p.role));
  const otherAlive = aliveList.filter((p) => p.player.id !== current.player.id);

  const canProceed = isSilencer
    ? Boolean(primaryPick) && Boolean(silencePick)
    : isSheikh
      ? Boolean(sheikhRevealedId)
      : Boolean(primaryPick);

  const sheikhTarget = sheikhRevealedId
    ? allParticipants.find((p) => p.player.id === sheikhRevealedId) || null
    : null;

  const handleConfirm = () => {
    if (!canProceed) return;
    soundFX.cardDeal(soundEnabled);
    triggerHaptic(vibrationEnabled, 20);
    const result: AutoNightTurnResult = {};
    if (isMafia && primaryPick) {
      result.mafiaVoteId = primaryPick;
    }
    if (isSilencer && silencePick) {
      result.silenceTargetId = silencePick;
    }
    if (isDoctor && primaryPick) {
      result.doctorSaveId = primaryPick;
    }
    if (isSheikh && sheikhRevealedId) {
      result.sheikhCheckId = sheikhRevealedId;
    }
    if (isSniperActive && primaryPick) {
      result.sniperDecision = primaryPick;
    }
    onCompleteTurn(current.player.id, result);
  };

  if (shieldOpen) {
    return (
      <PassPhoneShield
        dealKey={`auto-night-${nightNumber}-${turnIndex}-${current.player.id}`}
        player={current.player}
        language={language}
        roleLabel={
          isEn
            ? `Auto Night ${nightNumber} · ${turnIndex + 1} of ${aliveList.length}`
            : `الليلة ${nightNumber} (حكم آلي) · ${turnIndex + 1} من ${aliveList.length}`
        }
        warningText={
          isEn
            ? 'Eyes stay open! Pass the phone privately — nobody else should look at the screen.'
            : 'الكل فاتح عيونه مثل برا السالفة! خذ الجوال بالسر وتأكد أن محد يشوف الشاشة.'
        }
        buttonLabel={
          isEn
            ? `I'm ${current.player.name} — Open My Turn`
            : `أنا ${current.player.name} — افتح دوري`
        }
        onReveal={() => {
          soundFX.flip(soundEnabled);
          triggerHaptic(vibrationEnabled, 16);
          setShieldOpen(false);
        }}
      />
    );
  }

  return (
    <div className="animate-card-deal space-y-4">
      {/* Player Role Header */}
      <div
        className={`game-surface rounded-3xl border-2 p-4 flex items-center gap-3 text-start ${
          isMafia
            ? 'border-red-500/50 bg-red-950/90 text-white'
            : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)]'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            isMafia ? 'bg-black/25' : 'bg-[var(--accent-soft)]'
          }`}
        >
          <MafiaRoleArt role={role} className="w-9 h-9" />
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <p
            className={`text-[11px] font-extrabold ${
              isMafia ? 'text-red-300' : 'text-[var(--accent)]'
            }`}
          >
            {isEn
              ? `Night ${nightNumber} · ${current.player.name}`
              : `الليلة ${nightNumber} · ${current.player.name}`}
          </p>
          <h3 className="font-display-ar text-lg font-extrabold truncate">
            {roleLabels[role]}
          </h3>
        </div>
        <Moon className={`w-5 h-5 shrink-0 ${isMafia ? 'text-red-300' : 'text-indigo-400'}`} />
      </div>

      {/* MAFIA TEAMMATES (PRIVATE) */}
      {isMafia && aliveMafiaTeammates.length > 0 && (
        <div className="rounded-2xl border-2 border-red-500/35 bg-red-500/10 p-3.5 text-start space-y-2">
          <p className="text-xs font-extrabold text-red-500 flex items-center gap-1.5">
            <Users className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Your Mafia Team:' : 'فريق المافيا معك:'}</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {aliveMafiaTeammates.map((tm) => (
              <span
                key={tm.player.id}
                className={`rounded-xl border px-2.5 py-1 text-xs font-extrabold ${
                  tm.alive
                    ? 'border-red-500/40 bg-red-500/15 text-red-500'
                    : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)] line-through opacity-60'
                }`}
              >
                {tm.player.name} · {roleLabels[tm.role]}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ACTION 1: MAFIA KILL VOTE */}
      {isMafia && (
        <div className="game-surface rounded-3xl border-2 border-red-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
          <div className="space-y-0.5">
            <h4 className="text-sm font-extrabold text-[var(--text-main)]">
              {isSilencer
                ? isEn
                  ? '1. Choose a Victim to Eliminate'
                  : '1. اختر ضحية المافيا هذه الليلة'
                : isEn
                  ? 'Vote Who to Eliminate Tonight'
                  : 'اختر من تريد قتله هذه الليلة'}
            </h4>
            <p className="text-[11px] text-[var(--text-muted)]">
              {isEn
                ? 'If Mafia members split votes, the Mafia Mayor breaks the tie.'
                : 'لو اختلفت أصوات المافيا، صوت عمدة المافيا يرجّح القرار.'}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {aliveNonMafia.map((p) => {
              const selected = primaryPick === p.player.id;
              return (
                <button
                  key={p.player.id}
                  type="button"
                  onClick={() => {
                    soundFX.tap(soundEnabled);
                    setPrimaryPick(p.player.id);
                  }}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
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
      )}

      {/* ACTION 2: SILENCER PICK */}
      {isSilencer && (
        <div className="game-surface rounded-3xl border-2 border-rose-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
          <div className="flex items-center gap-2">
            <MicOff className="w-4 h-4 text-rose-500 shrink-0" />
            <h4 className="text-sm font-extrabold text-[var(--text-main)]">
              {isEn ? '2. Silence 1 Player Tomorrow' : '2. اختر لاعباً لتسكيته غداً'}
            </h4>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isEn
              ? 'They cannot talk during Day debate (voting is still allowed).'
              : 'المُسكَت ما يتكلم بنقاش النهار، لكن يشارك بالتصويت.'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {aliveNonMafia.map((p) => {
              const selected = silencePick === p.player.id;
              return (
                <button
                  key={p.player.id}
                  type="button"
                  onClick={() => {
                    soundFX.tap(soundEnabled);
                    setSilencePick(p.player.id);
                  }}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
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

      {/* DOCTOR ACTION */}
      {isDoctor && (
        <div className="game-surface rounded-3xl border-2 border-emerald-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <h4 className="text-sm font-extrabold text-[var(--text-main)]">
              {isEn ? 'Protect One Player Tonight' : 'اختر شخصاً لحمايته هذه الليلة'}
            </h4>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isEn
              ? 'You may protect yourself. Matching the Mafia target saves them!'
              : 'تقدر تحمي نفسك أيضاً. لو طابق اختيارك ضحية المافيا ينجو!'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {aliveList.map((p) => {
              const selected = primaryPick === p.player.id;
              return (
                <button
                  key={p.player.id}
                  type="button"
                  onClick={() => {
                    soundFX.tap(soundEnabled);
                    setPrimaryPick(p.player.id);
                  }}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
                    selected
                      ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                      : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-emerald-400'
                  }`}
                >
                  {p.player.name}
                  {p.player.id === current.player.id
                    ? isEn
                      ? ' (You)'
                      : ' (أنت)'
                    : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SHEIKH ACTION (Instant Private Reveal, Locked to 1 Check) */}
      {isSheikh && (
        <div className="game-surface rounded-3xl border-2 border-[var(--accent)]/40 bg-[var(--bg-card)] p-4 space-y-3 text-start">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <h4 className="text-sm font-extrabold text-[var(--text-main)]">
              {isEn ? 'Investigate 1 Suspect' : 'اكشف هوية لاعب واحد هذه الليلة'}
            </h4>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isEn
              ? 'Tap one player to reveal instantly if they are Mafia or Innocent.'
              : 'اضغط على شخص واحد لتعرف فوراً وبسرّية هل هو مافيا أم بريء.'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {otherAlive.map((p) => {
              const selected = sheikhRevealedId === p.player.id;
              return (
                <button
                  key={p.player.id}
                  type="button"
                  disabled={Boolean(sheikhRevealedId) && !selected}
                  onClick={() => {
                    if (sheikhRevealedId) return;
                    soundFX.reveal(soundEnabled);
                    triggerHaptic(vibrationEnabled, 20);
                    setSheikhRevealedId(p.player.id);
                  }}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate disabled:opacity-40 disabled:cursor-not-allowed ${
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

          {sheikhTarget && (
            <div
              className={`rounded-2xl border-2 p-4 text-center space-y-1 animate-stamp-in ${
                isMafiaTeam(sheikhTarget.role)
                  ? 'border-red-500 bg-red-500/15 text-red-500'
                  : 'border-emerald-500 bg-emerald-500/15 text-emerald-500'
              }`}
            >
              <p className="text-xs font-bold text-[var(--text-main)]">
                {sheikhTarget.player.name}
              </p>
              <p className="font-display-ar text-xl font-extrabold">
                {isMafiaTeam(sheikhTarget.role)
                  ? isEn
                    ? 'MAFIA!'
                    : 'من المافيا!'
                  : isEn
                    ? 'INNOCENT / GOOD!'
                    : 'بريء من الصالحين!'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* SNIPER ACTION (1 Shot Only) */}
      {isSniperActive && (
        <div className="game-surface rounded-3xl border-2 border-sky-500/35 bg-[var(--bg-card)] p-4 space-y-3 text-start">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-sky-500 shrink-0" />
            <h4 className="text-sm font-extrabold text-[var(--text-main)]">
              {isEn ? '1 Bullet Only · Use or Save It' : 'معك طلقة واحدة فقط طوال اللعبة'}
            </h4>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isEn
              ? 'Save your bullet for a later night, or shoot one player right now.'
              : 'احفظ طلقتك لليلة قادمة، أو أطلق على شخص تشك أنه من المافيا.'}
          </p>

          <button
            type="button"
            onClick={() => {
              soundFX.tap(soundEnabled);
              setPrimaryPick('skip');
            }}
            className={`w-full min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between gap-2 ${
              primaryPick === 'skip'
                ? 'border-sky-500 bg-sky-500 text-white shadow-sm'
                : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-sky-400'
            }`}
          >
            <span>
              {isEn
                ? 'Save Bullet (Do Not Shoot Tonight)'
                : 'حفظ الطلقة (لا تطلق هذه الليلة)'}
            </span>
            {primaryPick === 'skip' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          </button>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {otherAlive.map((p) => {
              const selected = primaryPick === p.player.id;
              return (
                <button
                  key={p.player.id}
                  type="button"
                  onClick={() => {
                    soundFX.tap(soundEnabled);
                    setPrimaryPick(p.player.id);
                  }}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1.5 truncate ${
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
        </div>
      )}

      {/* CITIZEN OR SPENT SNIPER (Identical Tap Rhythm So Nobody Infers Roles) */}
      {(role === 'citizen' || (role === 'sniper' && sniperShotUsed)) && (
        <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 space-y-3 text-start">
          <h4 className="text-sm font-extrabold text-[var(--text-main)]">
            {role === 'sniper'
              ? isEn
                ? 'Shot Already Used · Log Your Suspicion'
                : 'استنفدت طلقتك · سجّل من تشك فيه'
              : isEn
                ? 'Who Do You Suspect? (Private Note)'
                : 'من تشك إنه من المافيا؟ (لإخفاء دورك)'}
          </h4>
          <p className="text-[11px] text-[var(--text-muted)]">
            {isEn
              ? 'Tap anyone to keep every player’s turn looking the same — no role leaks!'
              : 'اختر أي اسم حتى تكون خطوات الجميع متشابهة وما ينكشف دورك لباقي اللاعبين.'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {otherAlive.map((p) => {
              const selected = primaryPick === p.player.id;
              return (
                <button
                  key={p.player.id}
                  type="button"
                  onClick={() => {
                    soundFX.tap(soundEnabled);
                    setPrimaryPick(p.player.id);
                  }}
                  className={`min-h-[46px] rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all cursor-pointer truncate ${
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
        </div>
      )}

      <button
        type="button"
        disabled={!canProceed}
        onClick={handleConfirm}
        className="btn-arcade w-full min-h-[54px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] text-sm font-extrabold text-[var(--accent-fg)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
      >
        {isLast ? <Sun className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
        <span>
          {isLast
            ? isEn
              ? 'Finish Night · Announce Morning'
              : 'إنهاء الليل وإعلان الصباح'
            : isEn
              ? 'Hide & Pass to Next Player'
              : 'إخفاء وتمرير للاعب التالي'}
        </span>
      </button>
    </div>
  );
};
