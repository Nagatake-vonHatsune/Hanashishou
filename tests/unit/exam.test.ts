// Exam practice (SPEC "Exam practice"): picking, timing and scoring a session, saving runs on the device, and the
// content checks on the reading and listening banks of the three learnt languages (content/exam/<lang>).

import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildExam, WHY_LANGS } from '../../scripts/exam-content';
import { clock, guideFor, percent, pickSession, questionsOf, scoreSession, SECONDS_PER_QUESTION, secondsFor, singleQuestionSet, splitBlanks, timeLimit } from '../../src/exam/logic';
import { examRuns, examSeen, saveRun } from '../../src/exam/record';
import { getProfile, MAX_EXAM_RUNS, update } from '../../src/store';
import { EXAM_PARTS, isListening, LISTENING_KINDS, optionCount, pictureSrc, READING_KINDS, type ExamBank, type ExamPart, type ExamSet } from '../../src/exam/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');

function build(src = CONTENT, lang = 'en') {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'exam-'));
  const errors: string[] = [];
  const res = buildExam({ src, out, err: (w, m) => errors.push(`${w}: ${m}`), warn: () => {} }, [lang]);
  const bank = JSON.parse(fs.readFileSync(path.join(out, 'exam', lang, 'bank.json'), 'utf8')) as ExamBank;
  return { errors, res, bank };
}

const q = (id: string, answer = 0) => ({ id, options: ['a', 'b', 'c', 'd'], answer, skill: 'detail', why: { en: 'why' } });
const set = (id: string, part: ExamPart, n = 1): ExamSet => ({ id, part, band: 2, questions: Array.from({ length: n }, (_, i) => q(`${id}-q${i + 1}`)) });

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

  it('takes the four listening parts for a listening test, and gives a short question less time', () => {
    const listen: ExamBank = { sets: [...[1, 2, 3, 4].map((i) => set(`p1-${i}`, 1)), ...Array.from({ length: 8 }, (_, i) => set(`p2-${i}`, 2)), ...[1, 2, 3].map((i) => set(`p3-${i}`, 3, 3)), ...[1, 2, 3].map((i) => set(`p4-${i}`, 4, 3)), set('p5-a', 5)] };
    const s = pickSession(listen, 'listen');
    expect(s.map((x) => x.part)).toEqual([1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 4, 4]);
    expect(timeLimit(s)).toBe(3 * secondsFor(1) + 6 * secondsFor(2) + 12 * SECONDS_PER_QUESTION);
    expect(secondsFor(2)).toBeLessThan(SECONDS_PER_QUESTION);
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

describe.each(['en', 'ms', 'ja'])('the exam bank: %s', (lang) => {
  const { errors, res, bank } = build(CONTENT, lang);

  it('builds without errors', () => expect(errors).toEqual([]));

  it('has two different sessions of every part, and both short tests', () => {
    expect(res.questions).toBeGreaterThanOrEqual(120);
    for (const kind of [...READING_KINDS, ...LISTENING_KINDS]) {
      const first = pickSession(bank, kind);
      const seen = Object.fromEntries(first.map((s) => [s.id, 1]));
      const second = pickSession(bank, kind, seen);
      expect(second.length, String(kind)).toBe(first.length);
      if (typeof kind === 'number') expect(second.some((s) => !seen[s.id]), `part ${kind}`).toBe(true);
    }
  });

  it('explains every answer in the languages its learners read', () => {
    for (const x of questionsOf(bank.sets))
      for (const l of WHY_LANGS[lang]) expect((x.why as unknown as Record<string, string>)[l]?.length ?? 0, `${x.id} ${l}`).toBeGreaterThan(l === 'ja' ? 5 : 10);
  });

  it('gives every Part 1 question its own small picture, described in the three interface languages without the answer', () => {
    const photos = bank.sets.filter((s) => s.part === 1);
    expect(photos.length).toBeGreaterThanOrEqual(24);
    expect(new Set(photos.map((s) => s.picture?.file)).size).toBe(photos.length);
    for (const s of photos) {
      const x = s.questions[0];
      expect(fs.existsSync(path.resolve(CONTENT, '../public', pictureSrc(s.picture!))), s.id).toBe(true);
      for (const l of ['en', 'ms', 'ja']) expect(s.picture!.alt[l]?.length ?? 0, `${s.id} ${l}`).toBeGreaterThan(5);
      expect(s.picture!.alt[lang], s.id).not.toContain(x.options[x.answer].replace(/[.。]$/, ''));
    }
  });

  it('gives every listening set its words, and every question the right number of answers', () => {
    for (const s of bank.sets) {
      expect(!!s.script?.length, s.id).toBe(isListening(s.part) && s.part !== 1); // Part 1: a picture, and the answers are what is said
      for (const x of s.questions) expect(x.options.length, x.id).toBe(optionCount(s.part));
    }
    for (const p of EXAM_PARTS) expect(bank.sets.some((s) => s.part === p), `part ${p}`).toBe(true);
  });

  it('never names an official test or its source in the items', () => {
    expect(JSON.stringify(bank.sets)).not.toMatch(/\bETS\b|IIBC|TOEIC|JLPT|日本語能力試験|SKBMW|Dewan Bahasa/);
  });
});

describe('the Japanese exam readings', () => {
  const { bank } = build(CONTENT, 'ja');
  const han = /\p{Script=Han}/u;

  it('cover every kanji of every Japanese text, as shown', () => {
    const covered = (text: string) => {
      const spans = bank.readings?.[text] ?? [];
      return [...text].every((c, i) => !han.test(c) || spans.some(([s, e]) => i >= s && i < e));
    };
    const missing: string[] = [];
    for (const set of bank.sets) {
      const shown = set.questions.flatMap((x) => [(x.prompt ?? '').replace('___', '_______'), ...x.options, x.why.en, x.why.ms ?? '']);
      shown.push(...(set.script ?? []).flatMap((l) => [l.who ?? '', l.text]));
      const sets = set.part === 6 ? [set, ...set.questions.map((x) => singleQuestionSet(set, x.id)!)] : [set];
      for (const d of sets.flatMap((s) => s.docs ?? []))
        shown.push(d.title ?? '', ...(d.head ?? []), ...d.body.split(/\n\s*\n/).flatMap((p) => splitBlanks(p).filter((x): x is string => typeof x === 'string')));
      missing.push(...shown.filter((t) => !covered(t)));
    }
    expect(missing, 'run: npx tsx scripts/exam-furigana.ts').toEqual([]);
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

  it('rejects a picture question with no picture, a written prompt or a script', () => {
    const src = tmp();
    write(src, 1, [{ id: 'p1-x', part: 1, band: 2, picture: 'nowhere', script: [{ text: 'Look.' }], questions: [{ ...q('p1-x-q1'), prompt: 'What?', skill: 'photo-people' }] }]);
    const { errors } = build(src);
    expect(errors.some((e) => e.includes('p1-x') && e.includes('no picture'))).toBe(true);
    expect(errors.some((e) => e.includes('p1-x') && e.includes('no prompt'))).toBe(true);
    expect(errors.some((e) => e.includes('p1-x') && e.includes('no script'))).toBe(true);
  });

  it('rejects a part where one answer letter is right far too often', () => {
    const src = tmp();
    write(src, 5, Array.from({ length: 10 }, (_, i) => ({ id: `p5-${i}`, part: 5, band: 2, questions: [{ ...q(`p5-${i}-q1`, 0), prompt: 'A ___ b.' }] })));
    for (const p of [2, 3, 4, 6, 7]) write(src, p, []);
    const { errors } = build(src);
    expect(errors.some((e) => e.includes('part5') && /\(A\)|letter/i.test(e))).toBe(true);
  });

  it('rejects a short question with a written prompt, a conversation with one speaker and a talk with two', () => {
    const src = tmp();
    const three = (id: string) => [1, 2, 3].map((i) => ({ ...q(`${id}-q${i}`), prompt: 'What?', skill: 'listen-detail' }));
    write(src, 2, [{ id: 'p2-x', part: 2, band: 2, script: [{ text: 'Where is it?' }], questions: [{ ...q('p2-x-q1'), options: ['a', 'b', 'c'], prompt: 'Where?', skill: 'respond' }] }]);
    write(src, 3, [{ id: 'p3-x', part: 3, band: 2, scene: { en: 'x' }, script: ['a', 'b', 'c', 'd'].map((text) => ({ who: 'Ann', text })), questions: three('p3-x') }]);
    write(src, 4, [{ id: 'p4-x', part: 4, band: 2, scene: { en: 'x' }, script: [{ who: 'Ann', text: 'a' }, { who: 'Ben', text: 'b' }], questions: three('p4-x') }]);
    const { errors } = build(src);
    expect(errors.some((e) => e.includes('p2-x') && e.includes('no prompt'))).toBe(true);
    expect(errors.some((e) => e.includes('p3-x') && e.includes('conversation'))).toBe(true);
    expect(errors.some((e) => e.includes('p4-x') && e.includes('one person'))).toBe(true);
  });
});
