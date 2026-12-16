import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isSpeechSupported, speakArabic, stopSpeech } from '../utils/speech';

interface SpeakButtonProps {
  text: string;
  label?: string;
  variant?: 'pill' | 'icon';
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  label = 'اسمع',
  variant = 'pill',
  className = '',
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    setSpeaking(false);
    return () => {
      stopSpeech();
    };
  }, [text]);

  const handlePress = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isSpeechSupported()) {
      setUnsupported(true);
      window.setTimeout(() => setUnsupported(false), 2500);
      return;
    }

    if (speaking) {
      stopSpeech();
      setSpeaking(false);
      return;
    }

    setSpeaking(true);
    const started = speakArabic(text, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => {
        setSpeaking(false);
      },
    });

    if (!started) {
      setSpeaking(false);
      setUnsupported(true);
      window.setTimeout(() => setUnsupported(false), 2500);
    }
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handlePress}
        aria-label={`استماع: ${text}`}
        title={unsupported ? 'الصوت غير مدعوم هنا' : `اسمع: ${text}`}
        className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 ${
          speaking
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
            : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--accent)] hover:border-[var(--accent)]'
        } ${className}`}
      >
        {unsupported ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handlePress}
      className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-2 text-xs font-bold transition-all cursor-pointer active:scale-[0.97] ${
        speaking
          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
          : 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)] hover:border-[var(--accent)]'
      } ${className}`}
    >
      {unsupported ? (
        <>
          <VolumeX className="w-4 h-4 text-red-500" />
          <span>الصوت غير مدعوم هنا</span>
        </>
      ) : (
        <>
          <Volume2 className={`w-4 h-4 ${speaking ? 'animate-pulse' : ''}`} />
          <span>{speaking ? 'جاري النطق...' : label}</span>
        </>
      )}
    </button>
  );
};
