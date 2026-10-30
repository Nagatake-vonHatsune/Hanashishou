// The student's vocabulary decks, one per learnt language. Words tagged #vocab in a scene are added automatically
// when the scene is played; starter decks (a pack's cards for one band) can be added from the Vocabulary screen.

import { applySignal } from '../app/signals';
import { currentTarget, deckKey, entryTarget, update, type VocabEntry } from '../store';
import { scheduler } from './scheduler';
import type { QuizMode } from './quiz';
import type { Band, PackData, TargetLang } from '../content/types';

/** The deck for one learnt language, keyed by word. */
export function deckFor(all: Record<string, VocabEntry>, target: TargetLang = currentTarget()): Record<string, VocabEntry> {
  return Object.fromEntries(Object.values(all).filter((e) => entryTarget(e) === target).map((e) => [e.word, e]));
}

export function addToDeck(word: string, packId: string, sentence?: string, now = Date.now()): void {
  const target = currentTarget();
  const key = deckKey(word, target);
  update('vocab', (deck) => {
    if (deck[key]) return deck;
    return { ...deck, [key]: { target, word, packId, sentence, addedAt: now, srs: scheduler.initial(now) } };
  });
}

export function addStarterDeck(pack: PackData, band: Band, now = Date.now()): number {
  const target = currentTarget();
  let added = 0;
  update('vocab', (deck) => {
    const next = { ...deck };
    for (const [word, card] of Object.entries(pack.vocab)) {
      const key = deckKey(word, target);
      if (card.band !== band || next[key]) continue;
      next[key] = { target, word, packId: pack.id, addedAt: now + added, srs: scheduler.initial(now) };
      added++;
    }
    return next;
  });
  return added;
}

/** Record one answer: schedule the card, track per-mode accuracy, and feed the level system. */
export function recordAnswer(word: string, packId: string, mode: QuizMode, correct: boolean, opts: { levelSignal?: boolean } = {}, now = Date.now()) {
  const target = currentTarget();
  const key = deckKey(word, target);
  update('vocab', (deck) => {
    const entry = deck[key] ?? { target, word, packId, addedAt: now, srs: scheduler.initial(now) };
    return { ...deck, [key]: { ...entry, lastReviewed: now, srs: scheduler.review(entry.srs, correct ? 4 : 0, now) } };
  });
  update('vocabStats', (s) => {
    const cur = s[mode] ?? { right: 0, total: 0 };
    return { ...s, [mode]: { right: cur.right + (correct ? 1 : 0), total: cur.total + 1 } };
  });
  if (opts.levelSignal !== false) applySignal({ kind: 'vocab', value: correct ? 1 : 0 });
}
