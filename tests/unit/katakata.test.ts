import { describe, expect, it } from 'vitest';
import { fileTargets, parseKatakata, planDeck, planImport, validSrs, type KatakataLibrary } from '../../src/bridge/katakata';
import { buildReview, dueToday } from '../../src/vocab/quiz';
import type { VocabCard } from '../../src/content/types';
import { sm2 } from '../../src/vocab/scheduler/sm2';

const lib = (words: KatakataLibrary['words'], extra: Partial<KatakataLibrary> = {}): KatakataLibrary => ({
  app: 'katakata',
  kind: 'katakata-word-library',
  version: 1,
  student: 'Aiko',
  exportedAt: '2026-11-06T00:00:00.000Z',
  uiLang: 'ja',
  suggestedBand: 1,
  words,
  ...extra,
});
const srs = (reps: number, interval: number) => ({ ease: 2.5, interval, reps, due: 1_000, lapses: 0 });

describe('Kata-Kata word file', () => {
  it('parses a Kata-Kata file and rejects others', () => {
    expect(parseKatakata(JSON.stringify(lib([]))).student).toBe('Aiko');
    expect(() => parseKatakata('nope')).toThrow('not-json');
    expect(() => parseKatakata(JSON.stringify({ app: 'hanashishou' }))).toThrow('not-katakata');
    expect(() => parseKatakata(JSON.stringify(lib([], { version: 2 })))).toThrow('too-new');
  });

  it('keeps a sane SM-2 state and drops a broken one', () => {
    expect(validSrs(srs(2, 6))).toEqual(srs(2, 6));
    expect(validSrs({ ease: 'x' })).toBeNull();
    expect(validSrs({ ...srs(1, 1), ease: 0.5 })).toBeNull();
  });

  it('adds matched words with their schedule, skips words already in the deck, counts the rest', () => {
    const owner = { 'pejabat pos': 'daily-life', tunggu: 'daily-life', demam: 'health' };
    const deck = { 'ms:demam': { target: 'ms' as const, word: 'demam', packId: 'health', addedAt: 1, lastReviewed: 2, srs: sm2.initial(0) } };
    const plan = planImport(
      lib([
        { word: 'Pejabat pos', srs: srs(3, 15) }, // case differs
        { word: 'tunggu', srs: { bad: true } as never },
        { word: 'demam', srs: srs(1, 1) },
        { word: 'Selamat pagi', srs: srs(2, 6) },
      ], { suggestedBand: 2 }),
      owner,
      deck,
      5_000,
    );
    expect(plan.add.map((e) => [e.word, e.packId, e.srs.interval])).toEqual([
      ['pejabat pos', 'daily-life', 15],
      ['tunggu', 'daily-life', 0],
    ]);
    expect(plan.add.every((e) => e.target === 'ms')).toBe(true);
    expect(plan.already).toEqual(['demam']);
    expect(plan.other).toBe(1);
    expect(plan.band).toBe(2);
  });

  it('knows which languages a file has words for, old files included', () => {
    const w = [{ word: 'x', srs: srs(1, 1) }];
    expect(fileTargets(lib(w))).toEqual(['ms']);
    expect(fileTargets(lib([], { courses: { ja: w, en: w } }))).toEqual(['en', 'ja']);
    expect(fileTargets(lib(w, { courses: { en: [], ja: 'no' as never } }))).toEqual(['ms']);
    expect(fileTargets(lib([]))).toEqual([]);
  });

  it('puts English and Japanese words in their own decks, each side of «a / b» on its own', () => {
    const owner = { 'follow up': 'office', invoice: 'office', 発車: 'daily-life' };
    const plan = planDeck('en', [{ word: 'Invoice / bill', srs: srs(3, 15) }, { word: 'follow up (on)', srs: srs(1, 1) }, { word: 'toString', srs: srs(1, 1) }, null as never], owner, {}, 5_000);
    expect(plan.add.map((e) => [e.target, e.word, e.srs.interval])).toEqual([['en', 'invoice', 15], ['en', 'follow up', 1]]);
    expect(plan.other).toBe(2);
    expect(planDeck('ja', [{ word: '発車', srs: srs(2, 6) }], owner, {}, 5_000).add.map((e) => e.word)).toEqual(['発車']);
    // the English deck's keys have no prefix, the others' do
    expect(planDeck('en', [{ word: 'invoice', srs: srs(1, 1) }], owner, { invoice: { word: 'invoice', packId: 'office', addedAt: 1, lastReviewed: 9, srs: srs(1, 1) } }).already).toEqual(['invoice']);
  });

  it('brought in again, a word not yet reviewed here takes its newer schedule; one reviewed here keeps its own', () => {
    const owner = { tunggu: 'daily-life', demam: 'health' };
    const had = (word: string, x = {}) => ({ target: 'ms' as const, word, packId: owner[word as 'demam'], addedAt: 1, srs: srs(1, 1), ...x });
    const plan = planDeck('ms', [{ word: 'tunggu', srs: srs(4, 30) }, { word: 'demam', srs: srs(4, 30) }], owner, { 'ms:tunggu': had('tunggu'), 'ms:demam': had('demam', { lastReviewed: 500 }) });
    expect(plan.newer.map((e) => [e.word, e.srs.interval, e.addedAt])).toEqual([['tunggu', 30, 1]]);
    expect(plan.already).toEqual(['demam']);
    expect(plan.add).toEqual([]);
  });

  it('a word that comes with a schedule waits for its review date instead of counting as new', () => {
    const now = 1_000_000;
    const e = (word: string, s: object) => ({ target: 'ms' as const, word, packId: 'p', addedAt: 1, srs: { ...srs(3, 15), ...s } });
    const deck = { a: e('a', { due: now - 1 }), b: e('b', { due: now + 9 }), c: e('c', { reps: 0, interval: 0, due: now }) };
    expect(buildReview(deck, () => ({ band: 1 }) as VocabCard, 1, now)).toEqual(['a', 'c']);
    expect(dueToday(deck, now)).toBe(2);
  });
});
