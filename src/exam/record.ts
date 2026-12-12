// Exam practice results into the learner's profile. Kept on this device only (and in a backup file the learner makes).

import { getProfile, MAX_EXAM_RUNS, update, type ExamRun } from '../store';

export function saveRun(run: ExamRun, setIds: string[]) {
  update('exam', (e) => {
    const seen = { ...(e?.seen ?? {}) };
    for (const id of setIds) seen[id] = run.at;
    return { runs: [run, ...(e?.runs ?? [])].slice(0, MAX_EXAM_RUNS), seen };
  });
}

export const examRuns = () => getProfile().exam?.runs ?? [];
export const examSeen = () => getProfile().exam?.seen ?? {};
