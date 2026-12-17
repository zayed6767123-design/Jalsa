import React, { useId } from 'react';
import { CountryThemeId, ThemeId } from '../types/game';

interface ThemeEmblemProps {
  themeId: ThemeId;
  className?: string;
}

/**
 * Hand-crafted official crisp SVG flags for all 22 Arab League nations (zero emojis).
 */
export const ThemeEmblem: React.FC<ThemeEmblemProps> = ({ themeId, className = 'w-12 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `flag-${themeId}-${uid}`;

  const wrapFlag = (children: React.ReactNode) => (
    <svg viewBox="0 0 60 40" fill="none" className={className} aria-hidden="true">
      <clipPath id={clipId}>
        <rect x="1.5" y="1.5" width="57" height="37" rx="5" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>{children}</g>
      <rect
        x="1.5"
        y="1.5"
        width="57"
        height="37"
        rx="5"
        stroke="rgba(148,163,184,0.45)"
        strokeWidth="1.5"
      />
    </svg>
  );

  switch (themeId as CountryThemeId) {
    case 'jordan':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#111111" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#007A3D" />
          <path d="M0 0L27 20L0 40V0Z" fill="#CE1126" />
          <path
            d="M9.5 16.4L10.4 18.5L12.7 18.2L11.3 20.1L12.7 21.9L10.4 21.6L9.5 23.7L8.6 21.6L6.3 21.9L7.7 20.1L6.3 18.2L8.6 18.5L9.5 16.4Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'palestine':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#111111" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#007A3D" />
          <path d="M0 0L25 20L0 40V0Z" fill="#CE1126" />
        </>
      );

    case 'saudi':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="40" fill="#006C35" />
          {/* Shahada calligraphic bar */}
          <path
            d="M15 15H45M18 11.5V15M24 11V15M30 11.5V15M36 11V15M42 12V15"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Ceremonial Sword */}
          <path d="M16 26H43" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 23.8V28.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </>
      );

    case 'egypt':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#CE1126" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#111111" />
          {/* Eagle of Saladin crest */}
          <path d="M26 16.5H34L32.5 23.5H27.5L26 16.5Z" fill="#C09300" />
          <circle cx="30" cy="16" r="1.8" fill="#C09300" />
        </>
      );

    case 'uae':
      return wrapFlag(
        <>
          <rect x="16" y="0" width="44" height="13.5" fill="#00732F" />
          <rect x="16" y="13.3" width="44" height="13.5" fill="#FFFFFF" />
          <rect x="16" y="26.6" width="44" height="13.5" fill="#111111" />
          <rect x="0" y="0" width="16.5" height="40" fill="#FF0000" />
        </>
      );

    case 'iraq':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#CE1126" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#111111" />
          <path
            d="M19 20H27M32 20H41M22 17.5V22.5M35 17.5V22.5"
            stroke="#007A3D"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      );

    case 'syria':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#007A3D" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#111111" />
          {/* Three crimson stars */}
          <circle cx="19" cy="20" r="2.7" fill="#CE1126" />
          <circle cx="30" cy="20" r="2.7" fill="#CE1126" />
          <circle cx="41" cy="20" r="2.7" fill="#CE1126" />
        </>
      );

    case 'lebanon':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="10.5" fill="#EE161F" />
          <rect x="0" y="10.3" width="60" height="19.5" fill="#FFFFFF" />
          <rect x="0" y="29.6" width="60" height="10.5" fill="#EE161F" />
          <path d="M30 12L21 24.5H27L24 27.5H36L33 24.5H39L30 12Z" fill="#00A651" />
          <rect x="28.7" y="27" width="2.6" height="2" fill="#00A651" />
        </>
      );

    case 'kuwait':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#007A3D" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#CE1126" />
          <path d="M0 0L18 13.3V26.6L0 40V0Z" fill="#111111" />
        </>
      );

    case 'qatar':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="40" fill="#8A1538" />
          <path
            d="M0 0H18L23 2.5L18 5L23 7.5L18 10L23 12.5L18 15L23 17.5L18 20L23 22.5L18 25L23 27.5L18 30L23 32.5L18 35L23 37.5L18 40H0V0Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'bahrain':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="40" fill="#CE1126" />
          <path
            d="M0 0H16L22 4L16 8L22 12L16 16L22 20L16 24L22 28L16 32L22 36L16 40H0V0Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'oman':
      return wrapFlag(
        <>
          <rect x="16" y="0" width="44" height="13.5" fill="#FFFFFF" />
          <rect x="16" y="13.3" width="44" height="13.5" fill="#DB161B" />
          <rect x="16" y="26.6" width="44" height="13.5" fill="#008000" />
          <rect x="0" y="0" width="16.5" height="40" fill="#DB161B" />
          {/* Khanjar emblem */}
          <path d="M5 7L11 13M11 7L5 13M8 6V14" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );

    case 'yemen':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#CE1126" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#111111" />
        </>
      );

    case 'morocco':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="40" fill="#C1272D" />
          <path
            d="M30 10.5L32.6 18.2H40.7L34.1 22.9L36.6 30.6L30 25.8L23.4 30.6L25.9 22.9L19.3 18.2H27.4L30 10.5Z"
            stroke="#006233"
            strokeWidth="2.1"
            fill="none"
          />
        </>
      );

    case 'algeria':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="30" height="40" fill="#006633" />
          <rect x="30" y="0" width="30" height="40" fill="#FFFFFF" />
          <path
            d="M35 12.2C31.2 11.4 27.3 13.7 26.3 17.6C25.3 21.5 27.5 25.5 31.3 26.6C32.8 27 34.4 26.9 35.7 26.2C33.4 28.4 29.7 29.2 26.6 27.6C22.4 25.5 20.6 20.3 22.7 16.1C24.8 11.9 29.9 10.1 34.2 12.1L35 12.2Z"
            fill="#D21034"
          />
          <circle cx="34.5" cy="19.5" r="2.7" fill="#D21034" />
        </>
      );

    case 'tunisia':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="40" fill="#E70013" />
          <circle cx="30" cy="20" r="10.5" fill="#FFFFFF" />
          <circle cx="31.5" cy="20" r="7.5" fill="#E70013" />
          <circle cx="33.5" cy="20" r="6" fill="#FFFFFF" />
          <circle cx="34" cy="20" r="2.6" fill="#E70013" />
        </>
      );

    case 'libya':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="10.5" fill="#E70013" />
          <rect x="0" y="10.3" width="60" height="19.5" fill="#111111" />
          <rect x="0" y="29.6" width="60" height="10.5" fill="#239E46" />
          <circle cx="29" cy="20" r="5" fill="#FFFFFF" />
          <circle cx="30.6" cy="20" r="4.1" fill="#111111" />
          <circle cx="33.6" cy="20" r="1.8" fill="#FFFFFF" />
        </>
      );

    case 'sudan':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="13.5" fill="#D21034" />
          <rect x="0" y="13.3" width="60" height="13.5" fill="#FFFFFF" />
          <rect x="0" y="26.6" width="60" height="13.5" fill="#111111" />
          <path d="M0 0L24 20L0 40V0Z" fill="#007229" />
        </>
      );

    case 'mauritania':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="7" fill="#D01C1F" />
          <rect x="0" y="6.8" width="60" height="26.4" fill="#00A95C" />
          <rect x="0" y="33" width="60" height="7" fill="#D01C1F" />
          <path
            d="M21 20C21.5 24.5 25.3 27.8 30 27.8C34.7 27.8 38.5 24.5 39 20C36.8 22.8 33.6 24.3 30 24.3C26.4 24.3 23.2 22.8 21 20Z"
            fill="#FFD700"
          />
          <circle cx="30" cy="17.5" r="2.7" fill="#FFD700" />
        </>
      );

    case 'somalia':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="40" fill="#4189DD" />
          <path
            d="M30 10.5L32.4 17.8H40L33.9 22.2L36.2 29.5L30 25L23.8 29.5L26.1 22.2L20 17.8H27.6L30 10.5Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'djibouti':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="20" fill="#6AB2E7" />
          <rect x="0" y="20" width="60" height="20" fill="#12AD2B" />
          <path d="M0 0L25 20L0 40V0Z" fill="#FFFFFF" />
          <path
            d="M10 15.5L11.2 18.8H14.6L11.8 20.8L12.9 24.1L10 22.1L7.1 24.1L8.2 20.8L5.4 18.8H8.8L10 15.5Z"
            fill="#D7141A"
          />
        </>
      );

    case 'comoros':
    default:
      return wrapFlag(
        <>
          <rect x="0" y="0" width="60" height="10" fill="#FFC61E" />
          <rect x="0" y="10" width="60" height="10" fill="#FFFFFF" />
          <rect x="0" y="20" width="60" height="10" fill="#CE1126" />
          <rect x="0" y="30" width="60" height="10" fill="#3A75C4" />
          <path d="M0 0L26 20L0 40V0Z" fill="#3D8E33" />
          <path
            d="M10.5 14C7.7 14 5.5 16.7 5.5 20C5.5 23.3 7.7 26 10.5 26C8.8 25 8 22.8 8 20C8 17.2 8.8 15 10.5 14Z"
            fill="#FFFFFF"
          />
        </>
      );
  }
};
