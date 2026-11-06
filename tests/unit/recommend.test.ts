import { describe, expect, it } from 'vitest';
import { recommend } from '../../src/browse/recommend';
import { emptyFilter, filterIndex, type FilterDeps } from '../../src/browse/filter';
import type { ContentIndex, EpisodeLevel } from '../../src/content/types';

const ep = (id: string, level: EpisodeLevel, scenes = 2) => ({ id, story: id, minutes: 6, bands: [1, 2, 3, 4], level, scenes: Array.from({ length: scenes }, (_, i) => ({ id: `${id}${i}`, minutes: 3 })) });
const index = {
  packs: [
    { id: 'tutorial', order: 0, icon: '', chapters: [{ id: 't', episodes: [ep('how', 'starter')] }] },
    { id: 'daily', order: 1, icon: '', chapters: [{ id: 'd', episodes: [ep('d1', 'starter'), ep('d2', 'starter'), ep('d3', 'core'), ep('d4', 'stretch')] }] },
    { id: 'office', order: 2, icon: '', chapters: [{ id: 'o', episodes: [ep('o1', 'starter'), ep('o2', 'core'), ep('o3', 'stretch')] }] },
  ],
} as unknown as ContentIndex;
const done = (map: Record<string, number>) => (_p: unknown, e: { id: string }) => map[e.id] ?? 0;
const ids = (xs: { ep: { id: string } }[]) => xs.map((x) => x.ep.id);

describe('start here', () => {
  it('a new band-1 student gets starters only, one per setting first, never the tutorial', () => {
    expect(ids(recommend(index, 1, done({}), { skipPacks: ['tutorial'] }))).toEqual(['d1', 'o1', 'd2']);
  });
  it('started episodes come first, finished ones never', () => {
    expect(ids(recommend(index, 1, done({ d1: 2, o1: 1 }), { skipPacks: ['tutorial'] }))).toEqual(['o1', 'd2', 'd3']); // the third slot falls back to the nearest level
  });
  it('higher bands get core and stretch, preferring the setting played last', () => {
    expect(ids(recommend(index, 3, done({}), { skipPacks: ['tutorial'], lastPackId: 'office' }))).toEqual(['o2', 'd3', 'o3']);
    expect(recommend(index, 4, done({}), { skipPacks: ['tutorial'] })[0].ep.level).toBe('stretch');
  });
  it('the difficulty filter keeps only that level', () => {
    const deps: FilterDeps = { texts: () => [], done: () => 0 };
    const got = filterIndex(index, { ...emptyFilter(), level: 'stretch' }, deps).flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => e.id)));
    expect(got).toEqual(['d4', 'o3']);
  });
});

describe('start here when the level is used up', () => {
  it('falls back to the nearest other level, then to replays, so it is never empty', () => {
    const allStartersDone = done({ d1: 2, d2: 2, o1: 2 });
    expect(recommend(index, 1, allStartersDone, { skipPacks: ['tutorial'] }).map((x) => x.ep.level)).toEqual(['core', 'core', 'stretch']);
    const everything = done({ d1: 2, d2: 2, d3: 2, d4: 2, o1: 2, o2: 2, o3: 2 });
    const r = recommend(index, 1, everything, { skipPacks: ['tutorial'] });
    expect(r).toHaveLength(3);
    expect(r.every((x) => x.reason === 'replay' )).toBe(true);
    expect(r[0].ep.level).toBe('starter');
  });
});
