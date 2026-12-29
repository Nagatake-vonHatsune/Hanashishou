// Exam practice results into the learner's profile. Kept on this device only (and in a backup file the learner makes).

import { getProfile, MAX_EXAM_RUNS, update, type ExamRun } from '../store';
import { missExam, missFocus, rightOnConcept } from '../mistakes';
import { examConcept } from '../concepts';
import { classResult } from '../classlog';
import { classExam, classMixed } from '../classlog/items';
import type { ExamSet } from './types';
import type { MixedQuestion } from './mixed';
import { mockSeconds, scoreMock, type MockState } from './mock';
import type { TargetLang } from '../content/types';

export function saveRun(run: ExamRun, setIds: string[]) {
  classResult({ right: run.right, total: run.total });
  update('exam', (e) => {
    const seen = { ...(e?.seen ?? {}) };
    for (const id of setIds) seen[id] = run.at;
    return { ...e, runs: [run, ...(e?.runs ?? [])].slice(0, MAX_EXAM_RUNS), seen };
  });
}

/** Finished sessions, newest first; with `target`, of one learnt language (runs from before Malay and Japanese had any are English). */
export const examRuns = (target?: TargetLang) => (getProfile().exam?.runs ?? []).filter((r) => !target || (r.target ?? 'en') === target);
export const examSeen = () => getProfile().exam?.seen ?? {};

/**
 * A finished session into Redo my mistakes (since 22 Dec 2026): each question answered wrong joins its concept's
 * record (exam:<skill>), and a right answer on a question of a concept clears it once the last miss is old enough.
 * Questions left unanswered (a timed run that ran out) are not counted either way.
 */
export function recordExamAnswers(sets: ExamSet[], answers: Record<string, number>, target: TargetLang = 'en') {
  classExam(sets, answers);
  for (const set of sets)
    for (const q of set.questions) {
      const a = answers[q.id];
      if (a === undefined) continue;
      if (a === q.answer) rightOnConcept(target, examConcept(q, target), q.id);
      else missExam({ target, setId: set.id, questionId: q.id, concept: examConcept(q, target) });
    }
}

// ---------- Full mock (src/exam/mock.ts) ----------

/** The full mock under way in a language, or the last one finished there. */
export const savedMock = (target: TargetLang): MockState | undefined => getProfile().exam?.mocks?.[target];
export const saveMock = (target: TargetLang, state: MockState | undefined) =>
  update('exam', (e) => ({ ...e, runs: e?.runs ?? [], seen: e?.seen ?? {}, mocks: { ...e?.mocks, [target]: state } }));

/** Mark sets as seen, so the next mock and practice take others first. */
const markSeen = (sets: ExamSet[], at: number) =>
  update('exam', (e) => ({ ...e, runs: e?.runs ?? [], seen: { ...e?.seen, ...Object.fromEntries(sets.map((s) => [s.id, at])) } }));

/** A finished mock: its run in the recent results, its sets seen, its answers to Redo my mistakes, and itself kept for its results. */
export function finishMock(target: TargetLang, state: MockState, sets: ExamSet[], at = Date.now()): MockState {
  const done: MockState = { ...state, finishedAt: at };
  const score = scoreMock(sets, state.answers, target);
  const byConcept = Object.fromEntries(score.byConcept.map((c) => [c.concept, { right: c.right, total: c.total }]));
  const run: ExamRun = { at, kind: 'mock', target, size: score.total, mode: 'timed', right: score.right, total: score.total, seconds: mockSeconds(state), byPart: score.byPart, byConcept };
  saveRun(run, sets.map((s) => s.id));
  recordExamAnswers(sets, state.answers, target);
  saveMock(target, done);
  return done;
}

/** A mock thrown away: no result, but the sets the learner has met count as seen. */
export function dropMock(target: TargetLang, state: MockState, sets: ExamSet[], at = Date.now()) {
  markSeen(sets.filter((s) => state.played.includes(s.id) || s.questions.some((q) => state.answers[q.id] !== undefined)), at);
  saveMock(target, undefined);
}

// ---------- Mixed test (src/exam/mixed.ts) ----------

/** Question ids of the last mixed test in this tab, for a class run that saves nothing to the profile. */
const MIXED_LAST_KEY = 'hanashishou.mixedLast';

/** The question ids of the learner's last mixed test (the profile's, and this tab's for class runs). */
export function mixedLast(): string[] {
  let session: string[] = [];
  try {
    const raw = sessionStorage.getItem(MIXED_LAST_KEY);
    session = raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    session = [];
  }
  return [...new Set([...(getProfile().exam?.lastMixed ?? []), ...(Array.isArray(session) ? session : [])])];
}

/**
 * A finished mixed test. Always remembers its questions in this tab (so the next test avoids them). With `record`
 * (a phone run, or class view with the Record switch on) it also saves the run and its questions in the profile and
 * sends every answered question to Redo my mistakes through its concept: a miss joins the concept's record (a Focus
 * item as a Focus mistake, an exam question as an exam mistake); a right answer on a question not missed before clears
 * the concept once the last miss is old enough. Questions left unanswered when time ran out count neither way (as in timed exam practice).
 */
export function saveMixedTest(questions: MixedQuestion[], answers: Record<string, number>, run: ExamRun, opts: { record: boolean; target?: TargetLang }) {
  const ids = questions.map((q) => q.id);
  try {
    sessionStorage.setItem(MIXED_LAST_KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked: the profile's copy (if any) still applies */
  }
  classMixed(questions, answers, run, opts.record);
  if (!opts.record) return;
  const target = opts.target ?? 'en';
  update('exam', (e) => ({ ...e, runs: [run, ...(e?.runs ?? [])].slice(0, MAX_EXAM_RUNS), seen: e?.seen ?? {}, lastMixed: ids }));
  for (const q of questions) {
    const a = answers[q.id];
    if (a === undefined) continue;
    const s = q.source;
    if (a === q.answer) rightOnConcept(target, q.concept, q.id);
    else if (s.src === 'focus') missFocus({ target, focusPack: s.packId, unitId: s.item.id, concept: q.concept });
    else missExam({ target, setId: s.set.id, questionId: s.q.id, concept: q.concept });
  }
}
