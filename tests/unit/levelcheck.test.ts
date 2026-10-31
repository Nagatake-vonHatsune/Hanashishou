import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { answer, isFinished, newCheck, nextItem, outcome, shuffleOptions, type CheckState } from '../../src/levelcheck';
import { CEFR_LEVELS, CHECK_SKILLS, type CheckBank, type CheckItem } from '../../src/content/types';

const banks = Object.fromEntries(['en', 'ja', 'ms'].map((t) => [t, JSON.parse(fs.readFileSync(`content/levelcheck/${t}.json`, 'utf8')) as CheckBank]));

/** Run a whole check; `knows(item)` decides whether the student gets it right. */
function run(items: CheckItem[], knows: (i: CheckItem, n: number) => boolean): CheckState {
  let s = newCheck();
  for (let n = 0; !isFinished(s); n++) {
    const item = nextItem(s, items, () => 0);
    if (!item) throw new Error('bank ran out');
    s = answer(s, item, knows(item, n));
  }
  return s;
}
const idx = (l: string) => CEFR_LEVELS.indexOf(l as (typeof CEFR_LEVELS)[number]);

describe('level check', () => {
  const items = banks.en.items;

  it('places a student who knows everything at C1 (band 4)', () => {
    const o = outcome(run(items, () => true));
    expect(o.skills).toEqual({ words: 4, reading: 4, situations: 4 });
    expect(o.band).toBe(4);
    expect(o.asked).toBe(3 * 8); // A2, B1, B2, C1: two right answers each, for three skills
  });

  it('places a student who knows nothing below A1, in band 1, after two wrong answers at A2 and A1', () => {
    const o = outcome(run(items, () => false));
    expect(o.overall).toBe(-1);
    expect(o.band).toBe(1);
    expect(o.asked).toBe(3 * 4);
  });

  it('stops the climb at the last level passed', () => {
    const o = outcome(run(items, (i) => idx(i.level) <= idx('B1')));
    expect(o.overall).toBe(idx('B1'));
    expect(o.band).toBe(2);
  });

  it('steps down to A1 when A2 is failed', () => {
    const o = outcome(run(items, (i) => i.level === 'A1'));
    expect(o.overall).toBe(0);
    expect(o.band).toBe(1);
  });

  it('passes a level on two right out of three', () => {
    // right, wrong, right at every level: still climbs to the top
    const o = outcome(run(items, (_i, n) => n % 3 !== 1));
    expect(o.overall).toBeGreaterThanOrEqual(idx('B2'));
  });

  it('uses the middle skill as the overall level', () => {
    const o = outcome(run(items, (i) => (i.skill === 'words' ? true : i.skill === 'reading' ? idx(i.level) <= 2 : idx(i.level) <= 1)));
    expect(o.skills).toEqual({ words: 4, reading: 2, situations: 1 });
    expect(o.overall).toBe(2);
  });

  it('shuffles options and tracks the answer', () => {
    const item = items[0];
    for (const r of [0, 0.3, 0.6, 0.99]) {
      const { options, answer: a } = shuffleOptions(item, () => r);
      expect(options[a]).toBe(item.options[0]);
      expect([...options].sort()).toEqual([...item.options].sort());
    }
  });

  it.each(['en', 'ja', 'ms'])('%s bank: three questions per skill and level, four different options', (t) => {
    for (const skill of CHECK_SKILLS)
      for (const level of CEFR_LEVELS) {
        const qs = banks[t].items.filter((i) => i.skill === skill && i.level === level);
        expect(qs.length, `${t} ${skill} ${level}`).toBeGreaterThanOrEqual(3);
        for (const q of qs) expect(new Set(q.options).size).toBe(4);
      }
  });
});
