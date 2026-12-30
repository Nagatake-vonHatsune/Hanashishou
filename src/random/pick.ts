// Random picker (SPEC 4.3): an unplayed scene if there is one, otherwise the least recently played.

import type { Band, ContentIndex } from '../content/types';
import type { SceneProgress } from '../store';
import { sceneKey } from '../store';

export type LengthFilter = 'any' | 'short' | 'long';

export interface RandomFilters {
  packId: string | 'any';
  length: LengthFilter;
  band: Band | 'any';
}

export interface SceneCandidate {
  packId: string;
  episodeId: string;
  sceneId: string;
  minutes: number;
  emoji?: string;
}

export const SHORT_MAX_MINUTES = 3;

/** The tutorial pack is reached from Home, not from the random picker or suggestions. */
export const TUTORIAL_PACK = 'tutorial';

export function candidates(index: ContentIndex, f: RandomFilters): SceneCandidate[] {
  const out: SceneCandidate[] = [];
  for (const p of index.packs) {
    if (f.packId !== 'any' && p.id !== f.packId) continue;
    if (f.packId === 'any' && p.id === TUTORIAL_PACK) continue;
    for (const ep of p.chapters.flatMap((c) => c.episodes)) {
      for (const s of ep.scenes) {
        if (f.length === 'short' && s.minutes > SHORT_MAX_MINUTES) continue;
        if (f.length === 'long' && s.minutes <= SHORT_MAX_MINUTES) continue;
        if (f.band !== 'any' && !s.bands.includes(f.band)) continue;
        out.push({ packId: p.id, episodeId: ep.id, sceneId: s.id, minutes: s.minutes, emoji: s.emoji });
      }
    }
  }
  return out;
}

export function pickScene(list: SceneCandidate[], progress: Record<string, SceneProgress>, rng = Math.random, exclude?: string): SceneCandidate | null {
  const pool = list.length > 1 && exclude ? list.filter((c) => c.sceneId !== exclude) : list;
  if (!pool.length) return null;
  const last = (c: SceneCandidate) => progress[sceneKey(c.packId, c.episodeId, c.sceneId)]?.lastPlayedAt ?? 0;
  const unplayed = pool.filter((c) => last(c) === 0);
  if (unplayed.length) return unplayed[Math.floor(rng() * unplayed.length)];
  const oldest = Math.min(...pool.map(last));
  const tied = pool.filter((c) => last(c) === oldest);
  return tied[Math.floor(rng() * tied.length)];
}

/** Something to try for fun: a short scene (three minutes at most) at the learner's level; any level where that level has none. */
export function funScene(index: ContentIndex, band: Band, progress: Record<string, SceneProgress>, rng = Math.random, exclude?: string): SceneCandidate | null {
  const near = candidates(index, { packId: 'any', length: 'short', band });
  return pickScene(near.length ? near : candidates(index, { packId: 'any', length: 'short', band: 'any' }), progress, rng, exclude);
}
