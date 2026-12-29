import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import {
  answer, CHECK_LENGTHS, checkpointResult, currentSkill, dropSkill, isFinished, lengthBias, LENGTHS, MAX_LONGEST_SHARE, MAX_START, newCheck, newCheckpoint, nextItem, orderCorrect,
  orderTiles, outcome, progressOf, recentIds, resumeCheck, saveCheck, SAVED_FOR, shuffleOptions, skillsFor, stopSkill, warmupStart, type CheckOptions, type CheckState,
} from '../../src/levelcheck';
import { compare, gaps, gapsSince, levelRecords, nextUp, recordOf, taskShown } from '../../src/levelcheck/diagnose';
import { IDEAS, packFor, practiceFor, skillOfIdea } from '../../src/levelcheck/ideas';
import { levelResults } from '../../src/levelcheck/results';
import { parseRoute } from '../../src/app/hooks';
import { CEFR_LEVELS, CHECK_SKILLS, type CheckBank, type CheckItem, type TargetLang } from '../../src/content/types';
import type { LevelCheckRecord } from '../../src/store';

const TARGETS: TargetLang[] = ['en', 'ja', 'ms'];
const banks = Object.fromEntries(TARGETS.map((t) => [t, JSON.parse(fs.readFileSync(`content/levelcheck/${t}.json`, 'utf8')) as CheckBank]));
const ui = Object.fromEntries(TARGETS.map((t) => [t, JSON.parse(fs.readFileSync(`content/lang/${t}/ui.json`, 'utf8')) as Record<string, string>]));
const idx = (l: string) => CEFR_LEVELS.indexOf(l as (typeof CEFR_LEVELS)[number]);
const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);

type Knows = (i: CheckItem, n: number) => boolean;
/** Run a check to its end; `knows(item)` decides whether the student gets it right. */
function finish(s: CheckState, items: CheckItem[], knows: Knows, sure: Knows = () => true, rng: () => number = () => 0): CheckState {
  for (let n = 0; !isFinished(s); n++) {
    const item = nextItem(s, items, rng);
    s = item ? answer(s, item, knows(item, n), sure(item, n)) : stopSkill(s);
  }
  return s;
}
const run = (items: CheckItem[], knows: Knows, opts: CheckOptions = {}) => finish(newCheck(opts), items, knows);
const upTo = (level: string): Knows => (i) => idx(i.level) <= idx(level);

describe('level check: finding the level', () => {
  const items = banks.en.items;

  it.each(CHECK_LENGTHS)('%s: someone who knows everything is C1, someone who knows nothing is below A1', (length) => {
    const top = outcome(run(items, () => true, { length }));
    expect(Object.values(top.skills).every((l) => l === 4)).toBe(true);
    expect([top.overall, top.band]).toEqual([4, 4]);
    const none = outcome(run(items, () => false, { length }));
    expect([none.overall, none.band]).toEqual([-1, 1]);
  });

  it.each(CHECK_LENGTHS)('%s: someone who knows everything up to a level is placed at that level, from any start', (length) => {
    for (const level of CEFR_LEVELS)
      for (const start of [0, 1, 2, 3]) {
        const o = outcome(run(items, upTo(level), { length, start }));
        expect(o.overall, `${level} from ${start}`).toBe(idx(level));
      }
  });

  it('keeps to the number of questions for its length', () => {
    for (const length of CHECK_LENGTHS)
      for (const knows of [() => true, () => false, upTo('B1'), (_i: CheckItem, n: number) => n % 2 === 0] as Knows[]) {
        const s = run(items, knows, { length });
        for (const k of s.skills) {
          const n = s.answers.filter((a) => a.skill === k).length;
          expect(n).toBeGreaterThanOrEqual(LENGTHS[length].min);
          expect(n).toBeLessThanOrEqual(LENGTHS[length].max);
        }
      }
  });

  it('never jumps more than one level between two questions', () => {
    const s = run(items, (_i, n) => n % 3 !== 1, { length: 'thorough', start: 3 });
    for (const k of s.skills) {
      const mine = s.answers.filter((a) => a.skill === k).map((a) => idx(a.level));
      for (let i = 1; i < mine.length; i++) expect(Math.abs(mine[i] - mine[i - 1])).toBeLessThanOrEqual(1);
    }
  });

  it('uses the lower of the two middle skills as the overall level', () => {
    const top: Record<string, number> = { words: 4, reading: 2, listening: 3, situations: 1 };
    const o = outcome(run(items, (i) => idx(i.level) <= top[i.skill]));
    expect(o.skills).toEqual(top);
    expect(o.overall).toBe(2);
  });

  it('counts a guess as half, so guessing alone does not place anyone as high', () => {
    const sure = outcome(run(items, upTo('B1')));
    const s = finish(newCheck(), items, upTo('B1'), () => false);
    const guessed = outcome(s);
    expect(guessed.guessed).toBe(guessed.correct);
    expect(guessed.overall).toBeLessThan(sure.overall);
  });

  it('says how sure each level is, and the reported level is always one of the possible ones', () => {
    for (const length of CHECK_LENGTHS) {
      const o = outcome(finish(newCheck({ length }), items, (_i, n) => n % 3 !== 0, () => true, seeded(3)));
      for (const k of Object.keys(o.skills) as (keyof typeof o.skills)[]) {
        const p = o.possible[k]!;
        expect(p.low).toBeLessThanOrEqual(o.skills[k]!);
        expect(p.high).toBeGreaterThanOrEqual(o.skills[k]!);
      }
    }
  });

  it('asks about as many ideas as it can before asking one again', () => {
    const s = run(items, upTo('A2'), { length: 'standard' });
    for (const k of s.skills) expect(new Set(s.answers.filter((a) => a.skill === k).map((a) => a.idea)).size, k).toBeGreaterThanOrEqual(4);
  });

  it('leaves listening out with no voice, and Quick has three parts', () => {
    expect(skillsFor('standard', true)).toEqual([...CHECK_SKILLS]);
    expect(skillsFor('thorough', false)).toEqual(['words', 'reading', 'situations']);
    expect(skillsFor('quick', true)).toEqual(['words', 'listening', 'situations']);
    expect(skillsFor('quick', false)).toEqual(['words', 'reading', 'situations']);
    expect(skillsFor('quick', true, 'checkpoint')).toHaveLength(4);
  });

  it('"too hard" ends the part where it stands, and the progress bar only moves forward', () => {
    let s = newCheck({ start: 2 });
    const before = progressOf(s);
    s = answer(s, items.find((i) => i.skill === 'words' && i.level === 'B1')!, true);
    expect(progressOf(s)).toBeGreaterThan(before);
    s = stopSkill(s);
    expect(currentSkill(s)).toBe('reading');
    expect(progressOf(s)).toBeGreaterThanOrEqual(1 / 4);
    // the three parts given up without an answer have no level
    s = stopSkill(stopSkill(stopSkill(s)));
    expect(isFinished(s)).toBe(true);
    expect(Object.keys(outcome(s).skills)).toEqual(['words']);
  });

  it('a part can be taken out altogether when the voice stops working', () => {
    let s = finish(newCheck({ canHear: true }), items, () => true);
    s = { ...s, skill: 2 }; // back in listening
    const d = dropSkill(s);
    expect(d.skills).toEqual(['words', 'reading', 'situations']);
    expect(d.answers.some((a) => a.skill === 'listening')).toBe(false);
    expect(currentSkill(d)).toBe('situations');
    const cp = dropSkill({ ...newCheckpoint(1, 'quick', items), skill: 2 });
    expect(checkpointResult(cp).total).toBe(12);
  });
});

describe('level check: checkpoint', () => {
  const items = banks.en.items;
  it.each(CHECK_LENGTHS)('%s: the same number from each part, all at the level, over at least three ideas each', (length) => {
    for (let aim = 0; aim < 5; aim++) {
      const s = newCheckpoint(aim, length, items, { rng: seeded(aim + 1) });
      expect(s.set).toHaveLength(4 * LENGTHS[length].each);
      expect(new Set(s.set!.map((i) => i.level))).toEqual(new Set([CEFR_LEVELS[aim]]));
      for (const k of CHECK_SKILLS) {
        const mine = s.set!.filter((i) => i.skill === k);
        expect(mine).toHaveLength(LENGTHS[length].each);
        expect(new Set(mine.map((i) => i.idea)).size).toBeGreaterThanOrEqual(3);
      }
    }
  });
  it('two in a row share no question, even at the longest length', () => {
    const one = newCheckpoint(2, 'thorough', items, { rng: seeded(5) });
    const ids = one.set!.map((i) => i.id);
    const two = newCheckpoint(2, 'thorough', items, { rng: seeded(9), recent: recentIds([{ target: 'en', ids }], 'en') });
    expect(two.set!.filter((i) => ids.includes(i.id))).toEqual([]);
  });
  it('needs 70% in all and half of every part; a part left out counts as wrong', () => {
    const aim = (right: Record<string, number>) => {
      const count: Record<string, number> = {};
      return checkpointResult(finish(newCheckpoint(1, 'thorough', items), items, (i) => (count[i.skill] = (count[i.skill] ?? 0) + 1) <= right[i.skill]));
    };
    expect(aim({ words: 6, reading: 6, listening: 6, situations: 5 })).toMatchObject({ verdict: 'reached', right: 23, total: 32 });
    expect(aim({ words: 6, reading: 5, listening: 6, situations: 5 }).verdict).toBe('nearly'); // 22 of 32 is 69%
    expect(aim({ words: 8, reading: 8, listening: 8, situations: 3 }).verdict).toBe('nearly'); // 84%, but one part below half
    expect(aim({ words: 5, reading: 5, listening: 5, situations: 4 }).verdict).toBe('notyet'); // 59%
    let s = newCheckpoint(1, 'quick', items);
    s = stopSkill(stopSkill(stopSkill(stopSkill(s))));
    expect(checkpointResult(s)).toMatchObject({ verdict: 'notyet', right: 0, total: 16 });
  });
});

describe('level check: diagnosis and progress', () => {
  const items = banks.en.items;
  const at = Date.UTC(2027, 0, 5);
  const DAY = 86400000;

  it('lists what was missed at or below the level first, and misses above it as the next step', () => {
    const s = run(items, (i) => idx(i.level) <= 2 && i.idea !== 'r_infer', { length: 'thorough' });
    const r = recordOf(s, 'en', true, at);
    expect(r.overall).toBe(2);
    if (s.answers.some((a) => a.idea === 'r_infer' && idx(a.level) <= r.skills.reading!)) expect(gaps(r.ideas)).toContain('r_infer');
    expect(gaps(r.ideas).every((id) => id === 'r_infer')).toBe(true);
    expect(nextUp(r.ideas).length).toBeGreaterThan(0);
    const asked = Object.values(r.ideas!).reduce((n, x) => n + x.n, 0);
    expect(asked).toBeLessThanOrEqual(r.asked);
  });

  it('a review starts from the last result and asks last time\'s gaps first', () => {
    const s = newCheck({ purpose: 'review', starts: { words: 2, reading: 3, listening: -1, situations: 4 } });
    expect(s.start).toEqual({ words: 2, reading: 3, listening: 0, situations: MAX_START });
    const it = nextItem(s, items, () => 0, new Set(), new Set(['cond']))!;
    expect([it.level, it.idea]).toEqual(['B1', 'cond']);
  });

  const rec = (over: Partial<LevelCheckRecord>): LevelCheckRecord => ({ id: 'x', at, target: 'en', skills: {}, overall: 1, band: 1, asked: 20, correct: 10, ...over });
  it('counts a skill as changed only when the two results do not overlap', () => {
    const a = rec({ skills: { words: 1, reading: 1, situations: 3 }, possible: { words: { low: 1, high: 1, sure: 0.9 }, reading: { low: 1, high: 2, sure: 0.6 }, situations: { low: 3, high: 3, sure: 0.9 } } });
    const b = rec({
      at: at + 60 * DAY, skills: { words: 2, reading: 2, listening: 1, situations: 1 },
      possible: { words: { low: 2, high: 2, sure: 0.9 }, reading: { low: 2, high: 2, sure: 0.9 }, listening: { low: 1, high: 1, sure: 0.9 }, situations: { low: 1, high: 2, sure: 0.7 } },
    });
    expect(compare(a, b).map((c) => [c.skill, c.change])).toEqual([['words', 'up'], ['reading', 'same'], ['listening', 'new'], ['situations', 'down']]);
    // an older record kept no range: one level's difference is not enough
    expect(compare(rec({ skills: { words: 1 } }), rec({ skills: { words: 2 }, possible: { words: { low: 2, high: 2, sure: 1 } } }))[0].change).toBe('same');
    expect(compare(rec({ skills: { words: 1 } }), rec({ skills: { words: 3 }, possible: { words: { low: 3, high: 3, sure: 1 } } }))[0].change).toBe('up');
  });
  it('says which of last time\'s gaps are closed, still open, or not asked again', () => {
    const a = rec({ ideas: { cond: { n: 2, m: 1, u: 0 }, tense: { n: 2, m: 2, u: 0 }, passive: { n: 1, m: 1, u: 0 }, join: { n: 2, m: 0, u: 1 } } });
    const b = rec({ ideas: { cond: { n: 1, m: 0, u: 0 }, tense: { n: 1, m: 1, u: 0 }, join: { n: 1, m: 1, u: 0 } } });
    expect(gapsSince(a, b)).toEqual({ fixed: ['cond'], still: ['tense'] });
  });
  it('a checkpoint keeps its answer apart from the level shown elsewhere', () => {
    const cp = recordOf(finish(newCheckpoint(2, 'quick', items), items, () => true), 'en', true, at);
    expect(cp).toMatchObject({ purpose: 'checkpoint', aim: 2, verdict: 'reached', overall: 2, asked: 16, correct: 16 });
    expect(levelRecords([cp, rec({ id: 'y' })], 'en').map((r) => r.id)).toEqual(['y']);
  });
  it('gives the reports the level, the score by part, and a checkpoint\'s answer', () => {
    const placed = recordOf(run(items, upTo('B1')), 'en', true, at);
    const cp = recordOf(finish(newCheckpoint(3, 'quick', items), items, () => false), 'en', true, at + DAY);
    const out = levelResults({ levelChecks: [cp, placed, rec({ id: 'old', at: at - DAY, overall: -1 })] });
    expect(out.map((r) => [r.level, r.verdict])).toEqual([['<A1', undefined], ['B1', undefined], ['B2', 'notyet']]);
    expect(out[1].areas?.map((a) => a.level)).toEqual(['B1', 'B1', 'B1', 'B1']);
    expect(out[1].areas!.reduce((n, a) => n + a.total, 0)).toBe(out[1].total);
  });
  it('speaking and writing: 6 of 8 and no "not yet"', () => {
    expect([[2, 2, 1, 1], [2, 2, 2, 0], [1, 1, 1, 2], [2, 2, 2, 2]].map(taskShown)).toEqual([true, false, false, true]);
  });
});

describe('level check: carry on later', () => {
  const items = banks.en.items;
  it('comes back exactly as it was left, for a level check and a checkpoint', () => {
    for (const start of [newCheck({ length: 'quick', start: 2 }), newCheckpoint(1, 'quick', items, { rng: seeded(4) })]) {
      let s = start;
      for (let n = 0; n < 7; n++) s = answer(s, nextItem(s, items, () => 0)!, n % 3 !== 0, n % 2 === 0);
      const back = resumeCheck(JSON.parse(JSON.stringify(saveCheck(s, 'en', 1000))), items, 'en', 2000)!;
      expect(back).toEqual(s);
      expect(finish(back, items, () => true)).toEqual(finish(s, items, () => true));
    }
  });
  it('is dropped when it is old, for another language, or a question is gone', () => {
    let s = newCheck();
    s = answer(s, nextItem(s, items, () => 0)!, true);
    const v = saveCheck(s, 'en', 1000);
    expect(resumeCheck(v, items, 'ms', 2000)).toBeNull();
    expect(resumeCheck(v, items, 'en', 1001 + SAVED_FOR)).toBeNull();
    expect(resumeCheck(v, items.filter((i) => i.id !== v.answers[0].id), 'en', 2000)).toBeNull();
    expect(resumeCheck(null, items, 'en')).toBeNull();
    expect(resumeCheck(saveCheck(newCheck(), 'en', 1000), items, 'en', 2000)).toBeNull();
  });
});

describe('level check: the warm-up', () => {
  const warm = banks.en.warmup!;
  const real = (upto: number) => new Set(warm.filter((w) => w.level && CEFR_LEVELS.indexOf(w.level) <= upto).map((w) => w.text));
  const fakes = warm.filter((w) => w.level === null).map((w) => w.text);

  it('starts beginners at A1, and never above B2', () => {
    expect(warmupStart(warm, new Set()).start).toBe(0);
    expect(warmupStart(warm, real(0)).start).toBe(0); // knows A1 words: test A1 first
    expect(warmupStart(warm, real(2)).start).toBe(2); // up to B1: start at B1
    expect(warmupStart(warm, real(4)).start).toBe(MAX_START);
  });
  it('lowers the start when made-up words are ticked', () => {
    const w = warmupStart(warm, new Set([...real(2), ...fakes.slice(0, 2)]));
    expect([w.fakes, w.start]).toEqual([2, 1]);
  });
  it('needs an unbroken run of known levels', () => {
    const gap = new Set([...real(0), ...warm.filter((w) => w.level === 'B2').map((w) => w.text)]);
    expect(warmupStart(warm, gap).start).toBe(0);
  });
});

describe.each(TARGETS)('level check: the %s questions', (target) => {
  const { items } = banks[target];

  it('has at least three times the 120 questions it had on 29 Dec 2026, spread evenly', () => {
    expect(items.length).toBeGreaterThanOrEqual(360);
    const min = { words: 20, reading: 16, listening: 20, situations: 16 };
    for (const skill of CHECK_SKILLS)
      for (const level of CEFR_LEVELS) {
        const here = items.filter((i) => i.skill === skill && i.level === level);
        expect(here.length, `${skill} ${level}`).toBeGreaterThanOrEqual(min[skill]);
        expect(new Set(here.map((i) => i.idea)).size, `ideas in ${skill} ${level}`).toBeGreaterThanOrEqual(4);
      }
  });
  it('keeps the right option from being the longest or the shortest too often', () => {
    const b = lengthBias(items);
    expect(b.longest / b.total).toBeLessThanOrEqual(MAX_LONGEST_SHARE);
    expect(b.shortest / b.total).toBeLessThanOrEqual(MAX_LONGEST_SHARE);
  });
  it('does not give a reply away by being the only one that asks a question', () => {
    const asks = (o: string) => /[?？]|か。/.test(o);
    const replies = items.filter((i) => i.skill === 'situations');
    expect(replies.filter((i) => asks(i.options[0]) && !i.options.slice(1).some(asks)).length / replies.length).toBeLessThanOrEqual(0.15);
  });
  it('every idea has a name in all three languages and somewhere to practise', () => {
    for (const idea of new Set(items.map((i) => i.idea))) {
      for (const l of TARGETS) expect(ui[l][`lc.idea.${idea}`], `${idea} ${l}`).toBeTruthy();
      expect(parseRoute(practiceFor(idea, target)).name, idea).not.toBe('home');
      const pack = packFor(idea, target);
      const dir = target === 'en' ? 'content/focus' : `content/focus/targets/${target}`;
      if (pack) expect(fs.existsSync(`${dir}/${pack}.json`), pack).toBe(true);
    }
  });
  it('shuffles options and tracks the answer', () => {
    for (const r of [0, 0.3, 0.6, 0.99]) {
      const { options, answer: a } = shuffleOptions(items[0], () => r);
      expect(options[a]).toBe(items[0].options[0]);
      expect([...options].sort()).toEqual([...items[0].options].sort());
    }
  });
  it('checks word order against every accepted sentence, and never shows tiles already in order', () => {
    for (const q of items.filter((i) => i.kind === 'order')) {
      for (const a of q.order!) expect(orderCorrect(q, a.split(' '))).toBe(true);
      for (const r of [0, 0.3, 0.7, 0.99]) expect(orderCorrect(q, orderTiles(q, () => r))).toBe(false);
    }
  });
});

describe('level check: words on screen', () => {
  it('has a can-do line, two tasks and four statements for every skill and level, in three languages', () => {
    for (const l of TARGETS)
      for (const level of CEFR_LEVELS) {
        for (const k of CHECK_SKILLS) expect(ui[l][`lc.can.${k}.${level}`], `${l} ${k} ${level}`).toBeTruthy();
        for (const k of ['speaking', 'writing']) {
          for (const n of [1, 2]) expect(ui[l][`lc.task.${k}.${level}.${n}`]).toBeTruthy();
          for (const n of [1, 2, 3, 4]) expect(ui[l][`lc.mark.${k}.${level}.${n}`]).toBeTruthy();
        }
      }
    for (const k of CHECK_SKILLS) for (const i of IDEAS[k]) expect(skillOfIdea(i)).toBe(k);
  });
  it('says it is an estimate, and never claims to be certified', () => {
    expect(ui.en['lc.honest']).toMatch(/estimate/);
    for (const [k, v] of Object.entries(ui.en)) if (k.startsWith('lc.') && k !== 'lc.honest') expect(v, k).not.toMatch(/certif|proven|guarantee|official/i);
  });
});
