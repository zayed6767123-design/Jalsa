import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { AppLanguage } from '../types/game';
import { soundFX, triggerHaptic } from '../utils/sound';

interface CircularTimerProps {
  duration: number;
  autoStart?: boolean;
  externalPaused?: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  language?: AppLanguage;
  onExpire?: () => void;
  onTick?: (remainingSeconds: number) => void;
  resetKey?: string | number;
}

export const CircularTimer: React.FC<CircularTimerProps> = ({
  duration,
  autoStart = false,
  externalPaused = false,
  soundEnabled,
  vibrationEnabled,
  language = 'ar',
  onExpire,
  onTick,
  resetKey,
}) => {
  const isEn = language === 'en';
  const [remaining, setRemaining] = useState(duration);
  const [running, setRunning] = useState(autoStart && !externalPaused);
  const expiredFiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    setRemaining(duration);
    setRunning(autoStart && !externalPaused);
    expiredFiredRef.current = false;
    onTickRef.current?.(duration);
    // Only reset when a new turn/card starts or duration changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, autoStart, resetKey]);

  // Automatically pause timer when leaving the game screen or switching apps
  useEffect(() => {
    if (externalPaused) {
      setRunning(false);
    }
  }, [externalPaused]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        setRunning(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    onTickRef.current?.(remaining);
  }, [remaining]);

  useEffect(() => {
    if (!running || externalPaused) return;
    if (remaining <= 0) {
      if (!expiredFiredRef.current) {
        expiredFiredRef.current = true;
        setRunning(false);
        soundFX.timeUp(soundEnabled);
        triggerHaptic(vibrationEnabled, [100, 50, 100]);
        onExpireRef.current?.();
      }
      return;
    }

    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= 5) {
          soundFX.tick(soundEnabled, true);
          triggerHaptic(vibrationEnabled, 18);
        } else if (next > 5 && next <= 10) {
          soundFX.tick(soundEnabled, false);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, externalPaused, remaining, soundEnabled, vibrationEnabled]);

  const radius = 44;
  const stroke = 7;
  const boxSize = (radius + stroke) * 2;
  const circumference = 2 * Math.PI * radius;
  const progress = duration > 0 ? Math.max(0, remaining / duration) : 0;
  const dashOffset = circumference * (1 - progress);

  const isUrgent = remaining <= 10 && remaining > 0;
  const isCritical = remaining <= 5 && remaining > 0;
  const isFinished = remaining === 0;

  const ringColor =
    isFinished || isCritical ? '#EF4444' : isUrgent ? 'var(--secondary)' : 'var(--accent)';

  const handleToggle = () => {
    soundFX.tap(soundEnabled);
    if (remaining === 0) {
      expiredFiredRef.current = false;
      setRemaining(duration);
      setRunning(true);
    } else {
      setRunning((r) => !r);
    }
  };

  const handleReset = () => {
    soundFX.tap(soundEnabled);
    expiredFiredRef.current = false;
    setRemaining(duration);
    setRunning(false);
  };

  const isResumable = !running && remaining > 0 && remaining < duration;

  return (
    <div className="flex items-center justify-center gap-4">
      <div className="relative flex items-center justify-center">
        {isUrgent && running && (
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-red-500/20 blur-md animate-urgent-halo"
          />
        )}
        <svg width={boxSize} height={boxSize} className="-rotate-90 relative">
          <circle
            cx={boxSize / 2}
            cy={boxSize / 2}
            r={radius}
            fill="transparent"
            stroke="var(--border-card)"
            strokeWidth={stroke}
          />
          <circle
            cx={boxSize / 2}
            cy={boxSize / 2}
            r={radius}
            fill="transparent"
            stroke={ringColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`tabular-nums text-2xl font-extrabold ${
              isFinished || isCritical
                ? 'text-red-500'
                : isUrgent
                  ? 'text-[var(--secondary)]'
                  : 'text-[var(--text-main)]'
            }`}
          >
            {remaining}
          </span>
          <span className="text-[10px] font-bold text-[var(--text-muted)]">
            {isEn ? 'sec' : 'ث'}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={handleToggle}
          className="btn-arcade-soft min-h-[42px] flex items-center justify-center gap-2 rounded-xl border-2 border-[var(--border-card)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] hover:border-[var(--accent)] cursor-pointer"
        >
          {running ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{isEn ? 'Pause' : 'إيقاف'}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>
                {remaining === 0
                  ? isEn
                    ? 'Restart'
                    : 'إعادة'
                  : isResumable
                    ? isEn
                      ? 'Resume'
                      : 'متابعة'
                    : isEn
                      ? 'Start'
                      : 'تشغيل'}
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          aria-label={isEn ? 'Reset timer' : 'إعادة ضبط المؤقت'}
          className="btn-arcade-soft min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isEn ? 'Reset' : 'تصفير'}</span>
        </button>
      </div>
    </div>
  );
};
