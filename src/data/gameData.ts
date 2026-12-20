import { BaraAlSalfaCategory, CharadesItem, SecretWordItem } from '../types/game';
import { BARA_ALSALFA_CATEGORIES as BARA_ALSALFA_CORE } from './words/baraAlSalfa';
import { BARA_ALSALFA_EXTRA_WORDS } from './words/baraAlSalfaExtra';
import { CHARADES_EXTRA_ITEMS } from './words/charadesExtra';
import { CHARADES_ITEMS as CHARADES_CORE } from './words/charadesItems';
import { SECRET_WORDS_CORE } from './words/secretWordsCore';
import { SECRET_WORDS_EXTRA } from './words/secretWordsExtra';
import { SECRET_WORDS_EXTRA_2 } from './words/secretWordsExtra2';
import { SECRET_WORDS_EXTRA_3 } from './words/secretWordsExtra3';

export const PLAYER_ACCENTS = [
  '#4F46E5',
  '#FF5E3A',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
];

// برا السالفة: دمج الكلمات الأساسية مع الإضافات مع إزالة أي تكرار تلقائياً
export const BARA_ALSALFA_CATEGORIES: BaraAlSalfaCategory[] = BARA_ALSALFA_CORE.map((cat) => {
  const seen = new Set(cat.words.map((w) => w.ar.trim()));
  const extras = (BARA_ALSALFA_EXTRA_WORDS[cat.id] || []).filter((w) => {
    const key = w.ar.trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return {
    ...cat,
    words: [...cat.words, ...extras],
  };
});

// بدون كلام: 336 بطاقة تمثيل صامت (عربي + إنجليزي) — أربعة أضعاف النسخة الأولى
export const CHARADES_ITEMS: CharadesItem[] = [
  ...CHARADES_CORE,
  ...CHARADES_EXTRA_ITEMS,
];

// كلمة السر: 336 بطاقة شاملة (عربي + إنجليزي) مع 7 كلمات ممنوعة لكل عنصر
export const SECRET_WORDS: SecretWordItem[] = [
  ...SECRET_WORDS_CORE,
  ...SECRET_WORDS_EXTRA,
  ...SECRET_WORDS_EXTRA_2,
  ...SECRET_WORDS_EXTRA_3,
];
