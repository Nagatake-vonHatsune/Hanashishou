// Fresh repeats (Sam, 12 Dec 2026): a drill met again must not be answerable from memory. Options move, a second
// Level Check starts with other questions, exam options reshuffle each session and a repeated lesson reorders its drills.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { shuffledIdx } from '../../src/focus/shuffle';
import { newCheck, nextItem, recentIds } from '../../src/levelcheck';
import { shuffleSessionOptions } from '../../src/exam/logic';
import { allItems, applyPlan, flatten, isItem, lessonItems, notRight, planAgain, recast, recastFormats } from '../../src/focus/lesson';
import type { CheckItem } from '../../src/content/types';
import type { ExamSet } from '../../src/exam/types';
import type { Lesson } from '../../src/focus/types';

const seq = (vals: number[]) => { let i = 0; return () => vals[i++ % vals.length]; };

describe('option order', () => {
  it('is fixed for one showing but differs between showings', () => {
    expect(shuffledIdx(4, 'ten-01#a')).toEqual(shuffledIdx(4, 'ten-01#a'));
    const orders = new Set(Array.from({ length: 40 }, (_, i) => shuffledIdx(4, `ten-01#${i}`).join('')));
    expect(orders.size).toBeGreaterThan(6);
    // the right option (index 0) lands in every position over many showings
    const firstAt = new Set(Array.from({ length: 40 }, (_, i) => shuffledIdx(3, `ms-asp-01#${i}`).indexOf(0)));
    expect(firstAt.size).toBe(3);
  });
});

describe('level check repeats', () => {
  const items: CheckItem[] = ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => ({ id: `w_a2_${x}`, skill: 'words', level: 'A2', idea: 'vocab', prompt: '?', options: ['1', '2', '3', '4'] }));
  it('questions from the last check come only after the fresh ones', () => {
    const recent = new Set(['w_a2_a', 'w_a2_b', 'w_a2_c', 'w_a2_d']);
    for (let i = 0; i < 20; i++) {
      const it = nextItem(newCheck(), items, () => i / 20, recent)!;
      expect(['w_a2_e', 'w_a2_f']).toContain(it.id);
    }
    // all recent: still asks something
    expect(nextItem(newCheck(), items, () => 0, new Set(items.map((i) => i.id)))).not.toBeNull();
  });
  it('remembers the last two checks in the same language only', () => {
    const recs = [
      { target: 'en', ids: ['x0'] },
      { target: 'en', ids: ['x1'] },
      { target: 'ms', ids: ['m1', 'm2'] },
      { target: 'en', ids: ['x2', 'x3'] },
      { target: 'en' },
    ];
    expect([...recentIds(recs, 'en')]).toEqual(['x1', 'x2', 'x3']);
    expect([...recentIds(recs, 'ms')]).toEqual(['m1', 'm2']);
    expect(recentIds(recs, 'ja').size).toBe(0);
  });
});

describe('exam sessions', () => {
  const set: ExamSet = { id: 'p5-x', part: 5, band: 2, questions: [{ id: 'q', prompt: 'A ___ B', options: ['right', 'w1', 'w2', 'w3'], answer: 0, skill: 'tense', why: { en: '.' } as never }] };
  it('shuffles options but keeps the answer on its option', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 30; i++) {
      const [s] = shuffleSessionOptions([set], seq([((i * 7) % 10) / 10, ((i * 3) % 10) / 10, ((i * 9) % 10) / 10]));
      const q = s.questions[0];
      expect(q.options[q.answer]).toBe('right');
      expect([...q.options].sort()).toEqual([...set.questions[0].options].sort());
      seen.add(q.answer);
    }
    expect(seen.size).toBeGreaterThan(1);
    expect(set.questions[0].answer).toBe(0); // the bank is not changed
  });
});

describe('repeated lessons', () => {
  const root = path.resolve(import.meta.dirname, '../../content/focus');
  const files = [`${root}/lessons`, `${root}/targets/ja/lessons`, `${root}/targets/ms/lessons`].flatMap((d) => fs.readdirSync(d).filter((f) => f.endsWith('.json')).map((f) => `${d}/${f}`));
  const lessons: Lesson[] = files.map((f) => JSON.parse(fs.readFileSync(f, 'utf8')) as Lesson);
  const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const stage = (l: Lesson, id: string) => l.stages.find((s) => s.id === id)!.steps.filter(isItem);

  it('a first run is the lesson as written, and a plan that no longer fits is dropped', () => {
    expect(applyPlan(lessons[0], undefined)).toBe(lessons[0]);
    expect(applyPlan(lessons[0], { controlled: [{ id: 'gone' }] })).toBe(lessons[0]);
  });
  it('a second run keeps the parts, cards and talk steps, reorders the drills and asks a new exit check', () => {
    for (const lesson of lessons) {
      const again = applyPlan(lesson, planAgain(lesson, (id) => (allItems(lesson).slice(0, lessonItems(lesson).length).some((x) => x.item.id === id) ? 1 : 0), rng(7)));
      expect(flatten(again).length).toBe(flatten(lesson).length);
      lesson.stages.forEach((st, n) => st.steps.forEach((s, i) => { if (!isItem(s)) expect(again.stages[n].steps[i]).toBe(s); }));
      const ids = (l: Lesson, id: string) => stage(l, id).map((x) => x.id);
      expect(ids(again, 'controlled').sort()).toEqual(ids(lesson, 'controlled').sort());
      expect(ids(again, 'controlled')).not.toEqual(ids(lesson, 'controlled'));
      const own = new Set(ids(lesson, 'wrapup'));
      expect(ids(again, 'wrapup').filter((id) => own.has(id)), lesson.id).toEqual([]);
      expect(new Set(ids(again, 'wrapup')).size).toBe(own.size);
      const kinds = (l: Lesson) => lessonItems(l).map((x) => x.item.kind).join();
      expect(kinds(again)).not.toBe(kinds(lesson));
    }
  });
  it('every item asked in another format is still a sound item of that format', () => {
    for (const { item } of lessons.flatMap(allItems)) {
      for (const as of recastFormats(item)) {
        const r = recast(item, as);
        const right = r.options.filter((o) => !notRight(o));
        const miss = r.options.filter(notRight);
        expect(r.kind).toBe(as);
        expect(r.id).toBe(item.id);
        if (as === 'pair') expect([right.length, miss.length], item.id).toEqual([1, 1]);
        if (as === 'spot') expect([right.length >= 1, miss.length], item.id).toEqual([true, 1]);
        if (as === 'choice') expect(right.length >= 2 && miss.length >= 1, item.id).toBe(true);
      }
    }
  });
});
