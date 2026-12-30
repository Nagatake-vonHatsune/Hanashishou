// Pure Focus helpers: support-language text, round selection, fix-the-mistake parsing and scoring.
// Kept free of the store so the rules can be tested in isolation.

import type { Band } from '../content/types';
import type { Bilingual } from '../i18n';
import type { FocusBand, FocusUnit, TaskItem, Text3 } from './types';

/** A Text3 as the Bilingual value BilingualText shows (English plus the support language). */
export function tx(text: Text3 | undefined, supportLang: string): Bilingual {
  const en = text?.en ?? '';
  if (!text || supportLang === 'en') return { en, lang: 'en', placeholder: false };
  const support = (text as unknown as Record<string, string | undefined>)[supportLang];
  return { en, lang: supportLang, support: support || undefined, placeholder: false };
}

/** The support-language text alone (falls back to English), for labels. */
export const txIn = (text: Text3 | undefined, lang: string) =>
  (text && ((text as unknown as Record<string, string | undefined>)[lang] || text.en)) ?? '';

export type RoundMode = 'mix' | FocusBand;
export const ROUND_SIZE = 10;

/** How far a unit's band is from what Mixed favours: the learner's band and the one above are both 0
 *  (the same rule as the vocabulary deck, SPEC 8.1). */
export const bandDistance = (learner: Band, unit: FocusBand) => (unit === learner || unit === learner + 1 ? 0 : Math.abs(unit - learner) + 1);

export interface UnitRecord {
  tries: number;
  right: number;
  last: number;
  lastRight: boolean;
}

function shuffle<T>(list: T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Freshness inside one band distance: never seen first, then last answered wrong, then the longest ago. */
const freshness = (r?: UnitRecord) => (!r ? 0 : r.lastRight ? 2 : 1);

/**
 * Pick a round. By band: units of that band only. Mixed: units nearest the learner's band and the band above,
 * unseen and missed ones first, then shuffled so the topics interleave.
 */
export function pickRound<U extends FocusUnit>(units: U[], learner: Band, mode: RoundMode, seen: (u: U) => UnitRecord | undefined, size = ROUND_SIZE, rng = Math.random): U[] {
  return shuffle(rankUnits(units, learner, mode, seen, rng).slice(0, size), rng);
}

/** The units of a mode, best first: nearest the learner's band (Mixed), then unseen, missed and longest ago. */
function rankUnits<U extends FocusUnit>(units: U[], learner: Band, mode: RoundMode, seen: (u: U) => UnitRecord | undefined, rng: () => number): U[] {
  const pool = mode === 'mix' ? units : units.filter((u) => u.band === mode);
  const keyed = shuffle(pool, rng).map((u) => {
    const r = seen(u);
    return { u, d: mode === 'mix' ? bandDistance(learner, u.band) : 0, f: freshness(r), last: r?.last ?? 0 };
  });
  keyed.sort((a, b) => a.d - b.d || a.f - b.f || a.last - b.last);
  return keyed.map((k) => k.u);
}

/** A round drawn from groups in turn (the all-in-one run of a topic home): one unit of each group before a second of any, so
 *  a run meets as many forms as it can. A unit in two groups is asked once. */
export function pickSpread<U extends FocusUnit>(groups: U[][], learner: Band, mode: RoundMode, seen: (u: U) => UnitRecord | undefined, size: number, rng = Math.random): U[] {
  const queues = shuffle(groups, rng).map((g) => rankUnits(g, learner, mode, seen, rng));
  const out = new Map<string, U>();
  while (out.size < size && queues.some((q) => q.length)) {
    for (const q of queues) {
      while (q.length && out.has(q[0].id)) q.shift();
      if (out.size >= size) break;
      const u = q.shift();
      if (u) out.set(u.id, u);
    }
  }
  return shuffle([...out.values()], rng);
}

/** Only work at or above the learner's band feeds the level; easier review does not move it (SPEC 6.2). */
export const feedsLevel = (learner: Band, unit: FocusBand) => unit >= learner;
/** Above the learner's band counts as a stretch moment (double weight) when it goes well. */
export const isStretch = (learner: Band, unit: FocusBand, score: number) => unit > learner && score >= 0.5;

// ---------- fix the mistake ----------

export interface FixParts {
  tokens: string[];
  wrong: number; // index of the token in [brackets]
}

/** Split "We will discuss [about] the plan." into tappable tokens; the bracketed part is one token. */
export function parseFix(sentence: string): FixParts {
  const m = /^(.*?)\[([^\]]+)\](.*)$/.exec(sentence);
  if (!m) return { tokens: sentence.split(/\s+/).filter(Boolean), wrong: -1 };
  const before = m[1].split(/\s+/).filter(Boolean);
  const after = m[3].split(/\s+/).filter(Boolean);
  // Punctuation glued to the bracket ("[me]," or "[about]?") stays with the wrong token.
  let wrongText = m[2];
  if (after.length && /^[^\w]/.test(m[3]) && !/^\s/.test(m[3])) wrongText += after.shift();
  return { tokens: [...before, wrongText, ...after], wrong: before.length };
}

/** The sentence with the [wrong part] replaced (an empty correction deletes it). */
export const applyFix = (sentence: string, correction: string) => sentence.replace(/\[[^\]]+\]/, correction).replace(/\s+/g, ' ').replace(/\s+([.,?!])/g, '$1').trim();

/** The sentence with the brackets removed, as the learner sees it. */
export const fixDisplay = (sentence: string) => sentence.replace(/\[([^\]]+)\]/, '$1');

/** Score of one grammar item: choose and listen = right first time; fix = half for finding the word, half for the fix;
 *  say = the learner's own rating (1, 0.5 or 0). */
export function itemScore(item: TaskItem, r: { firstTry?: boolean; foundFirst?: boolean; fixedFirst?: boolean; builder?: number; rating?: number }): number {
  if (item.type === 'choose' || item.type === 'listen') return r.firstTry ? 1 : 0;
  if (item.type === 'say') return r.rating ?? 0;
  if (item.type === 'fix') return (r.foundFirst ? 0.5 : 0) + (r.fixedFirst ? 0.5 : 0);
  return r.builder ?? 0;
}

/** An item counts as a mistake (for Redo my mistakes) unless it went perfectly. */
export const isClean = (score: number) => score >= 1;

/** Timer choices for free talk, in seconds (0 = off). */
export const TALK_TIMERS = [0, 30, 60, 90, 120] as const;
export type TalkTimer = (typeof TALK_TIMERS)[number];
export const DEFAULT_TIMER = { personal: 60, class: 0 } as const;
