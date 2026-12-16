// Offline-first Arabic Text-to-Speech engine with smart Neural/Enhanced voice ranking & automatic fallback

export interface ArabicVoiceOption {
  voice: SpeechSynthesisVoice;
  label: string;
  isNeural: boolean;
  isLocal: boolean;
}

let preferredVoiceURI = 'auto';
let preferredRate = 0.97;

export function setSpeechPreferences(prefs: { voiceURI?: string; rate?: number }) {
  if (typeof prefs.voiceURI === 'string') {
    preferredVoiceURI = prefs.voiceURI || 'auto';
  }
  if (typeof prefs.rate === 'number' && Number.isFinite(prefs.rate)) {
    preferredRate = Math.min(1.25, Math.max(0.7, prefs.rate));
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
  return /natural|neural|wavenet|studio|enhanced|premium|siri|hamed|zariyah|salma|shakir|online/i.test(
    name
  );
}

function scoreArabicVoice(voice: SpeechSynthesisVoice, online: boolean): number {
  let score = 0;
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();

  // Quality tier weighting
  if (/natural|neural|wavenet|studio/i.test(name)) score += 55;
  if (/enhanced|premium|siri/i.test(name)) score += 42;
  if (/hamed|zariyah|salma|shakir|majed|maged|tarik|laila|mariam/i.test(name)) score += 30;
  if (name.includes('google')) score += 22;

  // Penalize robotic legacy engines if better voices exist
  if (/espeak|pico/i.test(name)) score -= 30;

  // Regional Arabic clarity
  if (lang === 'ar-sa') score += 18;
  else if (lang === 'ar-ae' || lang === 'ar-kw' || lang === 'ar-qa') score += 15;
  else if (lang === 'ar-jo' || lang === 'ar-eg') score += 11;
  else if (lang.startsWith('ar')) score += 6;

  // Offline vs Online reliability
  if (!online) {
    score += voice.localService ? 80 : -120;
  } else if (voice.localService) {
    // Slight preference for local when tied so playback starts instantly
    score += 5;
  }

  return score;
}

function cleanVoiceLabel(voice: SpeechSynthesisVoice): string {
  const raw = voice.name
    .replace(/Microsoft\s+/i, '')
    .replace(/Google\s+/i, 'Google ')
    .replace(/Online\s*\(Natural\)/i, 'طبيعي')
    .trim();
  const tag = voice.localService ? 'أوفلاين' : 'جودة عالية';
  return `${raw} (${tag})`;
}

export function getArabicVoices(): ArabicVoiceOption[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return [];

  const online = isOnlineNow();
  return voices
    .filter((v) => v.lang.toLowerCase().startsWith('ar'))
    .sort((a, b) => scoreArabicVoice(b, online) - scoreArabicVoice(a, online))
    .map((voice) => ({
      voice,
      label: cleanVoiceLabel(voice),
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

function resolveBestVoice(preferLocalOnly = false): SpeechSynthesisVoice | null {
  const options = getArabicVoices();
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

export function speakArabic(
  text: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
  overrideOptions?: {
    rate?: number;
    voiceURI?: string;
    forceLocalFallback?: boolean;
  }
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    callbacks?.onError?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    let voice: SpeechSynthesisVoice | null = null;
    if (overrideOptions?.forceLocalFallback) {
      voice = resolveBestVoice(true);
    } else if (overrideOptions?.voiceURI && overrideOptions.voiceURI !== 'auto') {
      voice =
        getArabicVoices().find((o) => o.voice.voiceURI === overrideOptions.voiceURI)?.voice ||
        resolveBestVoice(false);
    } else {
      voice = resolveBestVoice(false);
    }

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'ar-SA';
    }

    utterance.rate = overrideOptions?.rate ?? preferredRate;
    utterance.pitch = 1.02;

    utterance.onstart = () => callbacks?.onStart?.();
    utterance.onend = () => callbacks?.onEnd?.();
    utterance.onerror = () => {
      // If a cloud/network voice failed (e.g. offline), automatically retry once with best local voice
      if (voice && !voice.localService && !overrideOptions?.forceLocalFallback) {
        speakArabic(text, callbacks, {
          ...overrideOptions,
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
