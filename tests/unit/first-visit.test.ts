import { describe, expect, it } from 'vitest';
import { candidates, funScene, SHORT_MAX_MINUTES, TUTORIAL_PACK } from '../../src/random/pick';
import { chooseUi, defaultSettings, deviceUi } from '../../src/store';
import { BANDS, type ContentIndex } from '../../src/content/types';

describe('the first visit', () => {
  it('opens in the device language when the app speaks it', () => {
    expect(deviceUi(['ja-JP', 'en-US'])).toBe('ja');
    expect(deviceUi(['zh-CN', 'ms-MY'])).toBe('ms');
    expect(deviceUi(['fr-FR'])).toBe('en');
    expect(deviceUi([])).toBe('en');
  });
  it('explains in the interface language, never in the language being learnt', () => {
    expect(chooseUi(defaultSettings, 'ms')).toMatchObject({ uiLang: 'ms', supportLang: 'ms', targetLang: 'en' });
    expect(chooseUi({ ...defaultSettings, targetLang: 'ja' }, 'ja').supportLang).not.toBe('ja');
    expect(chooseUi({ ...defaultSettings, targetLang: 'ms' }, 'ja').supportLang).toBe('ja');
  });
});

describe('something to try for fun', () => {
  const scene = (id: string, minutes: number, bands: number[]) => ({ id, minutes, bands });
  const index = {
    packs: [
      { id: TUTORIAL_PACK, chapters: [{ episodes: [{ id: 't', scenes: [scene('t1', 3, [1])] }] }] },
      { id: 'office', chapters: [{ episodes: [{ id: 'e', scenes: [scene('long', 6, [1]), scene('a', 3, [1, 2]), scene('b', 2, [2])] }] }] },
    ],
  } as unknown as ContentIndex;
  it('is short, at the learner\'s level, and never the tutorial', () => {
    expect(funScene(index, 1, {})?.sceneId).toBe('a');
    for (const b of BANDS) expect(funScene(index, b, {})!.minutes).toBeLessThanOrEqual(SHORT_MAX_MINUTES);
    expect(candidates(index, { packId: 'any', length: 'short', band: 'any' })).toHaveLength(2);
  });
  it('gives another one when asked', () => {
    expect(funScene(index, 2, {}, () => 0, 'a')?.sceneId).toBe('b');
  });
});
