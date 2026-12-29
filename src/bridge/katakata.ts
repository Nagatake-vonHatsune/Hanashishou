// Bring words from Kata-Kata (the Malay word trainer that comes before Hanashishou).
// Kata-Kata's "To Hanashishou" screen exports katakata-words_<name>_<date>.json; this reads it, matches the words
// to Hanashishou's Malay deck, and adds them with their review schedule. Both apps use SM-2 with the same card
// state, so progress carries over unchanged. Kata-Kata words that Hanashishou does not quiz stay in Kata-Kata.
// Since 29 Dec 2026 the file also holds the words of Kata-Kata's English and Japanese courses (`courses`), for the deck of each;
// a file without them reads as before. Brought in again later, a word not yet reviewed here takes its newer schedule.
// Format owner: katakata/src/core/bridge.ts (version 1).

import { sm2 } from '../vocab/scheduler/sm2';
import type { SrsState } from '../vocab/scheduler';
import type { Band, TargetLang } from '../content/types';
import { deckKey, type VocabEntry } from '../store';

export const KATAKATA_URL = 'https://katakata.vonhatsune.workers.dev/';
export const KATAKATA_FORMAT = 1;

export interface KatakataWord {
  word: string;
  gloss_en?: string;
  gloss_ja?: string;
  chapter?: number;
  scene?: string;
  srs: SrsState;
}

export interface KatakataLibrary {
  app: 'katakata';
  kind: 'katakata-word-library';
  version: number;
  student: string;
  exportedAt: string;
  uiLang?: 'ja' | 'en' | 'ms';
  suggestedBand: 1 | 2;
  words: KatakataWord[];
  /** The English and Japanese courses' words. */
  courses?: Partial<Record<'en' | 'ja', KatakataWord[]>>;
}

/** Throws Error('not-json' | 'not-katakata' | 'too-new'). */
export function parseKatakata(text: string): KatakataLibrary {
  let lib: KatakataLibrary;
  try {
    lib = JSON.parse(text) as KatakataLibrary;
  } catch {
    throw new Error('not-json');
  }
  if (lib?.app !== 'katakata' || lib.kind !== 'katakata-word-library' || !Array.isArray(lib.words)) throw new Error('not-katakata');
  if (lib.version > KATAKATA_FORMAT) throw new Error('too-new');
  return lib;
}

const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);

/** A Kata-Kata card state, if it is a sane SM-2 state; otherwise null (the word starts fresh). */
export function validSrs(x: unknown): SrsState | null {
  const s = x as SrsState;
  if (!s || ![s.ease, s.interval, s.reps, s.due, s.lapses].every(num)) return null;
  if (s.ease < 1.3 || s.interval < 0 || s.reps < 0 || s.lapses < 0) return null;
  return { ease: s.ease, interval: s.interval, reps: s.reps, due: s.due, lapses: s.lapses };
}

export interface DeckPlan {
  target: TargetLang;
  add: VocabEntry[]; // new deck entries
  newer: VocabEntry[]; // in the deck but never reviewed here: they take Kata-Kata's newer schedule
  already: string[]; // words already in the student's deck (left untouched)
  other: number; // Kata-Kata words Hanashishou does not quiz
}
export interface ImportPlan extends DeckPlan {
  band: Band;
}

/** The learnt languages a file has words for, Malay first. */
export function fileTargets(lib: KatakataLibrary): TargetLang[] {
  const has = (w: unknown) => Array.isArray(w) && w.length > 0;
  return (['ms', 'en', 'ja'] as const).filter((l) => has(l === 'ms' ? lib.words : lib.courses?.[l]));
}

/** The words a Kata-Kata card may stand for: the whole term, or each side of «a / b» without notes in brackets. */
function forms(term: string): string[] {
  const alts = term
    .replace(/[(（][^)）]*[)）]/g, ' ')
    .split(/[/／]/)
    .map((x) => x.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return [...new Set(alts)];
}

/**
 * Match the file's words to Hanashishou's Malay deck.
 * @param owner word → pack id for every Malay vocabulary card in Hanashishou
 * @param deck the student's whole vocab store (keys as in store.deckKey)
 */
export function planImport(lib: KatakataLibrary, owner: Record<string, string>, deck: Record<string, VocabEntry>, now = Date.now()): ImportPlan {
  return { ...planDeck('ms', lib.words, owner, deck, now), band: lib.suggestedBand === 2 ? 2 : 1 };
}

/** The same for the words of one learnt language. */
export function planDeck(target: TargetLang, words: KatakataWord[], owner: Record<string, string>, deck: Record<string, VocabEntry>, now = Date.now()): DeckPlan {
  const byLower = new Map(Object.keys(owner).map((w) => [w.toLowerCase(), w]));
  const add: VocabEntry[] = [];
  const newer: VocabEntry[] = [];
  const already: string[] = [];
  let other = 0;
  const seen = new Set<string>();
  const find = (x: string) => (Object.hasOwn(owner, x) ? x : byLower.get(x.toLowerCase()));
  for (const w of words) {
    const term = String(w?.word ?? '');
    const whole = find(term);
    const found = whole ? [whole] : forms(term).map(find).filter((x): x is string => !!x);
    if (!found.length) {
      other++;
      continue;
    }
    for (const word of found) {
      if (seen.has(word)) continue;
      seen.add(word);
      const srs = validSrs(w.srs);
      const had = deck[deckKey(word, target)];
      if (had) {
        if (srs && !had.lastReviewed && srs.reps > had.srs.reps) newer.push({ ...had, srs });
        else already.push(word);
        continue;
      }
      add.push({ target, word, packId: owner[word], addedAt: now + add.length, srs: srs ?? sm2.initial(now) });
    }
  }
  return { target, add, newer, already, other };
}
