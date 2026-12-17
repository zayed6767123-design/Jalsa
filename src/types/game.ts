export type GameId = 'bara-alsalfa' | 'secret-word' | 'charades' | 'mafia';

export type TabId = 'home' | 'scoreboard' | 'settings';

export type AppLanguage = 'ar' | 'en';

export interface LocalizedText {
  ar: string;
  en: string;
}

export type ThemeCategory = 'colors' | 'countries';

export type CountryThemeId =
  | 'jordan'
  | 'palestine'
  | 'saudi'
  | 'egypt'
  | 'uae'
  | 'iraq'
  | 'syria'
  | 'lebanon'
  | 'kuwait'
  | 'qatar'
  | 'bahrain'
  | 'oman'
  | 'yemen'
  | 'morocco'
  | 'algeria'
  | 'tunisia'
  | 'libya'
  | 'sudan'
  | 'mauritania'
  | 'somalia'
  | 'djibouti'
  | 'comoros';

export type ColorThemeId =
  | 'indigo-coral'
  | 'olive-gold'
  | 'burgundy-black'
  | 'turquoise-beige'
  | 'navy-sky'
  | 'charcoal-peach'
  | 'plum-rose';

export type ThemeId = ColorThemeId | CountryThemeId;

export interface Player {
  id: string;
  name: string;
  score: number;
  accent: string;
}

export interface AppSettings {
  language: AppLanguage;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  autoSpeak?: boolean;
  voiceURI?: string;
  voiceRate?: number;
  secretWordSeconds: number;
  charadesSeconds: number;
  themeId: ThemeId;
}

export interface SecretWordItem {
  id: string;
  categoryId: string;
  category: LocalizedText;
  word: LocalizedText;
  forbidden: {
    ar: string[];
    en: string[];
  };
}

export type CharadesDifficulty = 'easy' | 'medium' | 'hard';

export interface CharadesItem {
  id: string;
  categoryId: string;
  category: LocalizedText;
  prompt: LocalizedText;
  difficulty: CharadesDifficulty;
}

export interface BaraAlSalfaCategory {
  id: string;
  name: LocalizedText;
  words: LocalizedText[];
}
