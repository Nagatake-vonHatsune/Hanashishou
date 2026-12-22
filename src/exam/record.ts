// Exam practice results into the learner's profile. Kept on this device only (and in a backup file the learner makes).

import { getProfile, MAX_EXAM_RUNS, update, type ExamRun } from '../store';
import { missExam, rightOnConcept } from '../mistakes';
import { examConcept } from '../concepts';
import type { ExamSet } from './types';
import type { TargetLang } from '../content/types';

export function saveRun(run: ExamRun, setIds: string[]) {
  update('exam', (e) => {
    const seen = { ...(e?.seen ?? {}) };
    for (const id of setIds) seen[id] = run.at;
    return { runs: [run, ...(e?.runs ?? [])].slice(0, MAX_EXAM_RUNS), seen };
  });
}

export const examRuns = () => getProfile().exam?.runs ?? [];
export const examSeen = () => getProfile().exam?.seen ?? {};

/**
 * A finished session into Redo my mistakes (since 22 Dec 2026): each question answered wrong joins its concept's
 * record (exam:<skill>), and a right answer on a question of a concept clears it once the last miss is old enough.
 * Questions left unanswered (a timed run that ran out) are not counted either way.
 */
export function recordExamAnswers(sets: ExamSet[], answers: Record<string, number>, target: TargetLang = 'en') {
  for (const set of sets)
    for (const q of set.questions) {
      const a = answers[q.id];
      if (a === undefined) continue;
      if (a === q.answer) rightOnConcept(target, examConcept(q), q.id);
      else missExam({ target, setId: set.id, questionId: q.id, concept: examConcept(q) });
    }
}
