// Shared meanings from the Kata-Kata multilingual ledger (src/vocab/shared-meanings.json, built by `npm run audit:links -- --write`
// from the tab copies in docs/). Sam's choice (11 Dec 2026): a word card keeps its own meaning and adds the shared meanings, each
// with the same meaning's words in the other languages, as in Kata-Kata.
import type { TargetLang } from '../content/types';

export type Lang = 'en' | 'ms' | 'ja';
export interface SharedSense {
  en: string;
  ja: string;
  words: Record<Lang, string[]>;
}
export interface SharedIndex {
  words: Record<Lang, Record<string, string[]>>;
  senses: Record<string, SharedSense>;
}
export interface SharedRow {
  gloss: string;
  glossLang: 'en' | 'ja';
  words: Array<{ lang: Lang; text: string }>;
}

let index: SharedIndex | null = null;
let loading: Promise<SharedIndex> | null = null;

export function loadShared(): Promise<SharedIndex> {
  loading ??= import('./shared-meanings.json').then((m) => (index = m.default as SharedIndex));
  return loading;
}
export const sharedLoaded = (): SharedIndex | null => index;

const flat = (s: string) => s.toLowerCase().replace(/[.。、,;；・()（）'"«»!！?？\s]+/g, ' ').trim();
const ORDER: Lang[] = ['en', 'ms', 'ja'];

/**
 * The shared meanings of a deck word: each gloss (Japanese for Japanese support, otherwise English) with the words of the
 * other two languages that share it exactly, leaving out a word that only repeats the gloss. A meaning that only repeats the
 * card's own meaning (`own`) and has no words is left out.
 */
export function sharedRows(x: SharedIndex | null, target: TargetLang, word: string, supportLang: string, own: string[] = []): SharedRow[] {
  if (!x) return [];
  const ids = x.words[target as Lang]?.[word] ?? [];
  const mine = new Set(own.map(flat));
  const rows: SharedRow[] = [];
  for (const id of ids) {
    const s = x.senses[id];
    if (!s) continue;
    const glossLang = supportLang === 'ja' && target !== 'ja' && s.ja ? 'ja' : 'en';
    const gloss = glossLang === 'ja' ? s.ja : s.en;
    const words = ORDER.filter((l) => l !== target).flatMap((lang) => s.words[lang].map((text) => ({ lang, text }))).filter((w) => flat(w.text) !== flat(gloss));
    if (!words.length && mine.has(flat(gloss))) continue;
    rows.push({ gloss, glossLang, words });
  }
  return rows;
}
