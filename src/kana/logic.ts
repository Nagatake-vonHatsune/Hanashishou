// The kana and kanji practice round: questions are made from a set's characters and words, with wrong options that look
// alike first. Pure (no store, no DOM), so the rules can be tested. Practice only: no level signal, nothing for Redo.

import type { KanaBank, KanaScript, KanaSet } from './types';

/** What a question shows or its options show: the written form, the sound (romaji or hiragana), or the meaning. */
export type Face = 't' | 'r' | 'gloss';

export interface KanaEntry {
  t: string;
  r: string;
  en?: string;
  ms?: string;
}

export interface KanaQuestion {
  /** What is asked: the written form, the sound in letters, the meaning, or the sound itself (the device voice). */
  ask: Face | 'sound';
  show: Face; // what the options show
  target: KanaEntry;
  options: KanaEntry[]; // the target among them, in the order shown
}

export const KANA_ROUND = 12;
const OPTIONS = 4;

/** Not questions on their own: a small っ or a long mark has no sound alone; を, ぢ and づ sound like お, じ and ず. */
const NO_SOUND = new Set(['っ', 'ッ', 'ー']);
const SAME_SOUND = new Set(['を', 'ぢ', 'づ', 'ヲ', 'ヂ', 'ヅ']);

export function shuffle<T>(list: T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const face = (e: KanaEntry, f: Face) => (f === 't' ? e.t : f === 'r' ? e.r : (e.en ?? ''));

/** The target and up to three wrong options, the first of `pool` that differ from it and from each other on both faces. */
function withOptions(target: KanaEntry, pool: KanaEntry[], ask: Face, show: Face, rng: () => number): KanaEntry[] {
  const out = [target];
  for (const p of pool) {
    if (out.length === OPTIONS) break;
    // Two options may not look the same, and no wrong option may also be a right answer.
    if (out.some((o) => face(o, show) === face(p, show)) || face(p, ask) === face(target, ask)) continue;
    out.push(p);
  }
  return shuffle(out, rng);
}

/** Characters the learner has met by this set: this script's sets up to and including it. */
export function metChars(bank: KanaBank, set: KanaSet): KanaEntry[] {
  const sets = bank.sets.filter((s) => s.script === set.script);
  return sets.slice(0, sets.findIndex((s) => s.id === set.id) + 1).flatMap((s) => s.chars.map((c) => ({ t: c.c, r: c.r })));
}

const looksLike = (set: KanaSet, c: string) => set.look.filter((g) => g.includes(c));

function kanaQuestions(bank: KanaBank, set: KanaSet, rng: () => number): KanaQuestion[] {
  const met = metChars(bank, set).filter((c) => !NO_SOUND.has(c.t));
  const own = new Set(set.chars.map((c) => c.c));
  const targets = shuffle(met.filter((c) => own.has(c.t)), rng).slice(0, 8);
  const kinds: { ask: KanaQuestion['ask']; show: Face }[] = [{ ask: 't', show: 'r' }, { ask: 'sound', show: 't' }, { ask: 'r', show: 't' }];
  const chars = targets.map((target, i): KanaQuestion => {
    const k = SAME_SOUND.has(target.t) ? kinds[0] : kinds[i % kinds.length];
    const groups = looksLike(set, target.t);
    const rank = (e: KanaEntry) => (groups.some((g) => g.includes(e.t)) ? 0 : own.has(e.t) ? 1 : 2);
    const pool = shuffle(met.filter((c) => c.t !== target.t), rng).sort((a, b) => rank(a) - rank(b));
    // For the ear, "ask" is the sound: no two options may share it.
    return { ...k, target, options: withOptions(target, pool, k.ask === 'sound' ? 'r' : k.ask, k.show, rng) };
  });
  const words = shuffle(set.words, rng).slice(0, KANA_ROUND - chars.length).map((target, i): KanaQuestion => {
    const pool = shuffle(set.words.filter((w) => w.t !== target.t), rng);
    return i % 2
      ? { ask: 'sound', show: 't', target, options: withOptions(target, pool, 'r', 't', rng) }
      : { ask: 't', show: 'r', target, options: withOptions(target, pool, 't', 'r', rng) };
  });
  return [...chars, ...words];
}

function kanjiQuestions(set: KanaSet, rng: () => number): KanaQuestion[] {
  const kinds: { ask: KanaQuestion['ask']; show: Face }[] = [{ ask: 't', show: 'r' }, { ask: 't', show: 'gloss' }, { ask: 'sound', show: 't' }, { ask: 'gloss', show: 't' }];
  return shuffle(set.words, rng).slice(0, KANA_ROUND).map((target, i) => {
    const k = kinds[i % kinds.length];
    // Words that share a kanji with the target make better wrong options than unrelated ones.
    const shared = (w: KanaEntry) => ([...w.t].some((c) => /\p{Script=Han}/u.test(c) && target.t.includes(c)) ? 0 : 1);
    const pool = shuffle(set.words.filter((w) => w.t !== target.t), rng).sort((a, b) => shared(a) - shared(b));
    return { ...k, target, options: withOptions(target, pool, k.ask === 'sound' ? 'r' : k.ask, k.show, rng) };
  });
}

/** A practice round for a set: characters first, then words (kana); words only (kanji). */
export const kanaRound = (bank: KanaBank, set: KanaSet, rng: () => number = Math.random): KanaQuestion[] =>
  set.script === 'kanji' ? kanjiQuestions(set, rng) : kanaQuestions(bank, set, rng);

/** The same questions again with their options in a new order (practising the ones missed). */
export const again = (qs: KanaQuestion[], rng: () => number = Math.random): KanaQuestion[] => shuffle(qs, rng).map((q) => ({ ...q, options: shuffle(q.options, rng) }));

/** The key of a set's best score, beside the First steps chapters. */
export const kanaKey = (setId: string) => `kana-${setId}`;

export const setsOf = (bank: KanaBank, script: KanaScript) => bank.sets.filter((s) => s.script === script);

/** The set to do next: the first one, in order, not yet finished. */
export const suggestedSet = (bank: KanaBank, records: Record<string, unknown>) => bank.sets.find((s) => !records[kanaKey(s.id)]);
