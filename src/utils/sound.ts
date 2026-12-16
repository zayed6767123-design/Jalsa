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
