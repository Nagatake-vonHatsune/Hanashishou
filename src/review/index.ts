// Spaced review of whole conversations. Distributed practice is one of the two highest-utility learning techniques
// in Dunlosky et al. (2013); the vocabulary deck already spaces words (SM-2), and this spaces conversations.
// After each finished play of an episode, the next review falls due after a longer gap: 1, 3, 7, 21, then 60 days.

import type { EvalResult } from '../evaluator';
import type { ContentIndex, TargetLang } from '../content/types';

export const REVIEW_GAPS_DAYS = [1, 3, 7, 21, 60];
const DAY = 24 * 60 * 60 * 1000;

export interface DueReview {
  packId: string;
  episodeId: string;
  plays: number; // finished plays so far
  lastAt: number;
  daysSince: number;
  overdueBy: number; // days past the due date
}

/** Episodes due for another play, most overdue first. Tutorial and unfinished sessions are ignored. */
export function dueReviews(history: EvalResult[], index: ContentIndex, target: TargetLang, now = Date.now(), skipPacks = ['tutorial']): DueReview[] {
  const exists = new Set(index.packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => `${p.id}/${e.id}`))));
  const byEp = new Map<string, { plays: number; lastAt: number }>();
  for (const r of history) {
    if (r.endedEarly || (r.target ?? 'en') !== target || skipPacks.includes(r.packId)) continue;
    const k = `${r.packId}/${r.episodeId}`;
    const cur = byEp.get(k) ?? { plays: 0, lastAt: 0 };
    byEp.set(k, { plays: cur.plays + 1, lastAt: Math.max(cur.lastAt, r.at) });
  }
  const out: DueReview[] = [];
  for (const [k, { plays, lastAt }] of byEp) {
    if (!exists.has(k)) continue;
    const gap = REVIEW_GAPS_DAYS[Math.min(plays, REVIEW_GAPS_DAYS.length) - 1];
    const daysSince = (now - lastAt) / DAY;
    if (daysSince >= gap) {
      const [packId, episodeId] = k.split('/');
      out.push({ packId, episodeId, plays, lastAt, daysSince: Math.floor(daysSince), overdueBy: daysSince - gap });
    }
  }
  return out.sort((a, b) => b.overdueBy - a.overdueBy);
}
