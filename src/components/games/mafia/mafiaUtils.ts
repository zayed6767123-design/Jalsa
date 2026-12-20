import { Player } from '../../../types/game';

export type MafiaRole =
  | 'mafia_mayor'
  | 'mafia_silencer'
  | 'mafia'
  | 'doctor'
  | 'sheikh'
  | 'sniper'
  | 'citizen';

export type MafiaPhase =
  | 'setup'
  | 'reveal'
  | 'judge-handoff'
  | 'night'
  | 'auto-night'
  | 'morning'
  | 'day'
  | 'vote'
  | 'auto-vote'
  | 'vote-verdict'
  | 'results';

export interface MafiaParticipant {
  player: Player;
  role: MafiaRole;
  alive: boolean;
}

export function isMafiaTeam(role: MafiaRole): boolean {
  return role === 'mafia_mayor' || role === 'mafia_silencer' || role === 'mafia';
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getRoleDistribution(count: number): Record<MafiaRole, number> {
  // Exact Mafia lineup per player count:
  // 3-4: 1 Mafia only
  // 5-6: 1 Mafia + 1 Silencer Mafia (no Mayor)
  // 7+:  Mafia Mayor joins (3 Mafia total at 7-10, 4 Mafia total at 11-14)
  const mafia_mayor = count >= 7 ? 1 : 0;
  const mafia_silencer = count >= 5 ? 1 : 0;
  const mafia = count >= 11 ? 2 : 1;

  const doctor = 1;
  const sheikh = count >= 4 ? 1 : 0;
  const sniper = count >= 6 ? 1 : 0;

  const used = mafia_mayor + mafia_silencer + mafia + doctor + sheikh + sniper;
  const citizen = Math.max(0, count - used);

  return {
    mafia_mayor,
    mafia_silencer,
    mafia,
    doctor,
    sheikh,
    sniper,
    citizen,
  };
}

/**
 * Resolves multiple Mafia kill votes in Auto-Judge mode:
 * majority wins; alive Mafia Mayor breaks ties; remaining ties break randomly.
 */
export function resolveMafiaVotes(
  votes: Record<string, string>,
  participants: MafiaParticipant[]
): string | null {
  const aliveNonMafiaIds = new Set(
    participants.filter((p) => p.alive && !isMafiaTeam(p.role)).map((p) => p.player.id)
  );
  const aliveMafia = participants.filter((p) => p.alive && isMafiaTeam(p.role));
  const counts: Record<string, number> = {};

  aliveMafia.forEach((m) => {
    const targetId = votes[m.player.id];
    if (targetId && aliveNonMafiaIds.has(targetId)) {
      counts[targetId] = (counts[targetId] || 0) + 1;
    }
  });

  const entries = Object.entries(counts);
  if (entries.length === 0) return null;

  let maxVotes = 0;
  entries.forEach(([, v]) => {
    if (v > maxVotes) maxVotes = v;
  });
  const leaders = entries.filter(([, v]) => v === maxVotes).map(([id]) => id);
  if (leaders.length === 1) return leaders[0];

  const mayor = aliveMafia.find((m) => m.role === 'mafia_mayor');
  if (mayor) {
    const mayorPick = votes[mayor.player.id];
    if (mayorPick && leaders.includes(mayorPick)) {
      return mayorPick;
    }
  }

  return leaders[Math.floor(Math.random() * leaders.length)];
}

export function tallyAutoCityVotes(
  votes: Record<string, string>,
  aliveList: MafiaParticipant[]
): {
  counts: Record<string, number>;
  skipCount: number;
  maxVotes: number;
  leaders: MafiaParticipant[];
} {
  const aliveIds = new Set(aliveList.map((p) => p.player.id));
  const counts: Record<string, number> = {};
  let skipCount = 0;

  aliveList.forEach((voter) => {
    const choice = votes[voter.player.id];
    if (!choice || choice === 'skip') {
      skipCount += 1;
    } else if (aliveIds.has(choice)) {
      counts[choice] = (counts[choice] || 0) + 1;
    }
  });

  let maxVotes = 0;
  aliveList.forEach((p) => {
    const v = counts[p.player.id] ?? 0;
    if (v > maxVotes) maxVotes = v;
  });

  const leaders =
    maxVotes === 0 ? [] : aliveList.filter((p) => (counts[p.player.id] ?? 0) === maxVotes);

  return { counts, skipCount, maxVotes, leaders };
}

export function getRoleLabels(isEn: boolean): Record<MafiaRole, string> {
  return {
    mafia_mayor: isEn ? 'Mafia Mayor' : 'عمدة المافيا',
    mafia_silencer: isEn ? 'Silencer Mafia' : 'مافيا التسكيت',
    mafia: isEn ? 'Mafia' : 'مافيا',
    doctor: isEn ? 'Doctor' : 'طبيب',
    sheikh: isEn ? 'Sheikh' : 'شيخ',
    sniper: isEn ? 'Citizen Sniper' : 'قناص الصالحين',
    citizen: isEn ? 'Citizen' : 'مواطن',
  };
}

export function getRoleDescriptions(isEn: boolean): Record<MafiaRole, string> {
  return {
    mafia_mayor: isEn
      ? 'Mafia leader: you choose with the Mafia who gets eliminated each night. Your teammates are hidden until night falls.'
      : 'قائد المافيا: تختار من يُقتل بالليل مع المافيا. لن يظهر لك شركاؤك الآن حتى يبدأ الليل.',
    mafia_silencer: isEn
      ? 'Mafia Silencer: each night you silence 1 player so they cannot speak during Day debate (they can still vote).'
      : 'مافيا التسكيت: وظيفتك اختيار شخص واحد كل ليلة ليُمنع من الكلام طوال نقاش النهار (يصوّت فقط).',
    mafia: isEn
      ? 'Mafia member: take part in the night kill with the Mafia Mayor and blend in during the day.'
      : 'عضو المافيا: تشارك في تنفيذ القتل الليلي مع عمدة المافيا وتندمج مع الناس بالنهار.',
    doctor: isEn
      ? 'Point to one person each night to protect them from the Mafia attack.'
      : 'اختر شخصاً واحداً كل ليلة لإنقاذه من هجوم المافيا (يمكنك حماية نفسك).',
    sheikh: isEn
      ? 'Investigate one suspect each night to learn if they belong to the Mafia or are innocent.'
      : 'اسأل عن شخص واحد كل ليلة لتعرف هل هو من المافيا أم مواطن بريء.',
    sniper: isEn
      ? 'Citizen Sniper: you have ONE single lethal shot for the entire match! Save it wisely or take out a Mafia suspect at night.'
      : 'قناص الصالحين: معك طلقة واحدة فقط طوال اللعبة كلها! يمكنك إطلاقها لقتل شخص واحد في أي ليلة أو حفظها.',
    citizen: isEn
      ? 'Watch reactions closely during the day and help vote out the Mafia.'
      : 'راقب ردود الأفعال في النقاش وساهم بالتصويت لإخراج المافيا.',
  };
}
