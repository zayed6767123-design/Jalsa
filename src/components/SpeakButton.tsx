import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AppLanguage } from '../types/game';
import { isSpeechSupported, speakText, stopSpeech } from '../utils/speech';

interface SpeakButtonProps {
  text: string;
  label?: string;
  language?: AppLanguage;
  variant?: 'pill' | 'icon';
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  label,
  language = 'ar',
  variant = 'pill',
  className = '',
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [unsupported, setUnsupported] = useState(false);

  const isEn = language === 'en';
  const defaultLabel = label ?? (isEn ? 'Listen' : 'اسمع');
  const speakingLabel = isEn ? 'Speaking...' : 'جاري النطق...';
  const unsupportedLabel = isEn ? 'Voice not supported' : 'الصوت غير مدعوم هنا';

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
    const started = speakText(
      text,
      {
        onStart: () => setSpeaking(true),
        onEnd: () => setSpeaking(false),
        onError: () => {
          setSpeaking(false);
        },
      },
      { language }
    );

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
        aria-label={isEn ? `Listen: ${text}` : `استماع: ${text}`}
        title={unsupported ? unsupportedLabel : `${defaultLabel}: ${text}`}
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
          <span>{unsupportedLabel}</span>
        </>
      ) : (
        <>
          <Volume2 className={`w-4 h-4 ${speaking ? 'animate-pulse' : ''}`} />
          <span>{speaking ? speakingLabel : defaultLabel}</span>
        </>
      )}
    </button>
  );
};
