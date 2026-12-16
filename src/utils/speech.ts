import { AppLanguage } from '../types/game';

// Offline-first Bilingual (Arabic & English) Text-to-Speech engine with Neural/Enhanced voice ranking & local fallback

export interface SpeechVoiceOption {
  voice: SpeechSynthesisVoice;
  label: string;
  isNeural: boolean;
  isLocal: boolean;
}

let preferredVoiceURI = 'auto';
let preferredRate = 0.97;
let preferredLanguage: AppLanguage = 'ar';

export function setSpeechPreferences(prefs: {
  voiceURI?: string;
  rate?: number;
  language?: AppLanguage;
}) {
  if (typeof prefs.voiceURI === 'string') {
    preferredVoiceURI = prefs.voiceURI || 'auto';
  }
  if (typeof prefs.rate === 'number' && Number.isFinite(prefs.rate)) {
    preferredRate = Math.min(1.25, Math.max(0.7, prefs.rate));
  }
  if (prefs.language === 'ar' || prefs.language === 'en') {
    preferredLanguage = prefs.language;
  }
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function isOnlineNow(): boolean {
  if (typeof navigator === 'undefined') return false;
  return navigator.onLine;
}

function isNeuralName(name: string): boolean {
  return /natural|neural|wavenet|studio|enhanced|premium|siri|hamed|zariyah|salma|shakir|online|aria|jenny|guy|ryan|sonia/i.test(
    name
  );
}

function scoreVoice(voice: SpeechSynthesisVoice, langTarget: AppLanguage, online: boolean): number {
  let score = 0;
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();

  // Quality tier weighting
  if (/natural|neural|wavenet|studio/i.test(name)) score += 55;
  if (/enhanced|premium|siri/i.test(name)) score += 42;
  if (/hamed|zariyah|salma|shakir|majed|maged|tarik|laila|mariam|aria|jenny|guy|samantha|daniel/i.test(name)) {
    score += 30;
  }
  if (name.includes('google')) score += 22;

  // Penalize robotic legacy engines if better voices exist
  if (/espeak|pico/i.test(name)) score -= 30;

  if (langTarget === 'ar') {
    if (lang === 'ar-jo' || lang === 'ar-eg' || lang === 'ar-lb') score += 16;
    else if (lang === 'ar-sa' || lang === 'ar-ae' || lang === 'ar-kw' || lang === 'ar-qa') score += 15;
    else if (lang.startsWith('ar')) score += 10;
  } else {
    if (lang === 'en-us' || lang === 'en-gb') score += 18;
    else if (lang.startsWith('en')) score += 10;
  }

  // Offline vs Online reliability
  if (!online) {
    score += voice.localService ? 80 : -120;
  } else if (voice.localService) {
    score += 5;
  }

  return score;
}

function cleanVoiceLabel(voice: SpeechSynthesisVoice, langTarget: AppLanguage): string {
  const naturalWord = langTarget === 'en' ? 'Natural' : 'طبيعي';
  const raw = voice.name
    .replace(/Microsoft\s+/i, '')
    .replace(/Google\s+/i, 'Google ')
    .replace(/Online\s*\(Natural\)/i, naturalWord)
    .trim();
  const tag =
    langTarget === 'en'
      ? voice.localService
        ? 'Offline'
        : 'HD'
      : voice.localService
        ? 'أوفلاين'
        : 'جودة عالية';
  return `${raw} (${tag})`;
}

export function getVoicesForLanguage(language: AppLanguage = preferredLanguage): SpeechVoiceOption[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return [];

  const online = isOnlineNow();
  const prefix = language === 'en' ? 'en' : 'ar';

  return voices
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    .sort((a, b) => scoreVoice(b, language, online) - scoreVoice(a, language, online))
    .map((voice) => ({
      voice,
      label: cleanVoiceLabel(voice, language),
      isNeural: isNeuralName(voice.name),
      isLocal: voice.localService,
    }));
}

export function subscribeVoicesChanged(callback: () => void): () => void {
  if (!isSpeechSupported()) return () => {};
  const synth = window.speechSynthesis;
  const handler = () => callback();
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', handler);
    return () => synth.removeEventListener('voiceschanged', handler);
  }
  const prev = synth.onvoiceschanged;
  synth.onvoiceschanged = handler;
  return () => {
    synth.onvoiceschanged = prev;
  };
}

function resolveBestVoice(language: AppLanguage, preferLocalOnly = false): SpeechSynthesisVoice | null {
  const options = getVoicesForLanguage(language);
  if (options.length === 0) return null;

  if (preferLocalOnly) {
    const local = options.find((o) => o.isLocal);
    return local ? local.voice : options[0].voice;
  }

  if (preferredVoiceURI && preferredVoiceURI !== 'auto') {
    const chosen = options.find((o) => o.voice.voiceURI === preferredVoiceURI);
    if (chosen) {
      if (chosen.isLocal || isOnlineNow()) return chosen.voice;
    }
  }

  return options[0].voice;
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors on unsupported WebViews
  }
}

export function speakText(
  text: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
  overrideOptions?: {
    language?: AppLanguage;
    rate?: number;
    voiceURI?: string;
    forceLocalFallback?: boolean;
  }
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    callbacks?.onError?.();
    return false;
  }

  const targetLang = overrideOptions?.language ?? preferredLanguage;

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    let voice: SpeechSynthesisVoice | null = null;
    if (overrideOptions?.forceLocalFallback) {
      voice = resolveBestVoice(targetLang, true);
    } else if (overrideOptions?.voiceURI && overrideOptions.voiceURI !== 'auto') {
      voice =
        getVoicesForLanguage(targetLang).find((o) => o.voice.voiceURI === overrideOptions.voiceURI)
          ?.voice || resolveBestVoice(targetLang, false);
    } else {
      voice = resolveBestVoice(targetLang, false);
    }

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = targetLang === 'en' ? 'en-US' : 'ar-SA';
    }

    utterance.rate = overrideOptions?.rate ?? preferredRate;
    utterance.pitch = 1.02;

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => {
      if (voice && !voice.localService && !overrideOptions?.forceLocalFallback) {
        speakText(text, callbacks, {
          ...overrideOptions,
          language: targetLang,
          forceLocalFallback: true,
        });
        return;
      }
      callbacks?.onError?.();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.();
    return false;
  }
}

// Keep backward-compatible alias
export const speakArabic = speakText;
