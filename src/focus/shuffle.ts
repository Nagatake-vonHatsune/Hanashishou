// Option order for Focus items, lessons and emails. Stable while an item is on screen (options never jump on a
// re-render), but new each time the item is shown again, so a learner cannot answer from where the right option sat
// last time (Sam, 12 Dec 2026: repeat drills must not turn into a memory trick).

import { useMemo, useState } from 'preact/hooks';

/** A seeded shuffle of 0..n-1: the same seed always gives the same order. */
export function shuffledIdx(n: number, seed: string) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1;
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A salt drawn once per mounted item (a new round, a new lesson run or Again gives a new one). */
export const newSalt = () => Math.random().toString(36).slice(2, 10);

/** The option order for one item while it is on screen. */
export function useRunOrder(n: number, id: string): number[] {
  const [salt] = useState(newSalt);
  return useMemo(() => shuffledIdx(n, `${id}#${salt}`), [n, id, salt]);
}
