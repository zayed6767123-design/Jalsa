// Synthesized Web Audio API sound effects (100% offline)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFX = {
  tap(enabled: boolean) {
    if (!enabled) return;
    playTone(540, 0.055, 'triangle', 0.07);
  },
  cardDeal(enabled: boolean) {
    if (!enabled) return;
    playTone(280, 0.05, 'sine', 0.06, 0);
    playTone(460, 0.06, 'triangle', 0.07, 0.03);
  },
  flip(enabled: boolean) {
    if (!enabled) return;
    playTone(320, 0.07, 'sine', 0.08, 0);
    playTone(580, 0.08, 'triangle', 0.09, 0.045);
  },
  stamp(enabled: boolean) {
    if (!enabled) return;
    playTone(210, 0.06, 'square', 0.055, 0);
    playTone(420, 0.08, 'triangle', 0.09, 0.035);
  },
  countdown(enabled: boolean, go = false) {
    if (!enabled) return;
    if (go) {
      playTone(659.25, 0.1, 'triangle', 0.12, 0);
      playTone(880, 0.22, 'triangle', 0.14, 0.07);
    } else {
      playTone(493.88, 0.11, 'sine', 0.09);
    }
  },
  drumroll(enabled: boolean) {
    if (!enabled) return;
    playTone(170, 0.06, 'triangle', 0.07, 0);
    playTone(190, 0.06, 'triangle', 0.08, 0.09);
    playTone(210, 0.06, 'triangle', 0.09, 0.18);
    playTone(240, 0.07, 'triangle', 0.1, 0.27);
    playTone(523.25, 0.26, 'triangle', 0.14, 0.37);
  },
  reveal(enabled: boolean) {
    if (!enabled) return;
    playTone(392, 0.11, 'triangle', 0.1, 0);
    playTone(523.25, 0.14, 'triangle', 0.12, 0.08);
    playTone(659.25, 0.24, 'triangle', 0.14, 0.17);
  },
  tick(enabled: boolean, urgent = false) {
    if (!enabled) return;
    playTone(urgent ? 880 : 640, 0.065, 'sine', urgent ? 0.13 : 0.06);
  },
  success(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.13, 'triangle', 0.13, 0);
    playTone(659.25, 0.15, 'triangle', 0.13, 0.09);
    playTone(783.99, 0.22, 'triangle', 0.15, 0.18);
  },
  fanfare(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.11, 'triangle', 0.12, 0);
    playTone(659.25, 0.11, 'triangle', 0.12, 0.08);
    playTone(783.99, 0.12, 'triangle', 0.13, 0.16);
    playTone(1046.5, 0.34, 'triangle', 0.16, 0.25);
  },
  buzzer(enabled: boolean) {
    if (!enabled) return;
    playTone(165, 0.18, 'sawtooth', 0.11, 0);
    playTone(138, 0.28, 'sawtooth', 0.12, 0.15);
  },
  timeUp(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.2, 'triangle', 0.11, 0);
    playTone(330, 0.3, 'triangle', 0.11, 0.2);
  },
};

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 20) {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore on unsupported browsers
  }
}
