// The full mock (src/exam/mock.ts): the shape of the test, choosing sets that add up, three whole mocks with no question in
// common, the same test when it is picked up again, its results, and what it leaves on the device.

import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { chooseSets, MOCK_QUESTIONS, MOCK_SECONDS, MOCK_SHAPE, mockReady, mockSets, newMock, pickMock, scoreMock, sectionSets } from '../../src/exam/mock';
import { dropMock, examRuns, examSeen, finishMock, savedMock, saveMock } from '../../src/exam/record';
import { getProfile, update } from '../../src/store';
import { EXAM_PARTS, type ExamBank, type ExamPart, type ExamSet } from '../../src/exam/types';

const bankOf = (lang: string): ExamBank => ({
  sets: EXAM_PARTS.flatMap((p) => (JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, `../../content/exam/${lang}/part${p}.json`), 'utf8')) as { sets: ExamSet[] }).sets),
});
const count = (sets: ExamSet[]) => sets.reduce((n, s) => n + s.questions.length, 0);
/** A repeatable random. */
const rngOf = (seed: number) => () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
const set = (id: string, n: number, part: ExamPart = 7): ExamSet => ({
  id, part, band: 2, docs: [{ kind: 'memo', body: 'x' }],
  questions: Array.from({ length: n }, (_, i) => ({ id: `${id}-q${i + 1}`, options: ['a', 'b', 'c', 'd'], answer: 0, skill: 'detail', why: { en: 'why' } })),
});

describe('the shape of the mock', () => {
  it('is 100 listening and 100 reading questions, in 45 and 75 minutes', () => {
    const of = (s: string) => MOCK_SHAPE.filter((b) => b.section === s).reduce((n, b) => n + b.questions, 0);
    expect([of('listen'), of('read'), MOCK_QUESTIONS]).toEqual([100, 100, 200]);
    expect([MOCK_SECONDS.listen, MOCK_SECONDS.read]).toEqual([2700, 4500]);
  });
});

describe('choosing sets', () => {
  it('adds up to exactly the number asked for', () => {
    const pool = [set('a', 3), set('b', 3), set('c', 4), set('d', 2)];
    for (let i = 1; i < 30; i++) expect(count(chooseSets(pool, 7, {}, rngOf(i)))).toBe(7);
  });
  it('takes unseen sets first, then the ones seen longest ago', () => {
    const pool = [set('a', 3), set('b', 3), set('c', 3), set('d', 3)];
    const ids = chooseSets(pool, 6, { a: 300, b: 100, c: 200 }, rngOf(5)).map((s) => s.id).sort();
    expect(ids).toEqual(['b', 'd']);
  });
  it('gives what it can when the bank is too small', () => {
    expect(count(chooseSets([set('a', 3)], 7, {}, rngOf(1)))).toBe(3);
  });
});

describe.each(['en', 'ms', 'ja'])('mocks from the bank: %s', (lang) => {
  const bank = bankOf(lang);

  it('has the full shape, part by part', () => {
    expect(mockReady(bank)).toBe(true);
    const sets = pickMock(bank, {}, rngOf(7));
    expect(count(sets)).toBe(200);
    for (const [p, n] of [[1, 6], [2, 25], [3, 39], [4, 30], [5, 30], [6, 16], [7, 54]]) expect(count(sets.filter((s) => s.part === p)), `part ${p}`).toBe(n);
    expect(count(sets.filter((s) => (s.docs?.length ?? 0) > 1))).toBe(25);
    expect(sets.map((s) => s.part)).toEqual(sets.map((s) => s.part).sort());
  });

  it('gives a second mock with no question from the first, whichever came first', () => {
    for (let i = 1; i <= 25; i++) {
      const first = pickMock(bank, {}, rngOf(i * 101));
      const seen = Object.fromEntries(first.map((s) => [s.id, 1000]));
      const second = pickMock(bank, seen, rngOf(i * 977));
      expect(count(second)).toBe(200);
      expect(second.filter((s) => seen[s.id]).map((s) => s.id), `run ${i}`).toEqual([]);
    }
  });

  // Japanese joins when its questions are in (docs/EXAM.md, "Full mock").
  it.runIf(lang !== 'ja')('gives three mocks in a row with no question in common', () => {
    for (let i = 1; i <= 25; i++) {
      const seen: Record<string, number> = {};
      for (let k = 1; k <= 3; k++) {
        const sets = pickMock(bank, seen, rngOf(i * 131 + k));
        expect(count(sets)).toBe(200);
        expect(sets.filter((s) => seen[s.id]).map((s) => s.id), `run ${i}, mock ${k}`).toEqual([]);
        for (const s of sets) seen[s.id] = k * 1000;
      }
    }
  });

  it('is the same test, options and all, when it is picked up again', () => {
    const m = newMock(bank, {}, 1, rngOf(3));
    const a = mockSets(bank, m);
    expect(mockSets(bank, JSON.parse(JSON.stringify(m)))).toEqual(a);
    expect(count(a)).toBe(200);
    expect(mockSets({ sets: bank.sets.filter((s) => s.id !== m.setIds[0]) }, m).length).toBe(a.length - 1); // a set an update removed
    const by = new Map(bank.sets.map((s) => [s.id, s]));
    for (const s of a) s.questions.forEach((q, i) => expect(q.options[q.answer], q.id).toBe(by.get(s.id)!.questions[i].options[by.get(s.id)!.questions[i].answer]));
    expect(a.some((s) => s.questions.some((q, i) => q.answer !== by.get(s.id)!.questions[i].answer))).toBe(true);
  });
});

describe('results and the device', () => {
  const bank = bankOf('ms');
  beforeEach(() => update('exam', () => ({ runs: [], seen: {} })));

  it('scores by section, part and idea, weakest first, and counts blanks as not right', () => {
    const m = newMock(bank, {}, 1, rngOf(9));
    const sets = mockSets(bank, m);
    const answers: Record<string, number> = {};
    for (const s of sectionSets(sets, 'listen')) for (const q of s.questions) answers[q.id] = q.answer;
    const score = scoreMock(sets, answers, 'ms');
    expect([score.right, score.total, score.unanswered]).toEqual([100, 200, 100]);
    expect(score.sections).toEqual({ listen: { right: 100, total: 100 }, read: { right: 0, total: 100 } });
    expect(score.byPart[1]).toEqual({ right: 6, total: 6 });
    expect(score.byConcept[0].right).toBe(0);
    expect(score.byConcept.at(-1)!.right).toBe(score.byConcept.at(-1)!.total);
    expect(score.byConcept.every((c) => c.concept.startsWith('exam:ms:'))).toBe(true);
  });

  it('keeps one mock for each language, and a finished one with its result', () => {
    const m = newMock(bank, {}, 1, rngOf(11));
    saveMock('ms', m);
    expect(savedMock('ms')?.seed).toBe(m.seed);
    expect(savedMock('en')).toBeUndefined();
    const sets = mockSets(bank, m);
    const q = sets[0].questions[0];
    const before = getProfile().mistakes.length;
    finishMock('ms', { ...m, answers: { [q.id]: (q.answer + 1) % 4 }, left: { listen: 2000, read: 4500 } }, sets, 5000);
    expect(savedMock('ms')?.finishedAt).toBe(5000);
    expect(examRuns('ms')[0]).toMatchObject({ kind: 'mock', right: 0, total: 200, seconds: 700, size: 200 });
    expect(Object.keys(examSeen()).length).toBe(sets.length);
    expect(getProfile().mistakes.length).toBe(before + 1); // the wrong answer, not the blanks
  });

  it('forgets a mock thrown away, but remembers which sets the learner met', () => {
    const m = { ...newMock(bank, {}, 1, rngOf(13)) };
    const sets = mockSets(bank, m);
    m.played = [sets[0].id];
    m.answers = { [sets[1].questions[0].id]: 0 };
    saveMock('ms', m);
    dropMock('ms', m, sets, 7000);
    expect(savedMock('ms')).toBeUndefined();
    expect(examRuns('ms')).toEqual([]);
    expect(examSeen()).toEqual({ [sets[0].id]: 7000, [sets[1].id]: 7000 });
  });
});
