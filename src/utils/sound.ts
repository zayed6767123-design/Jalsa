// Synthesized Web Audio API sound effects (100% offline, rich & crisp gain)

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
  type: OscillatorType = 'triangle',
  volume = 0.22,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFX = {
  // Crisp, premium tactile arcade pop on every button press
  tap(enabled: boolean) {
    if (!enabled) return;
    playTone(460, 0.045, 'triangle', 0.17, 0, 620);
    playTone(920, 0.04, 'sine', 0.09, 0.01);
  },
  cardDeal(enabled: boolean) {
    if (!enabled) return;
    playTone(260, 0.055, 'triangle', 0.16, 0, 420);
    playTone(540, 0.07, 'sine', 0.14, 0.032, 680);
  },
  flip(enabled: boolean) {
    if (!enabled) return;
    playTone(300, 0.07, 'triangle', 0.16, 0, 480);
    playTone(640, 0.09, 'sine', 0.15, 0.045, 760);
  },
  stamp(enabled: boolean) {
    if (!enabled) return;
    playTone(190, 0.065, 'triangle', 0.22, 0, 130);
    playTone(520, 0.085, 'triangle', 0.16, 0.03);
  },
  countdown(enabled: boolean, go = false) {
    if (!enabled) return;
    if (go) {
      playTone(659.25, 0.11, 'triangle', 0.21, 0);
      playTone(987.77, 0.24, 'triangle', 0.24, 0.075);
      playTone(1318.5, 0.18, 'sine', 0.12, 0.08);
    } else {
      playTone(523.25, 0.11, 'triangle', 0.18, 0);
      playTone(783.99, 0.08, 'sine', 0.09, 0.01);
    }
  },
  drumroll(enabled: boolean) {
    if (!enabled) return;
    playTone(170, 0.07, 'triangle', 0.16, 0);
    playTone(195, 0.07, 'triangle', 0.17, 0.085);
    playTone(225, 0.07, 'triangle', 0.18, 0.17);
    playTone(260, 0.08, 'triangle', 0.2, 0.255);
    playTone(523.25, 0.28, 'triangle', 0.23, 0.35);
    playTone(783.99, 0.24, 'sine', 0.14, 0.36);
  },
  reveal(enabled: boolean) {
    if (!enabled) return;
    playTone(392, 0.12, 'triangle', 0.2, 0);
    playTone(523.25, 0.14, 'triangle', 0.21, 0.08);
    playTone(659.25, 0.26, 'triangle', 0.23, 0.16);
    playTone(1046.5, 0.22, 'sine', 0.12, 0.18);
  },
  tick(enabled: boolean, urgent = false) {
    if (!enabled) return;
    playTone(urgent ? 940 : 680, 0.07, 'triangle', urgent ? 0.22 : 0.13);
  },
  success(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.13, 'triangle', 0.21, 0);
    playTone(659.25, 0.15, 'triangle', 0.21, 0.085);
    playTone(783.99, 0.24, 'triangle', 0.24, 0.17);
    playTone(1046.5, 0.18, 'sine', 0.12, 0.19);
  },
  fanfare(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.12, 'triangle', 0.21, 0);
    playTone(659.25, 0.12, 'triangle', 0.21, 0.08);
    playTone(783.99, 0.13, 'triangle', 0.22, 0.16);
    playTone(1046.5, 0.36, 'triangle', 0.25, 0.25);
    playTone(1318.5, 0.28, 'sine', 0.14, 0.26);
  },
  buzzer(enabled: boolean) {
    if (!enabled) return;
    playTone(175, 0.18, 'sawtooth', 0.19, 0, 150);
    playTone(140, 0.3, 'sawtooth', 0.21, 0.14, 115);
  },
  timeUp(enabled: boolean) {
    if (!enabled) return;
    playTone(480, 0.2, 'triangle', 0.2, 0);
    playTone(340, 0.32, 'triangle', 0.21, 0.19);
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
