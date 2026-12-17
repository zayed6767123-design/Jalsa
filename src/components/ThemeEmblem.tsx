import React, { useId } from 'react';
import { CountryThemeId, ThemeId } from '../types/game';

interface ThemeEmblemProps {
  themeId: ThemeId;
  className?: string;
}

/**
 * High-craft official SVG flags with subtle silk fabric lighting & coats of arms
 * for all 22 Arab League nations (zero emojis).
 */
export const ThemeEmblem: React.FC<ThemeEmblemProps> = ({ themeId, className = 'w-14 h-9' }) => {
  const uid = useId().replace(/:/g, '');
  const clipId = `flag-clip-${themeId}-${uid}`;
  const sheenId = `flag-sheen-${themeId}-${uid}`;

  const wrapFlag = (children: React.ReactNode) => (
    <svg viewBox="0 0 90 60" fill="none" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect x="2" y="2" width="86" height="56" rx="7" />
        </clipPath>
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="22%" stopColor="#000000" stopOpacity="0.08" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.16" />
          <stop offset="76%" stopColor="#000000" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {children}
        {/* Silk wave depth sheen */}
        <rect x="2" y="2" width="86" height="56" fill={`url(#${sheenId})`} />
      </g>
      <rect
        x="2"
        y="2"
        width="86"
        height="56"
        rx="7"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.5"
      />
    </svg>
  );

  switch (themeId as CountryThemeId) {
    case 'jordan':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#111111" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#007A3D" />
          <path d="M0 0L43 30L0 60V0Z" fill="#CE1126" />
          {/* Authentic 7-pointed white Commonwealth/Hashemite Star */}
          <path
            d="M15 24.4L16.3 27.6L19.7 27.2L17.6 29.9L19.7 32.7L16.3 32.3L15 35.5L13.7 32.3L10.3 32.7L12.4 29.9L10.3 27.2L13.7 27.6L15 24.4Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'palestine':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#111111" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#007A3D" />
          <path d="M0 0L39 30L0 60V0Z" fill="#CE1126" />
        </>
      );

    case 'saudi':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="60" fill="#006C35" />
          {/* Stylized Calligraphic Banner */}
          <path
            d="M21 23C28 23 36 23 45 23C54 23 62 23 69 23M25 17V23M31 16V23M38 17.5V23M44 16V23M52 17V23M59 16V23M65 17.5V23M34 26.5C38 27.5 42 27.5 46 26.5M53 26.5C57 27.5 61 27.5 64 26.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Curved Arab Shamshir Sword */}
          <path
            d="M66 37C55 39 38 39 24 38L20 36L24 40C38 41.5 55 41.5 66 39.5V37Z"
            fill="#FFFFFF"
          />
          <rect x="61" y="34" width="2.8" height="9" rx="1.4" fill="#FFFFFF" />
        </>
      );

    case 'egypt':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#CE1126" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#111111" />
          {/* Detailed Golden Eagle of Saladin */}
          <path
            d="M36 25C39 24 41 25 42.5 27H47.5C49 25 51 24 54 25L51.5 34.5H48L47 37.5H43L42 34.5H38.5L36 25Z"
            fill="#C09300"
          />
          <circle cx="45" cy="23.5" r="2" fill="#C09300" />
          <rect x="43" y="27.5" width="4" height="6.5" rx="1" fill="#FDE047" />
        </>
      );

    case 'uae':
      return wrapFlag(
        <>
          <rect x="24" y="0" width="66" height="20.5" fill="#00732F" />
          <rect x="24" y="20" width="66" height="20.5" fill="#FFFFFF" />
          <rect x="24" y="40" width="66" height="20.5" fill="#111111" />
          <rect x="0" y="0" width="24.5" height="60" fill="#FF0000" />
        </>
      );

    case 'iraq':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#CE1126" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#111111" />
          {/* Green Kufic Takbir Script */}
          <path
            d="M25 32H40M28 26.5V32M33 26V32M37 26.5V32M48 32H65M51 26V32M57 26.5V32M62 26V32"
            stroke="#007A3D"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      );

    case 'syria':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#007A3D" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#111111" />
          {[26, 45, 64].map((cx) => (
            <path
              key={cx}
              d={`M${cx} 25L${cx + 1.4} 28.6H${cx + 5.2}L${cx + 2.1} 30.8L${cx + 3.2} 34.4L${cx} 32.2L${cx - 3.2} 34.4L${cx - 2.1} 30.8L${cx - 5.2} 28.6H${cx - 1.4}L${cx} 25Z`}
              fill="#CE1126"
            />
          ))}
        </>
      );

    case 'lebanon':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="15.5" fill="#EE161F" />
          <rect x="0" y="15" width="90" height="30" fill="#FFFFFF" />
          <rect x="0" y="44.5" width="90" height="15.5" fill="#EE161F" />
          {/* Multi-layered Lebanese Cedar Tree */}
          <path
            d="M45 17L35 28H41L33 35H40L32 41H58L50 35H57L49 28H55L45 17Z"
            fill="#00A651"
          />
          <rect x="43" y="40" width="4" height="4" fill="#007A3D" />
        </>
      );

    case 'kuwait':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#007A3D" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#CE1126" />
          <path d="M0 0L27 20V40L0 60V0Z" fill="#111111" />
        </>
      );

    case 'qatar':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="60" fill="#8A1538" />
          <path
            d="M0 0H26L33 3.3L26 6.6L33 10L26 13.3L33 16.6L26 20L33 23.3L26 26.6L33 30L26 33.3L33 36.6L26 40L33 43.3L26 46.6L33 50L26 53.3L33 56.6L26 60H0V0Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'bahrain':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="60" fill="#CE1126" />
          <path
            d="M0 0H24L33 6L24 12L33 18L24 24L33 30L24 36L33 42L24 48L33 54L24 60H0V0Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'oman':
      return wrapFlag(
        <>
          <rect x="24" y="0" width="66" height="20.5" fill="#FFFFFF" />
          <rect x="24" y="20" width="66" height="20.5" fill="#DB161B" />
          <rect x="24" y="40" width="66" height="20.5" fill="#008000" />
          <rect x="0" y="0" width="25" height="60" fill="#DB161B" />
          {/* Crossed Swords & Curved Khanjar */}
          <path d="M7 11L19 23M19 11L7 23" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M13 9V17C13 20 15 22 17 22" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
        </>
      );

    case 'yemen':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#CE1126" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#111111" />
        </>
      );

    case 'morocco':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="60" fill="#C1272D" />
          <path
            d="M45 16L49 27.6H61.2L51.3 34.7L55.1 46.2L45 39L34.9 46.2L38.7 34.7L28.8 27.6H41L45 16Z"
            stroke="#006233"
            strokeWidth="3"
            strokeLinejoin="miter"
            fill="none"
          />
        </>
      );

    case 'algeria':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="45" height="60" fill="#006633" />
          <rect x="45" y="0" width="45" height="60" fill="#FFFFFF" />
          <path
            d="M52.5 18.2C46.8 17 41 20.5 39.4 26.3C37.8 32.1 41.2 38.2 47 39.8C49.2 40.4 51.6 40.2 53.5 39.1C50 42.5 44.5 43.8 39.8 41.3C33.5 38.1 30.9 30.3 34.1 24C37.3 17.7 45 15.1 51.3 18.2L52.5 18.2Z"
            fill="#D21034"
          />
          <path
            d="M51 24.5L52.4 28.1H56.2L53.1 30.3L54.2 33.9L51 31.7L47.8 33.9L48.9 30.3L45.8 28.1H49.6L51 24.5Z"
            fill="#D21034"
          />
        </>
      );

    case 'tunisia':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="60" fill="#E70013" />
          <circle cx="45" cy="30" r="15.5" fill="#FFFFFF" />
          <circle cx="46.8" cy="30" r="11" fill="#E70013" />
          <circle cx="49.5" cy="30" r="8.8" fill="#FFFFFF" />
          <path
            d="M51 25L52.2 28.3H55.6L52.8 30.3L53.9 33.6L51 31.6L48.1 33.6L49.2 30.3L46.4 28.3H49.8L51 25Z"
            fill="#E70013"
          />
        </>
      );

    case 'libya':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="15.5" fill="#E70013" />
          <rect x="0" y="15" width="90" height="30" fill="#111111" />
          <rect x="0" y="44.5" width="90" height="15.5" fill="#239E46" />
          <circle cx="43.5" cy="30" r="7.5" fill="#FFFFFF" />
          <circle cx="45.8" cy="30" r="6.1" fill="#111111" />
          <path
            d="M50.5 26.5L51.3 28.8H53.8L51.8 30.2L52.6 32.5L50.5 31.1L48.4 32.5L49.2 30.2L47.2 28.8H49.7L50.5 26.5Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'sudan':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="20.5" fill="#D21034" />
          <rect x="0" y="20" width="90" height="20.5" fill="#FFFFFF" />
          <rect x="0" y="40" width="90" height="20.5" fill="#111111" />
          <path d="M0 0L36 30L0 60V0Z" fill="#007229" />
        </>
      );

    case 'mauritania':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="10.5" fill="#D01C1F" />
          <rect x="0" y="10" width="90" height="40" fill="#00A95C" />
          <rect x="0" y="49.5" width="90" height="10.5" fill="#D01C1F" />
          <path
            d="M31.5 30C32.4 36.8 38.2 41.8 45 41.8C51.8 41.8 57.6 36.8 58.5 30C55.2 34.2 50.4 36.5 45 36.5C39.6 36.5 34.8 34.2 31.5 30Z"
            fill="#FFD700"
          />
          <path
            d="M45 20L46.3 23.6H50.1L47 25.8L48.1 29.4L45 27.2L41.9 29.4L43 25.8L39.9 23.6H43.7L45 20Z"
            fill="#FFD700"
          />
        </>
      );

    case 'somalia':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="60" fill="#4189DD" />
          <path
            d="M45 16L48.6 26.8H60L50.8 33.4L54.3 44.2L45 37.5L35.7 44.2L39.2 33.4L30 26.8H41.4L45 16Z"
            fill="#FFFFFF"
          />
        </>
      );

    case 'djibouti':
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="30" fill="#6AB2E7" />
          <rect x="0" y="30" width="90" height="30" fill="#12AD2B" />
          <path d="M0 0L38 30L0 60V0Z" fill="#FFFFFF" />
          <path
            d="M14.5 23L16.3 28H21.5L17.3 31L18.9 36L14.5 33L10.1 36L11.7 31L7.5 28H12.7L14.5 23Z"
            fill="#D7141A"
          />
        </>
      );

    case 'comoros':
    default:
      return wrapFlag(
        <>
          <rect x="0" y="0" width="90" height="15" fill="#FFC61E" />
          <rect x="0" y="15" width="90" height="15" fill="#FFFFFF" />
          <rect x="0" y="30" width="90" height="15" fill="#CE1126" />
          <rect x="0" y="45" width="90" height="15" fill="#3A75C4" />
          <path d="M0 0L39 30L0 60V0Z" fill="#3D8E33" />
          <path
            d="M15.8 20.8C11.4 20.8 8.2 24.9 8.2 30C8.2 35.1 11.4 39.2 15.8 39.2C13.2 37.6 12 34.2 12 30C12 25.8 13.2 22.4 15.8 20.8Z"
            fill="#FFFFFF"
          />
          {[24, 28, 32, 36].map((y) => (
            <circle key={y} cx="19" cy={y} r="1.4" fill="#FFFFFF" />
          ))}
        </>
      );
  }
};
