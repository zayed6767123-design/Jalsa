import React from 'react';

interface IllustrationProps {
  className?: string;
}

/** 3D Layered Mystery Card Deck for برا السالفة / Out of the Loop */
export const BaraAlSalfa3DArt: React.FC<IllustrationProps> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
    {/* Back card shadow & depth */}
    <g transform="rotate(-12 44 50)">
      <rect x="20" y="18" width="46" height="60" rx="11" fill="rgba(0,0,0,0.22)" />
      <rect x="18" y="14" width="46" height="60" rx="11" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
    </g>
    {/* Front 3D hero card */}
    <g transform="rotate(8 52 50)">
      <rect x="30" y="20" width="48" height="62" rx="12" fill="rgba(0,0,0,0.25)" />
      <rect x="28" y="15" width="48" height="62" rx="12" fill="#FFFFFF" />
      <rect x="33" y="20" width="38" height="52" rx="8" fill="var(--secondary-soft)" stroke="var(--secondary)" strokeWidth="2" />
      {/* Bold question mark */}
      <path
        d="M46 37C46 32.5 50 30 53.5 30C57.5 30 60 32.5 60 36C60 39.5 56.5 41 53.5 43C52 44 52 46 52 48"
        stroke="var(--secondary)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="52" cy="56" r="2.8" fill="var(--secondary)" />
    </g>
    {/* Sparkle accent */}
    <path d="M18 24L20.5 18L23 24L29 26.5L23 29L20.5 35L18 29L12 26.5L18 24Z" fill="#FFFC00" />
  </svg>
);

/** 3D Padlock & Secret Key Card for كلمة السر / Secret Word */
export const SecretWord3DArt: React.FC<IllustrationProps> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
    {/* 3D Base platform shadow */}
    <ellipse cx="48" cy="80" rx="28" ry="6" fill="rgba(0,0,0,0.14)" />
    {/* Shackle */}
    <path
      d="M33 43V32C33 23.7 39.7 17 48 17C56.3 17 63 23.7 63 32V43"
      stroke="var(--text-muted)"
      strokeWidth="8"
      strokeLinecap="round"
    />
    <path
      d="M33 43V32C33 23.7 39.7 17 48 17C56.3 17 63 23.7 63 32V43"
      stroke="#FFFFFF"
      strokeOpacity="0.45"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* 3D Lock Body Extrusion */}
    <rect x="24" y="42" width="48" height="36" rx="11" fill="var(--accent)" />
    <rect x="24" y="38" width="48" height="34" rx="11" fill="var(--secondary)" />
    {/* Top specular highlight */}
    <rect x="29" y="42" width="38" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />
    {/* Keyhole */}
    <circle cx="48" cy="53" r="5" fill="#FFFFFF" />
    <path d="M46 55H50L51.5 64H44.5L46 55Z" fill="#FFFFFF" />
    {/* Forbidden slash badge */}
    <circle cx="72" cy="36" r="11" fill="#EF4444" stroke="var(--bg-card)" strokeWidth="2.5" />
    <path d="M67.5 31.5L76.5 40.5" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/** 3D Theater Stage Cards & Spotlight for بدون كلام / Charades */
export const Charades3DArt: React.FC<IllustrationProps> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
    {/* Spotlight cone */}
    <path d="M48 8L20 74H76L48 8Z" fill="var(--accent-soft)" />
    {/* Clapperboard 3D base */}
    <g transform="rotate(-6 48 54)">
      <rect x="20" y="36" width="56" height="40" rx="9" fill="var(--text-main)" fillOpacity="0.2" />
      <rect x="18" y="32" width="56" height="40" rx="9" fill="var(--accent)" />
      {/* Clapper top stripes */}
      <rect x="18" y="24" width="56" height="12" rx="5" fill="var(--text-main)" />
      <path d="M27 24L33 36M41 24L47 36M55 24L61 36" stroke="#FFFFFF" strokeWidth="4" />
      {/* Mute / silent wave center badge */}
      <circle cx="46" cy="54" r="11" fill="var(--accent-fg)" fillOpacity="0.18" />
      <path
        d="M41 54H37V50H41L46 46V58L41 54Z"
        fill="var(--accent-fg)"
      />
      <path d="M51 49L57 55M57 49L51 55" stroke="var(--secondary)" strokeWidth="3" strokeLinecap="round" />
    </g>
  </svg>
);

/** 3D Victory Trophy Illustration (zero emojis) */
export const Trophy3DArt: React.FC<IllustrationProps> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <ellipse cx="32" cy="56" rx="16" ry="3.5" fill="rgba(0,0,0,0.16)" />
    {/* Handles */}
    <path d="M18 18H12C10 18 9 20 9 23C9 28 13 31 19 31" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
    <path d="M46 18H52C54 18 55 20 55 23C55 28 51 31 45 31" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
    {/* Pedestal */}
    <rect x="27" y="38" width="10" height="10" fill="#D97706" />
    <rect x="20" y="48" width="24" height="6" rx="3" fill="#B45309" />
    <rect x="20" y="46" width="24" height="5" rx="2.5" fill="#F59E0B" />
    {/* Cup Body */}
    <path d="M17 13H47L44 31C43 37 38 41 32 41C26 41 21 37 20 31L17 13Z" fill="#FBBF24" />
    <path d="M32 13H47L44 31C43 37 38 41 32 41V13Z" fill="#F59E0B" />
    {/* Rim & highlight */}
    <rect x="15" y="10" width="34" height="5" rx="2.5" fill="#FDE68A" />
    <path d="M23 19L24.5 31" stroke="#FEF3C7" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
