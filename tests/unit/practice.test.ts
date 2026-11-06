import { describe, expect, it } from 'vitest';
import { practiceWords, type QuizItem } from '../../src/vocab/VocabQuiz';
import type { VocabCard } from '../../src/content/types';

const card = {} as VocabCard;
const all: Record<string, VocabCard> = { pick: card, collect: card, fetch: card, carry: card, hold: card, take: card };
const item: QuizItem = { word: 'pick', packId: 'daily-life', card };

describe('branch practice', () => {
  it('practises the asked word first, then the option words that have cards', () => {
    const out = practiceWords(item, ['collect', 'a sentence that is not a word', 'fetch', 'pick'], all);
    expect(out.map((x) => x.word)).toEqual(['pick', 'collect', 'fetch']);
  });
  it('always gives three to five questions', () => {
    expect(practiceWords(item, ['nothing here'], all)).toHaveLength(3);
    expect(practiceWords(item, Object.keys(all), all)).toHaveLength(5);
  });
});
