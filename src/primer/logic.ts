// The English primer's progress: each chapter's best practice score, kept in the Focus section of the profile (so a
// backup carries it). Practice only: no level signal and nothing for Redo my mistakes. Class view records nothing
// unless the Record switch is on, as in Focus.

import { getProfile, update, type PrimerRecord } from '../store';
import type { PrimerMeta } from './types';

export const primerRecords = (): Record<string, PrimerRecord> => getProfile().focus?.primer ?? {};

/** Save a finished chapter: the best score stays; `at` is always the latest finish. */
export function recordChapter(id: string, right: number, total: number, opts: { record?: boolean } = {}): PrimerRecord | undefined {
  if (opts.record === false) return undefined;
  const prev = primerRecords()[id];
  const rec: PrimerRecord = { best: Math.max(right, prev?.best ?? 0), total, at: Date.now() };
  update('focus', (f) => ({ ...f, primer: { ...(f?.primer ?? {}), [id]: rec } }));
  return rec;
}

/** The chapter to suggest: the first one (in order) not yet finished, or none when all are done. */
export function suggestedChapter(chapters: PrimerMeta[], records: Record<string, PrimerRecord>): PrimerMeta | undefined {
  return [...chapters].sort((a, b) => a.order - b.order).find((c) => !records[c.id]);
}

/** How many chapters are finished. */
export const chaptersDone = (chapters: PrimerMeta[], records: Record<string, PrimerRecord>) => chapters.filter((c) => records[c.id]).length;
