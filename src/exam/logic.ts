// Exam practice logic: no UI, no store. Picks a session, times it and scores it.

import type { ExamBank, ExamKind, ExamPart, ExamQuestion, ExamSet } from './types';

/** Seconds per question in timed mode: the reading section's 75 minutes for 100 questions. */
export const SECONDS_PER_QUESTION = 45;
/** A short question and its three answers take less; a conversation or talk takes as long as reading. */
export const secondsFor = (part: ExamPart) => (part === 1 ? 30 : part === 2 ? 25 : SECONDS_PER_QUESTION);
/** How many sets one session takes from each part. */
export const SESSION_SETS: Record<ExamKind, Partial<Record<ExamPart, number>>> = {
  5: { 5: 10 },
  6: { 6: 2 },
  7: { 7: 3 },
  mini: { 5: 10, 6: 2, 7: 3 },
  1: { 1: 6 },
  2: { 2: 10 },
  3: { 3: 3 },
  4: { 4: 3 },
  listen: { 1: 3, 2: 6, 3: 2, 4: 2 },
};

export type Rng = () => number;

function shuffle<T>(list: T[], rng: Rng): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * The sets for one session, in part order. Sets the learner has not seen come first, then the ones seen longest
 * ago (`seen`: set id → time last played), so a small bank still rotates.
 */
export function pickSession(bank: ExamBank, kind: ExamKind, seen: Record<string, number> = {}, rng: Rng = Math.random): ExamSet[] {
  const out: ExamSet[] = [];
  for (const [p, n] of Object.entries(SESSION_SETS[kind]) as [string, number][]) {
    const part = Number(p) as ExamPart;
    const pool = shuffle(bank.sets.filter((s) => s.part === part), rng);
    pool.sort((a, b) => (seen[a.id] ?? 0) - (seen[b.id] ?? 0));
    out.push(...pool.slice(0, n));
  }
  return out;
}

/**
 * The same sets with each question's options in a new order for this session (the answer index follows its option),
 * so a learner who meets a set again cannot answer from where the right option sat last time.
 */
export function shuffleSessionOptions(sets: ExamSet[], rng: Rng = Math.random): ExamSet[] {
  return sets.map((set) => ({
    ...set,
    questions: set.questions.map((q) => {
      const order = shuffle(q.options.map((_, i) => i), rng);
      return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
    }),
  }));
}

export const questionsOf = (sets: ExamSet[]): ExamQuestion[] => sets.flatMap((s) => s.questions);
export const timeLimit = (sets: ExamSet[]) => sets.reduce((n, s) => n + s.questions.length * secondsFor(s.part), 0);

export interface PartScore {
  right: number;
  total: number;
}

export interface ExamScore extends PartScore {
  byPart: Partial<Record<ExamPart, PartScore>>;
  bySkill: Record<string, PartScore>;
  unanswered: number;
}

/** `answers`: question id → the option picked (absent: no answer, which counts as wrong). */
export function scoreSession(sets: ExamSet[], answers: Record<string, number>): ExamScore {
  const s: ExamScore = { right: 0, total: 0, byPart: {}, bySkill: {}, unanswered: 0 };
  for (const set of sets) {
    for (const q of set.questions) {
      const ok = answers[q.id] === q.answer;
      const part = (s.byPart[set.part] ??= { right: 0, total: 0 });
      const skill = (s.bySkill[q.skill] ??= { right: 0, total: 0 });
      for (const x of [s, part, skill]) {
        x.total++;
        if (ok) x.right++;
      }
      if (answers[q.id] === undefined) s.unanswered++;
    }
  }
  return s;
}

export const percent = (p: PartScore) => (p.total ? Math.round((p.right / p.total) * 100) : 0);

/** A plain guide to a practice result. It is never a test score: the screen says so next to it. */
export type Guide = 'building' | 'developing' | 'solid' | 'strong';
export function guideFor(pct: number): Guide {
  if (pct >= 85) return 'strong';
  if (pct >= 65) return 'solid';
  if (pct >= 45) return 'developing';
  return 'building';
}

/** "1:05" for 65 seconds. */
export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Part 6 body split into text and blanks: {{2}} becomes { blank: 2 }. */
export function splitBlanks(body: string): (string | { blank: number })[] {
  const out: (string | { blank: number })[] = [];
  let last = 0;
  for (const m of body.matchAll(/\{\{(\d)\}\}/g)) {
    if (m.index! > last) out.push(body.slice(last, m.index));
    out.push({ blank: Number(m[1]) });
    last = m.index! + m[0].length;
  }
  if (last < body.length) out.push(body.slice(last));
  return out;
}

export const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * One question of a set on its own, for Redo my mistakes: Part 5 and 7 keep their texts; a Part 6 text shows the
 * other blanks filled with their right answers and this question's blank as blank 1.
 */
export function singleQuestionSet(set: ExamSet, questionId: string): ExamSet | undefined {
  const qi = set.questions.findIndex((q) => q.id === questionId);
  if (qi < 0) return undefined;
  const q = set.questions[qi];
  if (set.part !== 6) return { ...set, questions: [q] };
  const docs = (set.docs ?? []).map((d) => ({
    ...d,
    body: d.body.replace(/\{\{(\d)\}\}/g, (all, n: string) => {
      const k = Number(n) - 1;
      if (k === qi) return '{{1}}';
      const other = set.questions[k];
      return other ? other.options[other.answer] : all;
    }),
  }));
  return { ...set, docs, questions: [q] };
}
