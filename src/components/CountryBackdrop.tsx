import React from 'react';
import { getThemeById } from '../data/themes';
import { CountryThemeId, ThemeId } from '../types/game';
import { ThemeEmblem } from './ThemeEmblem';

interface CountryBackdropProps {
  themeId: ThemeId;
}

/**
 * Full-screen atmospheric offline SVG landmark scenery + national silk flag banner
 * for all 22 Arab countries with starry twilight sky gradients, horizon lighting, and multi-plane architectural detail.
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
      {/* Rich Sky Atmosphere + Horizon Sunset/Twilight Aura */}
      <div
        className="absolute inset-0"
        style={{
          background: isLight
            ? `linear-gradient(180deg, #CFE4F7 0%, #E7F0FA 48%, ${primary}14 100%)`
            : `radial-gradient(ellipse 95% 65% at 50% 92%, ${primary}45 0%, ${secondary}28 45%, transparent 82%), linear-gradient(180deg, rgba(6,10,18,0.42) 0%, transparent 55%)`,
        }}
      />

      {/* Subtle Ambient Stars on Dark Country Skies */}
      {!isLight && (
        <svg
          viewBox="0 0 800 320"
          preserveAspectRatio="xMidYMin slice"
          className="absolute inset-x-0 top-0 w-full h-[46vh] opacity-65"
        >
          {[
            [68, 42, 1.4],
            [140, 88, 1.1],
            [215, 34, 1.6],
            [305, 76, 1.2],
            [390, 28, 1.5],
            [475, 92, 1.1],
            [560, 48, 1.7],
            [642, 72, 1.2],
            [730, 38, 1.4],
            [110, 145, 1.0],
            [265, 130, 1.3],
            [440, 150, 1.1],
            [610, 125, 1.4],
            [755, 140, 1.1],
          ].map(([cx, cy, r], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill="#FFFFFF"
              opacity={i % 2 === 0 ? 0.55 : 0.3}
            />
          ))}
        </svg>
      )}

      {/* Official Silk Country Flag Crest — Desktop */}
      <div
        className={`hidden sm:block absolute top-17 end-5 transition-opacity duration-500 ${
          isLight ? 'opacity-85' : 'opacity-75'
        }`}
      >
        <div className="rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/25 rotate-2 bg-black/20">
          <ThemeEmblem themeId={countryId} className="w-28 h-[74px]" />
        </div>
      </div>

      {/* Official Silk Country Flag Crest — Mobile */}
      <div
        className={`sm:hidden absolute top-16 end-3 transition-opacity duration-500 ${
          isLight ? 'opacity-80' : 'opacity-70'
        }`}
      >
        <div className="rounded-lg overflow-hidden shadow-xl ring-1 ring-white/20 rotate-2 bg-black/20">
          <ThemeEmblem themeId={countryId} className="w-16 h-11" />
        </div>
      </div>

      {/* Iconic Multi-Plane National Landmark Panorama */}
      <div
        className={`absolute inset-x-0 bottom-0 w-full flex justify-center ${
          isLight ? 'opacity-50' : 'opacity-78'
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
      // البترا - الخزنة الوردية المحفورة وسط صخور السيق مع فوانيس دافئة
      return (
        <svg viewBox="0 0 1200 480" preserveAspectRatio="xMidYMax slice" className="w-full h-[56vh] min-h-[310px] max-h-[520px]">
          <defs>
            <radialGradient id="petraSun" cx="50%" cy="62%" r="48%">
              <stop offset="0%" stopColor="#F59E7A" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#C95248" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#1D0F12" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="petraRock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B84B42" />
              <stop offset="50%" stopColor="#7C2B29" />
              <stop offset="100%" stopColor="#2A1012" />
            </linearGradient>
            <linearGradient id="petraFacade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F3A287" />
              <stop offset="48%" stopColor="#D66D57" />
              <stop offset="100%" stopColor="#86332D" />
            </linearGradient>
            <radialGradient id="petraLantern" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width="1200" height="480" fill="url(#petraSun)" />
          {/* Distant Wadi Mountains */}
          <path d="M0 155L160 85L330 115L410 42H790L870 110L1045 78L1200 140V480H0Z" fill="url(#petraRock)" />
          {/* Carved Cliff Recess */}
          <rect x="415" y="70" width="370" height="410" fill="#3B1417" opacity="0.88" />
          {/* Upper Broken Pediment & Rotunda */}
          <path d="M446 205L524 148V205H446Z M754 205L676 148V205H754Z" fill="url(#petraFacade)" />
          <rect x="454" y="202" width="292" height="16" rx="2" fill="#F09C82" />
          <path d="M562 202V146H638V202H562Z" fill="url(#petraFacade)" />
          <path d="M554 148C563 116 582 106 600 104C618 106 637 116 646 148H554Z" fill="#E8866C" />
          <circle cx="600" cy="91" r="11" fill="#F6B69C" />
          <rect x="596" y="74" width="8" height="15" fill="#F6B69C" />
          {/* Upper Corinthian Columns */}
          {[468, 500, 578, 614, 690, 722].map((x) => (
            <rect key={x} x={x} y="218" width="13" height="78" fill="#DF7D66" />
          ))}
          {/* Main Entablature & Triangular Pediment */}
          <polygon points="480,304 600,254 720,304" fill="#F39F86" stroke="#7A2C2A" strokeWidth="3" />
          <rect x="438" y="302" width="324" height="18" fill="#DC7660" />
          {/* Six Grand Lower Columns */}
          {[454, 504, 554, 634, 684, 734].map((x) => (
            <g key={x}>
              <rect x={x} y="320" width="17" height="136" fill="url(#petraFacade)" />
              <rect x={x - 3} y="317" width="23" height="9" rx="2" fill="#F6B29B" />
              <rect x={x - 2} y="450" width="21" height="7" fill="#A6463D" />
            </g>
          ))}
          {/* Illuminated Sanctuary Door & Step Glow */}
          <rect x="578" y="346" width="44" height="110" fill="#1F0B0D" />
          <polygon points="572,346 600,326 628,346" fill="#F29E84" />
          <circle cx="534" cy="442" r="24" fill="url(#petraLantern)" />
          <circle cx="600" cy="440" r="32" fill="url(#petraLantern)" />
          <circle cx="666" cy="442" r="24" fill="url(#petraLantern)" />
          <circle cx="534" cy="448" r="3" fill="#FDE68A" />
          <circle cx="600" cy="448" r="3.5" fill="#FDE68A" />
          <circle cx="666" cy="448" r="3" fill="#FDE68A" />

          {/* Framing Siq Canyon Cliffs */}
          <path d="M0 78L225 130L315 232L265 360L360 480H0V78Z" fill="#290E10" />
          <path d="M1200 66L975 122L885 238L935 365L840 480H1200V66Z" fill="#290E10" />
          <path d="M0 456Q600 440 1200 456V480H0Z" fill="#4D1E20" />
        </svg>
      );

    case 'palestine':
      // قبة الصخرة الذهبية وأسوار القدس وأشجار الزيتون
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <defs>
            <radialGradient id="domeHalo" cx="50%" cy="35%" r="45%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#0A1811" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="goldDome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#EAB308" />
              <stop offset="100%" stopColor="#A16207" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="1200" height="460" fill="url(#domeHalo)" />
          <path d="M0 368Q300 302 600 338T1200 326V460H0Z" fill="#173022" />
          {/* Cypress & Olive Trees */}
          <path d="M265 375C259 305 278 228 290 205C302 228 320 305 315 375Z" fill="#10251A" />
          <path d="M885 375C880 310 896 238 908 216C920 238 936 310 931 375Z" fill="#10251A" />
          {/* Golden Dome of the Rock */}
          <path d="M510 218C510 132 552 84 600 80C648 84 690 132 690 218H510Z" fill="url(#goldDome)" />
          <rect x="598" y="44" width="4" height="38" fill="#FEF08A" />
          <path d="M602 40A10 10 0 1 0 612 52A8 8 0 1 1 602 40Z" fill="#FEF08A" />
          {/* Mosaic Drum & Octagon */}
          <rect x="510" y="216" width="180" height="46" fill="#1E4D3B" stroke="#FACC15" strokeWidth="2.5" />
          <rect x="420" y="262" width="360" height="128" fill="#255442" />
          <rect x="420" y="262" width="360" height="24" fill="#156045" />
          {[448, 498, 548, 598, 648, 698].map((x) => (
            <path key={x} d={`M${x} 390V314A18 18 0 0 1 ${x + 36} 314V390Z`} fill="#0F241A" stroke="#EAB308" strokeWidth="1.5" />
          ))}
          <path d="M0 390H1200V460H0Z" fill="#0E2117" />
          <path d="M40 390V364H90V390H140V364H190V390H240V364H290V390H910V364H960V390H1010V364H1060V390H1110V364H1160V390" fill="#1E3D2D" />
        </svg>
      );

    case 'egypt':
      // أهرامات الجيزة وأبو الهول ونهر النيل
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <defs>
            <radialGradient id="egyptMoon" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#0E1424" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="885" cy="145" r="110" fill="url(#egyptMoon)" />
          <circle cx="885" cy="145" r="36" fill="#FDE68A" opacity="0.45" />
          {/* Three Pyramids */}
          <polygon points="140,400 285,235 430,400" fill="#C6943B" />
          <polygon points="285,235 430,400 315,400" fill="#825D20" />
          <polygon points="340,400 570,115 800,400" fill="#E3B152" />
          <polygon points="570,115 800,400 612,400" fill="#9D6F24" />
          <polygon points="645,400 885,92 1125,400" fill="#F1C567" />
          <polygon points="885,92 1125,400 924,400" fill="#A97B2A" />
          {/* Sphinx */}
          <path d="M398 402L420 362L535 362L555 322C566 303 592 302 604 318L616 354L642 388V402H398Z" fill="#7D591D" />
          <path d="M0 398Q350 380 700 400T1200 392V460H0Z" fill="#2A2012" />
          {/* Subtle Nile Shimmer */}
          <path d="M0 428Q400 416 800 428T1200 424V460H0Z" fill="#1E3A5F" opacity="0.55" />
        </svg>
      );

    case 'saudi':
      // برج المملكة والعلا والفيصلية والنخيل
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[54vh] min-h-[290px] max-h-[500px]">
          <defs>
            <linearGradient id="saudiTower" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0D3321" />
            </linearGradient>
          </defs>
          {/* AlUla Hegra Carved Tomb */}
          <path d="M60 402L95 215L148 188H252L294 226L325 402H60Z" fill="#16422A" />
          <rect x="148" y="255" width="104" height="147" fill="#0C2618" stroke={secondary} strokeWidth="2.5" />
          <path d="M135 255L160 225H240L265 255H135Z" fill="#215B3B" />
          {/* Kingdom Centre Tower */}
          <path d="M532 402L553 64H647L668 402H532Z" fill="url(#saudiTower)" />
          <path d="M565 110C572 188 628 188 635 110L630 84H570L565 110Z" fill="#061B11" />
          <rect x="558" y="88" width="84" height="8" rx="4" fill={secondary} />
          {/* Al Faisaliah Spire */}
          <polygon points="755,402 790,122 825,402" fill="#184D31" />
          <circle cx="790" cy="180" r="15" fill={secondary} opacity="0.95" />
          {/* Palm silhouettes */}
          <path d="M980 402V272M980 272C954 246 932 254 918 272M980 272C1004 246 1026 254 1040 272M980 272C958 240 942 235 934 233M980 272C1002 240 1018 235 1026 233" stroke="#226841" strokeWidth="6" strokeLinecap="round" />
          <path d="M0 400H1200V460H0Z" fill="#082014" />
        </svg>
      );

    case 'uae':
      // برج خليفة وبرج العرب وخليج دبي
      return (
        <svg viewBox="0 0 1200 480" preserveAspectRatio="xMidYMax slice" className="w-full h-[56vh] min-h-[300px] max-h-[520px]">
          <defs>
            <linearGradient id="burjLight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#1E3A5F" />
            </linearGradient>
          </defs>
          {/* Skyline Towers */}
          <rect x="110" y="290" width="46" height="135" fill="#1D3252" />
          <rect x="175" y="245" width="56" height="180" fill="#253E63" />
          <rect x="920" y="260" width="52" height="165" fill="#1D3252" />
          <rect x="992" y="298" width="46" height="127" fill="#253E63" />
          {/* Burj Khalifa Tiered Spire */}
          <rect x="596" y="22" width="8" height="402" fill="#E2E8F0" />
          <rect x="585" y="102" width="30" height="322" fill="url(#burjLight)" />
          <rect x="570" y="172" width="60" height="252" fill="#3B5B8A" />
          <rect x="550" y="245" width="100" height="179" fill="#2B446B" />
          <rect x="526" y="312" width="148" height="112" fill="#1F3252" />
          {/* Lit Window Accent */}
          {[140, 210, 280, 345].map((y) => (
            <line key={y} x1="588" y1={y} x2="612" y2={y} stroke="#BAE6FD" strokeWidth="2.5" opacity="0.7" />
          ))}
          {/* Burj Al Arab Sail */}
          <path d="M316 424V192C386 234 418 322 396 424H316Z" fill="#38BDF8" fillOpacity="0.62" />
          <line x1="312" y1="170" x2="312" y2="424" stroke="#F8FAFC" strokeWidth="6" />
          <path d="M314 224H352" stroke="#F8FAFC" strokeWidth="4" />
          <path d="M0 422Q600 406 1200 422V480H0Z" fill="#0F1F38" />
        </svg>
      );

    case 'iraq':
      // ملوية سامراء وبوابة عشتار الزرقاء ودجلة
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <rect x="740" y="215" width="186" height="185" fill="#1D4ED8" fillOpacity="0.58" stroke="#38BDF8" strokeWidth="3" />
          <path d="M800 400V310A33 33 0 0 1 866 310V400Z" fill="#0B1322" />
          {/* Malwiya Spiral */}
          <rect x="328" y="348" width="214" height="52" fill="#475569" />
          <polygon points="358,348 435,88 512,348" fill="#CBD5E1" />
          <path d="M354 342L504 312M370 288L492 262M388 236L480 214M404 184L466 166M418 136L452 124" stroke="#1E293B" strokeWidth="8.5" strokeLinecap="round" />
          <rect x="421" y="68" width="28" height="24" rx="4" fill="#E2E8F0" />
          <path d="M0 398H1200V460H0Z" fill="#121E34" />
        </svg>
      );

    case 'syria':
      // قلعة حلب ونواعير حماة
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <polygon points="320,400 415,246 785,246 880,400" fill="#1C352A" />
          <rect x="435" y="164" width="330" height="84" fill="#2A4D3E" />
          <rect x="564" y="132" width="72" height="116" fill="#376250" />
          <path d="M585 248V206A15 15 0 0 1 615 206V248Z" fill="#0E1A16" />
          {/* Hama Noria */}
          <circle cx="235" cy="318" r="82" stroke="#F59E0B" strokeWidth="6" fill="none" opacity="0.8" />
          <circle cx="235" cy="318" r="56" stroke={primary} strokeWidth="3.5" fill="none" />
          {[0, 45, 90, 135].map((deg) => (
            <line key={deg} x1="235" y1="236" x2="235" y2="400" stroke="#F59E0B" strokeWidth="3" transform={`rotate(${deg} 235 318)`} opacity="0.75" />
          ))}
          <path d="M0 398H1200V460H0Z" fill="#11221B" />
        </svg>
      );

    case 'lebanon':
      // صخرة الروشة وجبال الأرز والبحر المتوسط
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <path d="M0 356L220 222L450 296L710 206L980 286L1200 232V460H0Z" fill="#B8C9DB" />
          <path d="M225 220L180 274H208L192 294H258L242 274H270L225 220Z" fill="#059669" />
          <path d="M475 402C475 298 510 194 565 188C620 194 660 288 665 402H610C605 328 585 298 565 298C545 298 525 328 522 402H475Z" fill="#475569" />
          <path d="M710 402C715 318 740 246 775 246C810 246 830 318 838 402H710Z" fill="#64748B" />
          <path d="M0 394Q150 380 300 394T600 394T900 394T1200 394V460H0Z" fill="#0284C7" fillOpacity="0.48" />
        </svg>
      );

    case 'kuwait':
      // أبراج الكويت المضيئة
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[54vh] min-h-[290px] max-h-[500px]">
          <polygon points="440,400 452,82 458,82 470,400" fill="#CBD5E1" />
          <circle cx="455" cy="245" r="40" fill="#0284C7" stroke="#F8FAFC" strokeWidth="3.5" />
          <circle cx="455" cy="152" r="24" fill="#38BDF8" stroke="#F8FAFC" strokeWidth="3" />
          <polygon points="622,400 632,142 638,142 648,400" fill="#CBD5E1" />
          <circle cx="635" cy="248" r="32" fill="#0284C7" stroke="#F8FAFC" strokeWidth="3.5" />
          <polygon points="786,400 793,192 797,192 804,400" fill="#E2E8F0" />
          <path d="M0 396Q600 380 1200 396V460H0Z" fill="#0C313B" />
        </svg>
      );

    case 'qatar':
      // متحف الفن الإسلامي وأفق الدوحة ولوسيل
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <rect x="200" y="210" width="48" height="190" rx="24" fill="#521F33" />
          <path d="M310 400C315 245 322 145 340 125C358 145 365 245 370 400Z" fill="#6B2842" />
          <rect x="512" y="266" width="236" height="134" fill="#7D304D" />
          <rect x="542" y="214" width="176" height="54" fill="#9A3B5F" />
          <rect x="578" y="166" width="104" height="48" fill="#B91C4D" />
          <path d="M610 400V316A20 20 0 0 1 650 316V400Z" fill="#2A0E19" />
          <path d="M875 400C875 268 925 224 965 224C1005 224 1055 268 1055 400H1015C1015 306 985 276 965 276C945 276 915 306 915 400H875Z" fill="#7D304D" />
          <path d="M0 398H1200V460H0Z" fill="#32111F" />
        </svg>
      );

    case 'bahrain':
      // مركز البحرين التجاري التوأم
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[54vh] min-h-[290px] max-h-[500px]">
          <path d="M468 400L504 82C540 165 552 282 546 400H468Z" fill="#475569" />
          <path d="M654 400C648 282 660 165 696 82L732 400H654Z" fill="#475569" />
          {[194, 254, 314].map((y) => (
            <g key={y}>
              <line x1="538" y1={y} x2="662" y2={y} stroke="#F8FAFC" strokeWidth="5.5" />
              <circle cx="600" cy={y} r="15" fill="none" stroke="#38BDF8" strokeWidth="3" />
              <path d={`M600 ${y - 12}V${y + 12}M589 ${y + 6}L611 ${y - 6}`} stroke="#FFFFFF" strokeWidth="2.2" />
            </g>
          ))}
          <path d="M0 398H1200V460H0Z" fill="#33151D" />
        </svg>
      );

    case 'oman':
      // قلعة نزوى وجامع السلطان قابوس وجبال الحجر
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <path d="M0 360L185 245L360 328L560 250L820 338L1040 232L1200 315V460H0Z" fill="#332721" />
          <rect x="440" y="210" width="220" height="190" fill="#634C3E" />
          <path d="M440 210V188H465V210H490V188H515V210H540V188H565V210H590V188H615V210H640V188H660V210" fill="#7D6150" />
          <rect x="755" y="132" width="24" height="268" fill="#7D6150" />
          <polygon points="752,132 767,92 782,132" fill="#EAB308" />
          <path d="M680 318C680 266 715 242 745 242C775 242 810 266 810 318Z" fill="#8C6E5B" />
          <path d="M0 398H1200V460H0Z" fill="#261C17" />
        </svg>
      );

    case 'yemen':
      // دار الحجر في وادي ظهر
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[54vh] min-h-[290px] max-h-[500px]">
          <path d="M446 408L495 250L705 250L758 408H446Z" fill="#4A3428" />
          <rect x="518" y="142" width="164" height="112" fill="#9A5B40" />
          <rect x="544" y="92" width="112" height="54" fill="#B46D4E" />
          {[538, 578, 618, 652].map((x) => (
            <rect key={x} x={x} y="164" width="14" height="22" rx="7" fill="#FDE68A" opacity="0.92" />
          ))}
          {[560, 595, 630].map((x) => (
            <rect key={x} x={x} y="108" width="14" height="20" rx="7" fill="#FDE68A" opacity="0.92" />
          ))}
          <path d="M0 404H1200V460H0Z" fill="#2E1E17" />
        </svg>
      );

    case 'morocco':
      // صومعة الكتبية بضوئها الدافئ
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[54vh] min-h-[290px] max-h-[500px]">
          <rect x="540" y="112" width="120" height="288" fill="#8C3843" stroke="#F3C98B" strokeWidth="3" />
          <rect x="568" y="62" width="64" height="52" fill="#A64652" />
          <path d="M578 62C582 44 618 44 622 62H578Z" fill="#FACC15" />
          <line x1="600" y1="26" x2="600" y2="50" stroke="#FACC15" strokeWidth="4" />
          {[564, 608].map((x) => (
            <path key={x} d={`M${x} 232V175A13 13 0 0 1 ${x + 26} 175V232Z`} fill="#2E1016" />
          ))}
          <rect x="330" y="308" width="210" height="92" fill="#63252E" />
          <rect x="660" y="308" width="210" height="92" fill="#63252E" />
          <path d="M0 398H1200V460H0Z" fill="#36141A" />
        </svg>
      );

    case 'algeria':
      // مقام الشهيد والشعلة
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[54vh] min-h-[290px] max-h-[500px]">
          <path d="M465 400C470 255 510 138 588 68L600 88C545 160 515 268 512 400H465Z" fill="#3B825B" />
          <path d="M735 400C730 255 690 138 612 68L600 88C655 160 685 268 688 400H735Z" fill="#3B825B" />
          <path d="M582 400L592 72H608L618 400H582Z" fill="#52A376" />
          <ellipse cx="600" cy="368" rx="36" ry="12" fill="#EF4444" opacity="0.88" />
          <path d="M0 398H1200V460H0Z" fill="#122B20" />
        </svg>
      );

    case 'tunisia':
      // قصر الجم الروماني
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <rect x="260" y="216" width="680" height="184" rx="8" fill="#7D434D" />
          <rect x="260" y="164" width="460" height="56" fill="#68353E" />
          {[295, 365, 435, 505, 575, 645, 715, 785, 855].map((x) => (
            <g key={x}>
              <path d={`M${x} 400V336A18 18 0 0 1 ${x + 36} 336V400Z`} fill="#240F13" />
              <path d={`M${x} 306V252A18 18 0 0 1 ${x + 36} 252V306Z`} fill="#240F13" />
            </g>
          ))}
          <path d="M0 398H1200V460H0Z" fill="#33171D" />
        </svg>
      );

    case 'libya':
      // قوس لبدة الكبرى
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <rect x="440" y="190" width="320" height="210" fill="#465760" />
          <rect x="425" y="170" width="350" height="24" fill="#607682" />
          <path d="M535 400V276A65 65 0 0 1 665 276V400Z" fill="#141F24" />
          {[462, 500, 700, 738].map((x) => (
            <rect key={x} x={x} y="194" width="16" height="206" fill="#7D96A3" />
          ))}
          <path d="M0 398H1200V460H0Z" fill="#19282E" />
        </svg>
      );

    case 'sudan':
      // أهرامات مروي
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <polygon points="270,400 340,192 370,192 440,400" fill="#C27D16" />
          <polygon points="480,400 570,126 610,126 700,400" fill="#EAB308" />
          <polygon points="735,400 815,172 845,172 925,400" fill="#A15A12" />
          <path d="M0 398H1200V460H0Z" fill="#302216" />
        </svg>
      );

    case 'mauritania':
      // جامع شنقيط الأثري
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <path d="M0 348Q300 285 600 342T1200 322V460H0Z" fill="#1D442F" />
          <polygon points="545,400 562,152 638,152 655,400" fill="#5A8368" />
          <rect x="572" y="132" width="12" height="22" fill="#FACC15" />
          <rect x="594" y="122" width="12" height="32" fill="#FACC15" />
          <rect x="616" y="132" width="12" height="22" fill="#FACC15" />
          <path d="M0 398H1200V460H0Z" fill="#122B1E" />
        </svg>
      );

    case 'somalia':
      // منارة مقديشو وقوس التضامن
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <rect x="560" y="142" width="80" height="258" fill="#526987" />
          <rect x="545" y="122" width="110" height="24" rx="4" fill="#E2E8F0" />
          <circle cx="600" cy="104" r="24" fill="#38BDF8" opacity="0.85" />
          <path d="M400 400V316A60 60 0 0 1 520 316V400Z" fill="#3B5373" />
          <path d="M680 400V316A60 60 0 0 1 800 316V400Z" fill="#3B5373" />
          <path d="M0 396Q180 378 360 396T720 396T1200 396V460H0Z" fill="#1D406B" />
        </svg>
      );

    case 'djibouti':
      // بحيرة عسل وجبال عردكوبا
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <path d="M0 356L220 232L450 316L700 202L960 296L1200 222V460H0Z" fill="#1F4B5E" />
          <path d="M0 388Q400 372 800 390T1200 382V460H0Z" fill="#38BDF8" fillOpacity="0.45" />
          <path d="M180 420Q600 406 1020 420" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );

    case 'comoros':
    default:
      // جبل كرثالا ومسجد الجمعة
      return (
        <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="w-full h-[52vh] min-h-[290px] max-h-[480px]">
          <path d="M0 378L320 202L520 188L760 290L1200 362V460H0Z" fill="#1F4B43" />
          <rect x="640" y="295" width="170" height="105" fill="#2E6B60" />
          <path d="M685 295C685 255 765 255 765 295Z" fill="#FACC15" opacity="0.9" />
          <rect x="810" y="218" width="26" height="182" fill="#3C8779" />
          <path d="M0 396H1200V460H0Z" fill="#12302A" />
        </svg>
      );
  }
};
