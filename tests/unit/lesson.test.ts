// Lesson mode: option verdicts (old items still load), scoring, the step list, and the content checker on the real
// lessons and on broken copies of them.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  checkLesson, choiceScore, flatten, lessonItems, lessonStats, MIN_ITEMS, NOTE_MAX_WORDS, optionVerdict, reviewCsv, stageStarts, usSpellings, wordCount,
} from '../../src/focus/lesson';
import { checkAllLessons } from '../../scripts/lesson-content';
import { ERROR_TYPES, LESSON_FORMATS, LESSON_GROUPS, type GrammarPack, type Lesson, type LessonItem } from '../../src/focus/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const LESSONS = path.join(CONTENT, 'focus', 'lessons');
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(LESSONS, f), 'utf8')) as Lesson;
const files = fs.readdirSync(LESSONS).filter((f) => f.endsWith('.json'));
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const firstItem = (l: Lesson, kind?: string) => l.stages.flatMap((s) => s.steps).find((s) => 'options' in s && (!kind || s.kind === kind)) as LessonItem;

describe('option verdicts', () => {
  it('an explicit verdict wins; without one, the first option is right (old grammar items load unchanged)', () => {
    expect(optionVerdict({ verdict: 'correct', band: 4 }, 2, 2)).toEqual({ ok: true, band: 4 });
    expect(optionVerdict({ verdict: 'wrong', error: 'tense' }, 0, 2)).toMatchObject({ ok: false, error: 'tense' });
    expect(optionVerdict({}, 0, 3)).toEqual({ ok: true, band: 3 });
    expect(optionVerdict({}, 1, 3)).toEqual({ ok: false });
  });

  it('the existing grammar packs have no verdicts and still read as before', () => {
    for (const f of ['tenses.json', 'prepositions.json', 'softening.json']) {
      const p = JSON.parse(fs.readFileSync(path.join(CONTENT, 'focus', f), 'utf8')) as GrammarPack;
      for (const it of p.items) if (it.type === 'choose' || it.type === 'fix') expect(it.options.map((o, i) => optionVerdict(o, i, it.band).ok)).toEqual(it.options.map((_, i) => i === 0));
    }
  });
});

describe('scoring and steps', () => {
  const l = read('tenses-lesson.json');
  it('a choice item scores the share of options judged right', () => {
    const it = firstItem(l, 'choice');
    const right = it.options.map((o, i) => (o.verdict === 'correct' ? i : -1)).filter((i) => i >= 0);
    expect(choiceScore(it, right)).toBe(1);
    expect(choiceScore(it, [])).toBeCloseTo(it.options.filter((o) => o.verdict !== 'correct').length / it.options.length);
  });
  it('each part opens with its intro card', () => {
    const flat = flatten(l);
    expect(stageStarts(flat)).toHaveLength(5);
    expect(flat[0].step.kind).toBe('intro');
  });
});

describe('the lessons (three Focus, seven Business, four Daily life)', () => {
  it('pass the checker', () => {
    const res = checkAllLessons(CONTENT, ['ja', 'ms']);
    expect(res.errors).toEqual([]);
    expect(res.lessons).toHaveLength(14);
  });
  it('the Business lessons are grouped, have no pack, and come after the Focus lessons', () => {
    const res = checkAllLessons(CONTENT, ['ja', 'ms']);
    const biz = res.lessons.filter((l) => l.group === 'business').sort((a, b) => a.order - b.order);
    expect(biz.map((l) => l.id)).toEqual(['biz-meetings', 'biz-calls', 'biz-numbers', 'biz-negotiating', 'biz-team-presentation', 'biz-workshop-change', 'biz-uncertain-finding']);
    expect(biz.every((l) => !l.pack)).toBe(true);
    const lastFocus = Math.max(...res.lessons.filter((l) => !l.group).map((l) => l.order));
    expect(biz.every((l) => l.order > lastFocus)).toBe(true);
  });
  it('the Daily life lessons are grouped, have no pack, and come after the Business lessons', () => {
    const res = checkAllLessons(CONTENT, ['ja', 'ms']);
    const daily = res.lessons.filter((l) => l.group === 'daily').sort((a, b) => a.order - b.order);
    expect(daily.map((l) => l.id)).toEqual(['daily-home', 'daily-services', 'daily-health', 'daily-social']);
    expect(daily.every((l) => !l.pack)).toBe(true);
    // The Focus screen shows the groups in LESSON_GROUPS order, so "after" is the group order, not the order numbers.
    expect(LESSON_GROUPS.indexOf('daily')).toBeGreaterThan(LESSON_GROUPS.indexOf('business'));
  });
  it('"costs is" and "costs has" are subject–verb agreement errors', () => {
    const res = checkAllLessons(CONTENT, ['ja', 'ms']);
    const opts = res.lessons.flatMap((l) => lessonItems(l).flatMap(({ item }) => item.options));
    for (const t of ['Compared with last quarter, costs is up 4%.', "We can't go below RM19, because our costs has increased."])
      expect(opts.find((o) => o.text === t)?.error, t).toBe('agreement');
    expect(ERROR_TYPES).toContain('agreement');
  });
  for (const f of files) {
    it(`${f}: ≥ ${MIN_ITEMS} items, every format, ≥ 25% wrong, 25 to 30 minutes, full translations`, () => {
      const l = read(f);
      const s = lessonStats(l);
      expect(s.items).toBeGreaterThanOrEqual(MIN_ITEMS);
      for (const fm of LESSON_FORMATS) expect(s.formats[fm]).toBeGreaterThan(0);
      expect((s.wrong + s.blunt) / s.options).toBeGreaterThanOrEqual(0.25);
      expect(s.minutes).toBeGreaterThanOrEqual(25);
      expect(s.minutes).toBeLessThanOrEqual(30);
      for (const st of l.stages)
        for (const step of st.steps)
          for (const o of 'options' in step ? step.options : [])
            if (o.verdict === 'wrong') {
              expect(ERROR_TYPES).toContain(o.error);
              expect(wordCount(o.note!.en)).toBeLessThanOrEqual(NOTE_MAX_WORDS);
              expect(o.note!.ja && o.note!.ms && o.note!.ja_en).toBeTruthy();
            }
    });
  }
});

describe('the checker fails broken lessons', () => {
  const base = read('softening-lesson.json');
  const errs = (l: Lesson) => checkLesson(l).errors.join('\n');
  it('an unknown group', () => {
    const l = structuredClone(base) as Lesson;
    (l as unknown as { group: string }).group = 'travel';
    expect(errs(l)).toMatch(/unknown group "travel"/);
  });

  it('a wrong option with no error type or no note', () => {
    const l = clone(base);
    const o = firstItem(l, 'pair').options.find((x) => x.verdict === 'wrong')!;
    delete o.error;
    expect(errs(l)).toMatch(/has no error type/);
    const l2 = clone(base);
    delete firstItem(l2, 'pair').options.find((x) => x.verdict === 'wrong')!.note;
    expect(errs(l2)).toMatch(/has no note/);
  });

  it('a note over 25 words, a correct option with no level', () => {
    const l = clone(base);
    firstItem(l, 'pair').options.find((x) => x.verdict === 'wrong')!.note!.en = 'word '.repeat(26).trim();
    expect(errs(l)).toMatch(/26 words/);
    const l2 = clone(base);
    delete firstItem(l2, 'pair').options.find((x) => x.verdict === 'correct')!.band;
    expect(errs(l2)).toMatch(/level tag/);
  });

  it('a lesson missing a format', () => {
    for (const kind of LESSON_FORMATS) {
      const l = clone(base);
      for (const st of l.stages) st.steps = st.steps.filter((s) => s.kind !== kind);
      expect(errs(l)).toMatch(new RegExp(`missing format \\(.\\) ${kind}`));
    }
  });

  it('wrong minutes, too few items, American spelling', () => {
    const l = clone(base);
    l.stages[0].minutes = 6;
    l.stages[2].steps = l.stages[2].steps.slice(0, 3);
    firstItem(l, 'pair').context = 'A meeting at the center';
    const e = errs(l);
    expect(e).toMatch(/minutes must be 3/);
    expect(e).toMatch(/needs at least 30 items/);
    expect(e).toMatch(/American spelling/);
    expect(usSpellings('We apologise for the colour and the size')).toEqual([]);
    expect(usSpellings('organize the color')).toEqual(['organize', 'color']);
  });
});

describe('the review list', () => {
  it('keeps arguable wrong options (flagged by the author, variant patterns) and lists them for Sam; blunt ones are not sent automatically', () => {
    const l = clone(read('tenses-lesson.json'));
    const it = firstItem(l, 'pair');
    it.options.find((o) => o.verdict === 'wrong')!.text = "I'll see you on the weekend.";
    const rows = checkLesson(l).reviews;
    expect(rows.some((r) => r.source === 'author')).toBe(true);
    expect(rows.some((r) => r.error === 'blunt' || r.error === 'too_direct')).toBe(false);
    expect(rows.some((r) => /on the weekend/.test(r.reason))).toBe(true);
    const csv = reviewCsv(rows);
    expect(csv.split('\n')[0]).toBe('lesson,stage,item,format,option,error,note,reason,source,decision');
    expect(csv.split('\n').length).toBe(rows.length + 2);
  });

  it('docs/lesson-review.csv is current', () => {
    const res = checkAllLessons(CONTENT, ['ja', 'ms']);
    expect(fs.readFileSync(path.resolve(CONTENT, '../docs/lesson-review.csv'), 'utf8')).toBe(reviewCsv(res.reviews));
  });
});
