import { describe, expect, it } from 'vitest';
import { quizPool, tilePool } from '../../src/screens/Games';
import type { PackData, VocabCard } from '../../src/content/types';

const card = (band: 1 | 2 | 3 | 4, extra: Partial<VocabCard> = {}): VocabCard => ({
  band, pos: 'noun', synonyms: ['x'], antonyms: [], collocations: [], examples: { 1: 'a', 2: 'b' }, gap: { sentence: '___', distractors: ['p', 'q'] }, ...extra,
});
const pack = {
  id: 'p', target: 'en', characters: {}, stories: {}, ladders: {},
  minigames: { sb: { type: 'sentence_builder', direction: 'front', target: 'A b c', distractors: [] }, pf: { type: 'phrase_fit', chunks: [], distractors: [] } },
  vocab: { easy: card(1), mid: card(2), hard: card(4, { antonyms: ['y'] }) },
} as unknown as PackData;

describe('game room', () => {
  it('draws quiz words near the student level, or from all levels', () => {
    expect(quizPool([pack], 'best_word', 2, false).map((i) => i.word).sort()).toEqual(['easy', 'mid']);
    expect(quizPool([pack], 'best_word', 2, true)).toHaveLength(3);
  });
  it('only offers words that support the mode', () => {
    expect(quizPool([pack], 'antonym', 4, true).map((i) => i.word)).toEqual(['hard']);
  });
  it('collects minigames of one type from every pack', () => {
    expect(tilePool([pack], 'sentence_builder').map((g) => g.id)).toEqual(['sb']);
    expect(tilePool([pack], 'phrase_fit').map((g) => g.id)).toEqual(['pf']);
  });
});
