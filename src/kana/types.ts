// Kana and first kanji for Japanese learners (22 Dec 2026): the sets in content/kana/ja.json, checked and written to
// public/content/kana/ja.json by scripts/kana-content.ts. Neither app taught the script before; the beginner chapters
// (src/primer) assume it is being learnt alongside.

import type { Text3 } from '../focus/types';

export type KanaScript = 'hiragana' | 'katakana' | 'kanji';
export const KANA_SCRIPTS: KanaScript[] = ['hiragana', 'katakana', 'kanji'];

/** A character: `r` is its sound (romaji for kana, the main readings in hiragana for kanji); kanji also have a meaning. */
export interface KanaChar {
  c: string;
  r: string;
  en?: string;
  ms?: string;
}

/** A word that uses the set: `r` is romaji for kana sets, hiragana for kanji sets. */
export interface KanaWord {
  t: string;
  r: string;
  en: string;
  ms: string;
}

export interface KanaSet {
  id: string;
  script: KanaScript;
  title: Text3;
  note?: Text3;
  chars: KanaChar[];
  words: KanaWord[];
  /** Characters that look alike, each group as one string ("シツ"): shown on the chart and used as wrong options. */
  look: string[];
}

export interface KanaBank {
  sets: KanaSet[];
}
