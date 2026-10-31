import { describe, expect, it } from 'vitest';
import { countEpisodes, emptyFilter, filterIndex, normalise, patternsIn, type FilterDeps } from '../../src/browse/filter';
import type { ContentIndex } from '../../src/content/types';

const scene = (id: string, pattern?: string) => ({ id, minutes: 3, bands: [1, 2], ladders: [], features: [], games: [], pattern });
const index = {
  builtAt: '', languages: ['en'], targets: ['en'], byTarget: {}, frameworks: {},
  packs: [
    { id: 'daily', order: 1, icon: '', chapters: [{ id: 'c1', episodes: [
      { id: 'cafe', story: 'cafe', minutes: 6, bands: [1, 2], emoji: '☕', scenes: [scene('c1s1', 'request'), scene('c1s2', 'thanks')] },
      { id: 'bus', story: 'bus', minutes: 6, bands: [1, 2], scenes: [scene('b1', 'refusal')] },
    ] }] },
    { id: 'office', order: 2, icon: '', chapters: [{ id: 'c2', episodes: [
      { id: 'leave', story: 'leave', minutes: 7, bands: [2, 3], scenes: [scene('l1', 'request'), scene('l2')] },
    ] }] },
  ],
} as unknown as ContentIndex;

const titles: Record<string, string[]> = { cafe: ['Café order', 'カフェで注文'], bus: ['The missed bus'], leave: ['The leave request', 'Deadline next week'] };
const finished: Record<string, number> = { cafe: 2, bus: 0, leave: 1 };
const deps: FilterDeps = { texts: (_p, ep) => titles[ep.id], done: (_p, ep) => finished[ep.id] };
const ids = (f: ReturnType<typeof emptyFilter>) => filterIndex(index, f, deps).flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => e.id)));

describe('browse filter', () => {
  it('shows everything with no filter', () => {
    expect(ids(emptyFilter())).toEqual(['cafe', 'bus', 'leave']);
    expect(countEpisodes(index.packs)).toBe(3);
  });
  it('searches titles in any language, ignoring case and accents, needing every word', () => {
    expect(ids({ ...emptyFilter(), query: 'cafe' })).toEqual(['cafe']);
    expect(ids({ ...emptyFilter(), query: 'カフェ' })).toEqual(['cafe']);
    expect(ids({ ...emptyFilter(), query: 'DEADLINE week' })).toEqual(['leave']);
    expect(ids({ ...emptyFilter(), query: 'deadline cafe' })).toEqual([]);
    expect(ids({ ...emptyFilter(), query: '☕' })).toEqual(['cafe']);
    expect(normalise('  Café  Órder ')).toBe('cafe order');
  });
  it('filters by status, setting and skill, dropping empty packs', () => {
    expect(ids({ ...emptyFilter(), status: 'new' })).toEqual(['bus']);
    expect(ids({ ...emptyFilter(), status: 'started' })).toEqual(['leave']);
    expect(ids({ ...emptyFilter(), status: 'done' })).toEqual(['cafe']);
    expect(ids({ ...emptyFilter(), packId: 'office' })).toEqual(['leave']);
    expect(ids({ ...emptyFilter(), pattern: 'request' })).toEqual(['cafe', 'leave']);
    expect(filterIndex(index, { ...emptyFilter(), packId: 'office' }, deps).map((p) => p.id)).toEqual(['office']);
    expect(patternsIn(index)).toEqual(['refusal', 'request', 'thanks']);
  });
});
