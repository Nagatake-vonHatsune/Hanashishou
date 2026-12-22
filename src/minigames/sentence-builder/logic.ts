import { tiles } from '../../i18n/text';

export interface Tile {
  id: number;
  text: string;
}

/** Deterministic shuffle so tiles don't jump around on re-render. */
export function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A per-showing salt for the tile shuffle (so a game shown again does not lay its tiles out the same way). */
export const tileSalt = () => Math.floor(Math.random() * 100000);

export function makeTiles(target: string, distractors: string[] = [], seed = target.length * 7919): Tile[] {
  const all = [...tiles(target), ...distractors].map((text, id) => ({ id, text }));
  return shuffle(all, seed);
}

/** Which word comes next: sentences are built from the front (Sam, 22 Dec 2026). */
export function expectedNext(target: string[], placedCount: number): string | undefined {
  return placedCount >= target.length ? undefined : target[placedCount];
}

export const builderScore = (wordCount: number, mistakes: number) => Math.max(0, 1 - mistakes / wordCount);
