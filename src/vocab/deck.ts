// The student's vocabulary deck. Words tagged #vocab in a scene are added automatically when the scene is played;
// starter decks (a pack's cards for one band) can be added from the Vocabulary screen.

import { applySignal } from '../app/signals';
import { update } from '../store';
import { scheduler } from './scheduler';
import type { QuizMode } from './quiz';
import type { Band, PackData } from '../content/types';

export function addToDeck(word: string, packId: string, sentence?: string, now = Date.now()): void {
  update('vocab', (deck) => {
    if (deck[word]) return deck;
    return { ...deck, [word]: { word, packId, sentence, addedAt: now, srs: scheduler.initial(now) } };
  });
}

export function addStarterDeck(pack: PackData, band: Band, now = Date.now()): number {
  let added = 0;
  update('vocab', (deck) => {
    const next = { ...deck };
    for (const [word, card] of Object.entries(pack.vocab)) {
      if (card.band !== band || next[word]) continue;
      next[word] = { word, packId: pack.id, addedAt: now + added, srs: scheduler.initial(now) };
      added++;
    }
    return next;
  });
  return added;
}

/** Record one answer: schedule the card, track per-mode accuracy, and feed the level system. */
export function recordAnswer(word: string, packId: string, mode: QuizMode, correct: boolean, opts: { levelSignal?: boolean } = {}, now = Date.now()) {
  update('vocab', (deck) => {
    const entry = deck[word] ?? { word, packId, addedAt: now, srs: scheduler.initial(now) };
    return { ...deck, [word]: { ...entry, lastReviewed: now, srs: scheduler.review(entry.srs, correct ? 4 : 0, now) } };
  });
  update('vocabStats', (s) => {
    const cur = s[mode] ?? { right: 0, total: 0 };
    return { ...s, [mode]: { right: cur.right + (correct ? 1 : 0), total: cur.total + 1 } };
  });
  if (opts.levelSignal !== false) applySignal({ kind: 'vocab', value: correct ? 1 : 0 });
}
