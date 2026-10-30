// SM-2 spaced repetition (P. A. Wozniak, 1987; the algorithm behind early SuperMemo and Anki).
// Free to use, runs entirely on the device. See README.md in this folder for why it was chosen and how to swap it.

import type { Scheduler, SrsState, Grade } from './types';

const DAY = 24 * 60 * 60 * 1000;

export const sm2: Scheduler = {
  id: 'sm2',
  initial(now) {
    return { ease: 2.5, interval: 0, reps: 0, due: now, lapses: 0 };
  },
  review(state: SrsState, grade: Grade, now: number): SrsState {
    // grade: 0 = wrong, 3 = hard, 4 = good, 5 = easy
    let { ease, interval, reps, lapses } = state;
    if (grade < 3) {
      reps = 0;
      interval = 0; // relearn: comes back in the same session / soon
      lapses += 1;
    } else {
      reps += 1;
      interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(interval * ease);
    }
    ease = Math.max(1.3, ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
    const due = interval === 0 ? now + 10 * 60 * 1000 : now + interval * DAY;
    return { ease, interval, reps, due, lapses };
  },
};
