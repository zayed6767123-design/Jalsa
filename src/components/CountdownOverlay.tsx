import React, { useEffect, useState } from 'react';
import { AppLanguage } from '../types/game';
import { soundFX, triggerHaptic } from '../utils/sound';

interface CountdownOverlayProps {
  language?: AppLanguage;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  paused?: boolean;
  title?: string;
  onComplete: () => void;
}

export const CountdownOverlay: React.FC<CountdownOverlayProps> = ({
  language = 'ar',
  soundEnabled,
  vibrationEnabled,
  paused = false,
  title,
  onComplete,
}) => {
  const isEn = language === 'en';
  const [step, setStep] = useState<number>(3);

  useEffect(() => {
    if (paused) return;
    if (step > 0) {
      soundFX.countdown(soundEnabled, false);
      triggerHaptic(vibrationEnabled, 18);
      const t = window.setTimeout(() => setStep((s) => s - 1), 460);
      return () => window.clearTimeout(t);
    }

    soundFX.countdown(soundEnabled, true);
    triggerHaptic(vibrationEnabled, [25, 25]);
    const done = window.setTimeout(() => {
      onComplete();
    }, 420);
    return () => window.clearTimeout(done);
  }, [step, paused, soundEnabled, vibrationEnabled, onComplete]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onComplete}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onComplete();
      }}
      className="game-surface rounded-3xl border-2 border-[var(--accent)]/45 bg-[var(--bg-card)] p-6 min-h-[300px] flex flex-col items-center justify-center text-center gap-4 cursor-pointer select-none animate-card-deal"
    >
      {title && (
        <p className="text-xs font-extrabold text-[var(--text-muted)]">
          {title}
        </p>
      )}

      <div
        key={step}
        className="animate-countdown-pop w-28 h-28 rounded-3xl flex items-center justify-center shadow-lg"
        style={{
          backgroundColor: step === 0 ? 'var(--secondary)' : 'var(--accent)',
          color: step === 0 ? '#FFFFFF' : 'var(--accent-fg)',
        }}
      >
        <span className="font-display-ar text-5xl font-extrabold tabular-nums">
          {step > 0 ? step : isEn ? 'GO!' : 'ابدأ!'}
        </span>
      </div>

      <p className="text-xs font-bold text-[var(--text-muted)]">
        {isEn ? 'Get ready — tap to skip' : 'استعدوا — اضغط للتخطي'}
      </p>
    </div>
  );
};
