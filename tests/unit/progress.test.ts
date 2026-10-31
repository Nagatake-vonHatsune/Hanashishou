import { describe, expect, it } from 'vitest';
import { DAY, langStats, streak, trend } from '../../src/progress';
import type { ContentIndex } from '../../src/content/types';
import type { Profile } from '../../src/store';

const now = new Date('2026-11-02T12:00:00Z').getTime();
const index = {
  builtAt: '', languages: ['en'], targets: ['en'], packs: [], frameworks: { fw1: { type: 'request' }, fw2: { type: 'thanks' } },
  byTarget: {
    en: { packs: [{ id: 'p', order: 1, icon: '', chapters: [{ id: 'c', episodes: [
      { id: 'e1', story: 'e1', minutes: 7, bands: [1], scenes: [
        { id: 's1', minutes: 4, bands: [1], framework: 'fw1', ladders: [], features: [], games: [] },
        { id: 's2', minutes: 3, bands: [1], framework: 'fw2', ladders: [], features: [], games: [] }] },
      { id: 'e2', story: 'e2', minutes: 5, bands: [2], scenes: [{ id: 's3', minutes: 5, bands: [2], ladders: [], features: [], games: [] }] },
    ] }] }] },
  },
} as unknown as ContentIndex;

const profile = {
  levels: { en: { band: 2, recent: [], sinceChange: 0 } },
  scenes: {
    'p/e1/s1': { plays: 2, lastPlayedAt: now - DAY, completedAt: now - DAY },
    'p/e1/s2': { plays: 1, lastPlayedAt: now - 9 * DAY, completedAt: now - 9 * DAY },
  },
  history: [1, 1, 2, 2, 2, 3, 3].map((b, i) => ({ id: `r${i}`, target: 'en', packId: 'p', episodeId: 'e1', at: now - (7 - i) * DAY, sessionBand: b })),
  levelChecks: [{ id: 'a', at: now - 10 * DAY, target: 'en', overall: 1 }, { id: 'b', at: now - DAY, target: 'en', overall: 2 }],
  vocab: { w1: { word: 'w1', srs: { interval: 30 } }, w2: { word: 'w2', srs: { interval: 2 } }, x: { target: 'ja', word: 'x', srs: { interval: 40 } } },
  vocabStats: {},
} as unknown as Profile;

describe('progress', () => {
  const s = langStats(profile, 'en', index, now);
  it('counts scenes, episodes and frameworks done', () => {
    expect([s.scenesDone, s.scenesTotal, s.episodesDone, s.episodesTotal]).toEqual([2, 3, 1, 2]);
    expect([s.frameworksDone, s.frameworksTotal]).toEqual([2, 2]);
  });
  it('estimates practice time and compares this week with last week', () => {
    expect(s.minutes).toBe(4 * 2 + 3);
    expect(s.minutesWeek).toEqual({ thisWeek: 4, lastWeek: 3 });
  });
  it('compares first and recent sessions, and first and latest Level Check', () => {
    expect(s.firstBands).toBeCloseTo(1.6);
    expect(s.recentBands).toBeCloseTo(2.4);
    expect(trend(s.recentBands, s.firstBands)).toBe('up');
    expect([s.firstCheck?.id, s.latestCheck?.id]).toEqual(['a', 'b']);
  });
  it('counts words for this language only, and mastered ones', () => {
    expect([s.words, s.mastered]).toEqual([2, 1]);
  });
  it('counts a streak of practice days ending today or yesterday', () => {
    expect(streak(profile, now)).toBeGreaterThanOrEqual(1);
  });
});
