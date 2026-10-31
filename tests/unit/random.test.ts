import { describe, expect, it } from 'vitest';
import { candidates, pickScene } from '../../src/random/pick';
import type { ContentIndex } from '../../src/content/types';
import { pickBuyTime, shouldOffer, BUY_TIME_MAX } from '../../src/app/buytime';

const index: ContentIndex = {
  builtAt: '', languages: ['en'], targets: ['en'], byTarget: {}, frameworks: {},
  packs: [
    { id: 'a', order: 1, icon: '', chapters: [{ id: 'c', episodes: [{ id: 'e1', story: 'e1', minutes: 10, bands: [1, 2], scenes: [
      { id: 's1', minutes: 3, bands: [1, 2], ladders: [], features: [], games: [] },
      { id: 's2', minutes: 5, bands: [2, 3], ladders: [], features: [], games: [] },
    ] }] }] },
    { id: 'b', order: 2, icon: '', chapters: [{ id: 'c', episodes: [{ id: 'e2', story: 'e2', minutes: 10, bands: [3, 4], scenes: [
      { id: 's3', minutes: 2, bands: [3, 4], ladders: [], features: [], games: [] },
    ] }] }] },
  ],
};

describe('random picker', () => {
  it('filters by setting, length and band', () => {
    expect(candidates(index, { packId: 'a', length: 'any', band: 'any' }).map((c) => c.sceneId)).toEqual(['s1', 's2']);
    expect(candidates(index, { packId: 'any', length: 'short', band: 'any' }).map((c) => c.sceneId)).toEqual(['s1', 's3']);
    expect(candidates(index, { packId: 'any', length: 'any', band: 3 }).map((c) => c.sceneId)).toEqual(['s2', 's3']);
  });

  it('prefers unplayed scenes, then the least recently played', () => {
    const list = candidates(index, { packId: 'any', length: 'any', band: 'any' });
    const progress = { 'a/e1/s1': { plays: 1, lastPlayedAt: 100 }, 'a/e1/s2': { plays: 1, lastPlayedAt: 50 } };
    expect(pickScene(list, progress)?.sceneId).toBe('s3');
    const all = { ...progress, 'b/e2/s3': { plays: 2, lastPlayedAt: 200 } };
    expect(pickScene(list, all)?.sceneId).toBe('s2');
  });

  it('leaves the tutorial out of "any setting" but still finds it by id', () => {
    const tut = { id: 'tutorial', order: 0, icon: '', chapters: [{ id: 'c', episodes: [{ id: 't', story: 't', minutes: 6, bands: [1, 2, 3, 4] as const, scenes: [
      { id: 't1', minutes: 3, bands: [1, 2, 3, 4], ladders: [], features: [], games: [] },
    ] }] }] } as unknown as ContentIndex['packs'][number];
    const withTut = { ...index, packs: [tut, ...index.packs] };
    expect(candidates(withTut, { packId: 'any', length: 'any', band: 'any' }).map((c) => c.sceneId)).toEqual(['s1', 's2', 's3']);
    expect(candidates(withTut, { packId: 'tutorial', length: 'any', band: 'any' }).map((c) => c.sceneId)).toEqual(['t1']);
  });

  it('varies the pick among unplayed scenes', () => {
    const list = candidates(index, { packId: 'any', length: 'any', band: 'any' });
    const picks = new Set([0, 0.4, 0.9].map((r) => pickScene(list, {}, () => r)?.sceneId));
    expect(picks.size).toBe(3);
  });
});

describe('buy time', () => {
  const phrases = [
    { text: 'a', good: true }, { text: 'b', good: true }, { text: 'c', good: true },
    { text: 'x', good: false, why: { en: 'no' } }, { text: 'y', good: false, why: { en: 'no' } },
  ];
  it('offers two good phrases and one weak one', () => {
    for (const r of [0, 0.5, 0.99]) {
      const picked = pickBuyTime(phrases, () => r);
      expect(picked).toHaveLength(3);
      expect(picked.filter((p) => p.good)).toHaveLength(2);
      expect(new Set(picked.map((p) => p.text)).size).toBe(3);
    }
  });
  it('always offers the first time, then sometimes, up to a maximum', () => {
    expect(shouldOffer(0, () => 0.99)).toBe(true);
    expect(shouldOffer(1, () => 0.99)).toBe(false);
    expect(shouldOffer(1, () => 0)).toBe(true);
    expect(shouldOffer(BUY_TIME_MAX, () => 0)).toBe(false);
  });
});
