import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FastForward,
  Fingerprint,
  HelpCircle,
  Lock,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Unlock,
  Vote,
} from 'lucide-react';
import { BARA_ALSALFA_CATEGORIES } from '../../data/gameData';
import { AppLanguage, AppSettings, LocalizedText, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { speakText, stopSpeech } from '../../utils/speech';
import { pickUnusedItem } from '../../utils/usedWords';
import { CategoryArtwork, CategoryIconBadge } from '../CategoryArtwork';
import { GameHudBar } from '../GameHudBar';
import { GameResultsPodium } from '../GameResultsPodium';
import { GameStepPlayers } from '../GameStepPlayers';
import { PassPhoneShield } from '../PassPhoneShield';
import { RoundEditBar } from '../RoundEditBar';
import { SpeakButton } from '../SpeakButton';

interface BaraAlSalfaGameProps {
  players: Player[];
  settings: AppSettings;
  isVisible?: boolean;
  onActiveSessionChange?: (active: boolean) => void;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onRenamePlayer?: (id: string, newName: string) => boolean;
  onAwardPoint: (playerId: string, amount: number) => void;
  onBack: () => void;
}

type Stage =
  | 'CATEGORY'
  | 'PLAYERS'
  | 'REVEAL_SHIELD'
  | 'REVEAL_CARD'
  | 'QUESTIONS'
  | 'QUESTIONS_DONE'
  | 'VOTE_SHIELD'
  | 'VOTE_PICK'
  | 'VOTE_REVEAL'
  | 'IMPOSTOR_REVEAL'
  | 'IMPOSTOR_GUESS'
  | 'RESULTS';

interface VoteEntry {
  voterId: string;
  targetId: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const BaraAlSalfaGame: React.FC<BaraAlSalfaGameProps> = ({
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

  const [stage, setStage] = useState<Stage>('CATEGORY');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    BARA_ALSALFA_CATEGORIES[0].id
  );
  const [secretWord, setSecretWord] = useState<LocalizedText>(BARA_ALSALFA_CATEGORIES[0].words[0]);
  const [impostorId, setImpostorId] = useState('');
  const [playerCursor, setPlayerCursor] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [questionRoundSeed, setQuestionRoundSeed] = useState(0);
  const [freeAskMode, setFreeAskMode] = useState(false);

  const [votes, setVotes] = useState<Record<string, string>>({});
  const [voteEntries, setVoteEntries] = useState<VoteEntry[]>([]);
  const [stampedSuspectId, setStampedSuspectId] = useState<string | null>(null);
  const [revealedVoteCount, setRevealedVoteCount] = useState(0);

  const [guessOptions, setGuessOptions] = useState<LocalizedText[]>([]);
  const [impostorGuess, setImpostorGuess] = useState<LocalizedText | null>(null);
  const [roundPoints, setRoundPoints] = useState<Record<string, number>>({});
  const [roundReasons, setRoundReasons] = useState<Record<string, string>>({});
  const [isPeeking, setIsPeeking] = useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = useState(false);

  const selectedCategory =
    BARA_ALSALFA_CATEGORIES.find((c) => c.id === selectedCategoryId) || BARA_ALSALFA_CATEGORIES[0];

  useEffect(() => {
    onActiveSessionChange?.(stage !== 'CATEGORY' && stage !== 'RESULTS');
  }, [stage, onActiveSessionChange]);

  useEffect(() => {
    if (!isVisible) {
      stopSpeech();
      if (stage === 'RESULTS') {
        setStage('CATEGORY');
      }
    }
  }, [isVisible, stage]);

  const questionPairs = useMemo(() => {
    if (players.length < 2) return [];
    const shuffled = shuffleArray(players);
    return shuffled.map((asker, idx) => ({
      asker,
      target: shuffled[(idx + 1) % shuffled.length],
    }));
  }, [players, secretWord.ar, questionRoundSeed]);

  const startRound = () => {
    if (players.length < 3) {
      setStage('PLAYERS');
      return;
    }
    const words = selectedCategory.words;
    const chosenWord = pickUnusedItem(words, `bara:${selectedCategory.id}`, (w) => w.ar);
    const chosenImpostor = players[Math.floor(Math.random() * players.length)];

    const decoys = shuffleArray(words.filter((w) => w.ar !== chosenWord.ar)).slice(0, 7);
    const options = shuffleArray([chosenWord, ...decoys]);

    setSecretWord(chosenWord);
    setImpostorId(chosenImpostor.id);
    setGuessOptions(options);
    setPlayerCursor(0);
    setQuestionIndex(0);
    setQuestionRoundSeed((s) => s + 1);
    setFreeAskMode(false);
    setVotes({});
    setVoteEntries([]);
    setStampedSuspectId(null);
    setRevealedVoteCount(0);
    setImpostorGuess(null);
    setRoundPoints({});
    setRoundReasons({});
    setIsPeeking(false);
    setIsPinnedOpen(false);
    soundFX.cardDeal(settings.soundEnabled);
    setStage('REVEAL_SHIELD');
  };

  const currentPlayer = players[playerCursor] || players[0];
  const impostorPlayer = players.find((p) => p.id === impostorId);

  const voteSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    Object.values(votes).forEach((targetId) => {
      counts[targetId] = (counts[targetId] || 0) + 1;
    });
    let maxVotes = 0;
    let topSuspectIds: string[] = [];
    Object.entries(counts).forEach(([id, count]) => {
      if (count > maxVotes) {
        maxVotes = count;
        topSuspectIds = [id];
      } else if (count === maxVotes) {
        topSuspectIds.push(id);
      }
    });
    return { counts, maxVotes, topSuspectIds };
  }, [votes]);

  // Dramatic sequential vote reveal effect
  useEffect(() => {
    if (stage !== 'VOTE_REVEAL') return;
    if (revealedVoteCount >= voteEntries.length) {
      if (voteEntries.length > 0) {
        soundFX.drumroll(settings.soundEnabled);
        triggerHaptic(settings.vibrationEnabled, [30, 35, 50]);
      }
      return;
    }

    const timer = window.setTimeout(() => {
      soundFX.stamp(settings.soundEnabled);
      triggerHaptic(settings.vibrationEnabled, 18);
      setRevealedVoteCount((c) => c + 1);
    }, 820);

    return () => window.clearTimeout(timer);
  }, [stage, revealedVoteCount, voteEntries.length, settings.soundEnabled, settings.vibrationEnabled]);

  const liveRevealedCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    voteEntries.slice(0, revealedVoteCount).forEach((entry) => {
      counts[entry.targetId] = (counts[entry.targetId] || 0) + 1;
    });
    return counts;
  }, [voteEntries, revealedVoteCount]);

  const beginVotingPhase = () => {
    soundFX.cardDeal(settings.soundEnabled);
    setVotes({});
    setVoteEntries([]);
    setStampedSuspectId(null);
    setRevealedVoteCount(0);
    setPlayerCursor(0);
    setStage('VOTE_SHIELD');
  };

  const handleVoteForPlayer = (suspectId: string) => {
    if (stampedSuspectId || !currentPlayer || votes[currentPlayer.id]) return;
    soundFX.stamp(settings.soundEnabled);
    triggerHaptic(settings.vibrationEnabled, 24);
    setStampedSuspectId(suspectId);

    const nextVotes = { ...votes, [currentPlayer.id]: suspectId };
    const nextEntries = [
      ...voteEntries.filter((entry) => entry.voterId !== currentPlayer.id),
      { voterId: currentPlayer.id, targetId: suspectId },
    ].slice(0, players.length);

    window.setTimeout(() => {
      setVotes(nextVotes);
      setVoteEntries(nextEntries);
      setStampedSuspectId(null);

      if (playerCursor + 1 < players.length) {
        soundFX.cardDeal(settings.soundEnabled);
        setPlayerCursor(playerCursor + 1);
        setStage('VOTE_SHIELD');
      } else {
        setRevealedVoteCount(0);
        setStage('VOTE_REVEAL');
      }
    }, 260);
  };

  const handleImpostorGuess = (choice: LocalizedText) => {
    const isCorrect = choice.ar === secretWord.ar;
    if (isCorrect) {
      soundFX.success(settings.soundEnabled);
      triggerHaptic(settings.vibrationEnabled, [30, 40, 30]);
    } else {
      soundFX.buzzer(settings.soundEnabled);
    }
    setImpostorGuess(choice);

    const gained: Record<string, number> = {};
    const reasons: Record<string, string> = {};

    const crewPlayers = players.filter((p) => p.id !== impostorId);
    const correctCrewVoters = crewPlayers.filter((p) => votes[p.id] === impostorId);
    const unanimousCrew =
      crewPlayers.length > 0 && correctCrewVoters.length === crewPlayers.length;

    crewPlayers.forEach((p) => {
      if (votes[p.id] === impostorId) {
        if (unanimousCrew) {
          gained[p.id] = 15;
          reasons[p.id] = isEn
            ? 'Correct vote (+10) · Unanimous catch (+5)'
            : 'صوّت صح (+10) · كشف جماعي (+5)';
        } else {
          gained[p.id] = 10;
          reasons[p.id] = isEn
            ? 'Voted for the impostor (+10)'
            : 'صوّت صح على اللي برا السالفة (+10)';
        }
      } else {
        gained[p.id] = 0;
        reasons[p.id] = isEn ? 'Wrong vote (0)' : 'تصويت خاطئ (0)';
      }
    });

    const impostorInTop = voteSummary.topSuspectIds.includes(impostorId);
    const impostorCaughtSole =
      voteSummary.topSuspectIds.length === 1 && voteSummary.topSuspectIds[0] === impostorId;
    const impostorTiedAtTop = impostorInTop && voteSummary.topSuspectIds.length > 1;

    let impostorPts = 0;
    const impostorReasonParts: string[] = [];

    if (!impostorInTop) {
      impostorPts += 20;
      impostorReasonParts.push(isEn ? 'Escaped vote (+20)' : 'نجا من التصويت (+20)');
    } else if (impostorTiedAtTop) {
      impostorPts += 10;
      impostorReasonParts.push(isEn ? 'Vote tie (+10)' : 'تعادل بالأصوات (+10)');
    } else if (impostorCaughtSole) {
      impostorReasonParts.push(isEn ? 'Caught by vote (0)' : 'انكشف بالتصويت (0)');
    }

    if (isCorrect) {
      impostorPts += 15;
      impostorReasonParts.push(isEn ? 'Guessed the topic (+15)' : 'خَمّن السالفة صح (+15)');
    } else {
      impostorReasonParts.push(isEn ? 'Wrong topic guess' : 'تخمين السالفة خطأ');
    }

    gained[impostorId] = impostorPts;
    reasons[impostorId] = impostorReasonParts.join(' · ');

    Object.entries(gained).forEach(([playerId, pts]) => {
      if (pts > 0) onAwardPoint(playerId, pts);
    });

    setRoundPoints(gained);
    setRoundReasons(reasons);
    setStage('RESULTS');
  };

  const isImpostor = currentPlayer?.id === impostorId;
  const wordDisplay = secretWord[lang];
  const revealSpeechText = isImpostor
    ? isEn
      ? 'You are out of the loop!'
      : 'أنت برا السالفة!'
    : isEn
      ? `You are in the loop! The topic is: ${wordDisplay}`
      : `أنت داخل السالفة، الموضوع هو: ${wordDisplay}`;

  const isCardFlipped = isPeeking || isPinnedOpen;

  useEffect(() => {
    if (stage === 'REVEAL_CARD' && settings.autoSpeak && currentPlayer) {
      setIsPinnedOpen(true);
      speakText(revealSpeechText, undefined, { language: lang });
    }
    return () => {
      stopSpeech();
    };
  }, [stage, currentPlayer?.id, settings.autoSpeak, revealSpeechText, lang]);

  const startPeek = () => {
    if (!isPinnedOpen && !isPeeking) {
      soundFX.flip(settings.soundEnabled);
      triggerHaptic(settings.vibrationEnabled, 14);
    }
    setIsPeeking(true);
  };

  const stopPeek = () => {
    setIsPeeking(false);
  };

  const getHudState = (): { step: number; label: string } => {
    switch (stage) {
      case 'CATEGORY':
        return { step: 1, label: isEn ? 'Choose Topic' : 'اختيار السالفة' };
      case 'PLAYERS':
        return { step: 2, label: isEn ? 'Players Setup' : 'تجهيز اللاعبين' };
      case 'REVEAL_SHIELD':
      case 'REVEAL_CARD':
        return {
          step: 3,
          label: isEn
            ? `Role Cards · ${playerCursor + 1}/${players.length}`
            : `توزيع البطاقات · ${playerCursor + 1}/${players.length}`,
        };
      case 'QUESTIONS':
        return {
          step: 4,
          label: isEn
            ? `Questions · ${questionIndex + 1}/${questionPairs.length}`
            : `الأسئلة · ${questionIndex + 1}/${questionPairs.length}`,
        };
      case 'QUESTIONS_DONE':
        return {
          step: 4,
          label: isEn ? 'Questions Complete' : 'انتهت الأسئلة',
        };
      case 'VOTE_SHIELD':
      case 'VOTE_PICK':
        return {
          step: 5,
          label: isEn
            ? `Secret Vote · ${playerCursor + 1}/${players.length}`
            : `التصويت · ${playerCursor + 1}/${players.length}`,
        };
      case 'VOTE_REVEAL':
      case 'IMPOSTOR_REVEAL':
      case 'IMPOSTOR_GUESS':
        return {
          step: 6,
          label: isEn ? 'The Reveal' : 'كشف السالفة',
        };
      default:
        return {
          step: 6,
          label: isEn ? 'Final Results' : 'النتائج',
        };
    }
  };

  const hud = getHudState();
  const latestRevealedVote =
    revealedVoteCount > 0 ? voteEntries[revealedVoteCount - 1] : null;
  const latestVoter = players.find((p) => p.id === latestRevealedVote?.voterId);
  const latestTarget = players.find((p) => p.id === latestRevealedVote?.targetId);
  const allVotesRevealed = revealedVoteCount >= voteEntries.length;

  return (
    <div className="space-y-4">
      <GameHudBar
        title={isEn ? 'Out of the Loop' : 'برا السالفة'}
        phaseLabel={hud.label}
        currentStep={hud.step}
        totalSteps={6}
        categoryId={stage !== 'CATEGORY' ? selectedCategory.id : undefined}
        players={players}
        language={lang}
        onBack={() => {
          stopSpeech();
          if (stage === 'RESULTS') {
            setStage('CATEGORY');
          }
          onBack();
        }}
      />

      {stage !== 'CATEGORY' && stage !== 'PLAYERS' && stage !== 'RESULTS' && (
        <RoundEditBar
          language={lang}
          soundEnabled={settings.soundEnabled}
          resetKey={stage}
          onEditPlayers={() => {
            stopSpeech();
            setIsPeeking(false);
            setIsPinnedOpen(false);
            setStage('PLAYERS');
          }}
          onChangeCategory={() => {
            stopSpeech();
            setIsPeeking(false);
            setIsPinnedOpen(false);
            setStage('CATEGORY');
          }}
        />
      )}

      {stage === 'CATEGORY' && (
        <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4">
          <p className="text-xs font-extrabold text-[var(--accent)] mb-1 text-start">
            {isEn ? 'Step 1' : 'الخطوة 1'}
          </p>
          <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)] mb-3 text-start">
            {isEn ? 'Choose a Category' : 'اختر السالفة (التصنيف)'}
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            {BARA_ALSALFA_CATEGORIES.map((cat) => {
              const isSelected = cat.id === selectedCategoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setSelectedCategoryId(cat.id);
                    setStage('PLAYERS');
                  }}
                  className={`btn-arcade-soft min-h-[104px] rounded-2xl border-2 p-3.5 text-start cursor-pointer flex flex-col justify-between gap-2.5 ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-card)] bg-[var(--bg-subtle)] hover:border-[var(--accent)]'
                  }`}
                >
                  <div className="w-full flex items-start justify-between gap-2">
                    <CategoryIconBadge categoryId={cat.id} size="md" />
                    <span className="text-[11px] font-bold text-[var(--text-muted)] tabular-nums pt-0.5">
                      {isEn ? `${cat.words.length} topics` : `${cat.words.length} موضوع`}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="block text-sm font-extrabold text-[var(--text-main)] leading-snug">
                      {cat.name[lang]}
                    </span>
                    {isSelected && (
                      <span className="block text-[10px] font-extrabold text-[var(--accent)]">
                        {isEn ? 'Current' : 'الفئة الحالية'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {stage === 'PLAYERS' && (
        <div className="animate-card-deal">
          <GameStepPlayers
            players={players}
            minPlayers={3}
            categoryLabel={selectedCategory.name[lang]}
            categoryId={selectedCategory.id}
            soundEnabled={settings.soundEnabled}
            language={lang}
            onAddPlayer={onAddPlayer}
            onRemovePlayer={onRemovePlayer}
            onRenamePlayer={onRenamePlayer}
            onBackToCategories={() => setStage('CATEGORY')}
            onStartGame={startRound}
          />
        </div>
      )}

      {stage === 'REVEAL_SHIELD' && currentPlayer && (
        <PassPhoneShield
          dealKey={`reveal-shield-${playerCursor}`}
          categoryId={selectedCategory.id}
          player={currentPlayer}
          language={lang}
          roleLabel={
            isEn
              ? `Role Reveal · ${playerCursor + 1} of ${players.length}`
              : `توزيع الأدوار · ${playerCursor + 1} من ${players.length}`
          }
          warningText={
            isEn
              ? 'Make sure nobody else can see your screen! Tap below to open your secret 3D card.'
              : 'تأكد أن محد يشوف الشاشة غيرك! اضغط الزر للوصول إلى بطاقتك السرية.'
          }
          buttonLabel={
            isEn ? `I'm ${currentPlayer.name} — Open Card` : `أنا ${currentPlayer.name} — جهّز بطاقتي`
          }
          onReveal={() => {
            soundFX.cardDeal(settings.soundEnabled);
            triggerHaptic(settings.vibrationEnabled, 20);
            setIsPeeking(false);
            setIsPinnedOpen(false);
            setStage('REVEAL_CARD');
          }}
        />
      )}

      {stage === 'REVEAL_CARD' && currentPlayer && (
        <div
          key={`reveal-card-${playerCursor}`}
          className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 text-center space-y-4"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-2">
              <CategoryIconBadge categoryId={selectedCategory.id} size="sm" />
              <span>
                {selectedCategory.name[lang]} · {currentPlayer.name}
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                soundFX.flip(settings.soundEnabled);
                setIsPinnedOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
            >
              {isPinnedOpen ? <Unlock className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Lock className="w-3.5 h-3.5" />}
              <span>
                {isPinnedOpen
                  ? isEn
                    ? 'Hide Again'
                    : 'إخفاء البطاقة'
                  : isEn
                    ? 'Keep Open'
                    : 'تثبيت مفتوحة'}
              </span>
            </button>
          </div>

          {/* Interactive 3D Flip Card (Hold-to-Peek) */}
          <div
            className="perspective-1000 w-full select-none touch-none"
            onPointerDown={startPeek}
            onPointerUp={stopPeek}
            onPointerLeave={stopPeek}
            onPointerCancel={stopPeek}
          >
            <div
              className={`preserve-3d relative w-full min-h-[255px] cursor-pointer ${
                isCardFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Card Back (Mystery Face-Down) */}
              <div className="backface-hidden absolute inset-0 rounded-3xl border-2 border-[var(--accent)]/40 bg-[var(--accent)] p-6 text-[var(--accent-fg)] flex flex-col items-center justify-center gap-3 shadow-lg overflow-hidden">
                <svg
                  className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="jalsaCardGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path
                        d="M12 2L22 12L12 22L2 12Z"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#jalsaCardGrid)" />
                </svg>

                <div className="relative w-16 h-16 rounded-2xl bg-black/20 border-2 border-white/30 flex items-center justify-center">
                  <Fingerprint className="w-9 h-9" />
                </div>
                <div className="relative space-y-1">
                  <h3 className="font-display-ar text-xl font-extrabold">
                    {isEn ? 'Hold Card to Peek' : 'اضغط مطوّلاً لكشف البطاقة'}
                  </h3>
                  <p className="text-xs opacity-90 max-w-xs mx-auto">
                    {isEn
                      ? 'Release your finger to flip it back closed'
                      : 'اترك إصبعك لترجع تنقلب وتتخبى تلقائياً'}
                  </p>
                </div>
              </div>

              {/* Card Front (Revealed Secret Role) */}
              <div
                className={`backface-hidden rotate-y-180 absolute inset-0 rounded-3xl border-2 p-5 flex flex-col items-center justify-center gap-3 ${
                  isImpostor
                    ? 'bg-[var(--secondary-soft)] border-[var(--secondary)]/50'
                    : 'bg-[var(--accent-soft)] border-[var(--accent)]/40'
                }`}
              >
                {isImpostor ? (
                  <>
                    <div className="w-12 h-12 rounded-2xl bg-[var(--secondary)] text-white flex items-center justify-center shadow-sm">
                      <EyeOff className="w-6 h-6" />
                    </div>
                    <h3 className="font-display-ar text-2xl font-extrabold text-[var(--secondary)]">
                      {isEn ? 'You are Out of the Loop!' : 'أنت برا السالفة!'}
                    </h3>
                    <p className="text-xs font-medium text-[var(--text-main)] leading-relaxed max-w-xs">
                      {isEn
                        ? 'Listen carefully to everyone else and blend in without getting caught.'
                        : 'ما تعرف الموضوع السري. افهم السالفة من كلام الباقين ولا تنكشف!'}
                    </p>
                    <div onPointerDown={(e) => e.stopPropagation()}>
                      <SpeakButton
                        text={isEn ? 'You are out of the loop!' : 'أنت برا السالفة!'}
                        label={isEn ? 'Hear Role' : 'اسمع دورك'}
                        language={lang}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center shadow-sm">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-bold text-[var(--accent)]">
                      {isEn ? 'You are In — Secret Word:' : 'أنت داخل السالفة — الموضوع:'}
                    </p>
                    <h3 className="font-display-ar text-3xl font-extrabold text-[var(--text-main)]">
                      {wordDisplay}
                    </h3>
                    <div onPointerDown={(e) => e.stopPropagation()}>
                      <SpeakButton
                        text={
                          isEn
                            ? `The secret word is: ${wordDisplay}`
                            : `السالفة هي: ${wordDisplay}`
                        }
                        label={isEn ? 'Hear Word' : 'اسمع السالفة'}
                        language={lang}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setIsPeeking(false);
              setIsPinnedOpen(false);
              soundFX.cardDeal(settings.soundEnabled);
              if (playerCursor + 1 < players.length) {
                setPlayerCursor(playerCursor + 1);
                setStage('REVEAL_SHIELD');
              } else {
                setQuestionIndex(0);
                setFreeAskMode(false);
                setStage('QUESTIONS');
              }
            }}
            className="btn-arcade w-full min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--text-main)] px-6 text-sm font-extrabold text-[var(--bg-card)] cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>
              {playerCursor + 1 < players.length
                ? isEn
                  ? 'Done — Pass to Next Player'
                  : 'فهمت — مرّر الجوال للتالي'
                : isEn
                  ? 'Everyone Ready — Start Questions!'
                  : 'الكل عرف دوره — ابدأ الأسئلة!'}
            </span>
          </button>
        </div>
      )}

      {stage === 'QUESTIONS' && (
        <div
          key={`q-${questionRoundSeed}-${questionIndex}`}
          className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center p-2">
            <CategoryArtwork categoryId={selectedCategory.id} className="w-full h-full" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[var(--accent)] mb-1 tabular-nums">
              {isEn
                ? `Question ${questionIndex + 1} of ${questionPairs.length}`
                : `سؤال ${questionIndex + 1} من ${questionPairs.length}`}
            </p>
            <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
              {questionPairs[questionIndex]?.asker.name}{' '}
              {isEn ? 'asks' : 'يسأل'}{' '}
              {questionPairs[questionIndex]?.target.name}
            </h3>
            <SpeakButton
              text={`${questionPairs[questionIndex]?.asker.name} ${
                isEn ? 'asks' : 'يسأل'
              } ${questionPairs[questionIndex]?.target.name}`}
              label={isEn ? 'Hear Turn' : 'اسمع الدور'}
              language={lang}
            />
            <p className="text-xs text-[var(--text-muted)] pt-1 leading-relaxed">
              {isEn
                ? `Ask something clever about "${selectedCategory.name.en}" to expose who is bluffing!`
                : `اسأل سؤالاً ذكياً عن «${selectedCategory.name.ar}» يوضح هل هو فاهم السالفة ولا يموه!`}
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            {questionIndex + 1 < questionPairs.length ? (
              <button
                type="button"
                onClick={() => {
                  soundFX.cardDeal(settings.soundEnabled);
                  setQuestionIndex((q) => q + 1);
                }}
                className="btn-arcade w-full min-h-[52px] rounded-2xl bg-[var(--accent)] px-6 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                {isEn ? 'Next Question' : 'السؤال التالي'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  setFreeAskMode(false);
                  setStage('QUESTIONS_DONE');
                }}
                className="btn-arcade w-full min-h-[52px] rounded-2xl bg-[var(--accent)] px-6 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
              >
                {isEn ? 'Finish Questions' : 'إنهاء الأسئلة'}
              </button>
            )}

            <button
              type="button"
              onClick={beginVotingPhase}
              className="btn-arcade-soft w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-6 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--secondary)] cursor-pointer"
            >
              <Vote className="w-4 h-4 text-[var(--secondary)]" />
              <span>{isEn ? 'Jump to Voting' : 'بدء التصويت مباشرة'}</span>
            </button>
          </div>
        </div>
      )}

      {stage === 'QUESTIONS_DONE' && (
        <div
          key={freeAskMode ? 'free-ask' : 'q-done'}
          className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--secondary-soft)] border border-[var(--secondary)]/30 flex items-center justify-center">
            {freeAskMode ? (
              <MessageCircle className="w-7 h-7 text-[var(--secondary)]" />
            ) : (
              <CheckCircle2 className="w-7 h-7 text-[var(--secondary)]" />
            )}
          </div>

          {!freeAskMode ? (
            <>
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold text-[var(--secondary)] tabular-nums">
                  {isEn
                    ? `${questionPairs.length} / ${questionPairs.length} Questions Done`
                    : `خلصت الأسئلة (${questionPairs.length} من ${questionPairs.length})`}
                </p>
                <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
                  {isEn ? 'All Questions Finished!' : 'انتهت جولة الأسئلة!'}
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  {isEn
                    ? 'Ready to expose the impostor, or want to keep grilling each other first?'
                    : 'شكّكم بأحد جاهز، ولا حابين تسألوا بعض أكثر قبل التصويت؟'}
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={beginVotingPhase}
                  className="btn-arcade w-full min-h-[54px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--secondary)] px-6 text-sm font-extrabold text-white cursor-pointer"
                >
                  <Vote className="w-4 h-4" />
                  <span>{isEn ? 'Start Voting Now' : 'بدء التصويت الآن'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.tap(settings.soundEnabled);
                    setFreeAskMode(true);
                  }}
                  className="btn-arcade-soft w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-5 text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[var(--accent)]" />
                  <span>{isEn ? 'Ask Freely (Open Discussion)' : 'اسألوا بكيفكم (نقاش حر)'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.cardDeal(settings.soundEnabled);
                    setQuestionRoundSeed((s) => s + 1);
                    setQuestionIndex(0);
                    setStage('QUESTIONS');
                  }}
                  className="btn-arcade-soft w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] px-5 text-xs font-extrabold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Repeat Question Round' : 'إعادة دورة الأسئلة'}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold text-[var(--accent)]">
                  {isEn ? 'Open Floor' : 'ساحة مفتوحة'}
                </p>
                <h3 className="font-display-ar text-2xl font-extrabold text-[var(--text-main)]">
                  {isEn ? 'Ask Whoever You Want!' : 'اسألوا بكيفكم!'}
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto leading-relaxed">
                  {isEn
                    ? `Anyone can grill anyone about "${selectedCategory.name.en}". When you have a suspect, start the vote.`
                    : `أي شخص يقدر يسأل أي لاعب عن «${selectedCategory.name.ar}». لما تحسوا إنكم جاهزين ابدؤوا التصويت.`}
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={beginVotingPhase}
                  className="btn-arcade w-full min-h-[54px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--secondary)] px-6 text-sm font-extrabold text-white cursor-pointer"
                >
                  <Vote className="w-4 h-4" />
                  <span>{isEn ? 'Ready — Start Voting' : 'جاهزين — بدء التصويت'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.cardDeal(settings.soundEnabled);
                    setQuestionRoundSeed((s) => s + 1);
                    setQuestionIndex(0);
                    setFreeAskMode(false);
                    setStage('QUESTIONS');
                  }}
                  className="btn-arcade-soft w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-5 text-xs font-extrabold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Back to Guided Questions' : 'جولة أسئلة منظمة جديدة'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {stage === 'VOTE_SHIELD' && currentPlayer && (
        <PassPhoneShield
          dealKey={`vote-shield-${playerCursor}`}
          categoryId={selectedCategory.id}
          player={currentPlayer}
          language={lang}
          roleLabel={
            isEn
              ? `Voting · ${playerCursor + 1} of ${players.length}`
              : `التصويت · ${playerCursor + 1} من ${players.length}`
          }
          warningText={
            isEn
              ? 'Secretly vote for whoever you suspect is out of the loop.'
              : 'صوّت بسريّة على الشخص اللي تشك إنه برا السالفة.'
          }
          buttonLabel={
            isEn ? `I'm ${currentPlayer.name} — Vote Now` : `أنا ${currentPlayer.name} — ابدأ التصويت`
          }
          onReveal={() => {
            soundFX.cardDeal(settings.soundEnabled);
            setStage('VOTE_PICK');
          }}
        />
      )}

      {stage === 'VOTE_PICK' && currentPlayer && (
        <div
          key={`vote-pick-${playerCursor}`}
          className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4"
        >
          <div className="text-center space-y-2">
            <p className="text-xs font-extrabold text-[var(--secondary)]">
              {isEn ? `${currentPlayer.name}'s Vote` : `تصويت ${currentPlayer.name}`}
            </p>
            <h3 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
              {isEn ? 'Who is out of the loop?' : 'من هو اللي برا السالفة؟'}
            </h3>
            <SpeakButton
              text={
                isEn
                  ? `${currentPlayer.name}'s vote. Who is out of the loop?`
                  : `تصويت ${currentPlayer.name}. من هو اللي برا السالفة؟`
              }
              label={isEn ? 'Listen' : 'اسمع'}
              language={lang}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {players
              .filter((p) => p.id !== currentPlayer.id)
              .map((suspect) => {
                const isStamped = stampedSuspectId === suspect.id;
                return (
                  <div key={suspect.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={Boolean(stampedSuspectId)}
                      onClick={() => handleVoteForPlayer(suspect.id)}
                      className={`btn-arcade-soft flex-1 min-h-[54px] rounded-2xl border-2 px-4 text-sm font-extrabold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                        isStamped
                          ? 'border-[var(--secondary)] bg-[var(--secondary)] text-white'
                          : 'border-[var(--border-card)] bg-[var(--bg-subtle)] text-[var(--text-main)] hover:border-[var(--secondary)]'
                      }`}
                    >
                      <span className="truncate">{suspect.name}</span>
                      {isStamped && (
                        <span className="animate-stamp-in inline-flex items-center gap-1 rounded-lg bg-black/20 px-2 py-0.5 text-[11px] font-extrabold shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Voted' : 'تم'}</span>
                        </span>
                      )}
                    </button>
                    <SpeakButton variant="icon" text={suspect.name} language={lang} />
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {stage === 'VOTE_REVEAL' && (
        <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4">
          <div className="text-center space-y-1">
            <p className="text-xs font-extrabold text-[var(--secondary)] tabular-nums">
              {isEn
                ? `Opening Votes · ${Math.min(revealedVoteCount, voteEntries.length)} of ${voteEntries.length}`
                : `كشف الأصوات · ${Math.min(revealedVoteCount, voteEntries.length)} من ${voteEntries.length}`}
            </p>
            <h3 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
              {allVotesRevealed
                ? isEn
                  ? 'All Votes Are In!'
                  : 'تم فرز كل الأصوات!'
                : isEn
                  ? 'Who Voted for Who?'
                  : 'مين صوّت على مين؟'}
            </h3>
          </div>

          {/* Spotlight Card for Current Revealed Ballot */}
          {latestRevealedVote && latestVoter && latestTarget ? (
            <div
              key={`ballot-${revealedVoteCount}`}
              className="animate-card-deal rounded-2xl border-2 border-[var(--secondary)]/45 bg-[var(--secondary-soft)] p-4 text-center space-y-1"
            >
              <p className="text-[11px] font-extrabold text-[var(--secondary)]">
                {isEn ? `Vote #${revealedVoteCount}` : `الصوت رقم ${revealedVoteCount}`}
              </p>
              <p className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {latestVoter.name}{' '}
                <span className="text-[var(--secondary)] font-bold mx-1">
                  {isEn ? 'picked →' : 'صوّت على ←'}
                </span>{' '}
                {latestTarget.name}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-[var(--border-card)] bg-[var(--bg-subtle)] p-4 text-center">
              <p className="text-xs font-bold text-[var(--text-muted)]">
                {isEn ? 'Opening the ballot box...' : 'جاري فتح صندوق التصويت...'}
              </p>
            </div>
          )}

          {/* Live Vote Tally Bars */}
          <div className="rounded-2xl bg-[var(--bg-subtle)] border-2 border-[var(--border-card)] p-4 space-y-2.5">
            {players.map((p) => {
              const count = liveRevealedCounts[p.id] || 0;
              const pct = voteEntries.length > 0 ? Math.round((count / voteEntries.length) * 100) : 0;
              const isLeading =
                allVotesRevealed &&
                voteSummary.maxVotes > 0 &&
                voteSummary.topSuspectIds.includes(p.id);
              return (
                <div key={p.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-extrabold ${
                        isLeading ? 'text-[var(--secondary)]' : 'text-[var(--text-main)]'
                      }`}
                    >
                      {p.name}
                    </span>
                    <span className="tabular-nums font-extrabold text-[var(--accent)]">
                      {count}{' '}
                      {isEn ? (count === 1 ? 'vote' : 'votes') : count === 1 ? 'صوت' : 'أصوات'}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: isLeading ? 'var(--secondary)' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {!allVotesRevealed ? (
            <button
              type="button"
              onClick={() => {
                soundFX.drumroll(settings.soundEnabled);
                setRevealedVoteCount(voteEntries.length);
              }}
              className="btn-arcade-soft w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] text-xs font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
            >
              <FastForward className="w-4 h-4 text-[var(--accent)]" />
              <span>{isEn ? 'Reveal Remaining Votes Now' : 'كشف باقي الأصوات بسرعة'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundFX.reveal(settings.soundEnabled);
                triggerHaptic(settings.vibrationEnabled, [40, 35, 60]);
                setStage('IMPOSTOR_REVEAL');
              }}
              className="animate-stamp-in btn-arcade w-full min-h-[54px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--secondary)] px-6 text-sm font-extrabold text-white cursor-pointer"
            >
              <Eye className="w-5 h-5" />
              <span>{isEn ? 'Reveal Who Is Out of the Loop!' : 'اكشف مين اللي برا السالفة!'}</span>
            </button>
          )}
        </div>
      )}

      {stage === 'IMPOSTOR_REVEAL' && impostorPlayer && (
        <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--secondary)]/50 bg-[var(--bg-card)] p-6 text-center space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[var(--secondary)]">
              {isEn ? 'The Truth Revealed' : 'انكشف الستار'}
            </p>
            <h3 className="font-display-ar text-3xl font-extrabold text-[var(--text-main)]">
              {isEn
                ? `Out of the loop was: ${impostorPlayer.name}`
                : `اللي برا السالفة هو: ${impostorPlayer.name}`}
            </h3>
            <SpeakButton
              text={
                isEn
                  ? `The player out of the loop is ${impostorPlayer.name}`
                  : `اللي برا السالفة هو: ${impostorPlayer.name}`
              }
              label={isEn ? 'Hear Reveal' : 'اسمع النتيجة'}
              language={lang}
            />
          </div>

          <div className="rounded-2xl bg-[var(--bg-subtle)] border-2 border-[var(--border-card)] p-4 space-y-2 text-start">
            <p className="text-xs font-extrabold text-[var(--text-muted)]">
              {isEn ? 'Final Vote Count' : 'النتيجة النهائية للأصوات'}
            </p>
            {players.map((p) => {
              const count = voteSummary.counts[p.id] || 0;
              return (
                <div key={p.id} className="flex items-center justify-between text-xs">
                  <span
                    className={`font-bold ${
                      p.id === impostorId ? 'text-[var(--secondary)]' : 'text-[var(--text-main)]'
                    }`}
                  >
                    {p.name}{' '}
                    {p.id === impostorId ? (isEn ? '(Impostor)' : '(برا السالفة)') : ''}
                  </span>
                  <span className="tabular-nums font-extrabold text-[var(--accent)]">
                    {count} {isEn ? (count === 1 ? 'vote' : 'votes') : count === 1 ? 'صوت' : 'أصوات'}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.cardDeal(settings.soundEnabled);
              setStage('IMPOSTOR_GUESS');
            }}
            className="btn-arcade w-full min-h-[52px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-sm font-extrabold text-[var(--accent-fg)] cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>
              {isEn
                ? `${impostorPlayer.name}'s Chance to Guess!`
                : `فرصة ${impostorPlayer.name} لمعرفة السالفة!`}
            </span>
          </button>
        </div>
      )}

      {stage === 'IMPOSTOR_GUESS' && impostorPlayer && (
        <div className="animate-card-deal game-surface rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4">
          <div className="text-center space-y-2">
            <p className="text-xs font-extrabold text-[var(--accent)]">
              {isEn ? `Final Chance for ${impostorPlayer.name}` : `فرصة أخيرة لـ ${impostorPlayer.name}`}
            </p>
            <h3 className="font-display-ar text-xl font-extrabold text-[var(--text-main)]">
              {isEn ? 'What was the secret word?' : 'وش كانت السالفة الحقيقية؟'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {isEn
                ? 'Pick the right word to earn +15 bonus points'
                : 'اختر الكلمة الصحيحة لكسب +15 نقطة'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {guessOptions.map((opt) => (
              <div key={opt.ar} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleImpostorGuess(opt)}
                  className="btn-arcade-soft flex-1 min-h-[52px] rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-extrabold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer truncate"
                >
                  {opt[lang]}
                </button>
                <SpeakButton variant="icon" text={opt[lang]} language={lang} />
              </div>
            ))}
          </div>
        </div>
      )}

      {stage === 'RESULTS' && (
        <div className="space-y-4 animate-card-deal">
          <div className="game-surface rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-start">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div className="text-xs">
                <p className="font-extrabold text-[var(--text-main)]">
                  {isEn ? `Secret word: ${wordDisplay}` : `السالفة كانت: ${wordDisplay}`}
                </p>
                <p className="text-[var(--text-muted)]">
                  {isEn ? `${impostorPlayer?.name} guessed: ` : `اختيار ${impostorPlayer?.name}: `}
                  {impostorGuess?.[lang]}{' '}
                  {impostorGuess?.ar === secretWord.ar
                    ? isEn
                      ? '(Correct! +15)'
                      : '(صحيح! +15)'
                    : isEn
                      ? '(Wrong)'
                      : '(خطأ)'}
                </p>
              </div>
            </div>
          </div>

          <GameResultsPodium
            gameId="bara-alsalfa"
            title={isEn ? 'Out of the Loop Results' : 'نتائج جولة برا السالفة'}
            shareHighlight={
              impostorPlayer
                ? isEn
                  ? `${impostorPlayer.name} was out of the loop${
                      impostorGuess?.ar === secretWord.ar
                        ? ' and guessed the secret word!'
                        : ' and got caught!'
                    }`
                  : `${impostorPlayer.name} كان برا السالفة${
                      impostorGuess?.ar === secretWord.ar
                        ? ' وجاب الكلمة صح!'
                        : ' وانكشف!'
                    }`
                : undefined
            }
            players={players}
            language={lang}
            soundEnabled={settings.soundEnabled}
            roundPointsMap={roundPoints}
            roundReasonsMap={roundReasons}
            onPlayAgain={startRound}
            onEditPlayers={() => setStage('PLAYERS')}
            onChangeCategory={() => setStage('CATEGORY')}
            onExitToGames={() => {
              setStage('CATEGORY');
              onBack();
            }}
          />
        </div>
      )}
    </div>
  );
};
