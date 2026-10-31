import { describe, expect, it } from 'vitest';
import { dueReviews } from '../../src/review';
import type { ContentIndex } from '../../src/content/types';
import type { EvalResult } from '../../src/evaluator';

const index = { packs: [{ id: 'p', chapters: [{ id: 'c', episodes: [{ id: 'a' }, { id: 'b' }] }] }, { id: 'tutorial', chapters: [{ id: 't', episodes: [{ id: 'how' }] }] }] } as unknown as ContentIndex;
const DAY = 86400000;
const now = 100 * DAY;
const r = (episodeId: string, daysAgo: number, extra: Partial<EvalResult> = {}) => ({ packId: 'p', episodeId, at: now - daysAgo * DAY, endedEarly: false, target: 'en', ...extra }) as EvalResult;

describe('spaced review of conversations', () => {
  it('is due one day after the first play, then after longer gaps', () => {
    expect(dueReviews([r('a', 0.5)], index, 'en', now)).toEqual([]);
    expect(dueReviews([r('a', 1.2)], index, 'en', now).map((d) => d.episodeId)).toEqual(['a']);
    expect(dueReviews([r('a', 10), r('a', 2)], index, 'en', now)).toEqual([]); // 2nd play: 3-day gap
    expect(dueReviews([r('a', 10), r('a', 4)], index, 'en', now)).toHaveLength(1);
  });
  it('puts the most overdue first and ignores the tutorial, early ends and other languages', () => {
    const due = dueReviews([r('a', 2), r('b', 9), r('how', 9, { packId: 'tutorial' }), r('a', 30, { endedEarly: true }), r('b', 30, { target: 'ja' })], index, 'en', now);
    expect(due.map((d) => d.episodeId)).toEqual(['b', 'a']);
  });
});
