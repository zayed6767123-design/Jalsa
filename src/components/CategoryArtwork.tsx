import React from 'react';

interface CategoryArtworkProps {
  categoryId: string;
  className?: string;
}

export const CategoryArtwork: React.FC<CategoryArtworkProps> = ({
  categoryId,
  className = 'w-9 h-9',
}) => {
  switch (categoryId) {
    case 'animals':
      // Cute 3D Lion / Animal Silhouette & Paw Crest
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Ears */}
          <circle cx="18" cy="20" r="8" fill="var(--secondary)" />
          <circle cx="46" cy="20" r="8" fill="var(--secondary)" />
          <circle cx="18" cy="20" r="4" fill="var(--accent-soft)" />
          <circle cx="46" cy="20" r="4" fill="var(--accent-soft)" />
          {/* Fluffy mane / head base */}
          <circle cx="32" cy="36" r="20" fill="var(--secondary)" />
          <circle cx="32" cy="35" r="15" fill="var(--accent)" />
          {/* Muzzle */}
          <ellipse cx="32" cy="40" rx="8.5" ry="6.5" fill="var(--accent-fg)" fillOpacity="0.92" />
          {/* Eyes & Nose */}
          <circle cx="26" cy="31" r="2.2" fill="var(--accent-fg)" />
          <circle cx="38" cy="31" r="2.2" fill="var(--accent-fg)" />
          <path d="M29 38H35L32 42L29 38Z" fill="var(--secondary)" />
          <path
            d="M28.5 43.5C30 45 34 45 35.5 43.5"
            stroke="var(--accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'places':
      // City Skyline + Map Pin for Countries & Cities
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Ground base */}
          <rect x="8" y="51" width="48" height="5" rx="2.5" fill="var(--border-card)" />
          {/* Left building */}
          <rect x="11" y="29" width="13" height="23" rx="3" fill="var(--accent)" fillOpacity="0.78" />
          <rect x="14.5" y="33" width="2.5" height="3" rx="0.8" fill="var(--accent-fg)" />
          <rect x="18.5" y="33" width="2.5" height="3" rx="0.8" fill="var(--accent-fg)" />
          <rect x="14.5" y="39" width="2.5" height="3" rx="0.8" fill="var(--accent-fg)" />
          <rect x="18.5" y="39" width="2.5" height="3" rx="0.8" fill="var(--accent-fg)" />
          {/* Center tall tower */}
          <path d="M32 10L34 16H30L32 10Z" fill="var(--secondary)" />
          <rect x="24" y="16" width="16" height="36" rx="3.5" fill="var(--accent)" />
          <rect x="28" y="21" width="3" height="3.5" rx="0.8" fill="var(--accent-fg)" />
          <rect x="33" y="21" width="3" height="3.5" rx="0.8" fill="var(--accent-fg)" />
          <rect x="28" y="28" width="3" height="3.5" rx="0.8" fill="var(--accent-fg)" />
          <rect x="33" y="28" width="3" height="3.5" rx="0.8" fill="var(--accent-fg)" />
          <rect x="28" y="35" width="3" height="3.5" rx="0.8" fill="var(--accent-fg)" />
          <rect x="33" y="35" width="3" height="3.5" rx="0.8" fill="var(--accent-fg)" />
          <rect x="30" y="44" width="4" height="8" rx="1.5" fill="var(--secondary)" />
          {/* Right domed / modern building */}
          <rect x="40" y="25" width="13" height="27" rx="3" fill="var(--secondary)" />
          <rect x="43.5" y="30" width="2.5" height="3" rx="0.8" fill="#FFFFFF" />
          <rect x="47.5" y="30" width="2.5" height="3" rx="0.8" fill="#FFFFFF" />
          <rect x="43.5" y="37" width="2.5" height="3" rx="0.8" fill="#FFFFFF" />
          <rect x="47.5" y="37" width="2.5" height="3" rx="0.8" fill="#FFFFFF" />
        </svg>
      );

    case 'food':
      // Steaming Serving Cloche & Cup for Food & Drinks
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Steam waves */}
          <path d="M25 18C25 15 27.5 14 27.5 11" stroke="var(--secondary)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M32 16C32 13 34.5 12 34.5 9" stroke="var(--accent)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M39 18C39 15 41.5 14 41.5 11" stroke="var(--secondary)" strokeWidth="2.8" strokeLinecap="round" />
          {/* Top handle */}
          <circle cx="32" cy="22" r="3.5" fill="var(--secondary)" />
          {/* Dome */}
          <path d="M13 42C13 31 21.5 23 32 23C42.5 23 51 31 51 42H13Z" fill="var(--accent)" />
          {/* Dome highlight */}
          <path d="M20 36C21.5 31 25.5 28 30 27.5" stroke="var(--accent-fg)" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
          {/* Serving platter */}
          <rect x="9" y="42" width="46" height="6.5" rx="3.25" fill="var(--secondary)" />
          <rect x="17" y="49" width="30" height="4" rx="2" fill="var(--accent)" fillOpacity="0.55" />
        </svg>
      );

    case 'celebrities':
      // 3D Star Award & Spotlight for Celebrities
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Back glow halo */}
          <circle cx="32" cy="32" r="22" fill="var(--secondary-soft)" />
          {/* Ribbon tails */}
          <path d="M22 40L17 56L26 51L30 56L32 42Z" fill="var(--accent)" />
          <path d="M42 40L47 56L38 51L34 56L32 42Z" fill="var(--accent)" fillOpacity="0.82" />
          {/* Big 3D Star */}
          <path
            d="M32 10L38.2 22.6L52.1 24.6L42 34.4L44.4 48.2L32 41.7L19.6 48.2L22 34.4L11.9 24.6L25.8 22.6L32 10Z"
            fill="var(--secondary)"
            stroke="var(--bg-card)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="31" r="5" fill="#FFFFFF" fillOpacity="0.35" />
        </svg>
      );

    case 'clothes':
      // Stylized Shirt & Fashion Badge for Clothes & Accessories
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Shirt body */}
          <path
            d="M22 15L10 22L15 33L21 30V51H43V30L49 33L54 22L42 15C40 19 36.5 21 32 21C27.5 21 24 19 22 15Z"
            fill="var(--accent)"
          />
          {/* Collar accent */}
          <path
            d="M22 15C24.5 19.5 28 21.5 32 21.5C36 21.5 39.5 19.5 42 15"
            stroke="var(--secondary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Pocket */}
          <rect x="34" y="29" width="6.5" height="7.5" rx="1.8" fill="var(--secondary)" />
          {/* Hem stripe */}
          <rect x="21" y="47" width="22" height="4" fill="var(--secondary)" fillOpacity="0.85" />
        </svg>
      );

    case 'jobs':
      // Briefcase & Emblem for Jobs & Professions
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Handle */}
          <path d="M24 21V16C24 14.3 25.3 13 27 13H37C38.7 13 40 14.3 40 16V21" stroke="var(--secondary)" strokeWidth="4.5" strokeLinecap="round" />
          {/* Case bottom */}
          <rect x="11" y="21" width="42" height="31" rx="7" fill="var(--accent)" />
          {/* Top flap */}
          <path d="M11 28C11 24.1 14.1 21 18 21H46C49.9 21 53 24.1 53 28V33C53 34.7 51.7 36 50 36H14C12.3 36 11 34.7 11 33V28Z" fill="var(--secondary)" />
          {/* Center buckle */}
          <rect x="27.5" y="31" width="9" height="8" rx="2.5" fill="var(--bg-card)" stroke="var(--accent)" strokeWidth="2" />
        </svg>
      );

    case 'objects':
      // Cozy Sofa & Lamp for Home / Everyday Items
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Hanging lamp accent */}
          <path d="M32 8V15" stroke="var(--text-muted)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M23 23H41L37 15H27L23 23Z" fill="var(--secondary)" />
          {/* Sofa back */}
          <rect x="14" y="29" width="36" height="16" rx="5" fill="var(--accent)" fillOpacity="0.82" />
          {/* Armrests & seat */}
          <rect x="10" y="36" width="8" height="14" rx="4" fill="var(--accent)" />
          <rect x="46" y="36" width="8" height="14" rx="4" fill="var(--accent)" />
          <rect x="16" y="39" width="32" height="11" rx="3.5" fill="var(--secondary)" />
          {/* Sofa legs */}
          <rect x="14" y="50" width="4" height="4" rx="1.5" fill="var(--text-muted)" />
          <rect x="46" y="50" width="4" height="4" rx="1.5" fill="var(--text-muted)" />
        </svg>
      );

    case 'sports':
      // Championship Sport Ball & Motion Swoosh
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Motion arcs */}
          <path d="M10 22C13 17 17 13 22 10" stroke="var(--secondary)" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M42 54C47 51 51 47 54 42" stroke="var(--secondary)" strokeWidth="3.5" strokeLinecap="round" />
          {/* Ball base */}
          <circle cx="32" cy="32" r="20" fill="var(--accent)" />
          {/* Ball panels */}
          <path d="M32 23L40 29L37 38H27L24 29L32 23Z" fill="var(--accent-fg)" />
          <path d="M32 12V23M40 29L50 25M37 38L44 48M27 38L20 48M24 29L14 25" stroke="var(--secondary)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'transport':
      // Sleek Car Front Silhouette for Vehicles & Transport
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Wheels */}
          <rect x="13" y="42" width="9" height="10" rx="3" fill="var(--text-main)" />
          <rect x="42" y="42" width="9" height="10" rx="3" fill="var(--text-main)" />
          {/* Car roof & windshield */}
          <path d="M17 29L22 17H42L47 29H17Z" fill="var(--accent)" />
          <path d="M21 28L24.5 20H39.5L43 28H21Z" fill="var(--accent-fg)" fillOpacity="0.88" />
          {/* Car bumper body */}
          <rect x="10" y="28" width="44" height="17" rx="6" fill="var(--secondary)" />
          {/* Headlights & grille */}
          <circle cx="17" cy="36" r="3.5" fill="#FFFFFF" />
          <circle cx="47" cy="36" r="3.5" fill="#FFFFFF" />
          <rect x="25" y="34" width="14" height="5" rx="2.5" fill="var(--accent)" />
        </svg>
      );

    case 'tech':
      // 3D Gamepad Controller for Tech & Games
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Controller cord accent */}
          <path d="M32 13V19" stroke="var(--secondary)" strokeWidth="3.5" strokeLinecap="round" />
          {/* Controller shell */}
          <path
            d="M16 21H48C53 21 56 26 56 32L54 44C53.4 47.5 49.5 49 46.5 46.8L41 42H23L17.5 46.8C14.5 49 10.6 47.5 10 44L8 32C8 26 11 21 16 21Z"
            fill="var(--accent)"
          />
          {/* D-pad */}
          <path d="M20 27V36M15.5 31.5H24.5" stroke="var(--accent-fg)" strokeWidth="3.2" strokeLinecap="round" />
          {/* Action buttons */}
          <circle cx="43" cy="28" r="2.6" fill="var(--secondary)" />
          <circle cx="48" cy="32.5" r="2.6" fill="#FFFFFF" />
          <circle cx="43" cy="37" r="2.6" fill="#FFFFFF" />
          <circle cx="38" cy="32.5" r="2.6" fill="var(--secondary)" />
        </svg>
      );

    case 'actions':
      // Dynamic Running Silhouette & Speed Lines for Actions
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Speed lines */}
          <path d="M10 25H21M8 34H18M12 43H22" stroke="var(--secondary)" strokeWidth="3.2" strokeLinecap="round" />
          {/* Stylized figure */}
          <circle cx="38" cy="17" r="5.5" fill="var(--secondary)" />
          <path
            d="M27 29L36 25L44 31L51 28M36 25L32 39L24 50M34 38L44 43L47 53"
            stroke="var(--accent)"
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'characters':
      // Crown & Dramatic Mask Emblem for Characters & Things
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          {/* Crown */}
          <path
            d="M14 45L11 22L23 30L32 16L41 30L53 22L50 45H14Z"
            fill="var(--accent)"
            stroke="var(--secondary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Jewels */}
          <circle cx="32" cy="33" r="3.5" fill="var(--secondary)" />
          <circle cx="21" cy="36" r="2.4" fill="var(--accent-fg)" />
          <circle cx="43" cy="36" r="2.4" fill="var(--accent-fg)" />
          {/* Base band */}
          <rect x="14" y="45" width="36" height="6" rx="3" fill="var(--secondary)" />
        </svg>
      );

    case 'all':
    default:
      // 4-Tile Colorful Deck Grid for "All"
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="11" y="11" width="19" height="19" rx="5.5" fill="var(--accent)" />
          <rect x="34" y="11" width="19" height="19" rx="5.5" fill="var(--secondary)" />
          <rect x="11" y="34" width="19" height="19" rx="5.5" fill="var(--secondary)" fillOpacity="0.82" />
          <rect x="34" y="34" width="19" height="19" rx="5.5" fill="var(--accent)" fillOpacity="0.82" />
          <circle cx="20.5" cy="20.5" r="3.5" fill="var(--accent-fg)" />
          <path d="M43.5 16L47.5 20.5L43.5 25L39.5 20.5L43.5 16Z" fill="#FFFFFF" />
          <rect x="17" y="40" width="7" height="7" rx="2" fill="#FFFFFF" />
          <circle cx="43.5" cy="43.5" r="3.5" fill="var(--accent-fg)" />
        </svg>
      );
  }
};

interface CategoryIconBadgeProps {
  categoryId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const CategoryIconBadge: React.FC<CategoryIconBadgeProps> = ({
  categoryId,
  size = 'md',
  className = '',
}) => {
  const boxCls =
    size === 'sm'
      ? 'w-8 h-8 rounded-xl p-1'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl p-1.5'
        : 'w-10 h-10 rounded-xl p-1.5';

  return (
    <div
      className={`inline-flex items-center justify-center border border-[var(--border-card)] bg-[var(--bg-card)] shadow-xs shrink-0 ${boxCls} ${className}`}
    >
      <CategoryArtwork categoryId={categoryId} className="w-full h-full" />
    </div>
  );
};
