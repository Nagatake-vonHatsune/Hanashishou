// What a finished Level Check says besides the level: which ideas to work on, and what has changed since the last check.
// Pure functions. How sure these are, and why the right answers are never shown: docs/LEVEL-CHECK.md.

import { CEFR_LEVELS, CHECK_SKILLS, type CheckSkill, type TargetLang } from '../content/types';
import { bandFor, checkpointResult, outcome, type CheckState, type LevelIndex } from './index';
import type { LevelCheckRecord, TaskMarks } from '../store';

/** One idea in one check. "Own": questions at or below the learner's level in that skill (for a checkpoint, all of them). */
export interface IdeaStat {
  n: number; // own questions asked
  m: number; // own questions missed
  u: number; // questions missed above the learner's level
}

export function ideaStats(s: CheckState, levels: Partial<Record<CheckSkill, LevelIndex>>): Record<string, IdeaStat> {
  const out: Record<string, IdeaStat> = {};
  for (const a of s.answers) {
    const st = (out[a.idea] ??= { n: 0, m: 0, u: 0 });
    // Someone below A1 is measured on the A1 questions.
    const own = s.set ? true : CEFR_LEVELS.indexOf(a.level) <= Math.max(0, levels[a.skill] ?? 0);
    if (own) {
      st.n++;
      if (!a.correct) st.m++;
    } else if (!a.correct) st.u++;
  }
  return out;
}

export const MAX_GAPS = 5;
export const MAX_NEXT = 3;

/** The ideas to work on first: missed at or below the learner's own level, the most missed first. */
export function gaps(ideas: Record<string, IdeaStat> = {}): string[] {
  return Object.entries(ideas)
    .filter(([, s]) => s.m > 0)
    .sort(([, a], [, b]) => b.m - a.m || b.m / b.n - a.m / a.n)
    .map(([id]) => id);
}

/** The next step up: missed only above the learner's level. */
export function nextUp(ideas: Record<string, IdeaStat> = {}): string[] {
  return Object.entries(ideas).filter(([, s]) => s.m === 0 && s.u > 0).sort(([, a], [, b]) => b.u - a.u).map(([id]) => id);
}

/** The record to keep for a finished check. */
export function recordOf(s: CheckState, target: TargetLang, heard: boolean, at = Date.now()): LevelCheckRecord {
  const base = { id: `lc-${at.toString(36)}`, at, target, length: s.length, purpose: s.purpose, ids: s.answers.map((a) => a.id), heard };
  const o = outcome(s);
  if (s.set) {
    const r = checkpointResult(s);
    const aim = s.aim as LevelIndex;
    // A checkpoint says yes or no about one level, so it never moves the level shown elsewhere (levelRecords leaves it out).
    const overall = (r.verdict === 'reached' ? aim : aim - 1) as LevelIndex;
    return { ...base, skills: {}, overall, band: bandFor(overall), asked: r.total, correct: r.right, aim, verdict: r.verdict, parts: r.bySkill, ideas: ideaStats(s, {}) };
  }
  const parts: LevelCheckRecord['parts'] = {};
  for (const k of s.skills) {
    const mine = s.answers.filter((a) => a.skill === k);
    if (mine.length) parts[k] = { right: mine.filter((a) => a.correct).length, total: mine.length };
  }
  return { ...base, ...o, start: s.start[s.skills[0]], parts, ideas: ideaStats(s, o.skills) };
}

/** Checks that gave a level (not checkpoints), in one language, oldest first. */
export const levelRecords = (records: LevelCheckRecord[] = [], target: string) => records.filter((r) => r.target === target && r.purpose !== 'checkpoint').sort((a, b) => a.at - b.at);

export type Change = 'up' | 'down' | 'same' | 'new';
export interface SkillChange {
  skill: CheckSkill;
  change: Change;
  from?: LevelIndex;
  to: LevelIndex;
}

/** The levels a skill could be in a record. Older records kept only the level, so they count as unsure by one either way. */
function range(r: LevelCheckRecord, k: CheckSkill): { low: number; high: number } | null {
  const l = r.skills[k];
  if (l === undefined) return null;
  return r.possible?.[k] ?? { low: l - 1, high: l + 1 };
}

/** Skill by skill since the check before. It counts as up or down only when the two ranges do not overlap. */
export function compare(before: LevelCheckRecord, now: LevelCheckRecord): SkillChange[] {
  return CHECK_SKILLS.filter((k) => now.skills[k] !== undefined).map((skill) => {
    const a = range(before, skill);
    const b = range(now, skill)!;
    const change: Change = !a ? 'new' : b.low > a.high ? 'up' : b.high < a.low ? 'down' : 'same';
    return { skill, change, from: before.skills[skill], to: now.skills[skill]! };
  });
}

/** Last time's gaps: right every time now, or missed again. Ideas not asked this time are in neither list. */
export function gapsSince(before: LevelCheckRecord, now: LevelCheckRecord): { fixed: string[]; still: string[] } {
  const old = gaps(before.ideas);
  const st = (id: string) => now.ideas?.[id];
  return { fixed: old.filter((id) => (st(id)?.n ?? 0) > 0 && st(id)!.m === 0), still: old.filter((id) => (st(id)?.m ?? 0) > 0) };
}

/** Speaking and writing: shown at the level with 6 of 8 points and no "not yet". */
export const taskShown = (marks: number[]) => marks.reduce((a, b) => a + b, 0) >= 6 && !marks.includes(0);
/** The marks to show: the latest for each skill and level. */
export function latestMarks(marks: TaskMarks[] = []): TaskMarks[] {
  const by = new Map(marks.map((m) => [`${m.skill}/${m.level}`, m]));
  return [...by.values()];
}
