import React from 'react';
import { getThemeById } from '../data/themes';
import { CountryThemeId, ThemeId } from '../types/game';
import { ThemeEmblem } from './ThemeEmblem';

interface CountryBackdropProps {
  themeId: ThemeId;
}

/**
 * Full-screen atmospheric offline SVG landmark scenery + national flag motif
 * for all 22 Arab countries (e.g., Petra Al-Khazneh for Jordan, Dome of the Rock for Palestine, etc.).
 */
export const CountryBackdrop: React.FC<CountryBackdropProps> = ({ themeId }) => {
  const theme = getThemeById(themeId);
  if (theme.category !== 'countries') {
    return null;
  }

  const countryId = theme.id as CountryThemeId;
  const primary = theme.swatchPrimary;
  const secondary = theme.swatchSecondary;
  const isLight = !theme.isDark;

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Horizon Atmospheric Glow */}
      <div
        className="absolute inset-x-0 bottom-0 h-[70vh]"
        style={{
          background: isLight
            ? `radial-gradient(ellipse 85% 65% at 50% 95%, ${primary}22 0%, ${secondary}18 45%, transparent 80%)`
            : `radial-gradient(ellipse 90% 65% at 50% 92%, ${primary}38 0%, ${secondary}22 48%, transparent 82%)`,
        }}
      />

      {/* Official Country Flag Crest in Upper Background Corner */}
      <div
        className={`hidden sm:block absolute top-18 end-5 transition-opacity duration-500 ${
          isLight ? 'opacity-55' : 'opacity-45'
        }`}
      >
        <div className="rounded-xl overflow-hidden shadow-xl border border-white/15 rotate-2">
          <ThemeEmblem themeId={countryId} className="w-24 h-16" />
        </div>
      </div>

      {/* Mobile Subtle Corner Flag */}
      <div
        className={`sm:hidden absolute top-16 end-3 transition-opacity duration-500 ${
          isLight ? 'opacity-50' : 'opacity-40'
        }`}
      >
        <div className="rounded-lg overflow-hidden shadow-lg border border-white/15 rotate-2">
          <ThemeEmblem themeId={countryId} className="w-16 h-11" />
        </div>
      </div>

      {/* Iconic National Landmark Panorama */}
      <div
        className={`absolute inset-x-0 bottom-0 w-full flex justify-center ${
          isLight ? 'opacity-32' : 'opacity-55'
        }`}
      >
        <LandmarkScene countryId={countryId} primary={primary} secondary={secondary} />
      </div>
    </div>
  );
};

const LandmarkScene: React.FC<{
  countryId: CountryThemeId;
  primary: string;
  secondary: string;
}> = ({ countryId, primary, secondary }) => {
  switch (countryId) {
    case 'jordan':
      // البترا - الخزنة محفورة وسط صخور السيق الوردية
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[54vh] min-h-[300px] max-h-[500px]">
          <defs>
            <linearGradient id="petraRock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9B3D38" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#6E2825" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#2E1314" />
            </linearGradient>
            <linearGradient id="petraFacade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E68A73" />
              <stop offset="50%" stopColor="#C96452" />
              <stop offset="100%" stopColor="#7C2F2B" />
            </linearGradient>
          </defs>
          {/* Canyon Backdrop */}
          <path d="M0 120L180 65L330 95L385 40H815L870 95L1030 55L1200 115V460H0V120Z" fill="url(#petraRock)" />
          {/* Al-Khazneh Carved Cliff Recess */}
          <rect x="420" y="65" width="360" height="395" fill="#461A1B" opacity="0.8" />
          {/* Upper Broken Pediment & Tholos Rotunda */}
          <path d="M452 195L520 148V195H452Z M748 195L680 148V195H748Z" fill="url(#petraFacade)" />
          <rect x="458" y="192" width="284" height="14" rx="2" fill="#E38973" />
          {/* Central Tholos Dome & Urn */}
          <path d="M565 192V146H635V192H565Z" fill="url(#petraFacade)" />
          <path d="M558 148C565 120 582 110 600 108C618 110 635 120 642 148H558Z" fill="#DF7D67" />
          <circle cx="600" cy="96" r="10" fill="#F2AA92" />
          <rect x="597" y="80" width="6" height="14" fill="#F2AA92" />
          {/* Upper Columns */}
          {[472, 502, 578, 616, 692, 722].map((x) => (
            <rect key={x} x={x} y="196" width="12" height="82" fill="#DA7D68" />
          ))}
          {/* Main Entablature & Lower Triangle Pediment */}
          <polygon points="485,286 600,240 715,286" fill="#E8917A" stroke="#7A2C2A" strokeWidth="3" />
          <rect x="444" y="284" width="312" height="18" fill="#D5705C" />
          {/* Six Iconic Lower Corinthian Columns */}
          {[460, 508, 558, 632, 682, 730].map((x) => (
            <g key={x}>
              <rect x={x} y="302" width="16" height="136" fill="url(#petraFacade)" />
              <rect x={x - 3} y="300" width="22" height="9" rx="2" fill="#F1A58F" />
            </g>
          ))}
          {/* Grand Portal Sanctuary Door */}
          <rect x="580" y="330" width="40" height="108" fill="#2A0F11" />
          <polygon points="574,330 600,312 626,330" fill="#EB957D" />
          {/* Stairs & Ground */}
          <rect x="430" y="438" width="340" height="22" fill="#8C3934" />
          {/* Left & Right Framing Siq Canyon Cliffs */}
          <path d="M0 70L240 120L325 220L275 345L365 460H0V70Z" fill="#3B1517" />
          <path d="M1200 60L960 115L870 230L920 355L830 460H1200V60Z" fill="#3B1517" />
          {/* Horizon Desert Sandstone Glow */}
          <path d="M0 442Q600 426 1200 442V460H0Z" fill={primary} fillOpacity="0.35" />
        </svg>
      );

    case 'palestine':
      // قبة الصخرة المشرفة وأسوار القدس
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          {/* Distant Olive Hills */}
          <path d="M0 360Q300 300 600 335T1200 325V440H0Z" fill="#1E3327" />
          {/* Cypress silhouettes */}
          <path d="M270 365C265 300 282 225 292 205C302 225 318 300 314 365Z" fill="#14291E" />
          <path d="M890 365C886 305 900 235 910 215C920 235 934 305 930 365Z" fill="#14291E" />
          {/* Golden Dome */}
          <path d="M512 208C512 128 552 84 600 80C648 84 688 128 688 208H512Z" fill="#E5B842" />
          <path d="M600 80C648 84 688 128 688 208H600V80Z" fill="#C4931E" opacity="0.65" />
          {/* Crescent Finial */}
          <rect x="598" y="48" width="4" height="34" fill="#FDE047" />
          <path d="M602 44A9 9 0 1 0 611 55A7 7 0 1 1 602 44Z" fill="#FDE047" />
          {/* Drum & Octagonal Sanctuary Base */}
          <rect x="512" y="206" width="176" height="44" fill="#23483A" stroke="#E5B842" strokeWidth="2.5" />
          <rect x="425" y="250" width="350" height="125" fill="#2A4D3E" />
          <rect x="425" y="250" width="350" height="24" fill="#1D5C43" />
          {/* Arches */}
          {[452, 502, 552, 602, 652, 702].map((x) => (
            <path key={x} d={`M${x} 375V304A18 18 0 0 1 ${x + 36} 304V375Z`} fill="#13251C" stroke="#E5B842" strokeWidth="1.5" />
          ))}
          {/* Old City Battlement Walls */}
          <path d="M0 375H1200V440H0Z" fill="#16291F" />
          <path d="M40 375V350H90V375H140V350H190V375H240V350H290V375H910V350H960V375H1010V350H1060V375H1110V350H1160V375" fill="#213D2E" />
        </svg>
      );

    case 'egypt':
      // أهرامات الجيزة وأبو الهول
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <circle cx="880" cy="145" r="56" fill="#F59E0B" opacity="0.28" />
          {/* Menkaure Pyramid */}
          <polygon points="150,395 290,235 430,395" fill="#B78A38" />
          <polygon points="290,235 430,395 315,395" fill="#7D5B1F" />
          {/* Khafre Pyramid */}
          <polygon points="340,395 570,115 800,395" fill="#DDA94B" />
          <polygon points="570,115 800,395 610,395" fill="#9A6F26" />
          {/* Khufu Pyramid */}
          <polygon points="645,395 885,95 1125,395" fill="#E8B95C" />
          <polygon points="885,95 1125,395 920,395" fill="#A67A2A" />
          {/* Great Sphinx */}
          <path d="M405 398L425 360L535 360L555 322C565 304 590 302 602 318L614 352L638 386V398H405Z" fill="#7C591E" />
          {/* Nile & Desert Sand Foreground */}
          <path d="M0 392Q350 374 700 394T1200 388V440H0Z" fill="#3C2D14" />
        </svg>
      );

    case 'saudi':
      // برج المملكة ومدائن صالح (العلا) والنخيل
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[280px] max-h-[480px]">
          {/* AlUla Hegra Sandstone Outcrop & Tomb */}
          <path d="M60 395L95 215L145 190H250L290 225L320 395H60Z" fill="#173826" />
          <rect x="148" y="252" width="104" height="143" fill="#0F281A" stroke={secondary} strokeWidth="2" />
          <path d="M136 252L160 224H240L264 252H136Z" fill="#214D35" />
          {/* Kingdom Centre Tower */}
          <path d="M535 395L555 68H645L665 395H535Z" fill="#19422C" />
          <path d="M565 110C572 185 628 185 635 110L630 85H570L565 110Z" fill="#0A1610" />
          <rect x="560" y="92" width="80" height="7" rx="3.5" fill={secondary} />
          {/* Al Faisaliah Spire */}
          <polygon points="755,395 790,125 825,395" fill="#133322" />
          <circle cx="790" cy="182" r="14" fill={secondary} opacity="0.85" />
          {/* Palm silhouettes */}
          <path d="M975 395V275M975 275C950 250 930 258 918 274M975 275C998 250 1018 258 1030 274M975 275C955 245 940 240 932 238M975 275C995 245 1010 240 1018 238" stroke="#1E5236" strokeWidth="5" strokeLinecap="round" />
          <path d="M0 392H1200V440H0Z" fill="#0D2317" />
        </svg>
      );

    case 'uae':
      // برج خليفة وبرج العرب
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[55vh] min-h-[300px] max-h-[500px]">
          {/* Distant Marina Skyline */}
          <rect x="120" y="290" width="44" height="125" fill="#1A2232" />
          <rect x="180" y="250" width="52" height="165" fill="#212B3D" />
          <rect x="920" y="265" width="48" height="150" fill="#1A2232" />
          <rect x="990" y="300" width="44" height="115" fill="#212B3D" />
          {/* Burj Khalifa */}
          <rect x="596" y="26" width="8" height="390" fill="#94A3B8" />
          <rect x="585" y="105" width="30" height="310" fill="#475569" />
          <rect x="570" y="175" width="60" height="240" fill="#334155" />
          <rect x="550" y="245" width="100" height="170" fill="#263144" />
          <rect x="526" y="310" width="148" height="105" fill="#1E2738" />
          {/* Burj Al Arab Sail */}
          <path d="M320 415V195C385 235 415 320 395 415H320Z" fill="#38BDF8" fillOpacity="0.45" />
          <line x1="316" y1="175" x2="316" y2="415" stroke="#E2E8F0" strokeWidth="6" />
          <path d="M318 228H352" stroke="#E2E8F0" strokeWidth="4" />
          <path d="M0 412Q600 398 1200 412V460H0Z" fill="#121824" />
        </svg>
      );

    case 'iraq':
      // ملوية سامراء وبوابة عشتار
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          {/* Ishtar Gate Right */}
          <rect x="740" y="220" width="180" height="175" fill="#1D4ED8" fillOpacity="0.45" stroke="#38BDF8" strokeWidth="2.5" />
          <path d="M798 395V310A32 32 0 0 1 862 310V395Z" fill="#11131A" />
          {/* Malwiya Spiral Minaret */}
          <rect x="330" y="345" width="210" height="50" fill="#475569" />
          <polygon points="360,345 435,92 510,345" fill="#94A3B8" />
          <path d="M356 340L502 310M372 288L490 262M390 236L478 214M406 184L465 166M420 138L452 126" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
          <rect x="422" y="72" width="26" height="24" rx="4" fill="#CBD5E1" />
          <path d="M0 394H1200V440H0Z" fill="#181C26" />
        </svg>
      );

    case 'syria':
      // قلعة حلب ونواعير حماة
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          {/* Citadel of Aleppo */}
          <polygon points="320,395 415,245 785,245 880,395" fill="#1D2B24" />
          <rect x="435" y="165" width="330" height="82" fill="#2B4236" />
          <rect x="565" y="135" width="70" height="112" fill="#355243" />
          <path d="M585 245V205A15 15 0 0 1 615 205V245Z" fill="#111513" />
          {/* Giant Noria Waterwheel */}
          <circle cx="240" cy="315" r="78" stroke={secondary} strokeWidth="6" fill="none" />
          <circle cx="240" cy="315" r="54" stroke={primary} strokeWidth="3" fill="none" />
          {[0, 45, 90, 135].map((deg) => (
            <line key={deg} x1="240" y1="237" x2="240" y2="393" stroke={secondary} strokeWidth="3" transform={`rotate(${deg} 240 315)`} />
          ))}
          <path d="M0 395H1200V440H0Z" fill="#141E19" />
        </svg>
      );

    case 'lebanon':
      // صخرة الروشة والأرز
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          {/* Mount Lebanon Ridge */}
          <path d="M0 350L220 225L450 295L710 210L980 285L1200 235V440H0Z" fill="#CBD5E1" />
          {/* Cedar Crest Silhouette */}
          <path d="M225 225L185 275H210L195 292H255L240 275H265L225 225Z" fill="#059669" />
          {/* Raouche Sea Stack Arch */}
          <path d="M475 395C475 295 510 195 565 190C620 195 660 285 665 395H610C605 325 585 295 565 295C545 295 525 325 522 395H475Z" fill="#475569" />
          <path d="M710 395C715 315 740 245 775 245C810 245 830 315 838 395H710Z" fill="#64748B" />
          {/* Mediterranean Waves */}
          <path d="M0 388Q150 375 300 388T600 388T900 388T1200 388V440H0Z" fill="#0284C7" fillOpacity="0.35" />
        </svg>
      );

    case 'kuwait':
      // أبراج الكويت
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[280px] max-h-[480px]">
          {/* Tower 1 (Main Tallest with Two Spheres) */}
          <polygon points="440,395 452,85 458,85 470,395" fill="#94A3B8" />
          <circle cx="455" cy="245" r="38" fill="#0284C7" stroke="#E2E8F0" strokeWidth="3" />
          <circle cx="455" cy="155" r="22" fill="#0EA5E9" stroke="#E2E8F0" strokeWidth="2.5" />
          {/* Tower 2 (Medium with One Sphere) */}
          <polygon points="622,395 632,145 638,145 648,395" fill="#94A3B8" />
          <circle cx="635" cy="248" r="31" fill="#0284C7" stroke="#E2E8F0" strokeWidth="3" />
          {/* Tower 3 (Needle Tower) */}
          <polygon points="786,395 793,195 797,195 804,395" fill="#CBD5E1" />
          <path d="M0 392Q600 378 1200 392V440H0Z" fill="#0E292E" />
        </svg>
      );

    case 'qatar':
      // متحف الفن الإسلامي وأفق الدوحة
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          {/* West Bay Towers (Tornado / Aspire / Burj Doha) */}
          <rect x="200" y="210" width="48" height="185" rx="24" fill="#3B1A26" />
          <path d="M310 395C315 245 322 145 340 125C358 145 365 245 370 395Z" fill="#4C2231" />
          {/* Museum of Islamic Art Stepped Limestone */}
          <rect x="515" y="265" width="230" height="130" fill="#5D2A3C" />
          <rect x="545" y="215" width="170" height="52" fill="#74364B" />
          <rect x="580" y="168" width="100" height="48" fill="#8A1538" />
          <path d="M610 395V315A20 20 0 0 1 650 315V395Z" fill="#230E16" />
          {/* Lusail Crescent Tower */}
          <path d="M875 395C875 265 925 225 965 225C1005 225 1055 265 1055 395H1015C1015 305 985 275 965 275C945 275 915 305 915 395H875Z" fill="#5D2A3C" />
          <path d="M0 394H1200V440H0Z" fill="#240D16" />
        </svg>
      );

    case 'bahrain':
      // مركز البحرين التجاري (التوربينات التوأم)
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[280px] max-h-[480px]">
          {/* Left Sail Tower */}
          <path d="M470 395L505 85C540 165 550 280 545 395H470Z" fill="#3B4252" />
          {/* Right Sail Tower */}
          <path d="M655 395C650 280 660 165 695 85L730 395H655Z" fill="#3B4252" />
          {/* 3 Iconic Turbine Skybridges */}
          {[195, 255, 315].map((y) => (
            <g key={y}>
              <line x1="538" y1={y} x2="662" y2={y} stroke="#E2E8F0" strokeWidth="5" />
              <circle cx="600" cy={y} r="14" fill="none" stroke={secondary} strokeWidth="2.5" />
              <path d={`M600 ${y - 12}V${y + 12}M589 ${y + 6}L611 ${y - 6}`} stroke="#FFFFFF" strokeWidth="2" />
            </g>
          ))}
          <path d="M0 392H1200V440H0Z" fill="#261317" />
        </svg>
      );

    case 'oman':
      // قلعة نزوى وجامع السلطان قابوس وجبال الحجر
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <path d="M0 355L185 245L360 325L560 250L820 335L1040 235L1200 315V440H0Z" fill="#231E1B" />
          {/* Nizwa Cylindrical Drum Fort */}
          <rect x="440" y="210" width="220" height="185" fill="#463C35" />
          <path d="M440 210V190H465V210H490V190H515V210H540V190H565V210H590V190H615V210H640V190H660V210" fill="#5D5047" />
          {/* Grand Mosque Dome & Minaret */}
          <rect x="755" y="135" width="24" height="260" fill="#5D5047" />
          <polygon points="752,135 767,95 782,135" fill="#D4AF37" />
          <path d="M680 315C680 265 715 242 745 242C775 242 810 265 810 315Z" fill="#6E5F54" />
          <path d="M0 394H1200V440H0Z" fill="#1C1715" />
        </svg>
      );

    case 'yemen':
      // دار الحجر في وادي ظهر (صنعاء)
      return (
        <svg viewBox="0 0 1200 450" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          {/* Rocky Wadi Dhar Spire */}
          <path d="M450 405L495 250L705 250L755 405H450Z" fill="#3B2B23" />
          {/* Iconic Multi-story Stone & Qamariya Palace */}
          <rect x="520" y="145" width="160" height="110" fill="#7C4D3A" />
          <rect x="545" y="95" width="110" height="52" fill="#925D47" />
          {/* Decorative White Sana'ani Windows */}
          {[540, 580, 620, 650].map((x) => (
            <rect key={x} x={x} y="165" width="14" height="20" rx="7" fill="#FDE68A" opacity="0.85" />
          ))}
          {[560, 595, 630].map((x) => (
            <rect key={x} x={x} y="110" width="14" height="18" rx="7" fill="#FDE68A" opacity="0.85" />
          ))}
          <path d="M0 402H1200V450H0Z" fill="#231915" />
        </svg>
      );

    case 'morocco':
      // صومعة الكتبية والحسن الثاني
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[280px] max-h-[480px]">
          {/* Grand Moroccan Minaret */}
          <rect x="542" y="115" width="116" height="280" fill="#5D2A31" stroke="#E2B887" strokeWidth="2.5" />
          <rect x="568" y="65" width="64" height="52" fill="#74363F" />
          <path d="M578 65C582 46 618 46 622 65H578Z" fill="#EAB308" />
          <line x1="600" y1="30" x2="600" y2="52" stroke="#EAB308" strokeWidth="4" />
          {/* Moorish Horseshoe Arch Windows */}
          {[565, 608].map((x) => (
            <path key={x} d={`M${x} 230V175A13 13 0 0 1 ${x + 26} 175V230Z`} fill="#240F13" />
          ))}
          {/* Side Mosque Courtyard */}
          <rect x="330" y="305" width="212" height="90" fill="#462026" />
          <rect x="658" y="305" width="212" height="90" fill="#462026" />
          <path d="M0 394H1200V440H0Z" fill="#291216" />
        </svg>
      );

    case 'algeria':
      // مقام الشهيد
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[280px] max-h-[480px]">
          {/* Three Iconic Palm-Rib Arches Meeting in Sky */}
          <path d="M465 395C470 255 510 140 588 70L600 90C545 160 515 265 512 395H465Z" fill="#3B6E52" />
          <path d="M735 395C730 255 690 140 612 70L600 90C655 160 685 265 688 395H735Z" fill="#3B6E52" />
          <path d="M582 395L592 75H608L618 395H582Z" fill="#4D8C69" />
          {/* Eternal Flame Cup */}
          <ellipse cx="600" cy="365" rx="34" ry="12" fill="#D21034" opacity="0.8" />
          <path d="M0 394H1200V440H0Z" fill="#13241B" />
        </svg>
      );

    case 'tunisia':
      // قصر الجم الروماني
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          {/* 3-Tiered Amphitheatre Facade */}
          <rect x="260" y="215" width="680" height="180" rx="8" fill="#5D353C" />
          <rect x="260" y="165" width="460" height="54" fill="#4B2A30" />
          {/* Rows of Arches */}
          {[295, 365, 435, 505, 575, 645, 715, 785, 855].map((x) => (
            <g key={x}>
              <path d={`M${x} 395V335A18 18 0 0 1 ${x + 36} 335V395Z`} fill="#1D0E11" />
              <path d={`M${x} 305V252A18 18 0 0 1 ${x + 36} 252V305Z`} fill="#1D0E11" />
            </g>
          ))}
          <path d="M0 394H1200V440H0Z" fill="#281418" />
        </svg>
      );

    case 'libya':
      // قوس لبدة الكبرى وأعمدة أثرية
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <rect x="440" y="190" width="320" height="205" fill="#3B4248" />
          <rect x="425" y="172" width="350" height="24" fill="#525B63" />
          <path d="M535 395V275A65 65 0 0 1 665 275V395Z" fill="#111315" />
          {/* Corinthian Side Columns */}
          {[462, 500, 700, 738].map((x) => (
            <rect key={x} x={x} y="196" width="16" height="199" fill="#64748B" />
          ))}
          <path d="M0 394H1200V440H0Z" fill="#1B1E22" />
        </svg>
      );

    case 'sudan':
      // أهرامات مروي
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <polygon points="270,395 340,195 370,195 440,395" fill="#A16207" />
          <polygon points="480,395 570,130 610,130 700,395" fill="#CA8A04" />
          <polygon points="735,395 815,175 845,175 925,395" fill="#92400E" />
          <path d="M0 394H1200V440H0Z" fill="#292117" />
        </svg>
      );

    case 'mauritania':
      // جامع شنقيط الأثري والكثبان الرملية
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <path d="M0 345Q300 285 600 340T1200 320V440H0Z" fill="#1F3B2C" />
          {/* Chinguetti Stone Tower */}
          <polygon points="545,395 562,155 638,155 655,395" fill="#4E6B58" />
          <rect x="572" y="135" width="12" height="22" fill="#FACC15" />
          <rect x="594" y="125" width="12" height="32" fill="#FACC15" />
          <rect x="616" y="135" width="12" height="22" fill="#FACC15" />
          <path d="M0 394H1200V440H0Z" fill="#13251B" />
        </svg>
      );

    case 'somalia':
      // منارة مقديشو والأمواج
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <rect x="560" y="145" width="80" height="250" fill="#475569" />
          <rect x="545" y="125" width="110" height="24" rx="4" fill="#E2E8F0" />
          <circle cx="600" cy="108" r="22" fill="#38BDF8" opacity="0.7" />
          <path d="M400 395V315A60 60 0 0 1 520 315V395Z" fill="#334155" />
          <path d="M680 395V315A60 60 0 0 1 800 315V395Z" fill="#334155" />
          <path d="M0 392Q180 375 360 392T720 392T1200 392V440H0Z" fill="#1E3A5F" />
        </svg>
      );

    case 'djibouti':
      // بحيرة عسل وجبال عردكوبا
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <path d="M0 355L220 235L450 315L700 205L960 295L1200 225V440H0Z" fill="#1D404F" />
          <path d="M0 386Q400 370 800 388T1200 380V440H0Z" fill="#38BDF8" fillOpacity="0.32" />
          <path d="M180 415Q600 402 1020 415" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'comoros':
    default:
      // جبل كرثالا ومسجد الجمعة
      return (
        <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className="w-full h-[50vh] min-h-[280px] max-h-[460px]">
          <path d="M0 375L320 205L520 190L760 290L1200 360V440H0Z" fill="#1B3C36" />
          <rect x="640" y="295" width="170" height="100" fill="#28584F" />
          <path d="M685 295C685 255 765 255 765 295Z" fill="#FACC15" opacity="0.8" />
          <rect x="810" y="220" width="26" height="175" fill="#347065" />
          <path d="M0 392H1200V440H0Z" fill="#102521" />
        </svg>
      );
  }
};
