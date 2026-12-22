// Exam practice (SPEC "Exam practice"): picking, timing and scoring a session, saving runs on the device, and the
// content checks on the TOEIC-style reading bank (content/exam/en).

import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildExam } from '../../scripts/exam-content';
import { clock, guideFor, percent, pickSession, questionsOf, scoreSession, SECONDS_PER_QUESTION, splitBlanks, timeLimit } from '../../src/exam/logic';
import { examRuns, examSeen, saveRun } from '../../src/exam/record';
import { getProfile, MAX_EXAM_RUNS, update } from '../../src/store';
import type { ExamBank, ExamSet } from '../../src/exam/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');

function build(src = CONTENT) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-'));
  const errors: string[] = [];
  const res = buildExam({ src, out, err: (w, m) => errors.push(`${w}: ${m}`), warn: () => {} });
  const bank = JSON.parse(fs.readFileSync(path.join(out, 'exam', 'en', 'reading.json'), 'utf8')) as ExamBank;
  return { errors, res, bank };
}

const q = (id: string, answer = 0) => ({ id, options: ['a', 'b', 'c', 'd'], answer, skill: 'detail', why: { en: 'why' } });
const set = (id: string, part: 5 | 6 | 7, n = 1): ExamSet => ({ id, part, band: 2, questions: Array.from({ length: n }, (_, i) => q(`${id}-q${i + 1}`)) });

describe('exam logic', () => {
  const bank: ExamBank = { sets: [...Array.from({ length: 12 }, (_, i) => set(`p5-${i}`, 5)), set('p6-a', 6, 4), set('p6-b', 6, 4), set('p6-c', 6, 4), set('p7-a', 7, 3), set('p7-b', 7, 2)] };

  it('takes ten Part 5 sets for a Part 5 session, and all three parts in part order for a mini test', () => {
    expect(pickSession(bank, 5).length).toBe(10);
    const mini = pickSession(bank, 'mini');
    expect(mini.map((s) => s.part)).toEqual([...Array(10).fill(5), 6, 6, 7, 7]);
  });

  it('puts unseen sets first, then the ones seen longest ago', () => {
    const seen = { 'p6-a': 300, 'p6-b': 100 };
    expect(pickSession(bank, 6, seen).map((s) => s.id)).toEqual(['p6-c', 'p6-b']);
  });

  it('allows 45 seconds a question', () => {
    expect(timeLimit([set('x', 6, 4)])).toBe(4 * SECONDS_PER_QUESTION);
    expect(clock(125)).toBe('2:05');
    expect(clock(-3)).toBe('0:00');
  });

  it('scores by part and counts blanks as wrong', () => {
    const sets = [set('a', 5), set('b', 6, 4)];
    const answers = { 'a-q1': 0, 'b-q1': 0, 'b-q2': 1 };
    const s = scoreSession(sets, answers);
    expect([s.right, s.total, s.unanswered]).toEqual([2, 5, 2]);
    expect(s.byPart[6]).toEqual({ right: 1, total: 4 });
    expect(percent(s)).toBe(40);
    expect(questionsOf(sets).length).toBe(5);
  });

  it('gives a plain guide, never a score scale', () => {
    expect([guideFor(90), guideFor(70), guideFor(50), guideFor(10)]).toEqual(['strong', 'solid', 'developing', 'building']);
  });

  it('splits a Part 6 paragraph into text and numbered blanks', () => {
    expect(splitBlanks('A {{1}} B {{2}}.')).toEqual(['A ', { blank: 1 }, ' B ', { blank: 2 }, '.']);
  });
});

describe('exam runs on the device', () => {
  beforeEach(() => update('exam', () => ({ runs: [], seen: {} })));

  it('keeps the newest runs first, up to the cap, and marks the sets as seen', () => {
    for (let i = 0; i < MAX_EXAM_RUNS + 3; i++) saveRun({ at: 1000 + i, kind: 5, mode: 'practice', right: i, total: 10, seconds: 60, byPart: {} }, [`p5-${i}`]);
    expect(examRuns().length).toBe(MAX_EXAM_RUNS);
    expect(examRuns()[0].at).toBe(1000 + MAX_EXAM_RUNS + 2);
    expect(examSeen()['p5-0']).toBe(1000);
    expect(getProfile().exam.runs.length).toBe(MAX_EXAM_RUNS);
  });
});

describe('the TOEIC-style reading bank', () => {
  const { errors, res, bank } = build();

  it('builds without errors', () => expect(errors).toEqual([]));

  it('has enough sets for a session in every part and a mini test', () => {
    expect(res.questions).toBeGreaterThanOrEqual(60);
    for (const part of [5, 6, 7] as const) expect(pickSession(bank, part).length).toBeGreaterThan(0);
    expect(bank.sets.filter((s) => s.part === 5).length).toBeGreaterThanOrEqual(10);
    expect(bank.sets.filter((s) => s.part === 6).length).toBeGreaterThanOrEqual(2);
    expect(bank.sets.filter((s) => s.part === 7).length).toBeGreaterThanOrEqual(3);
  });

  it('explains every answer in English and Japanese', () => {
    for (const x of questionsOf(bank.sets)) {
      expect(x.why.en.length, x.id).toBeGreaterThan(10);
      expect(x.why.ja?.length ?? 0, x.id).toBeGreaterThan(5);
      expect(x.why.ms?.length ?? 0, `${x.id} Malay`).toBeGreaterThan(20);
    }
  });

  it('never names an official test source in the items', () => {
    const text = JSON.stringify(bank);
    expect(text).not.toMatch(/\bETS\b|IIBC|TOEIC/);
  });
});

describe('the content checks', () => {
  const tmp = () => {
    const src = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-src-'));
    fs.mkdirSync(path.join(src, 'exam', 'en'), { recursive: true });
    return src;
  };
  const write = (src: string, part: number, sets: unknown[]) => fs.writeFileSync(path.join(src, 'exam', 'en', `part${part}.json`), JSON.stringify({ sets }));

  it('rejects a Part 5 item with no blank, a Part 6 text whose blanks are out of order, and a two-text Part 7 set with no joining question', () => {
    const src = tmp();
    write(src, 5, [{ id: 'p5-x', part: 5, band: 2, questions: [{ ...q('p5-x-q1'), prompt: 'No blank here.' }] }]);
    write(src, 6, [{ id: 'p6-x', part: 6, band: 2, docs: [{ kind: 'email', body: '{{2}} and {{1}} {{3}} {{4}}' }], questions: [1, 2, 3, 4].map((i) => ({ ...q(`p6-x-q${i}`), skill: i === 2 ? 'insert' : 'tense' })) }]);
    write(src, 7, [{ id: 'p7-x', part: 7, band: 2, docs: [{ kind: 'email', body: 'One.' }, { kind: 'memo', body: 'Two.' }], questions: [1, 2].map((i) => ({ ...q(`p7-x-q${i}`), prompt: 'What?' })) }]);
    const { errors } = build(src);
    expect(errors.some((e) => e.includes('exactly one ___'))).toBe(true);
    expect(errors.some((e) => /blank|\{\{/.test(e) && e.includes('p6-x'))).toBe(true);
    expect(errors.some((e) => e.includes('cross-reference'))).toBe(true);
  });

  it('rejects a part where one answer letter is right far too often', () => {
    const src = tmp();
    write(src, 5, Array.from({ length: 10 }, (_, i) => ({ id: `p5-${i}`, part: 5, band: 2, questions: [{ ...q(`p5-${i}-q1`, 0), prompt: 'A ___ b.' }] })));
    write(src, 6, []);
    write(src, 7, []);
    const { errors } = build(src);
    expect(errors.some((e) => e.includes('part5') && /\(A\)|letter/i.test(e))).toBe(true);
  });
});
