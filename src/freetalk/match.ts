// Understanding a line the learner types in their own words, offline: which of the ideas open to them does it sound
// like? It looks for key words and phrases, yes or no, and whether it is a question. It does not judge the English,
// and the screen says so.

import type { Levels, Say } from './types';

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan'?t\b/g, 'can not'], [/\bwon'?t\b/g, 'will not'], [/n't\b/g, ' not'], [/\b(don|didn|doesn|isn|aren|wasn|haven|hasn|couldn|wouldn)t\b/g, '$1 not'],
  [/'(re|m|s|ll|ve|d)\b/g, ' '],
];

/** Lower case, no punctuation, contractions opened: "I don't, thanks!" → "i do not thanks". */
export function normal(text: string): string {
  let s = text.toLowerCase().replace(/[’‘]/g, "'");
  for (const [re, to] of CONTRACTIONS) s = s.replace(re, to);
  return s.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

const STOP = new Set(
  ('a an the i you he she it we they me my your our their this that these those is am are was were be been do does did ' +
    'have has had can could will would shall should may might must to of in on at for with and or but so if then than as ' +
    'just some any there here what how when where who which why one very really too let lah ok okay oh well about not no yes ' +
    'please sorry thanks thank get got go going like want').split(' '),
);
const words = (s: string) => normal(s).split(' ').filter(Boolean);
/** A rough stem, so "ordered" meets "order" and "noodles" meets "noodle". */
export const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ied|ies|ed|es|s|ly)$/, '') : w.replace(/s$/, ''));
const content = (s: string) => words(s).filter((w) => !STOP.has(w)).map(stem);

const NO = /\b(no|not|never|nope|nah|neither|nothing|without)\b/;
const YES = /\b(yes|yeah|yep|yup|sure|ok|okay|of course|definitely|absolutely|why not|sounds good|can|alright)\b/;

export function polarity(text: string): 'yes' | 'no' | null {
  const s = normal(text);
  if (/\bwhy not\b|\bno problem\b|\bno worries\b/.test(s)) return 'yes';
  if (NO.test(s)) return 'no';
  return YES.test(s) ? 'yes' : null;
}

/** "What's good here?", "do you live nearby": a question to the partner. */
export const isQuestion = (text: string) =>
  /\?\s*$/.test(text) || /^(and |so |but |by the way |sorry |excuse me )*(what|how|when|where|who|which|why|do|does|did|are|is|was|were|have|has|can|could|will|would)\b/.test(normal(text));

/** How strongly the text sounds like this idea (0 = not at all). */
export function score(text: string, say: { keys: string[]; say: Levels }): number {
  const s = ` ${normal(text)} `;
  const stems = ` ${words(text).map(stem).join(' ')} `;
  let n = 0;
  for (const k of say.keys) {
    const key = normal(k);
    const stemmed = words(k).map(stem).join(' ');
    if (key && (s.includes(` ${key} `) || (stemmed.length > 2 && stems.includes(` ${stemmed} `)))) n += 1 + 0.5 * (key.split(' ').length - 1);
  }
  const mine = new Set(content(text));
  if (mine.size) {
    let best = 0;
    for (const line of Object.values(say.say)) {
      const theirs = new Set(content(line ?? ''));
      let hit = 0;
      for (const w of theirs) if (mine.has(w)) hit++;
      if (theirs.size) best = Math.max(best, hit / Math.max(theirs.size, Math.min(mine.size, 4)));
    }
    n += best * 1.5;
  }
  return n;
}

export const THRESHOLD = 0.9;

export interface Candidate<T> {
  item: Say & { pol?: 'yes' | 'no' };
  value: T;
  /** How likely this kind of move is right now (an answer to an open question before a new topic). */
  weight: number;
  question?: boolean;
}

/** The idea the text sounds most like, or null when nothing is close enough. */
export function bestMatch<T>(text: string, candidates: Candidate<T>[]): T | null {
  const pol = polarity(text);
  const q = isQuestion(text);
  let best: { value: T; n: number } | null = null;
  for (const c of candidates) {
    let n = score(text, c.item);
    if (c.item.pol && pol) n = pol === c.item.pol ? n + (words(text).length <= 4 ? 1 : 0.4) : n * 0.3;
    n *= c.weight * (c.question === undefined ? 1 : c.question === q ? 1.25 : 0.75);
    if (n >= THRESHOLD && (!best || n > best.n)) best = { value: c.value, n };
  }
  return best?.value ?? null;
}

/** Things a learner may type at any point, whoever the partner is. */
export const REPEAT = /\b(pardon|say (that|it) again|repeat|did not (catch|hear|get)|do not understand|come again|sorry what|speak slowly|slow down|what do you mean)\b/;
export const TIME = /^(um+|uh+|hmm+|er+)\b|\b(let me (think|see)|give me a (second|moment|sec)|hold on|how do i (say|put))\b/;
export const BYE = /\b(good ?bye|bye|see (you|ya)|gotta go|got to go|have to go|need to go|should (get|be) going|better (get|be) going|must go|heading off|take care|talk later|catch you later|good night)\b/;
