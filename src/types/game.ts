export type GameId = 'bara-alsalfa' | 'secret-word' | 'charades';

export type TabId = 'home' | 'scoreboard' | 'settings';

export type ThemeId =
  | 'indigo-coral'
  | 'olive-gold'
  | 'burgundy-black'
  | 'turquoise-beige'
  | 'navy-sky'
  | 'charcoal-peach'
  | 'plum-rose';

export interface Player {
  id: string;
  name: string;
  score: number;
  accent: string;
}

export interface AppSettings {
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
  word: string;
  category: string;
  forbidden: string[];
}

export interface CharadesItem {
  prompt: string;
  category: string;
  difficulty: 'سهل' | 'متوسط' | 'صعب';
}

export interface BaraAlSalfaCategory {
  id: string;
  name: string;
  words: string[];
}
