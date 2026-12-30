// Sam's brief of 28 Nov 2026: the third verdict "blunt" (good English, too direct for the situation), the meaning on
// every option (lessons, grammar packs, emails), lesson mistakes in Redo my mistakes, and resuming a lesson.

import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkLesson, choiceScore, lessonStats, meaningProblem, notRight, optionVerdict } from '../../src/focus/lesson';
import { checkAllLessons, meaningCounts } from '../../scripts/lesson-content';
import { buildFocus } from '../../scripts/focus-content';
import { clearLessonPos, LESSON_POS_MAX_AGE, lessonPos, recordScored, saveLessonPos } from '../../src/focus/record';
import { mistakesFor } from '../../src/mistakes';
import { getProfile, update } from '../../src/store';
import { initialLevel } from '../../src/level';
import { ERROR_TYPES, MEANING_MAX_WORDS, type GrammarPack, type Lesson, type LessonItem } from '../../src/focus/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const LESSONS = path.join(CONTENT, 'focus', 'lessons');
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(LESSONS, f), 'utf8')) as Lesson;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const items = (l: Lesson) => l.stages.flatMap((s) => s.steps).filter((s): s is LessonItem => 'options' in s);
const allLessons = () => fs.readdirSync(LESSONS).filter((f) => f.endsWith('.json')).map(read);
const errs = (l: Lesson) => checkLesson(l).errors.join('\n');
const bluntItem = (l: Lesson) => items(l).find((it) => it.options.some((o) => o.verdict === 'blunt'))!;
const blunt = (it: LessonItem) => it.options.find((o) => o.verdict === 'blunt')!;

describe('the "blunt" verdict', () => {
  it('is not right, and is neither "correct" nor an error type', () => {
    expect(optionVerdict({ verdict: 'blunt', note: { en: 'x' }, fix: 'Could you…?' }, 0, 2)).toMatchObject({ ok: false, blunt: true, fix: 'Could you…?' });
    expect(notRight({ verdict: 'blunt' })).toBe(true);
    expect(notRight({ verdict: 'wrong' })).toBe(true);
    expect(notRight({ verdict: 'correct' })).toBe(false);
    expect(ERROR_TYPES as readonly string[]).not.toContain('too_direct');
  });

  it('the seven former too_direct options (Focus lessons) are now blunt, each with a note and a softer fix', () => {
    const focus = allLessons().filter((l) => !l.group);
    const all = focus.flatMap((l) => items(l).flatMap((it) => it.options));
    const b = all.filter((o) => o.verdict === 'blunt');
    expect(b).toHaveLength(7);
    for (const o of b) {
      expect(o.error).toBeUndefined();
      expect(o.note?.en).toBeTruthy();
      expect(o.fix?.trim()).toBeTruthy();
    }
    expect(all.some((o) => (o.error as string) === 'too_direct')).toBe(false);
    const stats = focus.map(lessonStats);
    expect(stats.reduce((n, s) => n + s.blunt, 0)).toBe(7);
  });

  it('the Business and Daily life lessons use blunt where register is the point, each with a note and a softer fix', () => {
    for (const l of allLessons().filter((x) => x.group === 'business' || x.group === 'daily')) {
      const b = items(l).flatMap((it) => it.options).filter((o) => o.verdict === 'blunt');
      expect(b.length, l.id).toBeGreaterThan(0);
      for (const o of b) expect(o.note?.en && o.note.ja && o.note.ms && o.fix?.trim(), `${l.id}: ${o.text}`).toBeTruthy();
    }
  });

  it('scores as not right in a choice item: picking it costs the same as picking a wrong one', () => {
    const it = items(read('softening-lesson.json')).find((x) => x.id === 'sof-l04')!;
    const right = it.options.map((o, i) => (o.verdict === 'correct' ? i : -1)).filter((i) => i >= 0);
    const b = it.options.findIndex((o) => o.verdict === 'blunt');
    expect(choiceScore(it, right)).toBe(1);
    expect(choiceScore(it, [...right, b])).toBeLessThan(1);
  });

  it('the checker: a blunt option needs a note and a fix, and takes no error type or level', () => {
    const base = read('softening-lesson.json');
    let l = clone(base);
    delete blunt(bluntItem(l)).fix;
    expect(errs(l)).toMatch(/blunt option needs its fix/);
    l = clone(base);
    delete blunt(bluntItem(l)).note;
    expect(errs(l)).toMatch(/blunt option has no note/);
    l = clone(base);
    blunt(bluntItem(l)).error = 'tense';
    expect(errs(l)).toMatch(/blunt option has no error type/);
    l = clone(base);
    blunt(bluntItem(l)).band = 2;
    expect(errs(l)).toMatch(/blunt option has no level tag/);
  });

  it('the checker rejects the old too_direct error type and points to the new verdict', () => {
    const l = clone(read('softening-lesson.json'));
    const o = blunt(bluntItem(l)) as unknown as { verdict: string; error?: string };
    o.verdict = 'wrong';
    o.error = 'too_direct';
    expect(errs(l)).toMatch(/now the verdict "blunt"/);
  });

  it('a blunt option can be the one slip or the one spotted sentence, and every lesson passes', () => {
    for (const l of allLessons()) expect(checkLesson(l).errors).toEqual([]);
    const kinds = new Set(allLessons().flatMap((l) => items(l).filter((it) => it.options.some((o) => o.verdict === 'blunt')).map((it) => it.kind)));
    for (const k of ['choice', 'slip', 'spot']) expect([...kinds]).toContain(k);
  });

  it('is never sent to the review list automatically, even when it matches a variant pattern', () => {
    const l = clone(read('softening-lesson.json'));
    const o = blunt(bluntItem(l));
    o.text = 'If you will send them on the weekend, fine.';
    const rows = checkLesson(l).reviews.filter((r) => r.option === o.text);
    expect(rows).toEqual([]);
    o.review = 'The author thinks this one is fine';
    expect(checkLesson(l).reviews.filter((r) => r.option === o.text)).toHaveLength(1);
  });
});

describe('the meaning rule', () => {
  it('meaningProblem: needs English, " = " (or ≠), and 20 words at most', () => {
    expect(meaningProblem(undefined)).toMatch(/no meaning/);
    expect(meaningProblem({ en: '  ' })).toMatch(/no meaning/);
    expect(meaningProblem({ en: "until = continuing up to a time; for a deadline use 'by'." })).toBeUndefined();
    expect(meaningProblem({ en: 'service ≠ something free; name the extra.' })).toBeUndefined();
    expect(meaningProblem({ en: 'continuing up to a time' })).toMatch(/name the key word/);
    expect(meaningProblem({ en: `until = ${'word '.repeat(MEANING_MAX_WORDS)}`.trim() })).toMatch(/words \(20 at most\)/);
  });

  it('every option in every lesson, grammar pack and email has a meaning that passes', () => {
    const res = checkAllLessons(CONTENT, ['ja', 'ms']);
    const counts = meaningCounts(CONTENT, res.lessons);
    expect(counts.map((c) => c.where).sort()).toEqual(['amounts (pack)', 'articles (pack)', 'biz-calls', 'biz-meetings', 'biz-negotiating', 'biz-numbers', 'biz-team-presentation', 'biz-uncertain-finding', 'biz-workshop-change', 'comparing (pack)', 'countables (pack)', 'daily-health', 'daily-home', 'daily-services', 'daily-social', 'describing (pack)', 'emails (pack)', 'giving (pack)', 'idioms (pack)', 'in-on-at (pack)', 'joining (pack)', 'modal-more (pack)', 'must-might (pack)', 'negation (pack)', 'noun-quantity (pack)', 'passive (pack)', 'people (pack)', 'prep-advanced (pack)', 'prep-contrasts (pack)', 'prep-forms (pack)', 'prepositions (pack)', 'prepositions-lesson', 'present-perfect (pack)', 'questions (pack)', 'softening (pack)', 'softening-lesson', 'sounds (pack)', 'tense-advanced (pack)', 'tense-contrasts (pack)', 'tense-forms (pack)', 'tenses (pack)', 'tenses-lesson', 'verb-patterns (pack)', 'word-building (pack)']);
    for (const c of counts) expect(c.withMeaning, c.where).toBe(c.options);
    expect(counts.reduce((n, c) => n + c.options, 0)).toBe(4760); // 1098 in the eleven packs of the topic homes (30 Dec 2026), 182 in the second exit checks (29 Dec 2026), 2300, 43 in the variety pass (22 Dec 2026), 1137 in the ten packs of ideas carried over from Malay and Japanese (24 Dec 2026)
  });

  it('the lesson checker fails a right, a wrong or a blunt option without a meaning', () => {
    const base = read('tenses-lesson.json');
    for (const v of ['correct', 'wrong', 'blunt'] as const) {
      const l = clone(base);
      const o = items(l).flatMap((it) => it.options).find((x) => x.verdict === v)!;
      delete o.meaning;
      expect(errs(l), v).toMatch(/has no meaning/);
    }
    const l = clone(base);
    items(l)[0].options[0].meaning = { en: 'just a gloss with no key word' };
    expect(errs(l)).toMatch(/must name the key word/);
  });

  it('the meanings Sam asked for are there: attend to, service, if you will', () => {
    const m = (id: string) => allLessons().flatMap(items).find((it) => it.id === id)!.options.filter((o) => o.verdict !== 'correct').map((o) => o.meaning!.en).join(' ');
    expect(m('pre-l24')).toContain('attend to = deal with');
    expect(m('sof-l13')).toContain('service ≠ something free');
    expect(m('sof-l06')).toContain('if you will = if you are willing');
  });

  it('the content build fails a grammar-pack or email option without a meaning', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hanashishou-meaning-'));
    const src = path.join(tmp, 'content');
    fs.cpSync(path.join(CONTENT, 'focus'), path.join(src, 'focus'), { recursive: true });
    const pack = JSON.parse(fs.readFileSync(path.join(src, 'focus', 'tenses.json'), 'utf8')) as GrammarPack;
    const item = pack.items.find((x) => x.type === 'choose')!;
    if (item.type === 'choose') delete item.options[1].meaning;
    fs.writeFileSync(path.join(src, 'focus', 'tenses.json'), JSON.stringify(pack));
    const emails = JSON.parse(fs.readFileSync(path.join(src, 'focus', 'emails.json'), 'utf8'));
    delete emails.emails[0].gaps[0].options[2].meaning;
    fs.writeFileSync(path.join(src, 'focus', 'emails.json'), JSON.stringify(emails));
    const errors: string[] = [];
    buildFocus({ src, out: path.join(tmp, 'out'), frameworks: JSON.parse(fs.readFileSync(path.join(CONTENT, 'shared', 'frameworks.json'), 'utf8')), supportLangs: ['ja', 'ms'], err: (w, msg) => errors.push(`${w}: ${msg}`), warn: () => undefined });
    expect(errors.filter((e) => /has no meaning/.test(e))).toHaveLength(2);
    expect(errors.join('\n')).toMatch(new RegExp(`tenses.json ${item.id} option 2`));
    fs.rmSync(tmp, { recursive: true, force: true });
  });
});

describe('lesson mistakes and resuming a lesson', () => {
  beforeEach(() => {
    update('settings', (s) => ({ ...s, focusView: 'personal', focusRecord: undefined, targetLang: 'en' }));
    update('level', () => initialLevel(2));
    update('mistakes', () => []);
    update('focus', () => ({ units: {}, drafts: {} }));
  });

  it('a lesson item that did not go perfectly goes to Redo my mistakes, marked as a lesson item; a clean redo clears it', () => {
    recordScored('softening-lesson', 'sof-l04', 3, 0.75, { lesson: true });
    const m = mistakesFor('en');
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ kind: 'focus', focusPack: 'softening-lesson', unitId: 'sof-l04', lesson: true });
    recordScored('softening-lesson', 'sof-l04', 3, 1, { lesson: true, signal: false });
    expect(mistakesFor('en')).toHaveLength(0);
  });

  it('a class run with Record off adds no mistake', () => {
    recordScored('softening-lesson', 'sof-l04', 3, 0, { lesson: true, record: false });
    expect(mistakesFor('en')).toHaveLength(0);
  });

  it("saves the current part and the earlier parts' scores, keeps other focus data, and clears at the end", () => {
    update('focus', () => ({ units: { 'tenses/ten-01': { tries: 1, right: 1, last: 1, lastRight: true } }, drafts: { reschedule: 'draft' } }));
    saveLessonPos('tenses-lesson', { stage: 2, scores: { 'ten-l01': 1 }, recorded: ['ten-l01', 'ten-l08'] });
    expect(lessonPos('tenses-lesson')).toMatchObject({ stage: 2, scores: { 'ten-l01': 1 }, recorded: ['ten-l01', 'ten-l08'] });
    // Recording an item afterwards keeps the saved position (saveUnit no longer drops other focus fields).
    recordScored('tenses-lesson', 'ten-l09', 2, 1, { lesson: true });
    expect(getProfile().focus.lessons?.['tenses-lesson']?.stage).toBe(2);
    expect(getProfile().focus.drafts.reschedule).toBe('draft');
    clearLessonPos('tenses-lesson');
    expect(lessonPos('tenses-lesson')).toBeUndefined();
    expect(getProfile().focus.units['tenses/ten-01']).toBeTruthy();
  });

  it('an old position is a new lesson, not a reload', () => {
    saveLessonPos('tenses-lesson', { stage: 3, scores: {}, recorded: [] });
    expect(lessonPos('tenses-lesson', {}, Date.now() + LESSON_POS_MAX_AGE + 1000)).toBeUndefined();
  });

  it("a class run with Record off never writes the position to the learner's profile", () => {
    saveLessonPos('tenses-lesson', { stage: 1, scores: {}, recorded: [] }, { record: false });
    expect(getProfile().focus.lessons?.['tenses-lesson']).toBeUndefined();
  });
});
