import { LocalizedText, ThemeId } from '../types/game';

export interface AppTheme {
  id: ThemeId;
  name: LocalizedText;
  swatchPrimary: string;
  swatchSecondary: string;
  isDark: boolean;
  vars: {
    '--bg-app': string;
    '--bg-card': string;
    '--bg-subtle': string;
    '--bg-header': string;
    '--border-card': string;
    '--text-main': string;
    '--text-muted': string;
    '--accent': string;
    '--accent-hover': string;
    '--accent-fg': string;
    '--accent-soft': string;
    '--secondary': string;
    '--secondary-soft': string;
  };
}

export const APP_THEMES: AppTheme[] = [
  {
    id: 'indigo-coral',
    name: { ar: 'نيلي وأبيض عصري', en: 'Modern Indigo & White' },
    swatchPrimary: '#4F46E5',
    swatchSecondary: '#F4F5F9',
    isDark: false,
    vars: {
      '--bg-app': '#F4F5F9',
      '--bg-card': '#FFFFFF',
      '--bg-subtle': '#F8F9FC',
      '--bg-header': 'rgba(255, 255, 255, 0.92)',
      '--border-card': '#E6E8F0',
      '--text-main': '#11131A',
      '--text-muted': '#64748B',
      '--accent': '#4F46E5',
      '--accent-hover': '#4338CA',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(79, 70, 229, 0.10)',
      '--secondary': '#FF5E3A',
      '--secondary-soft': 'rgba(255, 94, 58, 0.12)',
    },
  },
  {
    id: 'olive-gold',
    name: { ar: 'أخضر زيتي وذهبي فاتح', en: 'Olive Green & Soft Gold' },
    swatchPrimary: '#4A5D36',
    swatchSecondary: '#EBD18A',
    isDark: true,
    vars: {
      '--bg-app': '#161E14',
      '--bg-card': '#202B1D',
      '--bg-subtle': '#273424',
      '--bg-header': 'rgba(22, 30, 20, 0.92)',
      '--border-card': '#354531',
      '--text-main': '#F5F6F0',
      '--text-muted': '#B8C2AE',
      '--accent': '#EBD18A',
      '--accent-hover': '#F3DC9E',
      '--accent-fg': '#161E14',
      '--accent-soft': 'rgba(235, 209, 138, 0.15)',
      '--secondary': '#8DB368',
      '--secondary-soft': 'rgba(141, 179, 104, 0.16)',
    },
  },
  {
    id: 'burgundy-black',
    name: { ar: 'برغندي وأسود', en: 'Burgundy & Black' },
    swatchPrimary: '#9E1B42',
    swatchSecondary: '#111013',
    isDark: true,
    vars: {
      '--bg-app': '#0D0B0E',
      '--bg-card': '#18131A',
      '--bg-subtle': '#221B25',
      '--bg-header': 'rgba(13, 11, 14, 0.92)',
      '--border-card': '#342535',
      '--text-main': '#FAF5F7',
      '--text-muted': '#C4B5BC',
      '--accent': '#B82552',
      '--accent-hover': '#CE2E60',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(184, 37, 82, 0.18)',
      '--secondary': '#F43F5E',
      '--secondary-soft': 'rgba(244, 63, 94, 0.16)',
    },
  },
  {
    id: 'turquoise-beige',
    name: { ar: 'تركواز وبيج', en: 'Turquoise & Warm Beige' },
    swatchPrimary: '#0D9488',
    swatchSecondary: '#EFE6D5',
    isDark: false,
    vars: {
      '--bg-app': '#F3ECE0',
      '--bg-card': '#FFFDF8',
      '--bg-subtle': '#EAE1D0',
      '--bg-header': 'rgba(255, 253, 248, 0.92)',
      '--border-card': '#DFD4C0',
      '--text-main': '#1A2424',
      '--text-muted': '#5A6B69',
      '--accent': '#0D9488',
      '--accent-hover': '#0F766E',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(13, 148, 136, 0.12)',
      '--secondary': '#14B8A6',
      '--secondary-soft': 'rgba(20, 184, 166, 0.14)',
    },
  },
  {
    id: 'navy-sky',
    name: { ar: 'كحلي وسماوي', en: 'Deep Navy & Sky Blue' },
    swatchPrimary: '#0F172A',
    swatchSecondary: '#38BDF8',
    isDark: true,
    vars: {
      '--bg-app': '#0B1220',
      '--bg-card': '#131E33',
      '--bg-subtle': '#1A2842',
      '--bg-header': 'rgba(11, 18, 32, 0.92)',
      '--border-card': '#263859',
      '--text-main': '#F1F5F9',
      '--text-muted': '#94A3B8',
      '--accent': '#38BDF8',
      '--accent-hover': '#56C8FA',
      '--accent-fg': '#0B1220',
      '--accent-soft': 'rgba(56, 189, 248, 0.15)',
      '--secondary': '#60A5FA',
      '--secondary-soft': 'rgba(96, 165, 250, 0.16)',
    },
  },
  {
    id: 'charcoal-peach',
    name: { ar: 'فحمي وخوخي دافئ', en: 'Charcoal & Warm Peach' },
    swatchPrimary: '#18181B',
    swatchSecondary: '#FB923C',
    isDark: true,
    vars: {
      '--bg-app': '#141417',
      '--bg-card': '#1E1E24',
      '--bg-subtle': '#27272F',
      '--bg-header': 'rgba(20, 20, 23, 0.92)',
      '--border-card': '#34343F',
      '--text-main': '#FAFAFA',
      '--text-muted': '#A1A1AA',
      '--accent': '#FB923C',
      '--accent-hover': '#FCA55E',
      '--accent-fg': '#141417',
      '--accent-soft': 'rgba(251, 146, 60, 0.16)',
      '--secondary': '#FDBA74',
      '--secondary-soft': 'rgba(253, 186, 116, 0.16)',
    },
  },
  {
    id: 'plum-rose',
    name: { ar: 'بنفسجي ملكي ووردي ناعم', en: 'Royal Plum & Soft Rose' },
    swatchPrimary: '#7C3AED',
    swatchSecondary: '#F7F3FA',
    isDark: false,
    vars: {
      '--bg-app': '#F7F3FA',
      '--bg-card': '#FFFFFF',
      '--bg-subtle': '#F0E9F6',
      '--bg-header': 'rgba(255, 255, 255, 0.92)',
      '--border-card': '#E4D8EE',
      '--text-main': '#1A1224',
      '--text-muted': '#6B5B7B',
      '--accent': '#7C3AED',
      '--accent-hover': '#6D28D9',
      '--accent-fg': '#FFFFFF',
      '--accent-soft': 'rgba(124, 58, 237, 0.11)',
      '--secondary': '#EC4899',
      '--secondary-soft': 'rgba(236, 72, 153, 0.12)',
    },
  },
];

export function getThemeById(id?: ThemeId): AppTheme {
  return APP_THEMES.find((t) => t.id === id) || APP_THEMES[0];
}
