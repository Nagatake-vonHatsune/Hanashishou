// Buy time: when the conversation timer runs out, now and then offer a quick choice of things to say while
// thinking. Shows students it's fine not to answer instantly, as long as they signal they're thinking.

import type { BuyTimePhrase } from '../content/types';

export const BUY_TIME_SECONDS = 8; // how long the quick-time card stays up
export const BUY_TIME_MAX = 3; // per session
export const BUY_TIME_CHANCE = 1 / 3; // after the first one

/** The first timeout in a session always offers it; later ones sometimes, up to a maximum. */
export function shouldOffer(shown: number, rng = Math.random): boolean {
  if (shown === 0) return true;
  return shown < BUY_TIME_MAX && rng() < BUY_TIME_CHANCE;
}

/** Two good phrases and one weak one, in random order. */
export function pickBuyTime(phrases: BuyTimePhrase[], rng = Math.random): BuyTimePhrase[] {
  const take = (list: BuyTimePhrase[], n: number) => {
    const pool = [...list];
    const out: BuyTimePhrase[] = [];
    while (pool.length && out.length < n) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    return out;
  };
  const picked = [...take(phrases.filter((p) => p.good), 2), ...take(phrases.filter((p) => !p.good), 1)];
  return take(picked, picked.length);
}
