// Concepts (src/concepts) and concept-based Redo my mistakes (src/mistakes): every question has a concept; a miss is
// kept per concept; Redo asks a different question of it; only a right answer on a question not missed before clears
// it; old records keep working; class runs still record nothing.

import { beforeEach, describe, expect, it } from 'vitest';
import { checkConcept, conceptKey, emailGapConcept, examConcept, grammarConcept, lessonConcept, pickFresh, primerConcept, recallConcept, sceneGameConcept } from '../../src/concepts';
import { CLEAR_GAP_MS, conceptOf, missAgain, missedOf, missExam, missFocus, missRecall, rightOnConcept, rightRecall, dueMistakesFor, upcomingMistakesFor, passMistake, advance, SPACING_DAYS } from '../../src/mistakes';
import { recordGap, recordScored } from '../../src/focus/record';
import { recordExamAnswers } from '../../src/exam/record';
import { singleQuestionSet } from '../../src/exam/logic';
import { getProfile, update, type Mistake } from '../../src/store';
import { initialLevel } from '../../src/level';
import { allQuestions } from '../../scripts/variety-lib';
import type { ExamSet } from '../../src/exam/types';

const seq = (vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length];
};
const mistakes = () => getProfile().mistakes;
const ago = (ms: number) => update('mistakes', (all) => all.map((m) => ({ ...m, at: m.at - ms })));

describe('every question has a concept', () => {
  const qs = allQuestions();

  it('finds every kind of question in the content', () => {
    const kinds = new Set(qs.map((q) => q.kind));
    expect([...kinds].sort()).toEqual(['email-gap', 'exam', 'grammar', 'lesson', 'levelcheck', 'primer', 'recall', 'scene-game']);
    for (const t of ['en', 'ms', 'ja']) expect(qs.filter((q) => q.target === t && q.kind === 'grammar').length).toBeGreaterThan(100);
  });

  it('gives each one a well-formed concept key', () => {
    const bad = qs.filter((q) => !q.concept || !conceptKey.test(q.concept)).map((q) => `${q.source}: ${q.id} → ${q.concept}`);
    expect(bad).toEqual([]);
  });

  it('keeps question ids unique within a kind and learnt language', () => {
    const seen = new Set<string>();
    const dup: string[] = [];
    for (const q of qs) {
      const k = `${q.kind}/${q.target}/${q.id}`;
      if (seen.has(k)) dup.push(k);
      seen.add(k);
    }
    expect(dup).toEqual([]);
  });
});

describe('deriving concepts', () => {
  it('grammar items: pack and topic, unless the item names one', () => {
    expect(grammarConcept('articles', { topic: 'a_an' })).toBe('articles:a_an');
    expect(grammarConcept('articles', { topic: 'a_an', concept: 'articles:sound' })).toBe('articles:sound');
  });

  it('lesson items: the error type most wrong options share, register when only blunt ones miss', () => {
    const o = (verdict: string, error?: string) => ({ verdict, error });
    expect(lessonConcept('en', { options: [o('correct'), o('wrong', 'preposition')] })).toBe('slip:en:preposition');
    expect(lessonConcept('en', { options: [o('wrong', 'tense'), o('wrong', 'article'), o('wrong', 'tense')] })).toBe('slip:en:tense');
    // A tie goes to the error type listed first for the learnt language (article before tense in English).
    expect(lessonConcept('en', { options: [o('wrong', 'tense'), o('wrong', 'article')] })).toBe('slip:en:article');
    expect(lessonConcept('ms', { options: [o('correct'), o('blunt')] })).toBe('slip:ms:register');
  });

  it('email gaps, exam questions, Level Check, scene games and recall checks', () => {
    expect(emailGapConcept('en', { part: 'softener' })).toBe('email:en:softener');
    expect(examConcept({ skill: 'inference' })).toBe('exam:inference');
    expect(examConcept({ skill: 'inference' }, 'ja')).toBe('exam:ja:inference'); // each language keeps its own record
    expect(checkConcept('ms', { skill: 'words', level: 'B1' })).toBe('levelcheck:ms:words:B1');
    expect(sceneGameConcept('ja', { type: 'phrase_fit' })).toBe('scene-game:ja:phrase_fit');
    expect(recallConcept('en', 'daily-life', 'airport_checkin', 'gate')).toBe('recall:en:daily-life/airport_checkin/gate');
    expect(primerConcept('en', 'hello', {})).toBe('primer:en:hello');
  });
});

describe('picking a fresh question', () => {
  const pool = ['a', 'b', 'c', 'd'].map((id) => ({ id, kind: id === 'd' ? 'pair' : 'choice' }));
  const id = (x: { id: string }) => x.id;

  it('never asks a question the learner missed while there is another', () => {
    for (let i = 0; i < 30; i++) {
      const f = pickFresh(pool, id, ['a', 'c'], { rng: seq([i / 30, 0.5, 0.9]) })!;
      expect(['b', 'd']).toContain(f.item.id);
      expect(f.repeat).toBe(false);
    }
  });

  it('prefers the same format, then the question seen longest ago', () => {
    expect(pickFresh(pool, id, ['a'], { prefer: (x) => x.kind === 'pair' })!.item.id).toBe('d');
    const seen: Record<string, number> = { b: 50, c: 10, d: 99 };
    expect(pickFresh(pool, id, ['a'], { seen: (x) => seen[x.id] ?? 0 })!.item.id).toBe('c');
  });

  it('with every question missed, repeats the oldest miss, never the latest when there is another', () => {
    const f = pickFresh(pool, id, ['c', 'a', 'b', 'd'])!;
    expect(f).toEqual({ item: pool[2], repeat: true });
    const two = [{ id: 'x' }, { id: 'y' }];
    expect(pickFresh(two, id, ['y', 'x'])!.item.id).toBe('y');
    expect(pickFresh([{ id: 'only' }], id, ['only'])).toEqual({ item: { id: 'only' }, repeat: true });
    expect(pickFresh([], id, [])).toBeUndefined();
  });
});

describe('Redo my mistakes by concept', () => {
  beforeEach(() => {
    update('settings', (s) => ({ ...s, targetLang: 'en', focusView: undefined, focusRecord: undefined }));
    update('level', () => initialLevel(2));
    update('mistakes', () => []);
    update('focus', () => ({ units: {}, drafts: {} }));
  });

  it('keeps one record per concept and adds each missed question to it', () => {
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    recordScored('tenses', 'ten-04', 2, 0.5, { concept: 'tenses:pp_ps' });
    recordScored('tenses', 'ten-20', 3, 0, { concept: 'tenses:future' });
    expect(mistakes()).toHaveLength(2);
    const pp = mistakes().find((m) => m.concept === 'tenses:pp_ps')!;
    expect(pp).toMatchObject({ kind: 'focus', focusPack: 'tenses', unitId: 'ten-04' });
    expect(missedOf(pp)).toEqual(['tenses/ten-01', 'tenses/ten-04']);
  });

  it('the same question answered right again does not clear it (it may only be remembered)', () => {
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    ago(CLEAR_GAP_MS * 3);
    recordScored('tenses', 'ten-01', 2, 1, { concept: 'tenses:pp_ps' });
    expect(mistakes()).toHaveLength(1);
  });

  it('a different question of the concept answered right clears it, in normal play once the miss is old enough', () => {
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    recordScored('tenses', 'ten-02', 2, 1, { concept: 'tenses:pp_ps' }); // the next item of the same round
    expect(mistakes()).toHaveLength(1);
    ago(CLEAR_GAP_MS + 1000);
    recordScored('tenses', 'ten-02', 2, 1, { concept: 'tenses:other' }); // another concept: no effect
    expect(mistakes()).toHaveLength(1);
    recordScored('tenses', 'ten-02', 2, 1, { concept: 'tenses:pp_ps' });
    expect(dueMistakesFor('en')).toHaveLength(0); // cleared: out of Redo until its first spaced check
    expect(mistakes()[0]).toMatchObject({ step: 1 });
  });

  it('in Redo, a right answer on the fresh question clears it at once; a miss adds that question', () => {
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    const m = mistakes()[0];
    missAgain(m.id, 'tenses:pp_ps', 'tenses/ten-07');
    expect(missedOf(mistakes()[0])).toEqual(['tenses/ten-01', 'tenses/ten-07']);
    rightOnConcept('en', 'tenses:pp_ps', 'tenses/ten-09', { redo: true });
    expect(dueMistakesFor('en')).toHaveLength(0); // cleared: out of Redo until its first spaced check
    expect(mistakes()[0]).toMatchObject({ step: 1 });
  });

  it('a concept with only one question clears when that question is answered right (repeat)', () => {
    recordScored('sounds', 'snd-40', 3, 0, { concept: 'sounds:only' });
    rightOnConcept('en', 'sounds:only', 'sounds/snd-40', { redo: true });
    expect(mistakes()).toHaveLength(1);
    rightOnConcept('en', 'sounds:only', 'sounds/snd-40', { redo: true, repeat: true });
    expect(dueMistakesFor('en')).toHaveLength(0); // cleared: out of Redo until its first spaced check
    expect(mistakes()[0]).toMatchObject({ step: 1 });
  });

  it('keeps learnt languages apart', () => {
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    rightOnConcept('ms', 'tenses:pp_ps', 'tenses/ten-09', { redo: true });
    expect(mistakes()).toHaveLength(1);
  });

  it('email gaps: a slipped gap joins email:<lang>:<part>, a clean gap elsewhere clears it later', () => {
    recordGap('emails', 'reschedule/g2', 'email:en:softener', false);
    recordGap('emails', 'reschedule/g1', 'email:en:opening', true);
    expect(mistakes()).toHaveLength(1);
    expect(mistakes()[0]).toMatchObject({ kind: 'focus', focusPack: 'emails', unitId: 'reschedule/g2', concept: 'email:en:softener' });
    ago(CLEAR_GAP_MS + 1);
    recordGap('emails', 'decline/g3', 'email:en:softener', true);
    expect(dueMistakesFor('en')).toHaveLength(0); // cleared: out of Redo until its first spaced check
    expect(mistakes()[0]).toMatchObject({ step: 1 });
  });

  it('exam answers: wrong ones join exam:<skill>, unanswered ones are left out', () => {
    const q = (id: string, skill: string) => ({ id, options: ['a', 'b', 'c', 'd'], answer: 0, skill, why: { en: 'w' } });
    const sets: ExamSet[] = [{ id: 's1', part: 5, band: 2, questions: [q('s1-q1', 'tense'), q('s1-q2', 'tense'), q('s1-q3', 'pronoun')] }];
    recordExamAnswers(sets, { 's1-q1': 2, 's1-q3': 0 });
    expect(mistakes()).toHaveLength(1);
    expect(mistakes()[0]).toMatchObject({ kind: 'exam', concept: 'exam:tense', questionId: 's1-q1', setId: 's1' });
    missExam({ target: 'en', setId: 's1', questionId: 's1-q2', concept: 'exam:tense' });
    expect(missedOf(mistakes()[0])).toEqual(['s1-q1', 's1-q2']);
  });

  it('recall checks: one question each, cleared by a right answer once the miss is old enough', () => {
    missRecall({ target: 'en', packId: 'daily-life', episodeId: 'airport_checkin', sceneId: 's2', label: 'gate', prompt: 'Which gate?', options: ['B4', 'D4'], answer: 0 });
    expect(conceptOf(mistakes()[0])).toBe('recall:en:daily-life/airport_checkin/gate');
    rightRecall('en', 'daily-life', 'airport_checkin', 'gate'); // the retry straight after the miss
    expect(mistakes()).toHaveLength(1);
    rightRecall('en', 'daily-life', 'airport_checkin', 'gate', { now: Date.now() + CLEAR_GAP_MS + 1 });
    expect(dueMistakesFor('en')).toHaveLength(0); // cleared: out of Redo until its first spaced check
    expect(mistakes()[0]).toMatchObject({ step: 1 });
  });

  it('records saved before concepts still work: their ids stand in for the missed question', () => {
    const old: Mistake[] = [
      { id: 'o1', kind: 'focus', target: 'en', focusPack: 'tenses', unitId: 'ten-01', at: 1 },
      { id: 'o2', kind: 'recall', target: 'en', packId: 'office', episodeId: 'e1', sceneId: 's1', label: 'time', prompt: 'When?', options: ['3', '4'], answer: 1, at: 1 },
      { id: 'o3', kind: 'game', target: 'en', packId: 'office', episodeId: 'e1', gameId: 'g1', at: 1 },
    ];
    update('mistakes', () => old);
    expect(old.map(missedOf)).toEqual([['tenses/ten-01'], ['office/e1/time'], ['office/g1']]);
    expect(conceptOf(old[0])).toBeUndefined(); // derived in Redo once the pack is loaded
    expect(conceptOf(old[1])).toBe('recall:en:office/e1/time');
    // Redo derived the concept and the learner missed the fresh question too: the record now carries both.
    missAgain('o1', 'tenses:pp_ps', 'tenses/ten-05');
    expect(mistakes().find((m) => m.id === 'o1')).toMatchObject({ concept: 'tenses:pp_ps', missed: ['tenses/ten-01', 'tenses/ten-05'] });
    // A miss without a concept (an older caller) still keeps one record per item.
    missFocus({ target: 'en', focusPack: 'prepositions', unitId: 'pre-01' });
    missFocus({ target: 'en', focusPack: 'prepositions', unitId: 'pre-01' });
    expect(mistakes().filter((m) => m.kind === 'focus' && m.unitId === 'pre-01')).toHaveLength(1);
  });

  it('a class run with the Record switch off still records nothing', () => {
    update('settings', (s) => ({ ...s, focusView: 'class' }));
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps', record: false });
    recordGap('emails', 'reschedule/g2', 'email:en:softener', false, { record: false });
    expect(mistakes()).toHaveLength(0);
    expect(getProfile().focus.units).toEqual({});
  });
});

describe('an exam question on its own (Redo)', () => {
  const q = (id: string, answer: number) => ({ id, options: ['w', 'x', 'y', 'z'], answer, skill: 'tense', why: { en: 'w' } });
  const p6: ExamSet = { id: 'p6', part: 6, band: 3, docs: [{ kind: 'email', body: 'One {{1}} two {{2}}.\n\nThree {{3}}.' }], questions: [q('a', 0), q('b', 1), q('c', 2)] };

  it('Part 6: the other blanks are filled with their answers and this one becomes blank 1', () => {
    const one = singleQuestionSet(p6, 'b')!;
    expect(one.questions.map((x) => x.id)).toEqual(['b']);
    expect(one.docs![0].body).toBe('One w two {{1}}.\n\nThree y.');
    expect(p6.docs![0].body).toContain('{{2}}'); // the bank is not changed
  });

  it('Parts 5 and 7 keep their texts; an unknown id gives nothing', () => {
    const p7: ExamSet = { ...p6, id: 'p7', part: 7, docs: [{ kind: 'notice', body: 'Text' }] };
    expect(singleQuestionSet(p7, 'c')).toMatchObject({ docs: [{ body: 'Text' }], questions: [{ id: 'c' }] });
    expect(singleQuestionSet(p7, 'nope')).toBeUndefined();
  });
});

describe('spaced review in Redo my mistakes', () => {
  const DAY = 86_400_000;
  beforeEach(() => {
    update('settings', (st) => ({ ...st, targetLang: 'en', focusView: undefined, focusRecord: undefined }));
    update('mistakes', () => []);
    update('focus', () => ({ units: {}, drafts: {} }));
  });

  it('a cleared concept comes back after 2, 6 and 14 days, then leaves; answers before a check is due do not count', () => {
    expect(SPACING_DAYS).toEqual([2, 6, 14]);
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    const t0 = Date.now();
    rightOnConcept('en', 'tenses:pp_ps', 'tenses/ten-09', { redo: true, now: t0 });
    expect(mistakes()[0]).toMatchObject({ step: 1, due: t0 + 2 * DAY });
    expect(upcomingMistakesFor('en')).toHaveLength(1);
    // too early: no effect
    rightOnConcept('en', 'tenses:pp_ps', 'tenses/ten-10', { redo: true, now: t0 + DAY });
    expect(mistakes()[0]).toMatchObject({ step: 1 });
    let now = t0;
    for (let k = 0; k < SPACING_DAYS.length; k++) {
      now += SPACING_DAYS[k] * DAY;
      expect(dueMistakesFor('en', undefined, now)).toHaveLength(1);
      rightOnConcept('en', 'tenses:pp_ps', `tenses/ten-1${k}`, { redo: true, now });
      if (k < SPACING_DAYS.length - 1) expect(mistakes()[0]).toMatchObject({ step: k + 2, due: now + SPACING_DAYS[k + 1] * DAY });
    }
    expect(mistakes()).toHaveLength(0);
  });

  it('a clean Redo answer schedules the check once, even when the view also recorded it', () => {
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    const m = mistakes()[0];
    rightOnConcept('en', 'tenses:pp_ps', 'tenses/ten-09', { redo: true });
    passMistake(m.id);
    expect(mistakes()[0]).toMatchObject({ step: 1 });
  });

  it('a miss during the spaced checks starts the concept over', () => {
    recordScored('tenses', 'ten-01', 2, 0, { concept: 'tenses:pp_ps' });
    rightOnConcept('en', 'tenses:pp_ps', 'tenses/ten-09', { redo: true });
    const m = mistakes()[0];
    missAgain(m.id, 'tenses:pp_ps', 'tenses/ten-11');
    expect(mistakes()[0].step).toBeUndefined();
    expect(mistakes()[0].due).toBeUndefined();
    expect(dueMistakesFor('en')).toHaveLength(1);
    recordScored('tenses', 'ten-12', 2, 0, { concept: 'tenses:pp_ps' });
    expect(mistakes()[0].step).toBeUndefined();
  });

  it('advance steps through the gaps and returns null after the last', () => {
    const base: Mistake = { id: 'x', kind: 'focus', target: 'en', focusPack: 'tenses', unitId: 'ten-01', at: 0 };
    const a1 = advance(base, 0)!;
    const a2 = advance(a1, 0)!;
    const a3 = advance(a2, 0)!;
    expect([a1.due, a2.due, a3.due]).toEqual([2 * DAY, 6 * DAY, 14 * DAY]);
    expect(advance(a3, 0)).toBeNull();
  });
});
