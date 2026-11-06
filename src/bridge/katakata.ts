// Bring words from Kata-Kata (the Malay word trainer that comes before Hanashishou).
// Kata-Kata's "To Hanashishou" screen exports katakata-words_<name>_<date>.json; this reads it, matches the words
// to Hanashishou's Malay deck, and adds them with their review schedule. Both apps use SM-2 with the same card
// state, so progress carries over unchanged. Kata-Kata words that Hanashishou does not quiz stay in Kata-Kata.
// Format owner: katakata/src/core/bridge.ts (version 1).

import { sm2 } from '../vocab/scheduler/sm2';
import type { SrsState } from '../vocab/scheduler';
import type { Band } from '../content/types';
import type { VocabEntry } from '../store';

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

export interface ImportPlan {
  add: VocabEntry[]; // new Malay deck entries
  already: string[]; // words already in the student's Malay deck (left untouched)
  other: number; // Kata-Kata words Hanashishou does not quiz
  band: Band;
}

/**
 * Match the file's words to Hanashishou's Malay deck.
 * @param owner word → pack id for every Malay vocabulary card in Hanashishou
 * @param deck the student's whole vocab store (keys as in store.deckKey)
 */
export function planImport(lib: KatakataLibrary, owner: Record<string, string>, deck: Record<string, VocabEntry>, now = Date.now()): ImportPlan {
  const byLower = new Map(Object.keys(owner).map((w) => [w.toLowerCase(), w]));
  const add: VocabEntry[] = [];
  const already: string[] = [];
  let other = 0;
  const seen = new Set<string>();
  for (const w of lib.words) {
    const word = owner[w.word] ? w.word : byLower.get(String(w.word).toLowerCase());
    if (!word) {
      other++;
      continue;
    }
    if (seen.has(word)) continue;
    seen.add(word);
    if (deck[`ms:${word}`]) {
      already.push(word);
      continue;
    }
    add.push({ target: 'ms', word, packId: owner[word], addedAt: now + add.length, srs: validSrs(w.srs) ?? sm2.initial(now) });
  }
  return { add, already, other, band: lib.suggestedBand === 2 ? 2 : 1 };
}
