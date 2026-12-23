// Mixed test (SPEC 8.3, "Mixed test"): building a timed set across concepts, scoring it by concept, and what it saves.

import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { buildMixedTest, maxDocs, MIXED_SIZES, mixedConcepts, mixedKind, mixedPool, parseMixedKind, pendingConcepts, readsText, scoreMixed, shuffleQuestion, type MixedSource } from '../../src/exam/mixed';
import { saveMixedTest } from '../../src/exam/record';
import { getProfile, update, type ExamRun } from '../../src/store';
import type { ExamBank, ExamSet } from '../../src/exam/types';
import type { GrammarPack } from '../../src/focus/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, p), 'utf8'));
const packs: GrammarPack[] = fs
  .readdirSync(path.join(CONTENT, 'focus'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => json(`focus/${f}`))
  .filter((p) => !Array.isArray(p) && p.kind === 'grammar');
const bank: ExamBank = { sets: [5, 6, 7].flatMap((n) => json(`exam/en/part${n}.json`).sets as ExamSet[]) };
const ui = (lang: string) => json(`lang/${lang}/ui.json`) as Record<string, string>;

/** A seeded random number generator, so each test is repeatable. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pool = mixedPool(packs, bank);
const concepts = mixedConcepts(pool);
const countBy = <T,>(list: T[], key: (t: T) => string) => list.reduce((m, x) => m.set(key(x), (m.get(key(x)) ?? 0) + 1), new Map<string, number>());

describe('the mixed test pool', () => {
  it('takes choose and fix items from the English grammar packs (not the sounds pack) and every exam question', () => {
    const focus = pool.filter((s) => s.src === 'focus');
    expect(focus.length).toBeGreaterThan(200);
    expect(focus.every((s) => s.src === 'focus' && (s.item.type === 'choose' || s.item.type === 'fix'))).toBe(true);
    expect(focus.some((s) => s.src === 'focus' && s.packId === 'sounds')).toBe(false);
    const examQs = bank.sets.reduce((n, s) => n + s.questions.length, 0);
    expect(pool.filter((s) => s.src === 'exam').length).toBe(examQs);
    expect(new Set(pool.map((s) => s.id)).size).toBe(pool.length);
  });

  it('covers at least 40 concepts, each with a name in English, Japanese and Malay', () => {
    expect(concepts.length).toBeGreaterThanOrEqual(40);
    const langs = ['en', 'ja', 'ms'].map(ui);
    for (const c of concepts) {
      if (c.startsWith('exam:')) for (const u of langs) expect(u[`exam.skill.${c.slice(5)}`], c).toBeTruthy();
      else {
        const [packId, topic] = c.split(':');
        const name = packs.find((p) => p.id === packId)?.topics[topic];
        expect(name?.en, c).toBeTruthy();
        expect(name?.ja, c).toBeTruthy();
        expect(name?.ms, c).toBeTruthy();
      }
    }
  });

  it('keeps a Part 6 question with its text, the other blanks filled in', () => {
    const p6 = pool.find((s) => s.src === 'exam' && s.set.part === 6)!;
    expect(p6.src === 'exam' && p6.set.questions.length).toBe(1);
    expect(p6.src === 'exam' && p6.set.docs?.[0].body).toContain('{{1}}');
    expect(p6.src === 'exam' && p6.set.docs?.[0].body).not.toMatch(/\{\{[2-4]\}\}/);
  });

  it('parses its route kinds', () => {
    expect(parseMixedKind(mixedKind(20))).toBe(20);
    expect(parseMixedKind('mixed-40')).toBe(40);
    expect(parseMixedKind('mixed-30')).toBeUndefined();
    expect(parseMixedKind('mini')).toBeUndefined();
    expect(MIXED_SIZES[20]).toEqual({ questions: 20, seconds: 720 });
    expect(MIXED_SIZES[40]).toEqual({ questions: 40, seconds: 1500 });
  });
});

describe.each(['ms', 'ja'])('the mixed test pool: %s', (lang) => {
  const dir = path.join(CONTENT, 'focus', 'targets', lang);
  const own: GrammarPack[] = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => json(`focus/targets/${lang}/${f}`)).filter((p) => !Array.isArray(p) && p.kind === 'grammar');
  const ownBank: ExamBank = { sets: [2, 3, 5, 6, 7].flatMap((n) => json(`exam/${lang}/part${n}.json`).sets as ExamSet[]) };
  const ownPool = mixedPool(own, ownBank, lang);

  it('mixes its own grammar packs with its own reading questions, and leaves listening out', () => {
    expect(ownPool.some((s) => s.src === 'focus')).toBe(true);
    const exam = ownPool.filter((s) => s.src === 'exam');
    expect(exam.length).toBe(ownBank.sets.filter((s) => s.part >= 5).reduce((n, s) => n + s.questions.length, 0));
    expect(exam.every((s) => s.concept.startsWith(`exam:${lang}:`))).toBe(true);
  });

  it('fills both sizes, and every exam idea has a name', () => {
    for (const size of [20, 40] as const) expect(buildMixedTest(ownPool, size, { rng: seeded(2) }).length).toBe(size);
    for (const c of mixedConcepts(ownPool).filter((x) => x.startsWith('exam:'))) for (const u of ['en', 'ja', 'ms'].map(ui)) expect(u[`exam.skill.${c.split(':').pop()}`], c).toBeTruthy();
  });
});

describe('building a test', () => {
  it('fills both sizes with one question per concept, never the same question twice', () => {
    for (const size of [20, 40] as const)
      for (let seed = 1; seed <= 20; seed++) {
        const test = buildMixedTest(pool, size, { rng: seeded(seed) });
        expect(test.length).toBe(size);
        expect(new Set(test.map((q) => q.id)).size).toBe(size);
        expect(new Set(test.map((q) => q.concept)).size).toBe(size); // fewer questions than concepts: all different
      }
  });

  it('takes concepts in turns: no concept twice before every concept has had one (round-robin)', () => {
    const size = concepts.length + 15;
    const test = buildMixedTest(pool, size, { rng: seeded(7) });
    const counts = [...countBy(test, (q) => q.concept).values()];
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
    expect(new Set(test.map((q) => q.id)).size).toBe(test.length);
  });

  it('puts concepts with a pending Redo mistake first', () => {
    const pending = ['tenses:future', 'exam:inference', 'articles:a_an', 'not-a-concept'];
    for (let seed = 1; seed <= 10; seed++) {
      const test = buildMixedTest(pool, 20, { pending, rng: seeded(seed) });
      for (const c of pending.slice(0, 3)) expect(test.some((q) => q.concept === c), c).toBe(true);
    }
  });

  it('avoids the questions of the last test where it can', () => {
    const first = buildMixedTest(pool, 40, { rng: seeded(3) });
    const second = buildMixedTest(pool, 40, { rng: seeded(4), last: first.map((q) => q.id) });
    const overlap = second.filter((q) => first.some((f) => f.id === q.id));
    expect(overlap).toEqual([]);
  });

  it('still asks a concept whose only questions were in the last test', () => {
    const tiny: MixedSource[] = pool.filter((s) => s.concept === 'tenses:future').slice(0, 1);
    const test = buildMixedTest(tiny, 1, { last: [tiny[0].id] });
    expect(test.map((q) => q.id)).toEqual([tiny[0].id]);
  });

  it('keeps texts (Part 6 and 7) to a fifth of the test, after the sentences', () => {
    for (const size of [20, 40] as const)
      for (let seed = 1; seed <= 20; seed++) {
        const test = buildMixedTest(pool, size, { rng: seeded(seed), pending: ['exam:inference', 'exam:main-idea', 'exam:insert', 'exam:detail', 'exam:purpose', 'exam:synonym'] });
        const docs = test.filter((q) => readsText(q.source));
        expect(docs.length).toBeLessThanOrEqual(maxDocs(size));
        const firstDoc = test.findIndex((q) => readsText(q.source));
        if (firstDoc >= 0) expect(test.slice(firstDoc).every((q) => readsText(q.source))).toBe(true);
      }
  });

  it('shuffles every question\'s options, with the answer following the right option', () => {
    const test = buildMixedTest(pool, 40, { rng: seeded(11) });
    for (const q of test) {
      const s = q.source;
      const right = s.src === 'focus' ? s.item.options[0].text : s.q.options[s.q.answer];
      const authored = s.src === 'focus' ? s.item.options.map((o) => o.text) : s.q.options;
      expect(q.options[q.answer]).toBe(right);
      expect([...q.options].sort()).toEqual([...authored].sort());
      if (q.set) expect(q.set.questions[0].options[q.set.questions[0].answer]).toBe(right);
    }
    // Over many showings the right option lands in more than one place.
    const one = pool.find((s) => s.src === 'focus')!;
    const places = new Set(Array.from({ length: 30 }, (_, i) => shuffleQuestion(one, seeded(i + 1)).answer));
    expect(places.size).toBeGreaterThan(1);
  });

  it('lists the pending concepts once each, oldest first', () => {
    const records = [{ c: 'a:x' }, { c: undefined }, { c: 'b:y' }, { c: 'a:x' }];
    expect(pendingConcepts(records, (r) => r.c)).toEqual(['a:x', 'b:y']);
  });
});

describe('scoring a test', () => {
  const test = buildMixedTest(pool, 20, { rng: seeded(5) });

  it('counts blanks (time ran out) as not right', () => {
    const answers: Record<string, number> = {};
    test.slice(0, 5).forEach((q) => (answers[q.id] = q.answer)); // five right
    test.slice(5, 8).forEach((q) => (answers[q.id] = (q.answer + 1) % q.options.length)); // three wrong; the rest blank
    const s = scoreMixed(test, answers);
    expect([s.right, s.total, s.unanswered]).toEqual([5, 20, 12]);
    expect(s.byConcept.reduce((n, c) => n + c.total, 0)).toBe(20);
  });

  it('lists concepts weakest first', () => {
    const q = (id: string, concept: string) => ({ ...shuffleQuestion(pool[0], seeded(1)), id, concept, answer: 0 });
    const qs = [q('1', 'a:x'), q('2', 'a:x'), q('3', 'b:y'), q('4', 'c:z'), q('5', 'c:z')];
    const s = scoreMixed(qs, { 1: 0, 2: 1, 3: 0, 4: 1, 5: 1 });
    expect(s.byConcept.map((c) => `${c.concept} ${c.right}/${c.total}`)).toEqual(['c:z 0/2', 'a:x 1/2', 'b:y 1/1']);
  });
});

describe('saving a test', () => {
  const test = buildMixedTest(pool, 20, { rng: seeded(9) });
  const run = (right: number): ExamRun => ({ at: Date.now(), kind: 'mixed', size: 20, mode: 'timed', right, total: 20, seconds: 600, byPart: {} });
  beforeEach(() => {
    update('exam', () => ({ runs: [], seen: {} }));
    update('mistakes', () => []);
  });

  it('sends misses to Redo my mistakes by concept, skips blanks, and keeps the run and its questions', () => {
    const focusQ = test.find((q) => q.source.src === 'focus')!;
    const examQ = test.find((q) => q.source.src === 'exam')!;
    const blank = test.find((q) => q !== focusQ && q !== examQ)!;
    const answers = { [focusQ.id]: (focusQ.answer + 1) % focusQ.options.length, [examQ.id]: (examQ.answer + 1) % examQ.options.length };
    saveMixedTest(test, answers, run(0), { record: true });
    const mistakes = getProfile().mistakes;
    expect(mistakes.map((m) => m.concept).sort()).toEqual([focusQ.concept, examQ.concept].sort());
    expect(mistakes.find((m) => m.concept === focusQ.concept)?.kind).toBe('focus');
    expect(mistakes.find((m) => m.concept === examQ.concept)?.kind).toBe('exam');
    expect(mistakes.some((m) => m.concept === blank.concept)).toBe(false);
    expect(getProfile().exam.runs[0].kind).toBe('mixed');
    expect(getProfile().exam.lastMixed).toEqual(test.map((q) => q.id));
  });

  it('records nothing for a class run', () => {
    const answers = Object.fromEntries(test.map((q) => [q.id, (q.answer + 1) % q.options.length]));
    saveMixedTest(test, answers, run(0), { record: false });
    expect(getProfile().mistakes).toEqual([]);
    expect(getProfile().exam.runs).toEqual([]);
    expect(getProfile().exam.lastMixed).toBeUndefined();
  });
});
