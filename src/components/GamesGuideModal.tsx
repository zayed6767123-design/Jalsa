import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  EyeOff,
  HelpCircle,
  MessageSquare,
  Moon,
  Shield,
  Sparkles,
  Trophy,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { AppLanguage, GameId } from '../types/game';
import { soundFX } from '../utils/sound';
import {
  BaraAlSalfa3DArt,
  Charades3DArt,
  Mafia3DArt,
  MafiaRoleArt,
  SecretWord3DArt,
} from './GameIllustrations';

interface GamesGuideModalProps {
  open: boolean;
  language: AppLanguage;
  soundEnabled: boolean;
  onClose: () => void;
  onSelectGame?: (gameId: GameId) => void;
}

export const GamesGuideModal: React.FC<GamesGuideModalProps> = ({
  open,
  language,
  soundEnabled,
  onClose,
  onSelectGame,
}) => {
  const [selectedTab, setSelectedTab] = useState<GameId>('bara-alsalfa');
  const isEn = language === 'en';

  if (!open) return null;

  const tabs: { id: GameId; label: string }[] = [
    {
      id: 'bara-alsalfa',
      label: isEn ? 'Out of Loop' : 'برا السالفة',
    },
    {
      id: 'secret-word',
      label: isEn ? 'Secret Word' : 'كلمة السر',
    },
    {
      id: 'charades',
      label: isEn ? 'Charades' : 'بدون كلام',
    },
    {
      id: 'mafia',
      label: isEn ? 'Mafia' : 'المافيا',
    },
  ];

  const handleTab = (id: GameId) => {
    soundFX.tap(soundEnabled);
    setSelectedTab(id);
  };

  const handleClose = () => {
    soundFX.tap(soundEnabled);
    onClose();
  };

  const handleQuickPlay = () => {
    soundFX.success(soundEnabled);
    onClose();
    onSelectGame?.(selectedTab);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-card)] shadow-2xl flex flex-col max-h-[88dvh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 pt-5 pb-3 border-b border-[var(--border-card)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <div className="text-start min-w-0">
              <h2 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {isEn ? 'How to Play Jalsa' : 'شرح ألعاب جلسة'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? 'Detailed rules, roles & scoring for every game'
                  : 'القوانين والأدوار وطريقة احتساب النقاط بالتفصيل'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={isEn ? 'Close' : 'إغلاق'}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Game Switcher Tabs */}
        <div className="px-3 sm:px-4 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border-card)] grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
          {tabs.map((tab) => {
            const active = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTab(tab.id)}
                className={`min-h-[38px] sm:min-h-[42px] rounded-xl px-2 py-1.5 text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center whitespace-nowrap ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)] border border-[var(--border-card)] hover:text-[var(--text-main)]'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Game Explanation */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-start">
          {selectedTab === 'bara-alsalfa' && (
            <>
              <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 p-4 flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0">
                  <BaraAlSalfa3DArt className="w-11 h-11" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Out of the Loop' : 'برا السالفة'}
                    </h3>
                    <span className="text-xs font-bold text-[var(--accent)]">
                      · {isEn ? '3+ Players' : '3+ لاعبين'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Everyone knows the secret word except one impostor who tries to blend in!'
                      : 'الجميع يعرف الكلمة السرية ما عدا شخصاً واحداً «برا السالفة» يحاول يمشي معاكم بالذكاء!'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<EyeOff className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '1. Pass & Hold to Reveal' : '١. مرّر الجوال واضغط مطولاً'}
                  desc={
                    isEn
                      ? 'Each player holds down their 3D card privately. Insiders see the secret topic; the outsider gets a warning to bluff.'
                      : 'كل لاعب يضغط مطولاً على بطاقته بالسر: البقية يرون الكلمة السرية، وواحد فقط يظهر له أنه «برا السالفة».'
                  }
                />
                <GuideStep
                  icon={<MessageSquare className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '2. Smart Questions Round' : '٢. جولة الأسئلة الذكية'}
                  desc={
                    isEn
                      ? 'Players take turns asking clever questions without giving away the answer directly. After one full question cycle per player, choose to ask freely or vote.'
                      : 'تسألون بعض أسئلة ذكية ما تكشف الكلمة مباشرة. وبعد انتهاء دورة الأسئلة على الجميع، تقدرون تكملون أسئلة أو تبدأون التصويت.'
                  }
                />
                <GuideStep
                  icon={<Vote className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '3. Secret Vote & Dramatic Reveal' : '٣. التصويت السري والكشف الدرامي'}
                  desc={
                    isEn
                      ? 'Everyone votes secretly on who is Out of the Loop. Votes reveal dramatically, then the outsider gets one chance to guess the word from 6 options!'
                      : 'الكل يصوت بالسر، وبعدها تنكشف الأصوات بحماس! وإذا انكشف اللي برا السالفة له فرصة أخيرة يخمن الكلمة من 6 خيارات.'
                  }
                />
              </div>

              <ScoreNote
                title={isEn ? 'How Points Are Scored' : 'نظام النقاط'}
                text={
                  isEn
                    ? '+1 pt for each insider who votes correctly. +2 pts for the outsider if they escape votes OR guess the secret word.'
                    : 'نقطة (+1) لكل من يصوت صح على اللي برا السالفة، ونقطتان (+2) للي برا السالفة إذا أفلت من التصويت أو خمّن الكلمة صح!'
                }
              />
            </>
          )}

          {selectedTab === 'secret-word' && (
            <>
              <div className="rounded-2xl bg-[var(--secondary-soft)] border border-[var(--secondary)]/25 p-4 flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0">
                  <SecretWord3DArt className="w-11 h-11" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Secret Word' : 'كلمة السر'}
                    </h3>
                    <span className="text-xs font-bold text-[var(--secondary)]">
                      · {isEn ? '2+ Players' : '2+ لاعبين'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Explain the secret word to the group as fast as you can — without saying any of the 7 forbidden words!'
                      : 'اشرح الكلمة السرية لربعك بأسرع وقت قبل نهاية العداد، لكن ممنوع تنطق أي كلمة من الـ 7 كلمات المحظورة!'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<Users className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '1. Pick Category & Turn' : '١. اختر التصنيف والمبادر'}
                  desc={
                    isEn
                      ? 'Only the active speaker looks at the screen. Explain with synonyms and clues until someone guesses right.'
                      : 'المتحدث فقط ينظر للشاشة، والبقية يحاولون يخمنون الكلمة من شرحه.'
                  }
                />
                <GuideStep
                  icon={<Shield className="w-4 h-4 text-rose-500" />}
                  title={isEn ? '2. Avoid the 7 Forbidden Words' : '٢. انتبه للـ 7 كلمات الممنوعة'}
                  desc={
                    isEn
                      ? 'If you slip and say a forbidden word or part of the main word, tap "Forbidden Word" to skip to a fresh card.'
                      : 'لو غلطت ونطقت كلمة ممنوعة أو جزء من الكلمة، ينسحب الكرت وتنتقل للكلمة اللي بعدها فوراً.'
                  }
                />
                <GuideStep
                  icon={<Clock className="w-4 h-4 text-emerald-500" />}
                  title={isEn ? '3. Beat the Countdown' : '٣. سباق مع الوقت'}
                  desc={
                    isEn
                      ? 'Tap "Correct!" every time players guess right to draw a new card before time runs out.'
                      : 'كل تخمين صح اضغط «صح!» واسحب كرتاً جديداً حتى يرن جرس انتهاء الوقت.'
                  }
                />
              </div>

              <ScoreNote
                title={isEn ? 'How Points Are Scored' : 'نظام النقاط'}
                text={
                  isEn
                    ? '+1 pt per word guessed correctly during your round. Adjust round duration (30s–90s) anytime in Settings.'
                    : 'كل كلمة تنشرح وتنحزر صح تمنحك +1 نقطة. وتقدر تغيّر مدة الجولة (30 إلى 90 ثانية) من الإعدادات.'
                }
              />
            </>
          )}

          {selectedTab === 'charades' && (
            <>
              <div className="rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 p-4 flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0">
                  <Charades3DArt className="w-11 h-11" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Charades (No Talking)' : 'بدون كلام'}
                    </h3>
                    <span className="text-xs font-bold text-[var(--accent)]">
                      · {isEn ? '2+ Players' : '2+ لاعبين'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Zero voice, zero sounds, zero lip-syncing — act out movies, animals, jobs, and daily actions!'
                      : 'ممنوع الكلام أو الصوت أو الهمس! مثّل الحيوان أو المهنة أو الموقف بالإشارة والحركة فقط.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<Sparkles className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '1. Peek & Act Silently' : '١. شوف الكرت ومثّل بصمت'}
                  desc={
                    isEn
                      ? 'Start your round, peek at the card privately, and jump into silent acting while everyone watches.'
                      : 'شاهد الكرت لوحدك واضغط بدء، ثم استخدم يديك وتعابير وجهك وجسمك بدون أي صوت.'
                  }
                />
                <GuideStep
                  icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  title={isEn ? '2. Quick Guess Scoring' : '٢. تخمين سريع ونقاط فورية'}
                  desc={
                    isEn
                      ? 'When someone guesses right, tap "They Guessed It!" to score a point and pull the next card.'
                      : 'أول ما يخمنون صح، اضغط «جابوها!» لأخذ نقطة وسحب كرت تمثيل جديد.'
                  }
                />
              </div>

              <ScoreNote
                title={isEn ? 'How Points Are Scored' : 'نظام النقاط'}
                text={
                  isEn
                    ? '+1 pt per successful act. You can skip cards if stuck. Round timer (45s–120s) is customizable in Settings.'
                    : 'كل تمثيل ينحزر صح تحصل فيه على +1 نقطة، وتقدر تخطي كرت إذا كان صعباً، مع وقت قابل للتعديل في الإعدادات.'
                }
              />
            </>
          )}

          {selectedTab === 'mafia' && (
            <>
              <div className="rounded-2xl bg-[var(--secondary-soft)] border border-[var(--secondary)]/30 p-4 flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0">
                  <Mafia3DArt className="w-11 h-11" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                      {isEn ? 'Mafia' : 'المافيا'}
                    </h3>
                    <span className="text-xs font-bold text-[var(--secondary)]">
                      · {isEn ? '3–14 Players · Human Judge' : '3–14 لاعب · بقيادة الحكم'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Guided by a human Judge! Mafia roles stay hidden at reveal and coordinate silently at night against the Doctor, Sheikh, and Citizen Sniper.'
                      : 'لعبة الشك والذكاء بقيادة الحكم! كل فرد من المافيا له وظيفته ولا يعرف شركاءه عند كشف البطاقة، مقابل الطبيب والشيخ وقناص الصالحين.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold text-[var(--text-muted)]">
                  {isEn ? 'Roles in This Game' : 'أدوار اللعبة'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <RoleExplainerCard
                    role="mafia_mayor"
                    title={isEn ? 'Mafia Mayor (7+)' : 'عمدة المافيا (7+)'}
                    desc={
                      isEn
                        ? 'Joins at 7+ players and leads the night kill choice with the Mafia team.'
                        : 'تنضم من 7 لاعبين وفوق وتختار من يُقتل ليلاً بالتنسيق مع المافيا.'
                    }
                  />
                  <RoleExplainerCard
                    role="mafia_silencer"
                    title={isEn ? 'Silencer Mafia (5+)' : 'مافيا التسكيت (5+)'}
                    desc={
                      isEn
                        ? 'Joins at 5+ players and silences 1 player each night so they cannot speak during Day debate.'
                        : 'ينضم من 5 لاعبين وفوق، ويختار لاعباً كل ليلة ليُمنع من الكلام طوال نقاش النهار.'
                    }
                  />
                  <RoleExplainerCard
                    role="mafia"
                    title={isEn ? 'Mafia' : 'المافيا'}
                    desc={
                      isEn
                        ? 'Only Mafia role for 3–4 players; teams up with Silencer at 5–6 and Mayor at 7+.'
                        : 'الدور الوحيد للمافيا في 3–4 لاعبين، ومع التسكيت في 5–6 ومع العمدة من 7 وفوق.'
                    }
                  />
                  <RoleExplainerCard
                    role="sniper"
                    title={isEn ? 'Citizen Sniper' : 'قناص الصالحين'}
                    desc={
                      isEn
                        ? 'Has 1 single lethal shot for the entire match — save it or shoot 1 suspect at night.'
                        : 'يملك طلقة واحدة فقط طوال اللعبة كلها لقتل شخص ليلاً قبل فوز أو خسارة المافيا.'
                    }
                  />
                  <RoleExplainerCard
                    role="doctor"
                    title={isEn ? 'Doctor' : 'الطبيب'}
                    desc={
                      isEn
                        ? 'Protects 1 player each night; cancels Mafia attack if matched.'
                        : 'يحمي لاعباً كل ليلة؛ لو اختار ضحية المافيا ينقذه!'
                    }
                  />
                  <RoleExplainerCard
                    role="sheikh"
                    title={isEn ? 'Sheikh' : 'الشيخ'}
                    desc={
                      isEn
                        ? 'Investigates 1 suspect per night and gets instant answer from Judge.'
                        : 'يسأل الحكم عن شخص كل ليلة ويعرف إن كان مافيا أو بريء.'
                    }
                  />
                  <RoleExplainerCard
                    role="citizen"
                    title={isEn ? 'Citizen' : 'المواطن'}
                    desc={
                      isEn
                        ? 'Debates during the day and raises hand to vote out Mafia.'
                        : 'يناقش بالنهار ويصوت مع المجموعة لكشف المافيا.'
                    }
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<Crown className="w-4 h-4 text-amber-500" />}
                  title={isEn ? '1. Pick Judge at the Top' : '١. تحديد الحكم من الأعلى (3 إلى 14 لاعب)'}
                  desc={
                    isEn
                      ? 'Assign an external host or choose any player from the list as Judge. Active players must be 3 to 14.'
                      : 'عيّن شخصاً خارجياً كحكم أو اختر أحد اللاعبين من القائمة. لازم يكون عدد المشاركين من 3 إلى 14.'
                  }
                />
                <GuideStep
                  icon={<Moon className="w-4 h-4 text-indigo-400" />}
                  title={isEn ? '2. Judge Night Command Board' : '٢. لوحة الحكم الليلية'}
                  desc={
                    isEn
                      ? 'Everyone closes eyes; Judge wakes Mafia Mayor & Mafia, Silencer, Doctor, Sheikh, and Sniper in order.'
                      : 'الكل يغمض، والحكم يصحّي عمدة المافيا والمافيا، ثم التسكيت، الطبيب، الشيخ، وقناص الصالحين بالترتيب.'
                  }
                />
                <GuideStep
                  icon={<Trophy className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '3. Fair Immediate End & Voting' : '٣. حسم فوري وعادل ونقاش النهار'}
                  desc={
                    isEn
                      ? 'Whenever Mafia are eliminated or equal/outnumber Citizens, the win triggers right away without extra steps.'
                      : 'تنتهي الجولة فوراً وبكل عدل بمجرد خروج كل المافيا أو تساوي عددهم مع الصالحين أو تفوقهم.'
                  }
                />
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-[var(--border-card)] bg-[var(--bg-subtle)] grid grid-cols-2 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="btn-arcade-soft min-h-[46px] rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] text-xs font-extrabold text-[var(--text-main)] cursor-pointer"
          >
            {isEn ? 'Close' : 'إغلاق'}
          </button>
          {onSelectGame && (
            <button
              type="button"
              onClick={handleQuickPlay}
              className="btn-arcade min-h-[46px] rounded-2xl bg-[var(--accent)] text-xs font-extrabold text-[var(--accent-fg)] cursor-pointer"
            >
              {isEn ? 'Play This Game' : 'العبها الآن'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const GuideStep: React.FC<{ icon: React.ReactNode; title: string; desc: string }> = ({
  icon,
  title,
  desc,
}) => (
  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 flex items-start gap-2.5">
    <div className="w-8 h-8 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0 mt-0.5">
      {icon}
    </div>
    <div className="min-w-0 space-y-0.5">
      <p className="text-xs font-extrabold text-[var(--text-main)]">{title}</p>
      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{desc}</p>
    </div>
  </div>
);

const ScoreNote: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <div className="rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent-soft)] p-3.5 flex items-start gap-2.5">
    <Trophy className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
    <div className="space-y-0.5">
      <p className="text-xs font-extrabold text-[var(--text-main)]">{title}</p>
      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{text}</p>
    </div>
  </div>
);

const RoleExplainerCard: React.FC<{
  role:
    | 'mafia_mayor'
    | 'mafia_silencer'
    | 'mafia'
    | 'sniper'
    | 'doctor'
    | 'sheikh'
    | 'citizen';
  title: string;
  desc: string;
}> = ({ role, title, desc }) => (
  <div className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-2.5 flex items-start gap-2">
    <div className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--border-card)] flex items-center justify-center shrink-0">
      <MafiaRoleArt role={role} className="w-7 h-7" />
    </div>
    <div className="min-w-0 space-y-0.5">
      <p className="text-xs font-extrabold text-[var(--text-main)]">{title}</p>
      <p className="text-[10px] text-[var(--text-muted)] leading-snug">{desc}</p>
    </div>
  </div>
);
