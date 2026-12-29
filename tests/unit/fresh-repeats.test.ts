// Fresh repeats (Sam, 12 Dec 2026): a drill met again must not be answerable from memory. Options move, a second
// Level Check starts with other questions, exam options reshuffle each session and a repeated lesson reorders its drills.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { shuffledIdx } from '../../src/focus/shuffle';
import { newCheck, nextItem, recentIds } from '../../src/levelcheck';
import { shuffleSessionOptions } from '../../src/exam/logic';
import { flatten, isItem, reorderPractice } from '../../src/focus/lesson';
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
  const file = path.resolve(import.meta.dirname, '../../content/focus/lessons/tenses-lesson.json');
  const lesson: Lesson = JSON.parse(fs.readFileSync(file, 'utf8'));
  it('Again reorders the controlled drills only, keeping every step', () => {
    const again = reorderPractice(lesson, seq([0.9, 0.1, 0.5, 0.3, 0.7]));
    const ids = (l: Lesson) => flatten(l).map((f) => f.step.id).sort();
    expect(ids(again)).toEqual(ids(lesson));
    lesson.stages.forEach((st, n) => {
      const a = again.stages[n].steps;
      if (st.id !== 'controlled') return expect(a).toEqual(st.steps);
      // non-items stay where they were
      st.steps.forEach((s, i) => { if (!isItem(s)) expect(a[i]).toBe(s); });
      expect(a.map((s) => s.id)).not.toEqual(st.steps.map((s) => s.id));
    });
  });
});
