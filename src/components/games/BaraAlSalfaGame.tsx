import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  EyeOff,
  HelpCircle,
  MessageCircleQuestion,
  Sparkles,
  Vote,
} from 'lucide-react';
import { BARA_ALSALFA_CATEGORIES } from '../../data/gameData';
import { AppSettings, BaraAlSalfaCategory, Player } from '../../types/game';
import { soundFX, triggerHaptic } from '../../utils/sound';
import { speakArabic, stopSpeech } from '../../utils/speech';
import { GameResultsPodium } from '../GameResultsPodium';
import { GameStepPlayers } from '../GameStepPlayers';
import { PassPhoneShield } from '../PassPhoneShield';
import { SpeakButton } from '../SpeakButton';

interface BaraAlSalfaGameProps {
  players: Player[];
  settings: AppSettings;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onAwardPoint: (playerId: string, amount: number) => void;
  onBack: () => void;
}

type Stage =
  | 'CATEGORY'
  | 'PLAYERS'
  | 'REVEAL_SHIELD'
  | 'REVEAL_CARD'
  | 'QUESTIONS'
  | 'VOTE_SHIELD'
  | 'VOTE_PICK'
  | 'IMPOSTOR_REVEAL'
  | 'IMPOSTOR_GUESS'
  | 'RESULTS';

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
  onAddPlayer,
  onRemovePlayer,
  onAwardPoint,
  onBack,
}) => {
  const [stage, setStage] = useState<Stage>('CATEGORY');
  const [selectedCategory, setSelectedCategory] = useState<BaraAlSalfaCategory>(
    BARA_ALSALFA_CATEGORIES[0]
  );
  const [secretWord, setSecretWord] = useState('');
  const [impostorId, setImpostorId] = useState('');
  const [playerCursor, setPlayerCursor] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, string>>({});
  const [guessOptions, setGuessOptions] = useState<string[]>([]);
  const [impostorGuess, setImpostorGuess] = useState<string | null>(null);
  const [roundPoints, setRoundPoints] = useState<Record<string, number>>({});
  const [roundReasons, setRoundReasons] = useState<Record<string, string>>({});

  const questionPairs = useMemo(() => {
    if (players.length < 2) return [];
    const shuffled = shuffleArray(players);
    return shuffled.map((asker, idx) => ({
      asker,
      target: shuffled[(idx + 1) % shuffled.length],
    }));
  }, [players, secretWord]);

  const startRound = () => {
    const words = selectedCategory.words;
    const chosenWord = words[Math.floor(Math.random() * words.length)];
    const chosenImpostor = players[Math.floor(Math.random() * players.length)];

    const decoys = shuffleArray(words.filter((w) => w !== chosenWord)).slice(0, 7);
    const options = shuffleArray([chosenWord, ...decoys]);

    setSecretWord(chosenWord);
    setImpostorId(chosenImpostor.id);
    setGuessOptions(options);
    setPlayerCursor(0);
    setQuestionIndex(0);
    setVotes({});
    setImpostorGuess(null);
    setRoundPoints({});
    setRoundReasons({});
    soundFX.tap(settings.soundEnabled);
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

  const handleVoteForPlayer = (suspectId: string) => {
    soundFX.tap(settings.soundEnabled);
    triggerHaptic(settings.vibrationEnabled, 18);
    const nextVotes = { ...votes, [currentPlayer.id]: suspectId };
    setVotes(nextVotes);

    if (playerCursor + 1 < players.length) {
      setPlayerCursor(playerCursor + 1);
      setStage('VOTE_SHIELD');
    } else {
      setStage('IMPOSTOR_REVEAL');
    }
  };

  const handleImpostorGuess = (choice: string) => {
    const isCorrect = choice === secretWord;
    if (isCorrect) {
      soundFX.success(settings.soundEnabled);
      triggerHaptic(settings.vibrationEnabled, [30, 40, 30]);
    } else {
      soundFX.timeUp(settings.soundEnabled);
    }
    setImpostorGuess(choice);

    const gained: Record<string, number> = {};
    const reasons: Record<string, string> = {};

    const crewPlayers = players.filter((p) => p.id !== impostorId);
    const correctCrewVoters = crewPlayers.filter((p) => votes[p.id] === impostorId);
    const unanimousCrew =
      crewPlayers.length > 0 && correctCrewVoters.length === crewPlayers.length;

    // 1. Fair points for crew members
    crewPlayers.forEach((p) => {
      if (votes[p.id] === impostorId) {
        if (unanimousCrew) {
          gained[p.id] = 15;
          reasons[p.id] = 'صوّت صح (+10) · كشف جماعي (+5)';
        } else {
          gained[p.id] = 10;
          reasons[p.id] = 'صوّت صح على اللي برا السالفة (+10)';
        }
      } else {
        gained[p.id] = 0;
        reasons[p.id] = 'تصويت خاطئ (0)';
      }
    });

    // 2. Fair points for the impostor based on real evasion + word guess
    const impostorInTop = voteSummary.topSuspectIds.includes(impostorId);
    const impostorCaughtSole =
      voteSummary.topSuspectIds.length === 1 && voteSummary.topSuspectIds[0] === impostorId;
    const impostorTiedAtTop = impostorInTop && voteSummary.topSuspectIds.length > 1;

    let impostorPts = 0;
    const impostorReasonParts: string[] = [];

    if (!impostorInTop) {
      impostorPts += 20;
      impostorReasonParts.push('نجا من التصويت (+20)');
    } else if (impostorTiedAtTop) {
      impostorPts += 10;
      impostorReasonParts.push('تعادل بالأصوات (+10)');
    } else if (impostorCaughtSole) {
      impostorReasonParts.push('انكشف بالتصويت (0)');
    }

    if (isCorrect) {
      impostorPts += 15;
      impostorReasonParts.push('خَمّن السالفة صح (+15)');
    } else {
      impostorReasonParts.push('تخمين السالفة خطأ');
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
  const revealSpeechText = isImpostor
    ? 'أنت برا السالفة!'
    : `أنت داخل السالفة، الموضوع هو: ${secretWord}`;

  useEffect(() => {
    if (stage === 'REVEAL_CARD' && settings.autoSpeak && currentPlayer) {
      speakArabic(revealSpeechText);
    }
    return () => {
      stopSpeech();
    };
  }, [stage, currentPlayer?.id, settings.autoSpeak, revealSpeechText]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] flex items-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>الألعاب</span>
        </button>

        <div className="text-center">
          <h2 className="font-display-ar text-base font-bold text-[var(--text-main)]">برا السالفة</h2>
          <p className="text-[11px] text-[var(--text-muted)]">اكشفوا من هو خارج الموضوع</p>
        </div>

        <span className="min-w-[60px] text-left text-xs font-bold text-[var(--accent)]">
          {stage === 'CATEGORY'
            ? '1 / 4'
            : stage === 'PLAYERS'
              ? '2 / 4'
              : stage === 'RESULTS'
                ? 'النتائج'
                : '3 / 4'}
        </span>
      </div>

      {stage === 'CATEGORY' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 shadow-sm">
          <p className="text-xs font-semibold text-[var(--accent)] mb-1">الخطوة 1</p>
          <h3 className="font-display-ar text-lg font-bold text-[var(--text-main)] mb-3">
            اختر السالفة (التصنيف)
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            {BARA_ALSALFA_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  setSelectedCategory(cat);
                  setStage('PLAYERS');
                }}
                className="min-h-[64px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3.5 text-right hover:border-[var(--accent)] active:scale-[0.98] transition-all cursor-pointer flex flex-col justify-between"
              >
                <span className="text-sm font-bold text-[var(--text-main)]">{cat.name}</span>
                <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                  {cat.words.length} موضوع
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {stage === 'PLAYERS' && (
        <GameStepPlayers
          players={players}
          minPlayers={3}
          categoryLabel={selectedCategory.name}
          soundEnabled={settings.soundEnabled}
          onAddPlayer={onAddPlayer}
          onRemovePlayer={onRemovePlayer}
          onBackToCategories={() => setStage('CATEGORY')}
          onStartGame={startRound}
        />
      )}

      {stage === 'REVEAL_SHIELD' && currentPlayer && (
        <PassPhoneShield
          player={currentPlayer}
          roleLabel={`توزيع الأدوار · ${playerCursor + 1} من ${players.length}`}
          warningText="تأكد أن محد يشوف الشاشة غيرك! اضغط الزر لمعرفة هل أنت داخل السالفة أم برا السالفة."
          buttonLabel={`أنا ${currentPlayer.name} — اكشف دوري`}
          onReveal={() => {
            soundFX.tap(settings.soundEnabled);
            triggerHaptic(settings.vibrationEnabled, 20);
            setStage('REVEAL_CARD');
          }}
        />
      )}

      {stage === 'REVEAL_CARD' && currentPlayer && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5 shadow-sm">
          <p className="text-xs font-semibold text-[var(--text-muted)]">
            التصنيف: {selectedCategory.name} · اللاعب: {currentPlayer.name}
          </p>

          {isImpostor ? (
            <div className="rounded-2xl bg-[var(--secondary-soft)] border border-[var(--secondary)]/30 p-6 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--secondary)] text-white flex items-center justify-center mb-2">
                <EyeOff className="w-6 h-6" />
              </div>
              <h3 className="font-display-ar text-2xl font-bold text-[var(--secondary)]">
                أنت برا السالفة!
              </h3>
              <p className="text-sm text-[var(--text-main)] leading-relaxed">
                ما تعرف الموضوع السري. حاول تفهم السالفة من كلام الباقين ولا تخليهم يشكون فيك!
              </p>
              <div className="pt-1">
                <SpeakButton text="أنت برا السالفة!" label="اسمع دورك" />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 p-6 space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] flex items-center justify-center mb-2">
                <Sparkles className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-[var(--accent)]">
                أنت داخل السالفة — الموضوع هو
              </p>
              <h3 className="font-display-ar text-3xl font-bold text-[var(--text-main)]">
                {secretWord}
              </h3>
              <div className="pt-1">
                <SpeakButton text={`السالفة هي: ${secretWord}`} label="اسمع السالفة" />
              </div>
              <p className="text-xs text-[var(--text-muted)] pt-1">
                اسأل بذكاء عشان تكشف اللي برا السالفة بدون ما تحرق الكلمة.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              soundFX.tap(settings.soundEnabled);
              if (playerCursor + 1 < players.length) {
                setPlayerCursor(playerCursor + 1);
                setStage('REVEAL_SHIELD');
              } else {
                setStage('QUESTIONS');
              }
            }}
            className="w-full min-h-[50px] rounded-2xl bg-[var(--text-main)] px-6 text-sm font-bold text-[var(--bg-card)] hover:opacity-90 cursor-pointer"
          >
            {playerCursor + 1 < players.length
              ? 'فهمت — مرّر الجوال للتالي'
              : 'الكل عرف دوره — ابدأ الأسئلة!'}
          </button>
        </div>
      )}

      {stage === 'QUESTIONS' && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5 shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center">
            <MessageCircleQuestion className="w-6 h-6 text-[var(--accent)]" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--accent)] mb-1">
              وقت الأسئلة · سؤال {questionIndex + 1} من {questionPairs.length}
            </p>
            <h3 className="font-display-ar text-2xl font-bold text-[var(--text-main)]">
              {questionPairs[questionIndex % questionPairs.length]?.asker.name} يسأل{' '}
              {questionPairs[questionIndex % questionPairs.length]?.target.name}
            </h3>
            <SpeakButton
              text={`${questionPairs[questionIndex % questionPairs.length]?.asker.name} يسأل ${questionPairs[questionIndex % questionPairs.length]?.target.name}`}
              label="اسمع الدور"
            />
            <p className="text-xs text-[var(--text-muted)] pt-1 leading-relaxed">
              اسأل سؤالاً عن «{selectedCategory.name}» يوضح هل هو فاهم السالفة ولا يموه!
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            {questionIndex + 1 < questionPairs.length ? (
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  setQuestionIndex((q) => q + 1);
                }}
                className="w-full min-h-[50px] rounded-2xl bg-[var(--accent)] px-6 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
              >
                السؤال التالي
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundFX.tap(settings.soundEnabled);
                  setQuestionIndex(0);
                }}
                className="w-full min-h-[46px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-6 text-xs font-bold text-[var(--text-main)] cursor-pointer"
              >
                جولة أسئلة إضافية
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundFX.tap(settings.soundEnabled);
                setPlayerCursor(0);
                setStage('VOTE_SHIELD');
              }}
              className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--secondary)] px-6 text-sm font-bold text-white hover:opacity-95 cursor-pointer"
            >
              <Vote className="w-4 h-4" />
              <span>ابدأ التصويت الآن</span>
            </button>
          </div>
        </div>
      )}

      {stage === 'VOTE_SHIELD' && currentPlayer && (
        <PassPhoneShield
          player={currentPlayer}
          roleLabel={`التصويت · ${playerCursor + 1} من ${players.length}`}
          warningText="صوّت بسريّة على الشخص اللي تشك إنه برا السالفة."
          buttonLabel={`أنا ${currentPlayer.name} — ابدأ التصويت`}
          onReveal={() => {
            soundFX.tap(settings.soundEnabled);
            setStage('VOTE_PICK');
          }}
        />
      )}

      {stage === 'VOTE_PICK' && currentPlayer && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4 shadow-sm">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-[var(--secondary)]">
              تصويت {currentPlayer.name}
            </p>
            <h3 className="font-display-ar text-xl font-bold text-[var(--text-main)]">
              من هو اللي برا السالفة؟
            </h3>
            <SpeakButton text={`تصويت ${currentPlayer.name}. من هو اللي برا السالفة؟`} label="اسمع" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {players
              .filter((p) => p.id !== currentPlayer.id)
              .map((suspect) => (
                <div key={suspect.id} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleVoteForPlayer(suspect.id)}
                    className="flex-1 min-h-[54px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-4 text-sm font-bold text-[var(--text-main)] hover:border-[var(--secondary)] active:scale-[0.98] transition-all cursor-pointer truncate"
                  >
                    {suspect.name}
                  </button>
                  <SpeakButton variant="icon" text={suspect.name} />
                </div>
              ))}
          </div>
        </div>
      )}

      {stage === 'IMPOSTOR_REVEAL' && impostorPlayer && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-5 shadow-sm">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--secondary)]">انكشف الستار</p>
            <h3 className="font-display-ar text-2xl font-bold text-[var(--text-main)]">
              اللي برا السالفة هو: {impostorPlayer.name}
            </h3>
            <SpeakButton
              text={`اللي برا السالفة هو: ${impostorPlayer.name}`}
              label="اسمع النتيجة"
            />
          </div>

          <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-card)] p-4 space-y-2 text-right">
            <p className="text-xs font-bold text-[var(--text-muted)]">ملخص التصويت</p>
            {players.map((p) => {
              const count = voteSummary.counts[p.id] || 0;
              return (
                <div key={p.id} className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[var(--text-main)]">
                    {p.name} {p.id === impostorId ? '(برا السالفة)' : ''}
                  </span>
                  <span className="tabular-nums font-semibold text-[var(--accent)]">
                    {count} {count === 1 ? 'صوت' : 'أصوات'}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              soundFX.tap(settings.soundEnabled);
              setStage('IMPOSTOR_GUESS');
            }}
            className="w-full min-h-[50px] flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-6 text-sm font-bold text-[var(--accent-fg)] hover:opacity-95 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>فرصة {impostorPlayer.name} لمعرفة السالفة!</span>
          </button>
        </div>
      )}

      {stage === 'IMPOSTOR_GUESS' && impostorPlayer && (
        <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-5 space-y-4 shadow-sm">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-[var(--accent)]">
              فرصة أخيرة لـ {impostorPlayer.name}
            </p>
            <h3 className="font-display-ar text-xl font-bold text-[var(--text-main)]">
              وش كانت السالفة الحقيقية؟
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              اختر الكلمة الصحيحة لكسب +15 نقطة (اضغط السماعة لسماع الخيار)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {guessOptions.map((opt) => (
              <div key={opt} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleImpostorGuess(opt)}
                  className="flex-1 min-h-[52px] rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] px-3 text-sm font-bold text-[var(--text-main)] hover:border-[var(--accent)] active:scale-[0.98] transition-all cursor-pointer truncate"
                >
                  {opt}
                </button>
                <SpeakButton variant="icon" text={opt} />
              </div>
            ))}
          </div>
        </div>
      )}

      {stage === 'RESULTS' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-[var(--text-main)]">السالفة كانت: {secretWord}</p>
                <p className="text-[var(--text-muted)]">
                  اختيار {impostorPlayer?.name}: {impostorGuess}{' '}
                  {impostorGuess === secretWord ? '(صحيح! +15)' : '(خطأ)'}
                </p>
              </div>
            </div>
          </div>

          <GameResultsPodium
            title="نتائج جولة برا السالفة"
            players={players}
            roundPointsMap={roundPoints}
            roundReasonsMap={roundReasons}
            onPlayAgain={startRound}
            onExitToGames={onBack}
          />
        </div>
      )}
    </div>
  );
};
