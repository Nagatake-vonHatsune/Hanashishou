// Browse filters: free-text search, play status, setting and skill (pattern type). Pure, so it can be unit-tested;
// the screen passes in how to read titles so search works in English and the interface language.

import type { ContentIndex, EpisodeLevel, EpisodeMeta, PackMeta } from '../content/types';

export type Status = 'all' | 'new' | 'started' | 'done';
export const STATUSES: Status[] = ['all', 'new', 'started', 'done'];

export interface BrowseFilter {
  query: string;
  status: Status;
  packId: string; // 'all' or a pack id
  pattern: string; // 'all' or a pattern type
  level: 'all' | EpisodeLevel;
}

export const emptyFilter = (): BrowseFilter => ({ query: '', status: 'all', packId: 'all', pattern: 'all', level: 'all' });
export const isFiltering = (f: BrowseFilter) => f.query.trim() !== '' || f.status !== 'all' || f.packId !== 'all' || f.pattern !== 'all' || f.level !== 'all';

/** Lower-case, strip accents and collapse spaces, so "Café" finds "cafe". */
export const normalise = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export interface FilterDeps {
  /** Texts to search for an episode (titles, blurbs, scene titles), in any languages. */
  texts: (pack: PackMeta, ep: EpisodeMeta) => string[];
  /** How many of the episode's scenes are finished. */
  done: (pack: PackMeta, ep: EpisodeMeta) => number;
}

export function episodeStatus(done: number, total: number): Exclude<Status, 'all'> {
  return done === 0 ? 'new' : done >= total ? 'done' : 'started';
}

export function matches(f: BrowseFilter, pack: PackMeta, ep: EpisodeMeta, deps: FilterDeps): boolean {
  if (f.packId !== 'all' && pack.id !== f.packId) return false;
  if (f.pattern !== 'all' && !ep.scenes.some((s) => s.pattern === f.pattern)) return false;
  if (f.level !== 'all' && (ep.level ?? 'core') !== f.level) return false;
  if (f.status !== 'all' && episodeStatus(deps.done(pack, ep), ep.scenes.length) !== f.status) return false;
  const words = normalise(f.query).split(' ').filter(Boolean);
  if (!words.length) return true;
  const hay = normalise([ep.emoji ?? '', ...deps.texts(pack, ep)].join(' '));
  return words.every((w) => hay.includes(w));
}

/** The index with only matching episodes; empty chapters and packs are dropped. */
export function filterIndex(index: ContentIndex, f: BrowseFilter, deps: FilterDeps): PackMeta[] {
  return index.packs
    .map((pack) => ({
      ...pack,
      chapters: pack.chapters
        .map((ch) => ({ ...ch, episodes: ch.episodes.filter((ep) => matches(f, pack, ep, deps)) }))
        .filter((ch) => ch.episodes.length),
    }))
    .filter((p) => p.chapters.length);
}

/** Pattern types used anywhere in the index, for the skill filter. */
export const patternsIn = (index: ContentIndex) =>
  [...new Set(index.packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.flatMap((e) => e.scenes.map((s) => s.pattern)))))].filter(Boolean).sort() as string[];

export const countEpisodes = (packs: PackMeta[]) => packs.reduce((n, p) => n + p.chapters.reduce((m, c) => m + c.episodes.length, 0), 0);
