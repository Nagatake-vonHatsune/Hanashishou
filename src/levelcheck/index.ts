// Level Check: finds a CEFR level (A1 to C1) by skill, checks whether a level has been reached, and shows what changed
// since the last check. The test plan (what is asked, how marks turn into a level, how sure a result is, and what it
// cannot claim) is docs/LEVEL-CHECK.md. Pure functions, so the rules can be tested and simulated in isolation
// (scripts/levelcheck-sim.ts).
//
// Three purposes:
//   place       adaptive. For each skill the app keeps how likely each level is and asks where the answer tells it most.
//   review      the same, starting from the last result, with the ideas missed last time first.
//   checkpoint  a fixed set of questions at one level, the same number from each skill, with a pass mark.
//
// After each answer in place and review the student says whether they knew it or guessed. A right guess counts half as
// evidence, so luck and test-taking tricks cannot carry a level on their own.

import { CEFR_LEVELS, CHECK_SKILLS, type Band, type CefrLevel, type CheckItem, type CheckSkill, type WarmupWord } from '../content/types';

export const START_LEVEL = 1; // A2
export const TOP_LEVEL = CEFR_LEVELS.length - 1; // C1
export const MAX_START = 3; // the warm-up can start the climb at most at B2

/** -1 means below A1 (just starting out); 0..4 index CEFR_LEVELS. */
export type LevelIndex = -1 | 0 | 1 | 2 | 3 | 4;
const STATES: LevelIndex[] = [-1, 0, 1, 2, 3, 4];

export interface CheckAnswer {
  id: string;
  skill: CheckSkill;
  level: CefrLevel;
  idea: string;
  correct: boolean;
  sure: boolean; // the student said they knew it (false: guessed or not sure)
}

export type CheckPurpose = 'place' | 'review' | 'checkpoint';
export type CheckLength = 'quick' | 'standard' | 'thorough';
export const CHECK_LENGTHS: CheckLength[] = ['quick', 'standard', 'thorough'];

export interface LengthRule {
  min: number; // questions per skill, at least
  max: number; // and at most
  stop: number; // stop once the likeliest level is this likely
  own: number; // answers needed at the level that is reported
  each: number; // checkpoint: questions per skill
}
export const LENGTHS: Record<CheckLength, LengthRule> = {
  quick: { min: 4, max: 8, stop: 0.75, own: 2, each: 4 },
  standard: { min: 7, max: 12, stop: 0.85, own: 3, each: 6 },
  thorough: { min: 12, max: 20, stop: 0.92, own: 5, each: 8 },
};
/** At the level that is reported, at least this share of the answers must be right. */
export const OWN_SHARE = 0.6;

/** Checkpoint: the pass mark over the whole set, and the least that every skill needs. */
export const PASS_ALL = 0.7;
export const PASS_SKILL = 0.5;
export const NEARLY = 0.6;

/**
 * The skills of one check. Listening needs a voice: with none (or with listening switched off) it is left out and the result
 * says so, because reading the words is not listening. Quick asks three skills.
 */
export function skillsFor(length: CheckLength, canHear: boolean, purpose: CheckPurpose = 'place'): CheckSkill[] {
  if (length === 'quick' && purpose !== 'checkpoint') return canHear ? ['words', 'listening', 'situations'] : ['words', 'reading', 'situations'];
  return CHECK_SKILLS.filter((s) => s !== 'listening' || canHear);
}

/**
 * How likely a right answer is, by how far the learner's level is above the question's (0 = the same level). These are the
 * author's working assumptions, not measured values: docs/LEVEL-CHECK.md says what a trial would replace them with.
 */
export function rightChance(learner: number, question: number): number {
  const d = learner - question;
  return d >= 2 ? 0.95 : d === 1 ? 0.9 : d === 0 ? 0.78 : d === -1 ? 0.42 : d === -2 ? 0.3 : 0.26;
}

export interface CheckState {
  purpose: CheckPurpose;
  length: CheckLength;
  skills: CheckSkill[]; // in the order asked
  skill: number; // index into skills, or skills.length when finished
  start: Partial<Record<CheckSkill, number>>; // where each skill starts (place, review)
  aim?: number; // checkpoint: the level being checked
  belief: Partial<Record<CheckSkill, number[]>>; // place, review: how likely each of STATES is
  set?: CheckItem[]; // checkpoint: the questions, in order
  answers: CheckAnswer[];
}

/** A gentle lean towards the starting level: about one question's worth, so the answers decide. */
function prior(start: number): number[] {
  const w = STATES.map((s) => (Math.abs(s - start) === 0 ? 1.5 : Math.abs(s - start) === 1 ? 1.25 : 1));
  const sum = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / sum);
}

const clampStart = (n: number) => Math.max(0, Math.min(MAX_START, n));

export interface CheckOptions {
  purpose?: 'place' | 'review';
  length?: CheckLength;
  start?: number; // one level for every skill (the warm-up)
  starts?: Partial<Record<CheckSkill, LevelIndex>>; // or one each (a review starts from the last result)
  canHear?: boolean;
}

export function newCheck(opts: CheckOptions = {}): CheckState {
  const length = opts.length ?? 'standard';
  const purpose = opts.purpose ?? 'place';
  const skills = skillsFor(length, opts.canHear ?? true, purpose);
  const start: CheckState['start'] = {};
  const belief: CheckState['belief'] = {};
  for (const k of skills) {
    start[k] = clampStart(opts.starts?.[k] ?? opts.start ?? START_LEVEL);
    belief[k] = prior(start[k]!);
  }
  return { purpose, length, skills, skill: 0, start, belief, answers: [] };
}

export const isFinished = (s: CheckState) => s.skill >= s.skills.length;
export const currentSkill = (s: CheckState): CheckSkill | null => s.skills[s.skill] ?? null;

/** Bayes: how likely each level is after one more answer. A right guess counts as half the evidence of a right answer. */
export function updateBelief(b: number[], level: number, correct: boolean, sure: boolean): number[] {
  const w = correct && !sure ? 0.5 : 1;
  const next = b.map((p, i) => p * Math.pow(correct ? rightChance(STATES[i], level) : 1 - rightChance(STATES[i], level), w));
  const sum = next.reduce((a, c) => a + c, 0);
  return next.map((x) => x / sum);
}

const entropy = (b: number[]) => -b.reduce((n, p) => n + (p > 0 ? p * Math.log(p) : 0), 0);

/** How much one question at a level would tell, on average (the drop in uncertainty). */
function gain(b: number[], level: number): number {
  const right = b.reduce((n, p, i) => n + p * rightChance(STATES[i], level), 0);
  return entropy(b) - right * entropy(updateBelief(b, level, true, true)) - (1 - right) * entropy(updateBelief(b, level, false, true));
}

const points = (as: CheckAnswer[]) => as.reduce((n, a) => n + (a.correct ? (a.sure ? 1 : 0.5) : 0), 0);
const levelIdx = (l: CefrLevel) => CEFR_LEVELS.indexOf(l);

/** Has a level been shown? Enough answers at that level, most of them right. Below A1 needs answers at A1. */
export function shown(answers: CheckAnswer[], skill: CheckSkill, level: LevelIndex, own: number): boolean {
  const at = answers.filter((a) => a.skill === skill && levelIdx(a.level) === Math.max(0, level));
  if (at.length < own) return false;
  return level < 0 || points(at) / at.length >= OWN_SHARE;
}

/** The likeliest level of one skill (the lower one when two tie). */
export function likeliest(b: number[]): LevelIndex {
  let best = 0;
  b.forEach((p, i) => { if (p > b[best] + 1e-9) best = i; });
  return STATES[best];
}

/**
 * The level reported for a skill: the likeliest one, unless the answers at that level do not show it (too few, or too many
 * wrong). Then the next level down that they do show, or that was never in doubt.
 */
export function reported(s: CheckState, skill: CheckSkill): LevelIndex {
  const b = s.belief[skill];
  if (!b) return -1;
  let l = likeliest(b);
  const at = (x: number) => s.answers.filter((a) => a.skill === skill && levelIdx(a.level) === x);
  while (l >= 0) {
    const a = at(l);
    const above = s.answers.some((x) => x.skill === skill && levelIdx(x.level) > l && x.correct);
    if (a.length ? points(a) / a.length >= OWN_SHARE : above) break;
    l = (l - 1) as LevelIndex;
  }
  return l;
}

/** The levels that stay possible for a skill: every one at least an eighth as likely as the likeliest, and the reported one. */
export function possible(s: CheckState, skill: CheckSkill): { low: LevelIndex; high: LevelIndex; sure: number } {
  const b = s.belief[skill] ?? prior(START_LEVEL);
  const top = Math.max(...b);
  const l = reported(s, skill);
  const open = STATES.filter((x, i) => b[i] >= top / 8 || x === l);
  return { low: open[0], high: open[open.length - 1], sure: b[STATES.indexOf(l)] };
}

/** Ideas already asked in this check: the next question prefers one that has not come up. */
const askedIdeas = (s: CheckState, skill: CheckSkill) => new Set(s.answers.filter((a) => a.skill === skill).map((a) => a.idea));

function pickItem(pool: CheckItem[], prefer: ReadonlySet<string>, asked: ReadonlySet<string>, recent: ReadonlySet<string>, rng: () => number): CheckItem | null {
  if (!pool.length) return null;
  // Not met in the last checks, then an idea to look at again, then an idea not asked yet.
  const score = (i: CheckItem) => (recent.has(i.id) ? 0 : 4) + (prefer.has(i.idea) && !asked.has(i.idea) ? 2 : 0) + (asked.has(i.idea) ? 0 : 1);
  const best = Math.max(...pool.map(score));
  const from = pool.filter((i) => score(i) === best);
  return from[Math.floor(rng() * from.length)];
}

/** Which level to ask next for a skill, or null when nothing is left to ask there. */
function nextLevel(s: CheckState, skill: CheckSkill, has: (level: number) => boolean): number | null {
  const mine = s.answers.filter((a) => a.skill === skill);
  const open = CEFR_LEVELS.map((_, i) => i).filter(has);
  if (!open.length) return null;
  const near = (want: number) => open.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
  if (!mine.length) return near(s.start[skill]!);
  const b = s.belief[skill]!;
  const last = levelIdx(mine[mine.length - 1].level);
  // One level at a time, so the check never jumps from easy to hard.
  const reach = open.filter((l) => Math.abs(l - last) <= 1);
  const from = reach.length ? reach : [near(last)];
  const rule = LENGTHS[s.length];
  // Close to the end, make sure the level that would be reported has been asked enough.
  const l = Math.max(0, likeliest(b));
  if (mine.length >= rule.min - 1 && mine.filter((a) => levelIdx(a.level) === l).length < rule.own && from.includes(l)) return l;
  return from.reduce((a, x) => (gain(b, x) > gain(b, a) + 1e-9 ? x : a));
}

/**
 * The next question. Questions met in the last checks (`recent`) come only after the fresh ones run out, so a second check is
 * not the same test again; `prefer` holds ideas to look at again (missed last time).
 */
export function nextItem(s: CheckState, items: CheckItem[], rng = Math.random, recent: ReadonlySet<string> = new Set(), prefer: ReadonlySet<string> = new Set()): CheckItem | null {
  const skill = currentSkill(s);
  if (!skill) return null;
  const asked = new Set(s.answers.map((a) => a.id));
  if (s.set) return s.set.find((i) => i.skill === skill && !asked.has(i.id)) ?? null;
  const left = items.filter((i) => i.skill === skill && !asked.has(i.id));
  const level = nextLevel(s, skill, (l) => left.some((i) => i.level === CEFR_LEVELS[l]));
  if (level === null) return null;
  return pickItem(left.filter((i) => i.level === CEFR_LEVELS[level]), prefer, askedIdeas(s, skill), recent, rng);
}

/** Is a skill settled? Sure enough and shown at its own level, or out of questions for this length. */
function settled(s: CheckState, skill: CheckSkill): boolean {
  const n = s.answers.filter((a) => a.skill === skill).length;
  if (s.set) return n >= s.set.filter((i) => i.skill === skill).length;
  const rule = LENGTHS[s.length];
  if (n >= rule.max) return true;
  if (n < rule.min) return false;
  const b = s.belief[skill]!;
  const l = likeliest(b);
  return b[STATES.indexOf(l)] >= rule.stop && shown(s.answers, skill, l, rule.own);
}

export function answer(s: CheckState, item: CheckItem, correct: boolean, sure = true): CheckState {
  const skill = currentSkill(s);
  if (!skill || item.skill !== skill) return s;
  const belief = s.belief[skill] ? { ...s.belief, [skill]: updateBelief(s.belief[skill]!, levelIdx(item.level), correct, sure) } : s.belief;
  const next: CheckState = { ...s, belief, answers: [...s.answers, { id: item.id, skill, level: item.level, idea: item.idea, correct, sure }] };
  return settled(next, skill) ? { ...next, skill: s.skill + 1 } : next;
}

/** End the current part where it stands: "This is getting too hard", or no question left. */
export function stopSkill(s: CheckState): CheckState {
  return isFinished(s) ? s : { ...s, skill: s.skill + 1 };
}

/** Take the current part out of the check altogether (listening, when the voice stops working): it is not marked at all. */
export function dropSkill(s: CheckState): CheckState {
  const skill = currentSkill(s);
  if (!skill) return s;
  return { ...s, skills: s.skills.filter((k) => k !== skill), answers: s.answers.filter((a) => a.skill !== skill), ...(s.set ? { set: s.set.filter((i) => i.skill !== skill) } : {}) };
}

/** Rough share of the check done (0..1), for the progress bar. */
export function progressOf(s: CheckState): number {
  if (isFinished(s)) return 1;
  const skill = currentSkill(s)!;
  const n = s.answers.filter((a) => a.skill === skill).length;
  const of = s.set ? s.set.filter((i) => i.skill === skill).length : (LENGTHS[s.length].min + LENGTHS[s.length].max) / 2;
  return Math.min(0.99, (s.skill + Math.min(0.95, n / Math.max(1, of))) / s.skills.length);
}

// ---------- checkpoint ----------

/**
 * A checkpoint: the same number of questions from each skill, all at one level, spread over as many ideas as the bank has.
 * Fresh questions first, so a second try is a different paper while the bank lasts.
 */
export function newCheckpoint(aim: number, length: CheckLength, items: CheckItem[], opts: { canHear?: boolean; recent?: ReadonlySet<string>; rng?: () => number } = {}): CheckState {
  const rng = opts.rng ?? Math.random;
  const skills = skillsFor(length, opts.canHear ?? true, 'checkpoint');
  const set: CheckItem[] = [];
  for (const k of skills) {
    const pool = items.filter((i) => i.skill === k && i.level === CEFR_LEVELS[aim]);
    const count = new Map<string, number>();
    for (let n = 0; n < LENGTHS[length].each && pool.length; n++) {
      const score = (i: CheckItem) => (opts.recent?.has(i.id) ? 100 : 0) + (count.get(i.idea) ?? 0);
      const best = Math.min(...pool.map(score));
      const from = pool.filter((i) => score(i) === best);
      const it = from[Math.floor(rng() * from.length)];
      pool.splice(pool.indexOf(it), 1);
      count.set(it.idea, (count.get(it.idea) ?? 0) + 1);
      set.push(it);
    }
  }
  return { purpose: 'checkpoint', length, skills, skill: 0, start: {}, aim, belief: {}, set, answers: [] };
}

export type Verdict = 'reached' | 'nearly' | 'notyet';
export interface CheckpointResult {
  verdict: Verdict;
  right: number;
  total: number;
  bySkill: Partial<Record<CheckSkill, { right: number; total: number }>>;
}

/** Reached: 70% of the whole set and half of every skill. A question left out counts as wrong. */
export function checkpointResult(s: CheckState): CheckpointResult {
  const bySkill: CheckpointResult['bySkill'] = {};
  for (const k of s.skills) {
    bySkill[k] = { right: s.answers.filter((a) => a.skill === k && a.correct).length, total: (s.set ?? []).filter((i) => i.skill === k).length };
  }
  const parts = Object.values(bySkill);
  const right = parts.reduce((n, p) => n + p.right, 0);
  const total = parts.reduce((n, p) => n + p.total, 0);
  const every = parts.every((p) => p.right / Math.max(1, p.total) >= PASS_SKILL);
  const share = right / Math.max(1, total);
  return { verdict: share >= PASS_ALL && every ? 'reached' : share >= NEARLY ? 'nearly' : 'notyet', right, total, bySkill };
}

// ---------- carry on later ----------

/** An unfinished check, small enough to save: the questions by id, and the answers. */
export interface SavedCheck {
  at: number;
  target: string;
  purpose: CheckPurpose;
  length: CheckLength;
  skills: CheckSkill[];
  skill: number;
  start: Partial<Record<CheckSkill, number>>;
  aim?: number;
  set?: string[];
  answers: CheckAnswer[];
}
export const SAVED_FOR = 3 * 24 * 60 * 60 * 1000; // an older one is dropped: the level may have moved

export const saveCheck = (s: CheckState, target: string, at = Date.now()): SavedCheck => ({
  at, target, purpose: s.purpose, length: s.length, skills: s.skills, skill: s.skill, start: s.start, answers: s.answers,
  ...(s.aim !== undefined ? { aim: s.aim } : {}), ...(s.set ? { set: s.set.map((i) => i.id) } : {}),
});

/** The check as it was left, or null when it is too old, for another language, or its questions have changed since. */
export function resumeCheck(v: SavedCheck | null | undefined, items: CheckItem[], target: string, now = Date.now()): CheckState | null {
  if (!v || v.target !== target || !v.answers.length || now - v.at > SAVED_FOR || v.skill >= v.skills.length) return null;
  const byId = new Map(items.map((i) => [i.id, i]));
  const set = v.set?.map((id) => byId.get(id));
  if (v.answers.some((a) => !byId.has(a.id)) || set?.some((i) => !i)) return null;
  const belief: CheckState['belief'] = {};
  if (!set)
    for (const k of v.skills) belief[k] = v.answers.filter((a) => a.skill === k).reduce((b, a) => updateBelief(b, levelIdx(a.level), a.correct, a.sure), prior(v.start[k] ?? START_LEVEL));
  return { purpose: v.purpose, length: v.length, skills: v.skills, skill: v.skill, start: v.start, belief, answers: v.answers, ...(v.aim !== undefined ? { aim: v.aim } : {}), ...(set ? { set: set as CheckItem[] } : {}) };
}

// ---------- starting point ----------

/** The question ids of the student's last two checks in this language (empty for older records). */
export function recentIds(records: { target: string; ids?: string[] }[], target: string): Set<string> {
  return new Set(records.filter((r) => r.target === target && r.ids?.length).slice(-2).flatMap((r) => r.ids!));
}

/**
 * Warm-up: from the words and phrases the student says they know, a gentler starting level. A level counts as
 * known when at least two of its words are ticked; the start is the highest level known in an unbroken run from
 * A1. Ticking two or more made-up words (over-claiming) lowers the start by one. Never above B2, never below A1.
 */
export function warmupStart(words: WarmupWord[], known: Set<string>): { start: number; fakes: number; levels: number } {
  let levels = 0;
  for (const level of CEFR_LEVELS) {
    const real = words.filter((w) => w.level === level);
    if (!real.length || real.filter((w) => known.has(w.text)).length < Math.min(2, real.length)) break;
    levels++;
  }
  const fakes = words.filter((w) => w.level === null && known.has(w.text)).length;
  const start = Math.max(0, Math.min(MAX_START, levels - 1 - (fakes >= 2 ? 1 : 0)));
  return { start, fakes, levels };
}

// ---------- questions on screen ----------

/** Is a word-order answer (tiles in the order tapped) one of the accepted sentences? */
export const orderCorrect = (item: CheckItem, tiles: string[]) => (item.order ?? []).some((a) => a.split(' ').filter(Boolean).join(' ') === tiles.join(' '));

/** The tiles of a word-order question, in a stable shuffled order (never the answer order). */
export function orderTiles(item: CheckItem, rng = Math.random): string[] {
  const tiles = (item.order?.[0] ?? '').split(' ').filter(Boolean);
  for (let tries = 0; tries < 10; tries++) {
    const t = [...tiles];
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    if (!orderCorrect(item, t)) return t;
  }
  return [...tiles].reverse();
}

/** Options in a stable random order for this question; returns the shuffled list and where the answer went. */
export function shuffleOptions(item: CheckItem, rng = Math.random): { options: string[]; answer: number } {
  const order = item.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { options: order.map((i) => item.options[i]), answer: order.indexOf(0) };
}

/** How often the right option is the longest / shortest of a bank's choice questions (chance is about 1 in 4). */
export function lengthBias(items: CheckItem[]) {
  const choice = items.filter((i) => (i.kind ?? 'choice') === 'choice' && i.options.length > 1);
  const len = (o: string) => [...o].length;
  const longest = choice.filter((i) => len(i.options[0]) > Math.max(...i.options.slice(1).map(len))).length;
  const shortest = choice.filter((i) => len(i.options[0]) < Math.min(...i.options.slice(1).map(len))).length;
  return { total: choice.length, longest, shortest };
}

export const MAX_LONGEST_SHARE = 0.3; // the right option may be the longest in at most 30% of questions

// ---------- result ----------

/** CEFR level to the app's bands (the same guide as the level picker: band 1 = A2 ... band 4 = C1). */
export function bandFor(level: LevelIndex): Band {
  if (level <= 1) return 1;
  return (level as number) as Band; // B1 = 2, B2 = 3, C1 = 4
}

/** The middle skill; with an even number of skills the lower of the two in the middle, to stay on the safe side. */
export function middleLevel(levels: LevelIndex[]): LevelIndex {
  const sorted = [...levels].sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : -1;
}

export interface CheckOutcome {
  skills: Partial<Record<CheckSkill, LevelIndex>>; // only the skills in this check
  overall: LevelIndex;
  band: Band;
  asked: number;
  correct: number;
  guessed: number; // right answers the student said they guessed
  /** place, review: the levels each skill could still be, and how likely the reported one is (0..1). */
  possible: Partial<Record<CheckSkill, { low: LevelIndex; high: LevelIndex; sure: number }>>;
}

export function outcome(s: CheckState): CheckOutcome {
  // A skill given up without an answer has no level: nothing was shown either way.
  const done = s.skills.filter((k) => s.answers.some((a) => a.skill === k));
  const skills = Object.fromEntries(done.map((k) => [k, reported(s, k)])) as CheckOutcome['skills'];
  const overall = middleLevel(Object.values(skills) as LevelIndex[]);
  return {
    skills, overall, band: bandFor(overall), asked: s.answers.length,
    correct: s.answers.filter((a) => a.correct).length,
    guessed: s.answers.filter((a) => a.correct && !a.sure).length,
    possible: Object.fromEntries(done.map((k) => [k, possible(s, k)])) as CheckOutcome['possible'],
  };
}

/** Label for a level index: "A1".."C1", or null for below A1. */
export const levelName = (l: LevelIndex): CefrLevel | null => (l >= 0 ? CEFR_LEVELS[l as number] : null);
