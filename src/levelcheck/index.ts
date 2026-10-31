// Level Check: a short adaptive placement test (CEFR A1 to C1) on words and grammar, reading and everyday
// situations. Pure functions so the rules can be tested and tuned in isolation.
//
// Each skill climbs a ladder from A2. At a level the student needs two points before two wrong answers to pass.
// After each answer the student says whether they knew it or guessed: a right answer they knew scores 1, a right
// guess scores 0.5, so lucky guesses (and test-taking tricks such as "pick the longest option") cannot carry a
// level on their own. Passing moves up; failing ends the climb at the last level passed. Failing the starting
// level steps down to A1 instead. Word-order questions mix in a format that option length cannot give away.

import { CEFR_LEVELS, CHECK_SKILLS, type Band, type CefrLevel, type CheckItem, type CheckSkill } from '../content/types';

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

export interface CheckState {
  skill: number; // index into CHECK_SKILLS, or CHECK_SKILLS.length when finished
  progress: Record<CheckSkill, SkillProgress>;
  answers: CheckAnswer[];
}

const freshSkill = (): SkillProgress => ({ level: START_LEVEL, dir: 'up', right: 0, wrong: 0, passed: -1, done: false });

export function newCheck(): CheckState {
  return { skill: 0, progress: { words: freshSkill(), reading: freshSkill(), situations: freshSkill() }, answers: [] };
}

export const isFinished = (s: CheckState) => s.skill >= CHECK_SKILLS.length;
export const currentSkill = (s: CheckState): CheckSkill | null => CHECK_SKILLS[s.skill] ?? null;

/** The next question: one not yet asked, for the current skill at its current level. */
export function nextItem(s: CheckState, items: CheckItem[], rng = Math.random): CheckItem | null {
  const skill = currentSkill(s);
  if (!skill) return null;
  const level = CEFR_LEVELS[s.progress[skill].level];
  const asked = new Set(s.answers.map((a) => a.id));
  const pool = items.filter((i) => i.skill === skill && i.level === level && !asked.has(i.id));
  return pool.length ? pool[Math.floor(rng() * pool.length)] : null;
}

function step(p: SkillProgress, correct: boolean, sure: boolean): SkillProgress {
  const n = { ...p, right: p.right + (correct ? (sure ? 1 : GUESS_POINTS) : 0), wrong: p.wrong + (correct ? 0 : 1) };
  if (n.right >= PASS_RIGHT) {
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
  const p = step(s.progress[skill], correct, sure);
  const progress = { ...s.progress, [skill]: p };
  return {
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
  const passed = (p.right >= PASS_RIGHT - GUESS_POINTS ? Math.max(p.passed, p.level) : p.passed) as LevelIndex;
  return { ...s, skill: s.skill + 1, progress: { ...s.progress, [skill]: { ...p, passed, done: true } } };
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
  skills: Record<CheckSkill, LevelIndex>;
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
  const skills = Object.fromEntries(CHECK_SKILLS.map((k) => [k, s.progress[k].passed])) as Record<CheckSkill, LevelIndex>;
  const sorted = CHECK_SKILLS.map((k) => skills[k]).sort((a, b) => a - b);
  const overall = sorted[Math.floor(sorted.length / 2)];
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
