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

/** Which word comes next: from the front, or from the back (build the end of the sentence first). */
export function expectedNext(target: string[], placedCount: number, direction: 'front' | 'back'): string | undefined {
  if (placedCount >= target.length) return undefined;
  return direction === 'front' ? target[placedCount] : target[target.length - 1 - placedCount];
}

export const builderScore = (wordCount: number, mistakes: number) => Math.max(0, 1 - mistakes / wordCount);
