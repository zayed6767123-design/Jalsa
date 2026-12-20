import { AppLanguage, GameId } from '../types/game';
import { soundFX } from './sound';

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export function getShareableAppUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://jalsa.zayed6767123.workers.dev/';
  }
  const { origin, protocol } = window.location;
  if (protocol.startsWith('http')) {
    return `${origin}/`;
  }
  return 'https://jalsa.zayed6767123.workers.dev/';
}

export function getGameShareUrl(gameId: GameId): string {
  const base = getShareableAppUrl();
  return `${base}?game=${encodeURIComponent(gameId)}`;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    return true;
  } catch {
    return false;
  }
}

export function getInviteMessage(language: AppLanguage, gameId?: GameId): string {
  const url = gameId ? getGameShareUrl(gameId) : getShareableAppUrl();
  if (language === 'en') {
    if (gameId === 'mafia') {
      return `Let's play Mafia on one phone — offline, with Human or Auto Judge! Open now:\n${url}`;
    }
    if (gameId === 'bara-alsalfa') {
      return `Challenge us in Out of the Loop on Jalsa — offline party game!\n${url}`;
    }
    if (gameId === 'secret-word') {
      return `Try Secret Word (7 forbidden clues!) on Jalsa — offline!\n${url}`;
    }
    if (gameId === 'charades') {
      return `Let's play Charades on Jalsa — offline on one phone!\n${url}`;
    }
    return `Play Out of the Loop, Mafia, Secret Word & Charades on one phone — 100% offline!\n${url}`;
  }

  if (gameId === 'mafia') {
    return `تحدّانا بالمافيا على جوال واحد وبدون نت (بحكم بشري أو حكم آلي)! افتح اللعبة مباشرة:\n${url}`;
  }
  if (gameId === 'bara-alsalfa') {
    return `تحدّانا بلعبة برا السالفة على تطبيق جلسة بدون نت!\n${url}`;
  }
  if (gameId === 'secret-word') {
    return `جرّبوا كلمة السر مع 7 كلمات ممنوعة على جلسة بدون نت!\n${url}`;
  }
  if (gameId === 'charades') {
    return `تعالوا نلعب بدون كلام على تطبيق جلسة — جوال واحد وبدون نت!\n${url}`;
  }
  return `تطبيق جلسة: العب برا السالفة والمافيا وكلمة السر وبدون كلام على جوال واحد وبدون نت!\n${url}`;
}

export async function shareJalsaApp(
  language: AppLanguage,
  soundEnabled: boolean,
  gameId?: GameId
): Promise<ShareOutcome> {
  soundFX.tap(soundEnabled);
  const url = gameId ? getGameShareUrl(gameId) : getShareableAppUrl();
  const isEn = language === 'en';
  const title = isEn ? 'Jalsa — Offline Party Games' : 'جلسة — ألعاب الجماعة بدون نت';
  const text = getInviteMessage(language, gameId);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      soundFX.success(soundEnabled);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if share API is blocked
    }
  }

  const copied = await copyTextSafely(text);
  if (copied) {
    soundFX.success(soundEnabled);
    return 'copied';
  }
  return 'failed';
}

export interface RoundShareParams {
  language: AppLanguage;
  soundEnabled: boolean;
  gameId?: GameId;
  gameTitle: string;
  headline: string;
  highlight?: string;
  groupName?: string;
  topPlayers?: Array<{ name: string; roundScore: number }>;
}

export function buildRoundShareText(params: RoundShareParams): string {
  const { language, gameId, gameTitle, headline, highlight, groupName, topPlayers } = params;
  const isEn = language === 'en';
  const url = gameId ? getGameShareUrl(gameId) : getShareableAppUrl();

  const header = groupName
    ? isEn
      ? `Jalsa · ${gameTitle} (${groupName})`
      : `جلسة · ${gameTitle} (${groupName})`
    : isEn
      ? `Jalsa · ${gameTitle}`
      : `جلسة · ${gameTitle}`;

  const lines: string[] = [header, headline];
  if (highlight) {
    lines.push(highlight);
  }

  const scorers = (topPlayers || []).filter((p) => p.roundScore > 0).slice(0, 3);
  if (scorers.length > 0) {
    lines.push('');
    scorers.forEach((p, idx) => {
      const pts = isEn ? `+${p.roundScore} pts` : `+${p.roundScore} نقطة`;
      lines.push(`${idx + 1}. ${p.name} — ${pts}`);
    });
  }

  lines.push('');
  lines.push(
    isEn
      ? `Play the same game offline on one phone:\n${url}`
      : `جرّبوا نفس اللعبة مع شلتكم بدون نت وعلى جوال واحد:\n${url}`
  );

  return lines.join('\n');
}

export async function shareRoundResult(params: RoundShareParams): Promise<ShareOutcome> {
  const { language, soundEnabled, gameId } = params;
  soundFX.tap(soundEnabled);

  const isEn = language === 'en';
  const url = gameId ? getGameShareUrl(gameId) : getShareableAppUrl();
  const title = isEn ? 'Jalsa Round Result' : 'نتيجة جولة جلسة';
  const text = buildRoundShareText(params);

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      soundFX.success(soundEnabled);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if Web Share is unavailable/blocked
    }
  }

  const copied = await copyTextSafely(text);
  if (copied) {
    soundFX.success(soundEnabled);
    return 'copied';
  }
  return 'failed';
}
