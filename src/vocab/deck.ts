// The student's vocabulary deck. Words tagged #vocab in a scene are added automatically when the scene is played.

import { update } from '../store';
import { scheduler } from './scheduler';

export function addToDeck(word: string, packId: string, sentence?: string, now = Date.now()): void {
  update('vocab', (deck) => {
    if (deck[word]) return deck;
    return { ...deck, [word]: { word, packId, sentence, addedAt: now, srs: scheduler.initial(now) } };
  });
}

export const dueCount = (deck: Record<string, { srs: { due: number } }>, now = Date.now()) =>
  Object.values(deck).filter((e) => e.srs.due <= now).length;
