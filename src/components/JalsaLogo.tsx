import React from 'react';
import { AppLanguage } from '../types/game';

interface JalsaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  language?: AppLanguage;
}

export const JalsaLogo: React.FC<JalsaLogoProps> = ({
  size = 'md',
  showText = true,
  language = 'ar',
}) => {
  const dim = size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`${dim} shrink-0`}
        aria-hidden="true"
      >
        <rect width="120" height="120" rx="28" fill="var(--accent)" />
        {/* Modern geometric Arabic wordmark symbol for جلسة */}
        <path d="M39 69H92" stroke="var(--accent-fg)" strokeWidth="6.5" strokeLinecap="round" />
        <path
          d="M78 55H89L94 61L79 69"
          stroke="var(--accent-fg)"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M70 38V69" stroke="var(--accent-fg)" strokeWidth="6.5" strokeLinecap="round" />
        <path
          d="M61 60V69M53.5 60V69M46 60V69"
          stroke="var(--accent-fg)"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        <circle cx="33.5" cy="62.5" r="6.5" stroke="var(--accent-fg)" strokeWidth="5.5" />
        <circle cx="29.5" cy="47.5" r="2.8" fill="var(--accent-fg)" />
        <circle cx="37.5" cy="47.5" r="2.8" fill="var(--accent-fg)" />
        <circle cx="86" cy="82" r="5.5" fill="var(--secondary)" />
      </svg>

      {showText && (
        <span className="font-display-ar text-xl font-bold tracking-tight text-[var(--text-main)] whitespace-nowrap">
          {language === 'en' ? 'Jalsa' : 'جلسة'}
        </span>
      )}
    </div>
  );
};
