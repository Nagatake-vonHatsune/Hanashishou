import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { availableModes, buildReview, dueToday, makeQuestion, pickMode, QUIZ_MODES, seededRng } from '../../src/vocab/quiz';
import { scheduler } from '../../src/vocab/scheduler';
import type { VocabCard } from '../../src/content/types';
import type { VocabEntry } from '../../src/store';

const ROOT = path.resolve(import.meta.dirname, '../..');
const packs = fs.readdirSync(path.join(ROOT, 'content/packs'));
const all: Record<string, VocabCard> = {};
for (const p of packs) Object.assign(all, JSON.parse(fs.readFileSync(path.join(ROOT, 'content/packs', p, 'vocab.json'), 'utf8')));

describe('vocabulary content', () => {
  it('has a starter deck of about 100 words', () => {
    expect(Object.keys(all).length).toBeGreaterThanOrEqual(90);
  });

  it('every quiz mode is available on several cards', () => {
    for (const mode of QUIZ_MODES) {
      const n = Object.values(all).filter((c) => availableModes(c).includes(mode)).length;
      expect(n, mode).toBeGreaterThanOrEqual(10);
    }
  });

  it('generates a valid question for every card in every mode it supports', () => {
    for (const [word, card] of Object.entries(all)) {
      for (const mode of availableModes(card)) {
        for (let seed = 1; seed < 6; seed++) {
          const q = makeQuestion(word, card, mode, all, seededRng(seed));
          const where = `${word}/${mode}`;
          expect(q.options.length, where).toBeGreaterThanOrEqual(3);
          expect(new Set(q.options).size, `${where}: duplicate options ${q.options}`).toBe(q.options.length);
          expect(q.answer, where).toBeGreaterThanOrEqual(0);
          expect(q.explain.length, where).toBeGreaterThan(5);
          // A synonym question never offers another of the word's synonyms as a "wrong" option.
          if (mode === 'synonym') {
            const wrong = q.options.filter((_, i) => i !== q.answer);
            for (const w of wrong) expect(card.synonyms.includes(w), `${where}: ${w}`).toBe(false);
          }
          if (mode === 'best_word') expect(q.options[q.answer]).toBe(card.gap.answer ?? word);
        }
      }
    }
  });
});

describe('review queue', () => {
  const now = 1_000_000_000_000;
  const entry = (word: string, extra: Partial<VocabEntry> = {}): VocabEntry => ({ word, packId: 'p', addedAt: now, srs: scheduler.initial(now), ...extra });
  const cards: Record<string, VocabCard> = {
    a: { ...all.entrance, band: 1 },
    b: { ...all.entrance, band: 2 },
    c: { ...all.entrance, band: 3 },
    d: { ...all.entrance, band: 4 },
    old: { ...all.entrance, band: 4 },
  };

  it('puts due cards first, then new cards near the student band', () => {
    const deck = {
      a: entry('a'),
      b: entry('b'),
      c: entry('c'),
      d: entry('d'),
      old: entry('old', { lastReviewed: now - 10, srs: { ...scheduler.initial(now), due: now - 5 } }),
    };
    const list = buildReview(deck, (e) => cards[e.word], 2, now, { newMax: 2 });
    expect(list[0]).toBe('old');
    expect(list.slice(1).sort()).toEqual(['b', 'c']); // band 2 and the band above
    expect(dueToday(deck, now, 2)).toBe(3);
  });

  it('mixed mode leans towards the weakest mode', () => {
    const stats = { synonym: { right: 10, total: 10 }, antonym: { right: 0, total: 10 } };
    let antonym = 0;
    const rng = seededRng(42);
    for (let i = 0; i < 200; i++) if (pickMode(['synonym', 'antonym'], stats, rng) === 'antonym') antonym++;
    expect(antonym).toBeGreaterThan(140);
  });
});
