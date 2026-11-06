import { describe, expect, it } from 'vitest';
import { parseKatakata, planImport, validSrs, type KatakataLibrary } from '../../src/bridge/katakata';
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
    const deck = { 'ms:demam': { target: 'ms' as const, word: 'demam', packId: 'health', addedAt: 1, srs: sm2.initial(0) } };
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
});
