import { AppLanguage } from '../types/game';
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

export async function shareJalsaApp(
  language: AppLanguage,
  soundEnabled: boolean
): Promise<ShareOutcome> {
  soundFX.tap(soundEnabled);
  const url = getShareableAppUrl();
  const isEn = language === 'en';
  const title = isEn ? 'Jalsa — Offline Party Games' : 'جلسة — ألعاب الجماعة بدون نت';
  const text = isEn
    ? 'Play Out of the Loop, Mafia, Secret Word & Charades together on one phone — offline!'
    : 'العب معنا برا السالفة، المافيا، كلمة السر، وبدون كلام على جوال واحد بدون نت!';

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url });
      soundFX.success(soundEnabled);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy if share API is blocked (e.g. iframe / desktop)
    }
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
    } else {
      const el = document.createElement('textarea');
      el.value = url;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    soundFX.success(soundEnabled);
    return 'copied';
  } catch {
    return 'failed';
  }
}
