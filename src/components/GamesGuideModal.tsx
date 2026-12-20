import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bot,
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

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const tabs: { id: GameId; label: string }[] = [
    { id: 'bara-alsalfa', label: isEn ? 'Out of Loop' : 'برا السالفة' },
    { id: 'mafia', label: isEn ? 'Mafia' : 'المافيا' },
    { id: 'secret-word', label: isEn ? 'Secret Word' : 'كلمة السر' },
    { id: 'charades', label: isEn ? 'Charades' : 'بدون كلام' },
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

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-[var(--bg-card)] border-2 border-[var(--border-card)] shadow-2xl flex flex-col max-h-[88dvh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 pt-4 pb-3 border-b border-[var(--border-card)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5 text-[var(--accent)]" />
            </div>
            <div className="text-start min-w-0">
              <h2 className="font-display-ar text-lg font-extrabold text-[var(--text-main)]">
                {isEn ? 'How to Play (Step by Step)' : 'شرح الألعاب بالتفصيل المبسط'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {isEn
                  ? 'Clear beginner steps, rules & exact points for every game'
                  : 'خطوات سهلة من البداية للنهاية مع نظام النقاط الحقيقي'}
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
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 space-y-4 text-start">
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
                      ? 'Everyone sees the secret topic except ONE player who is Out of the Loop and tries to bluff without getting caught!'
                      : 'الكل يعرف الكلمة السرية ما عدا واحد فقط «برا السالفة» ما يعرفها، ومهمته يمثل إنه فاهم وما ينكشف.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<Users className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '1. Pick a Category & Add Players' : '1. اختر التصنيف وأضف الأسماء'}
                  desc={
                    isEn
                      ? 'Choose a topic (Animals, Food, Celebrities, etc.) and add at least 3 players. Used words will not repeat until the category finishes.'
                      : 'اختر التصنيف (حيوانات، أكل، مشاهير...) وأضف 3 لاعبين أو أكثر. الكلمات اللي لعبتوها قبل ما تتكرر حتى تخلص الفئة.'
                  }
                />
                <GuideStep
                  icon={<EyeOff className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '2. Pass & Hold Your Card Privately' : '2. مرّر الجوال واكشف بطاقتك بالسر'}
                  desc={
                    isEn
                      ? 'Hold down the card to peek. Everyone else sees the secret word; one player sees "Out of the Loop". Release to hide, then pass.'
                      : 'كل واحد يأخذ الجوال لوحده ويضغط مطوّلاً على بطاقته. الأغلب يرى الكلمة، وواحد يظهر له أنه «برا السالفة».'
                  }
                />
                <GuideStep
                  icon={<MessageSquare className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '3. Ask Smart Questions' : '3. اسألوا بعض أسئلة ذكية'}
                  desc={
                    isEn
                      ? 'Follow the turn order shown on screen. Ask questions that prove you know the word without saying it too clearly (e.g., "Do we use it every day?"). After one round you can keep asking or vote.'
                      : 'اتبعوا الترتيب الظاهر على الشاشة. اسأل سؤال ما يفضح الكلمة بسهولة مثل: «هل نستخدمها كل يوم؟». بعد ما يخلص الدور تقدرون تفتحون نقاش حر أو تبدأون التصويت.'
                  }
                />
                <GuideStep
                  icon={<Vote className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '4. Secret Vote & Final Guess (8 Options)' : '4. التصويت السري والفرصة الأخيرة (8 خيارات)'}
                  desc={
                    isEn
                      ? 'Each player secretly votes for the suspect. After votes open, the impostor gets ONE final chance to guess the secret word from 8 choices!'
                      : 'الكل يصوت بالسر على اللي يشك فيه. بعدها تنكشف الأصوات بحماس، ثم يعطي التطبيق للي برا السالفة فرصة أخيرة يخمن الكلمة من 8 خيارات.'
                  }
                />
              </div>

              <ScoreNote
                title={isEn ? 'Exact Scoring System' : 'طريقة حساب النقاط الحقيقية'}
                text={
                  isEn
                    ? 'Insiders: +10 pts for voting right (+15 if everyone catches them together). Outsider: +20 pts for escaping the vote (+10 on a tie), PLUS +15 pts for guessing the word right from 8 choices.'
                    : 'اللي داخل السالفة: +10 نقاط إذا صوّت صح (+15 إذا اتفقتم كلكم عليه). اللي برا السالفة: +20 نقطة إذا نجا من التصويت (+10 عند التعادل)، وزائد +15 نقطة إذا خمّن الكلمة صح من 8 خيارات.'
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
                      ? 'Describe the main word fast before the timer ends — without saying ANY of the 7 forbidden words!'
                      : 'اشرح الكلمة الرئيسية للمجموعة قبل انتهاء الوقت، لكن ممنوع تنطق أي واحدة من الـ 7 كلمات الممنوعة!'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<Users className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '1. Pick Category & Pass Phone' : '1. اختر التصنيف وابدأ الدور'}
                  desc={
                    isEn
                      ? 'Choose a category (or All) and hand the phone ONLY to the active speaker. You can toggle forbidden words on/off from the top button.'
                      : 'اختر التصنيف أو «الكل»، وامسك الجوال بحيث الشارح فقط يشوف الشاشة. تقدر تشغّل أو تطفي الكلمات الممنوعة من الزر اللي فوق.'
                  }
                />
                <GuideStep
                  icon={<Shield className="w-4 h-4 text-rose-500" />}
                  title={isEn ? '2. Give Clues Without Saying the 7 Forbidden Words' : '2. اشرح بدون ما تزلّ بالكلمات الممنوعة'}
                  desc={
                    isEn
                      ? 'Explain using ideas, situations, or opposites. If someone slips and says a forbidden word, hit the red BUZZER button (0 pts and next turn).'
                      : 'قرّب المعنى بأمثلة أو أوصاف مختلفة. لو نطقت كلمة ممنوعة بالغلط، اضغط زر جرس المخالفة الأحمر (0 نقطة وينتقل الدور).'
                  }
                />
                <GuideStep
                  icon={<Clock className="w-4 h-4 text-emerald-500" />}
                  title={isEn ? '3. Guess Fast & Pick Who Got It' : '3. اختر اللي عرف الكلمة بسرعة'}
                  desc={
                    isEn
                      ? 'When someone shouts the right answer, tap "Got It!" and select their name so both of you earn points!'
                      : 'أول ما واحد يقول الكلمة صح، اضغط «عرفوها!» واختر اسمه عشان تاخذون النقاط أنتم الاثنين.'
                  }
                />
              </div>

              <ScoreNote
                title={isEn ? 'Exact Scoring System' : 'طريقة حساب النقاط الحقيقية'}
                text={
                  isEn
                    ? '+15 pts each if guessed in the first half of the timer, +10 pts in the second half, +5 pts after time expires, and 0 pts on a forbidden-word buzzer.'
                    : '+15 نقطة لكل من الشارح واللي عرفها إذا انحزرت بأول نصف الوقت، و+10 نقاط بالنصف الثاني، و+5 نقاط فقط بعد انتهاء العداد، و0 عند جرس المخالفة.'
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
                      ? 'Act out the card with ZERO talking, whispering, or sound effects — pure hands, face & body moves!'
                      : 'ممنوع الكلام أو الهمس أو أي صوت! مثّل الكلمة بجسمك ويديك وتعابير وجهك فقط.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<Sparkles className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '1. Reveal Card Privately' : '1. اكشف الكرت بالسر'}
                  desc={
                    isEn
                      ? 'Only the actor reads the prompt, waits for the 3-2-1 countdown, then starts acting silently in front of everyone.'
                      : 'الممثل فقط يقرأ الكلمة، ينتظر العد التنازلي 3-2-1، ثم يبدأ التمثيل الصامت أمام الكل.'
                  }
                />
                <GuideStep
                  icon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  title={isEn ? '2. Tap "Guessed It!" & Pick the Winner' : '2. أول ما يعرفونها اضغط «عرفوها!»'}
                  desc={
                    isEn
                      ? 'When someone guesses right, tap the button and select who guessed first. You can swap a hard card or skip a turn anytime.'
                      : 'اختر اسم اللي عرف التمثيل أولاً حتى تنحسب له ولك النقاط. إذا الكرت صعب تقدر تبدّله ببطاقة أخرى.'
                  }
                />
              </div>

              <ScoreNote
                title={isEn ? 'Exact Scoring System' : 'طريقة حساب النقاط الحقيقية'}
                text={
                  isEn
                    ? 'Easy = 10 pts, Medium = 15 pts, Hard = 20 pts, PLUS +5 speed bonus in the first half of the timer (half points only after time expires).'
                    : 'سهل = 10 نقاط، متوسط = 15 نقطة، صعب = 20 نقطة، ومع مكافأة سرعة +5 نقاط بأول نصف الوقت (ونصف النقاط فقط بعد انتهاء العداد).'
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
                      · {isEn ? '3–14 Players · 2 Modes' : '3–14 لاعب · وضعان للحكم'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Classic social deduction! Choose Human Judge (host leads eyes-closed Night) OR Auto Judge (everyone plays eyes open like Out of the Loop).'
                      : 'لعبة الذكاء والشك! تقدر تختار «حكم بشري» أو «حكم آلي» عشان الكل يلعب بدون ما أحد يغمض عيونه.'}
                  </p>
                </div>
              </div>

              {/* Both Modes Side by Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--secondary)]">
                    <Crown className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Human Judge' : 'حكم بشري'}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Pick an external host or tap one player name. Everyone closes their eyes at Night; the Judge wakes each role in order and counts votes.'
                      : 'تختار حكم خارجي أو تضغط اسم لاعب ليكون هو الحكم. الكل يغمض بالليل والحكم يصحّي الأدوار بالترتيب ويسجّل القرارات.'}
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--accent-soft)] p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[var(--accent)]">
                    <Bot className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Auto Judge (New)' : 'حكم آلي (جديد)'}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                    {isEn
                      ? 'Everyone plays with EYES OPEN! Pass the phone privately on each Night turn. Even Citizens tap a suspicion screen so nobody reads your role.'
                      : 'الكل يلعب وعيونه مفتوحة مثل برا السالفة! تمررون الجوال بالسر في الليل والتصويت، حتى المواطن يطلع له خيار تمويه حتى ما ينكشف دوره.'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <GuideStep
                  icon={<Moon className="w-4 h-4 text-indigo-400" />}
                  title={isEn ? '1. Night Phase' : '1. مرحلة الليل'}
                  desc={
                    isEn
                      ? 'Mafia picks 1 victim, Silencer mutes 1 player for Day debate, Doctor saves 1 player, Sheikh checks 1 suspect (Mafia or Innocent), and Sniper may fire their 1 bullet.'
                      : 'المافيا تختار ضحية، ومافيا التسكيت يمنع لاعباً من الكلام غداً، والطبيب يحمي لاعباً، والشيخ يكشف هوية شخص، والقناص معه طلقة واحدة فقط.'
                  }
                />
                <GuideStep
                  icon={<MessageSquare className="w-4 h-4 text-[var(--accent)]" />}
                  title={isEn ? '2. Morning & Day Debate' : '2. إعلان الصباح ونقاش النهار'}
                  desc={
                    isEn
                      ? 'Find out who survived or fell (plus who is silenced today). Debate calmly to spot contradictions before the timer ends.'
                      : 'تطلع نتيجة الليل (من خرج ومن انحمى ومن تسكّت). تبدأون النقاش والشك لكشف المافيا قبل انتهاء العداد.'
                  }
                />
                <GuideStep
                  icon={<Vote className="w-4 h-4 text-rose-500" />}
                  title={isEn ? '3. Vote & Win Condition' : '3. التصويت وشروط الفوز'}
                  desc={
                    isEn
                      ? 'Vote out 1 suspect (or skip on a tie). Citizens win when ALL Mafia are out. Mafia wins the moment Mafia count equals or exceeds Citizens.'
                      : 'تصوتون لإخراج مشتبه (أو تخطي عند التعادل). يفوز الصالحون بخروج كل المافيا، وتفوز المافيا فور تساوي عددها مع الصالحين أو تفوقها.'
                  }
                />
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-extrabold text-[var(--text-muted)]">
                  {isEn ? 'All 7 Roles Explained' : 'شرح جميع الأدوار'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <RoleExplainerCard
                    role="mafia"
                    title={isEn ? 'Mafia' : 'المافيا'}
                    desc={
                      isEn
                        ? 'Votes who to eliminate every night and pretends to be innocent.'
                        : 'تختار ضحية كل ليلة وتمثل البراءة بالنهار.'
                    }
                  />
                  <RoleExplainerCard
                    role="mafia_silencer"
                    title={isEn ? 'Silencer Mafia (5+)' : 'مافيا التسكيت (5+)'}
                    desc={
                      isEn
                        ? 'Mutes 1 player during Day debate (can still vote).'
                        : 'يمنع لاعباً من الكلام طوال النهار (يصوت فقط).'
                    }
                  />
                  <RoleExplainerCard
                    role="mafia_mayor"
                    title={isEn ? 'Mafia Mayor (7+)' : 'عمدة المافيا (7+)'}
                    desc={
                      isEn
                        ? 'Leads the Mafia team and breaks Mafia vote ties.'
                        : 'تقود المافيا وترجّح القرار لو اختلفت أصواتهم.'
                    }
                  />
                  <RoleExplainerCard
                    role="doctor"
                    title={isEn ? 'Doctor' : 'الطبيب'}
                    desc={
                      isEn
                        ? 'Saves 1 player every night (can protect self).'
                        : 'يحمي لاعباً كل ليلة ويمكنه حماية نفسه.'
                    }
                  />
                  <RoleExplainerCard
                    role="sheikh"
                    title={isEn ? 'Sheikh (4+)' : 'الشيخ (4+)'}
                    desc={
                      isEn
                        ? 'Checks 1 suspect per night: Mafia or Innocent.'
                        : 'يكشف لاعب واحد كل ليلة: مافيا أم بريء.'
                    }
                  />
                  <RoleExplainerCard
                    role="sniper"
                    title={isEn ? 'Citizen Sniper (6+)' : 'قناص الصالحين (6+)'}
                    desc={
                      isEn
                        ? 'Has 1 lethal bullet for the entire match.'
                        : 'يملك طلقة واحدة قاتلة طوال اللعبة كلها.'
                    }
                  />
                </div>
              </div>

              <ScoreNote
                title={isEn ? 'Exact Scoring System' : 'طريقة حساب النقاط الحقيقية'}
                text={
                  isEn
                    ? '+3 pts for every Mafia member if Mafia wins; +2 pts for every Citizen-team player if Citizens win.'
                    : '+3 نقاط لكل فرد من المافيا إذا فازت المافيا، و+2 نقطتان لكل فرد من الصالحين إذا فاز الصالحون.'
                }
              />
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
    </div>,
    document.body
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
