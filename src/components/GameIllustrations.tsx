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

/** 3D Fedora Hat & Mystery Mask Emblem for Mafia / لعبة المافيا */
export const Mafia3DArt: React.FC<IllustrationProps> = ({ className = 'w-16 h-16' }) => (
  <svg viewBox="0 0 96 96" fill="none" className={className} aria-hidden="true">
    <ellipse cx="48" cy="79" rx="28" ry="6" fill="rgba(0,0,0,0.18)" />
    <path
      d="M28 45L33 21C34 18 37 16 40 16H56C59 16 62 18 63 21L68 45H28Z"
      fill="var(--text-main)"
    />
    <path d="M29.5 39H66.5L68 45H28L29.5 39Z" fill="var(--secondary)" />
    <ellipse cx="48" cy="46" rx="34" ry="8" fill="var(--accent)" />
    <ellipse cx="48" cy="44" rx="32" ry="6.5" fill="var(--text-main)" fillOpacity="0.92" />
    <path
      d="M25 56C25 52 33 50 48 50C63 50 71 52 71 56C71 64 63 70 55 70C51 70 49.5 67 48 67C46.5 67 45 70 41 70C33 70 25 64 25 56Z"
      fill="var(--secondary)"
      stroke="#FFFFFF"
      strokeWidth="2"
    />
    <ellipse cx="37.5" cy="59" rx="6" ry="3.4" fill="#11131A" />
    <ellipse cx="58.5" cy="59" rx="6" ry="3.4" fill="#11131A" />
  </svg>
);

export type MafiaRoleArtKind =
  | 'mafia'
  | 'mafia_mayor'
  | 'mafia_silencer'
  | 'doctor'
  | 'sheikh'
  | 'sniper'
  | 'citizen'
  | 'judge';

export const MafiaRoleArt: React.FC<{ role: MafiaRoleArtKind; className?: string }> = ({
  role,
  className = 'w-12 h-12',
}) => {
  switch (role) {
    case 'mafia_mayor':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Mafia Fedora Base */}
          <path d="M18 30L22 17C23 14.5 25 13 28 13H36C39 13 41 14.5 42 17L46 30H18Z" fill="#18181B" />
          <rect x="19" y="25" width="26" height="4.5" fill="#DC2626" />
          <ellipse cx="32" cy="30" rx="22" ry="5.2" fill="#27272A" />
          {/* Golden Mayor Crown Badge */}
          <path
            d="M23 14L26 7L32 11L38 7L41 14H23Z"
            fill="#FBBF24"
            stroke="#92400E"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Crimson Mask */}
          <path
            d="M14 39C14 36 21 34 32 34C43 34 50 36 50 39C50 46 43 51 37 51C34.5 51 33 49 32 49C31 49 29.5 51 27 51C21 51 14 46 14 39Z"
            fill="#B91C1C"
            stroke="#FBBF24"
            strokeWidth="1.5"
          />
          <ellipse cx="24" cy="42" rx="4.5" ry="2.6" fill="#11131A" />
          <ellipse cx="40" cy="42" rx="4.5" ry="2.6" fill="#11131A" />
        </svg>
      );
    case 'mafia_silencer':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Dark Hood & Shadow Circle */}
          <circle cx="32" cy="30" r="19" fill="#18181B" stroke="#DC2626" strokeWidth="2.5" />
          {/* Masked Eyes */}
          <ellipse cx="25" cy="24" rx="4" ry="2.4" fill="#DC2626" />
          <ellipse cx="39" cy="24" rx="4" ry="2.4" fill="#DC2626" />
          {/* Silenced Mouth / Shush Emblem */}
          <rect x="20" y="34" width="24" height="10" rx="4" fill="#DC2626" />
          <path d="M24 37L40 41M40 37L24 41" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'mafia':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path d="M18 28L22 14C23 11.5 25 10 28 10H36C39 10 41 11.5 42 14L46 28H18Z" fill="#18181B" />
          <rect x="19" y="23" width="26" height="4.5" fill="#DC2626" />
          <ellipse cx="32" cy="28" rx="22" ry="5.5" fill="#27272A" />
          <path
            d="M14 37C14 34 21 32 32 32C43 32 50 34 50 37C50 44 43 49 37 49C34.5 49 33 47 32 47C31 47 29.5 49 27 49C21 49 14 44 14 37Z"
            fill="#DC2626"
          />
          <ellipse cx="24" cy="40" rx="4.5" ry="2.6" fill="#11131A" />
          <ellipse cx="40" cy="40" rx="4.5" ry="2.6" fill="#11131A" />
        </svg>
      );
    case 'sniper':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="#0EA5E9" fillOpacity="0.16" stroke="#0284C7" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="11" stroke="#0EA5E9" strokeWidth="2.8" />
          <path d="M32 7V17M32 47V57M7 32H17M47 32H57" stroke="#0284C7" strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="32" cy="32" r="4" fill="#EF4444" />
        </svg>
      );
    case 'doctor':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 8L52 16V31C52 44 43 53 32 57C21 53 12 44 12 31V16L32 8Z"
            fill="#10B981"
          />
          <rect x="28" y="20" width="8" height="24" rx="2.5" fill="#FFFFFF" />
          <rect x="20" y="28" width="24" height="8" rx="2.5" fill="#FFFFFF" />
        </svg>
      );
    case 'sheikh':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="28" cy="28" r="16" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="4.5" />
          <circle cx="28" cy="28" r="8" fill="var(--secondary)" fillOpacity="0.28" />
          <path d="M23 26L27 30L34 22" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 40L52 52" stroke="var(--secondary)" strokeWidth="6" strokeLinecap="round" />
          <circle cx="15" cy="14" r="2.8" fill="var(--secondary)" />
        </svg>
      );
    case 'judge':
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="14" y="48" width="36" height="6" rx="3" fill="var(--accent)" />
          <g transform="rotate(-35 32 28)">
            <rect x="22" y="13" width="20" height="12" rx="3.5" fill="var(--secondary)" />
            <rect x="29" y="25" width="6" height="22" rx="3" fill="var(--accent)" />
          </g>
        </svg>
      );
    case 'citizen':
    default:
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="var(--accent)" fillOpacity="0.16" stroke="var(--accent)" strokeWidth="3" />
          <path d="M21 34V47H43V34L32 22L21 34Z" fill="var(--accent)" />
          <path d="M17 33L32 18L47 33" stroke="var(--secondary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="28.5" y="36" width="7" height="11" rx="2" fill="var(--accent-fg)" />
        </svg>
      );
  }
};


