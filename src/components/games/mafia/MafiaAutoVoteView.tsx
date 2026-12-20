import React, { useEffect, useMemo, useState } from 'react';
import { Check, FastForward, Vote } from 'lucide-react';
import { AppLanguage } from '../../../types/game';
import { soundFX, triggerHaptic } from '../../../utils/sound';
import { PassPhoneShield } from '../../PassPhoneShield';
import { MafiaParticipant, tallyAutoCityVotes } from './mafiaUtils';

interface MafiaAutoVoteViewProps {
  aliveList: MafiaParticipant[];
  language: AppLanguage;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onEliminate: (targetId: string) => void;
  onSkipElimination: () => void;
}

export const MafiaAutoVoteView: React.FC<MafiaAutoVoteViewProps> = ({
  aliveList,
  language,
  soundEnabled,
  vibrationEnabled,
  onEliminate,
  onSkipElimination,
}) => {
  const isEn = language === 'en';
  const [cursor, setCursor] = useState(0);
  const [shieldOpen, setShieldOpen] = useState(true);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<string | null>(null);
  const [showTally, setShowTally] = useState(false);

  useEffect(() => {
    setCursor(0);
    setShieldOpen(true);
    setVotes({});
    setPicked(null);
    setShowTally(false);
  }, [aliveList.length]);

  const currentVoter = aliveList[cursor];
  const tally = useMemo(() => tallyAutoCityVotes(votes, aliveList), [votes, aliveList]);

  const handleCastVote = (choiceId: string) => {
    if (!currentVoter || picked) return;
    soundFX.stamp(soundEnabled);
    triggerHaptic(vibrationEnabled, 22);
    setPicked(choiceId);

    const nextVotes = { ...votes, [currentVoter.player.id]: choiceId };
    window.setTimeout(() => {
      setVotes(nextVotes);
      setPicked(null);
      if (cursor + 1 < aliveList.length) {
        setCursor((c) => c + 1);
        setShieldOpen(true);
        soundFX.cardDeal(soundEnabled);
      } else {
        soundFX.drumroll(soundEnabled);
        setShowTally(true);
      }
    }, 240);
  };

  if (showTally) {
    const topLeader = tally.leaders.length === 1 ? tally.leaders[0] : null;
    const skipWon = tally.skipCount > tally.maxVotes;
    const canEliminate = Boolean(topLeader) && !skipWon;

    return (
      <div className="animate-card-deal space-y-4">
        <div className="game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4 text-start">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {isEn ? 'Secret Vote Tally' : 'نتائج التصويت السري'}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? `${aliveList.length} secret ballots counted`
                  : `تم فرز ${aliveList.length} أصوات سرية`}
              </p>
            </div>
            <Vote className="w-5 h-5 text-[var(--accent)] shrink-0" />
          </div>

          <div className="space-y-2">
            {aliveList.map((p) => {
              const count = tally.counts[p.player.id] ?? 0;
              const pct = aliveList.length > 0 ? Math.round((count / aliveList.length) * 100) : 0;
              const isLeading = tally.maxVotes > 0 && count === tally.maxVotes;
              return (
                <div key={p.player.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-extrabold ${
                        isLeading ? 'text-red-500' : 'text-[var(--text-main)]'
                      }`}
                    >
                      {p.player.name}
                    </span>
                    <span className="tabular-nums font-extrabold text-[var(--accent)]">
                      {count} {isEn ? (count === 1 ? 'vote' : 'votes') : count === 1 ? 'صوت' : 'أصوات'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--bg-subtle)] border border-[var(--border-card)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isLeading ? '#ef4444' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              );
            })}

            {tally.skipCount > 0 && (
              <div className="pt-2 border-t border-[var(--border-card)] flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                <span>{isEn ? 'Skip / Abstain votes' : 'أصوات التخطي والامتناع'}</span>
                <span className="tabular-nums">{tally.skipCount}</span>
              </div>
            )}
          </div>
        </div>

        {skipWon && (
          <div className="rounded-2xl border-2 border-amber-500/45 bg-amber-500/10 p-3 text-center text-xs font-extrabold text-amber-500">
            {isEn
              ? 'Majority voted to skip elimination today!'
              : 'الأغلبية اختارت تخطي الاستبعاد هذه الجولة!'}
          </div>
        )}

        {!skipWon && tally.leaders.length > 1 && (
          <div className="rounded-2xl border-2 border-amber-500/45 bg-amber-500/10 p-3 text-center text-xs font-extrabold text-amber-500">
            {isEn
              ? `Tie between ${tally.leaders.map((l) => l.player.name).join(' & ')} — no elimination!`
              : `تعادل في الأصوات بين: ${tally.leaders.map((l) => l.player.name).join(' و ')} — لن يُستبعد أحد.`}
          </div>
        )}

        <div className="space-y-2.5">
          {canEliminate && topLeader && (
            <button
              type="button"
              onClick={() => onEliminate(topLeader.player.id)}
              className="btn-arcade-danger w-full min-h-[52px] rounded-2xl bg-red-600 text-sm font-extrabold text-white cursor-pointer"
            >
              {isEn
                ? `Eliminate ${topLeader.player.name} (${tally.maxVotes} ${tally.maxVotes === 1 ? 'vote' : 'votes'})`
                : `استبعاد ${topLeader.player.name} (${tally.maxVotes === 1 ? 'صوت واحد' : tally.maxVotes === 2 ? 'صوتان' : tally.maxVotes <= 10 ? `${tally.maxVotes} أصوات` : `${tally.maxVotes} صوتاً`})`}
            </button>
          )}

          <button
            type="button"
            onClick={onSkipElimination}
            className="btn-arcade-soft w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
          >
            <FastForward className="w-4 h-4" />
            <span>
              {isEn ? 'Continue Without Elimination' : 'متابعة بدون استبعاد (الانتقال لليل)'}
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (!currentVoter) return null;

  if (shieldOpen) {
    return (
      <PassPhoneShield
        dealKey={`auto-vote-${cursor}-${currentVoter.player.id}`}
        player={currentVoter.player}
        language={language}
        roleLabel={
          isEn
            ? `Secret Vote · ${cursor + 1} of ${aliveList.length}`
            : `تصويت سري · ${cursor + 1} من ${aliveList.length}`
        }
        warningText={
          isEn
            ? 'Vote secretly for who you suspect is Mafia — or skip elimination.'
            : 'صوّت بسريّة على من تشك أنه من المافيا، أو اختر الامتناع.'
        }
        buttonLabel={
          isEn
            ? `I'm ${currentVoter.player.name} — Vote Now`
            : `أنا ${currentVoter.player.name} — ابدأ التصويت`
        }
        onReveal={() => {
          soundFX.cardDeal(soundEnabled);
          setShieldOpen(false);
        }}
      />
    );
  }

  return (
    <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4 text-start">
      <div className="text-center space-y-1">
        <p className="text-xs font-extrabold text-[var(--accent)]">
          {isEn ? `${currentVoter.player.name}'s Secret Vote` : `تصويت ${currentVoter.player.name} السري`}
        </p>
        <h3 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
          {isEn ? 'Who do you vote to eliminate?' : 'من تصوّت لاستبعاده؟'}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {aliveList
          .filter((p) => p.player.id !== currentVoter.player.id)
          .map((suspect) => {
            const isPicked = picked === suspect.player.id;
            return (
              <button
                key={suspect.player.id}
                type="button"
                disabled={Boolean(picked)}
                onClick={() => handleCastVote(suspect.player.id)}
                className={`btn-arcade-soft min-h-[52px] rounded-2xl border-2 px-4 text-sm font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  isPicked
                    ? 'border-red-500 bg-red-500 text-white'
                    : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-red-400'
                }`}
              >
                <span className="truncate">{suspect.player.name}</span>
                {isPicked && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}
      </div>

      <button
        type="button"
        disabled={Boolean(picked)}
        onClick={() => handleCastVote('skip')}
        className={`btn-arcade-soft w-full min-h-[46px] rounded-2xl border-2 text-xs font-extrabold cursor-pointer ${
          picked === 'skip'
            ? 'border-amber-500 bg-amber-500 text-white'
            : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
        }`}
      >
        {isEn ? 'Skip / Abstain This Round' : 'امتناع / تخطي التصويت'}
      </button>
    </div>
  );
};
