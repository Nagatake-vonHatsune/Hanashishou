import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { answer, currentSkill, isFinished, lengthBias, MAX_LONGEST_SHARE, MAX_START, newCheck, nextItem, orderCorrect, orderTiles, outcome, progressOf, shuffleOptions, skipSkill, stopSkill, warmupStart, type CheckState } from '../../src/levelcheck';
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

  it.each(['en', 'ja', 'ms'])('%s bank: four questions per skill and level; choices have four different options', (t) => {
    for (const skill of CHECK_SKILLS)
      for (const level of CEFR_LEVELS) {
        const qs = banks[t].items.filter((i) => i.skill === skill && i.level === level);
        expect(qs.length, `${t} ${skill} ${level}`).toBeGreaterThanOrEqual(4);
        for (const q of qs) if ((q.kind ?? 'choice') === 'choice') expect(new Set(q.options).size).toBe(4);
      }
  });
});

describe('level check: guessing and word order', () => {
  const items = banks.en.items;
  function runSure(knows: (i: CheckItem) => boolean, sure: (i: CheckItem, n: number) => boolean) {
    let s = newCheck();
    for (let n = 0; !isFinished(s); n++) {
      const item = nextItem(s, items, () => 0);
      if (!item) { s = skipSkill(s); continue; }
      s = answer(s, item, knows(item), sure(item, n));
    }
    return s;
  }
  it('a right guess scores half, so a level takes more questions', () => {
    const sure = outcome(runSure(() => true, () => true));
    const guessed = outcome(runSure(() => true, () => false));
    expect(guessed.asked).toBeGreaterThan(sure.asked);
    expect(guessed.guessed).toBe(guessed.correct);
  });
  it('one sure answer and one guess are not enough to pass a level', () => {
    // right+sure, right+guess, wrong, wrong at A2 → fails A2
    let s = newCheck();
    const a2 = items.filter((i) => i.skill === 'words' && i.level === 'A2');
    s = answer(s, a2[0], true, true);
    s = answer(s, a2[1], true, false);
    expect(s.progress.words.passed).toBe(-1);
    expect(s.progress.words.level).toBe(1);
  });
  it('checks word order against every accepted sentence, and never shows tiles already in order', () => {
    const ja = banks.ja.items.find((i) => i.kind === 'order' && (i.order?.length ?? 0) > 1)!;
    for (const a of ja.order!) expect(orderCorrect(ja, a.split(' '))).toBe(true);
    expect(orderCorrect(ja, [...ja.order![0].split(' ')].reverse())).toBe(false);
    for (const r of [0, 0.3, 0.7, 0.99]) expect(orderCorrect(ja, orderTiles(ja, () => r))).toBe(false);
  });
  it('keeps the right option from being the longest too often in every bank', () => {
    for (const t of ['en', 'ja', 'ms']) {
      const b = lengthBias(banks[t].items);
      expect(b.longest / b.total, t).toBeLessThanOrEqual(MAX_LONGEST_SHARE);
      expect(b.shortest / b.total, t).toBeLessThanOrEqual(MAX_LONGEST_SHARE);
    }
  });
});

describe('level check: length, warm-up and a gentler climb', () => {
  const items = banks.en.items;
  const warm = banks.en.warmup!;
  const real = (upTo: number) => new Set(warm.filter((w) => w.level && CEFR_LEVELS.indexOf(w.level) <= upTo).map((w) => w.text));
  const fakes = warm.filter((w) => w.level === null).map((w) => w.text);

  it('starts beginners at A1, and never above B2', () => {
    expect(warmupStart(warm, new Set()).start).toBe(0);
    expect(warmupStart(warm, real(0)).start).toBe(0); // knows A1 words: test A1 first
    expect(warmupStart(warm, real(2)).start).toBe(2); // up to B1: start at B1
    expect(warmupStart(warm, real(4)).start).toBe(MAX_START);
  });
  it('lowers the start when made-up words are ticked', () => {
    const claimed = new Set([...real(2), ...fakes.slice(0, 2)]);
    const w = warmupStart(warm, claimed);
    expect(w.fakes).toBe(2);
    expect(w.start).toBe(1);
  });
  it('needs an unbroken run of known levels', () => {
    const gap = new Set([...real(0), ...warm.filter((w) => w.level === 'B2').map((w) => w.text)]);
    expect(warmupStart(warm, gap).start).toBe(0);
  });
  it('Quick leaves out reading and takes the lower of two skills', () => {
    let s = newCheck({ length: 'quick' });
    for (let n = 0; !isFinished(s); n++) {
      const item = nextItem(s, items, () => 0)!;
      s = answer(s, item, item.skill === 'words');
    }
    const o = outcome(s);
    expect(o.skills.reading).toBeUndefined();
    expect(o.skills.words).toBe(4);
    expect(o.overall).toBe(o.skills.situations);
  });
  it('Thorough needs three points to pass a level', () => {
    let s = newCheck({ length: 'thorough' });
    const a2 = items.filter((i) => i.skill === 'words' && i.level === 'A2');
    s = answer(s, a2[0], true);
    s = answer(s, a2[1], true);
    expect(s.progress.words.passed).toBe(-1);
    s = answer(s, a2[2], true);
    expect(s.progress.words.passed).toBe(1);
  });
  it('"too hard" ends the part where it stands, and the progress bar only moves forward', () => {
    let s = newCheck({ start: 2 });
    const before = progressOf(s);
    s = answer(s, items.find((i) => i.skill === 'words' && i.level === 'B1')!, true);
    expect(progressOf(s)).toBeGreaterThan(before);
    s = stopSkill(s);
    expect(currentSkill(s)).toBe('reading');
    expect(s.progress.words.passed).toBe(-1);
    expect(progressOf(s)).toBeGreaterThanOrEqual(1 / 3);
  });
});
