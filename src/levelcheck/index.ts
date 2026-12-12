// Level Check: a short adaptive placement test (CEFR A1 to C1) on words and grammar, reading and everyday
// situations. Pure functions so the rules can be tested and tuned in isolation.
//
// Each skill climbs a ladder from A2. At a level the student needs two points before two wrong answers to pass.
// After each answer the student says whether they knew it or guessed: a right answer they knew scores 1, a right
// guess scores 0.5, so lucky guesses (and test-taking tricks such as "pick the longest option") cannot carry a
// level on their own. Passing moves up; failing ends the climb at the last level passed. Failing the starting
// level steps down to A1 instead. Word-order questions mix in a format that option length cannot give away.

import { CEFR_LEVELS, CHECK_SKILLS, type Band, type CefrLevel, type CheckItem, type CheckSkill, type WarmupWord } from '../content/types';

export const START_LEVEL = 1; // A2
export const TOP_LEVEL = CEFR_LEVELS.length - 1; // C1
export const PASS_RIGHT = 2; // points: 1 for a right answer the student knew, 0.5 for a right guess
export const GUESS_POINTS = 0.5;
export const FAIL_WRONG = 2;

/** -1 means below A1 (just starting out); 0..4 index CEFR_LEVELS. */
export type LevelIndex = -1 | 0 | 1 | 2 | 3 | 4;

export interface SkillProgress {
  level: number; // the level being tried now
  dir: 'up' | 'down';
  right: number; // at the current level
  wrong: number;
  passed: LevelIndex; // highest level passed so far
  done: boolean;
}

export interface CheckAnswer {
  id: string;
  skill: CheckSkill;
  level: CefrLevel;
  correct: boolean;
  sure: boolean; // the student said they knew it (false: guessed or not sure)
}

/** How long the check is: Quick skips reading; Thorough needs three points to pass a level instead of two. */
export type CheckLength = 'quick' | 'standard' | 'thorough';
export const CHECK_LENGTHS: CheckLength[] = ['quick', 'standard', 'thorough'];
export const LENGTHS: Record<CheckLength, { skills: CheckSkill[]; pass: number }> = {
  quick: { skills: ['words', 'situations'], pass: 2 },
  standard: { skills: [...CHECK_SKILLS], pass: 2 },
  thorough: { skills: [...CHECK_SKILLS], pass: 3 },
};
export const MAX_START = 3; // the warm-up can start the climb at most at B2

export interface CheckState {
  skill: number; // index into skills, or skills.length when finished
  skills: CheckSkill[]; // the skills in this check, in order
  pass: number; // points needed to pass a level
  start: number; // the level every skill starts at
  length: CheckLength;
  progress: Record<CheckSkill, SkillProgress>;
  answers: CheckAnswer[];
}

const freshSkill = (start: number): SkillProgress => ({ level: start, dir: 'up', right: 0, wrong: 0, passed: -1, done: false });

export function newCheck(opts: { length?: CheckLength; start?: number } = {}): CheckState {
  const length = opts.length ?? 'standard';
  const start = Math.max(0, Math.min(MAX_START, opts.start ?? START_LEVEL));
  return {
    skill: 0, skills: LENGTHS[length].skills, pass: LENGTHS[length].pass, start, length,
    progress: { words: freshSkill(start), reading: freshSkill(start), situations: freshSkill(start) },
    answers: [],
  };
}

export const isFinished = (s: CheckState) => s.skill >= s.skills.length;
export const currentSkill = (s: CheckState): CheckSkill | null => s.skills[s.skill] ?? null;

/**
 * The next question: one not yet asked, for the current skill at its current level. Questions the student met in
 * their last check (`recent`) come only after the fresh ones at that level run out, so a second check is not the
 * same test again and cannot be passed from memory.
 */
export function nextItem(s: CheckState, items: CheckItem[], rng = Math.random, recent: ReadonlySet<string> = new Set()): CheckItem | null {
  const skill = currentSkill(s);
  if (!skill) return null;
  const level = CEFR_LEVELS[s.progress[skill].level];
  const asked = new Set(s.answers.map((a) => a.id));
  const pool = items.filter((i) => i.skill === skill && i.level === level && !asked.has(i.id));
  const fresh = pool.filter((i) => !recent.has(i.id));
  const from = fresh.length ? fresh : pool;
  return from.length ? from[Math.floor(rng() * from.length)] : null;
}

/** The question ids of the student's last check in this language, newest record first (empty for older records). */
export function recentIds(records: { target: string; ids?: string[] }[], target: string): Set<string> {
  const last = [...records].reverse().find((r) => r.target === target && r.ids?.length);
  return new Set(last?.ids ?? []);
}

function step(p: SkillProgress, correct: boolean, sure: boolean, pass: number): SkillProgress {
  const n = { ...p, right: p.right + (correct ? (sure ? 1 : GUESS_POINTS) : 0), wrong: p.wrong + (correct ? 0 : 1) };
  if (n.right >= pass) {
    const passed = Math.max(n.passed, n.level) as LevelIndex;
    if (n.dir === 'up' && n.level < TOP_LEVEL) return { ...n, passed, level: n.level + 1, right: 0, wrong: 0 };
    return { ...n, passed, done: true };
  }
  if (n.wrong >= FAIL_WRONG) {
    if (n.passed >= 0 || n.level === 0) return { ...n, done: true };
    return { ...n, dir: 'down', level: n.level - 1, right: 0, wrong: 0 };
  }
  return n;
}

export function answer(s: CheckState, item: CheckItem, correct: boolean, sure = true): CheckState {
  const skill = currentSkill(s);
  if (!skill || item.skill !== skill) return s;
  const p = step(s.progress[skill], correct, sure, s.pass);
  const progress = { ...s.progress, [skill]: p };
  return {
    ...s,
    skill: p.done ? s.skill + 1 : s.skill,
    progress,
    answers: [...s.answers, { id: item.id, skill, level: item.level, correct, sure }],
  };
}

/**
 * If the bank runs out at a level (several guesses in a row), close the skill: the level counts as passed when
 * the student was one guess short of it (1.5 points), otherwise the climb ends where it stands.
 */
export function skipSkill(s: CheckState): CheckState {
  const skill = currentSkill(s);
  if (!skill) return s;
  const p = s.progress[skill];
  const passed = (p.right >= s.pass - GUESS_POINTS ? Math.max(p.passed, p.level) : p.passed) as LevelIndex;
  return { ...s, skill: s.skill + 1, progress: { ...s.progress, [skill]: { ...p, passed, done: true } } };
}

/** "This is getting too hard": end the current part where it stands (the level being tried is not passed). */
export function stopSkill(s: CheckState): CheckState {
  const skill = currentSkill(s);
  if (!skill) return s;
  return { ...s, skill: s.skill + 1, progress: { ...s.progress, [skill]: { ...s.progress[skill], done: true } } };
}

/** Rough share of the check done (0..1), for the progress bar: finished parts, plus how far up the current one is. */
export function progressOf(s: CheckState): number {
  if (isFinished(s)) return 1;
  const span = TOP_LEVEL - s.start + 1;
  const skill = currentSkill(s)!;
  const p = s.progress[skill];
  const within = p.dir === 'down' ? 0.5 : Math.min(0.95, (p.level - s.start + Math.min(1, p.right / s.pass)) / span);
  return Math.min(0.99, (s.skill + within) / s.skills.length);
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

/** How often the right option is the longest / shortest of a bank's choice questions (chance is about 1 in 4). */
export function lengthBias(items: CheckItem[]) {
  const choice = items.filter((i) => (i.kind ?? 'choice') === 'choice' && i.options.length > 1);
  const len = (o: string) => [...o].length;
  const longest = choice.filter((i) => len(i.options[0]) > Math.max(...i.options.slice(1).map(len))).length;
  const shortest = choice.filter((i) => len(i.options[0]) < Math.min(...i.options.slice(1).map(len))).length;
  return { total: choice.length, longest, shortest };
}

export const MAX_LONGEST_SHARE = 0.3; // the right option may be the longest in at most 30% of questions

export interface CheckOutcome {
  skills: Partial<Record<CheckSkill, LevelIndex>>; // only the skills in this check
  overall: LevelIndex; // the middle of the three skill levels
  band: Band;
  asked: number;
  correct: number;
  guessed: number; // right answers the student said they guessed
}

/** CEFR level to the app's bands (the same guide as the level picker: band 1 = A2 ... band 4 = C1). */
export function bandFor(level: LevelIndex): Band {
  if (level <= 1) return 1;
  return (level as number) as Band; // B1 = 2, B2 = 3, C1 = 4
}

export function outcome(s: CheckState): CheckOutcome {
  const skills = Object.fromEntries(s.skills.map((k) => [k, s.progress[k].passed])) as Partial<Record<CheckSkill, LevelIndex>>;
  // the middle skill (of three); with two skills, the lower one, to stay on the safe side
  const sorted = s.skills.map((k) => s.progress[k].passed).sort((a, b) => a - b);
  const overall = sorted[Math.floor((sorted.length - 1) / 2)];
  return {
    skills, overall, band: bandFor(overall), asked: s.answers.length,
    correct: s.answers.filter((a) => a.correct).length,
    guessed: s.answers.filter((a) => a.correct && !a.sure).length,
  };
}

/** Label for a level index: "A1".."C1", or null for below A1. */
export const levelName = (l: LevelIndex): CefrLevel | null => (l >= 0 ? CEFR_LEVELS[l as number] : null);

/** Options in a stable random order for this question; returns the shuffled list and where the answer went. */
export function shuffleOptions(item: CheckItem, rng = Math.random): { options: string[]; answer: number } {
  const order = item.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { options: order.map((i) => item.options[i]), answer: order.indexOf(0) };
}
