import { describe, expect, it } from 'vitest';
import { evaluate, sessionBand, type SessionRecord } from '../../src/evaluator';
import type { ContentIndex, Ladder } from '../../src/content/types';

const ladder = (k: string): Ladder => ({
  '1': { text: `${k} 1`, features: ['basic_statement'] },
  '2': { text: `${k} 2`, features: ['softer_modal'] },
  '3': { text: `${k} 3`, features: ['landmark'] },
  '4': { text: `${k} 4`, features: ['time_estimate'] },
});
const ladders = { a: ladder('a'), b: ladder('b'), c: ladder('c') };
const index: ContentIndex = {
  builtAt: '',
  languages: ['en'],
  targets: ['en'],
  byTarget: {},
  frameworks: {},
  packs: [
    {
      id: 'p', order: 1, icon: '',
      chapters: [{ id: 'c', episodes: [{ id: 'e', story: 'e', minutes: 10, bands: [1, 2, 3, 4], scenes: [
        { id: 's1', minutes: 3, bands: [1, 2], ladders: [], features: ['softer_modal'], games: [] },
        { id: 's2', minutes: 3, bands: [2, 3], ladders: [], features: ['landmark'], games: [] },
      ] }] }],
    },
  ],
};

function session(picks: [string, 1 | 2 | 3 | 4][], extraSignals = 0): SessionRecord {
  return {
    id: 'x', packId: 'p', episodeId: 'e', startedAt: 0, bandAtStart: 2, scenesCompleted: ['s1'],
    picks: picks.map(([l, lvl]) => ({ sceneId: 's1', text: `${l} ${lvl}`, ladder: l, lvl })),
    signals: [
      ...picks.map(([, lvl]) => ({ kind: 'choice' as const, value: 0.7, band: 2 as const, lvl, at: 0 })),
      ...Array.from({ length: extraSignals }, () => ({ kind: 'speak' as const, value: 0.5, band: 2 as const, at: 0 })),
    ],
  };
}

describe('evaluator', () => {
  it('takes the session band from the sentences chosen', () => {
    expect(sessionBand(session([['a', 2], ['b', 2], ['c', 3]], 4), 2)).toBe(2);
    expect(sessionBand(session([['a', 3], ['b', 3], ['c', 3]]), 2)).toBe(3);
  });

  it('falls back to the overall band with no evidence, and flags short sessions as provisional', () => {
    const r = evaluate(session([]), 3, ladders, index, true);
    expect(r.sessionBand).toBe(3);
    expect(r.provisional).toBe(true);
    expect(evaluate(session([['a', 2], ['b', 2], ['c', 2]], 4), 2, ladders, index, false).provisional).toBe(false);
  });

  it('shows the student own sentences with one band below and above', () => {
    const r = evaluate(session([['a', 2], ['b', 2]], 4), 2, ladders, index, false);
    expect(r.samples).toHaveLength(2);
    expect(r.samples[0].text).toBe('a 2');
    expect(r.samples[0].below?.text).toBe('a 1');
    expect(r.samples[0].above?.text).toBe('a 3');
    expect(r.samples[0].above?.features).toEqual(['landmark']);
  });

  it('has nothing below band 1 or above band 4', () => {
    const low = evaluate(session([['a', 1]]), 1, ladders, index, false).samples[0];
    expect(low.below).toBeUndefined();
    const high = evaluate(session([['a', 4]]), 4, ladders, index, false).samples[0];
    expect(high.above).toBeUndefined();
  });

  it('frames a lower session level as a stretch, not a drop', () => {
    const r = evaluate(session([['a', 1], ['b', 1]], 4), 3, ladders, index, false);
    expect(r.sessionBand).toBeLessThan(3);
    expect(r.stretched).toBe(true);
  });

  it('suggests the features of the next band and a scene that practises them, preferring unplayed scenes', () => {
    const r = evaluate(session([['a', 2], ['b', 2]], 4), 2, ladders, index, false);
    expect(r.nextStep.features).toEqual(['landmark']);
    expect(r.nextStep.scene?.sceneId).toBe('s2');
  });
});
