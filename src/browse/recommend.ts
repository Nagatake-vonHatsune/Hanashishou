// "Start here": a few episodes picked for the student's level and progress, so nobody faces the whole list.
// Pure, so it can be unit-tested.

import type { Band, ContentIndex, EpisodeLevel, EpisodeMeta, PackMeta } from '../content/types';

/** Which episode levels suit each band, best first. */
export const LEVELS_FOR_BAND: Record<Band, EpisodeLevel[]> = {
  1: ['starter'],
  2: ['starter', 'core'],
  3: ['core', 'stretch'],
  4: ['stretch', 'core'],
};

export interface Pick {
  pack: PackMeta;
  ep: EpisodeMeta;
  reason: 'started' | 'level' | 'replay';
}

export function recommend(
  index: ContentIndex,
  band: Band,
  done: (pack: PackMeta, ep: EpisodeMeta) => number,
  opts: { lastPackId?: string; skipPacks?: string[]; count?: number } = {},
): Pick[] {
  const want = LEVELS_FOR_BAND[band];
  const all = index.packs
    .filter((p) => !(opts.skipPacks ?? []).includes(p.id))
    .flatMap((pack) => pack.chapters.flatMap((c) => c.episodes.map((ep, order) => ({ pack, ep, order, d: done(pack, ep) }))));
  const open = all.filter((x) => x.d < x.ep.scenes.length);
  const started = open.filter((x) => x.d > 0).map((x) => ({ ...x, reason: 'started' as const }));
  const fresh = open
    .filter((x) => x.d === 0 && want.includes(x.ep.level ?? 'core'))
    .map((x) => ({ ...x, reason: 'level' as const }))
    // best-fitting level first, then the setting the student last played, then a spread across settings
    .sort((a, b) => want.indexOf(a.ep.level ?? 'core') - want.indexOf(b.ep.level ?? 'core') || Number(b.pack.id === opts.lastPackId) - Number(a.pack.id === opts.lastPackId) || a.order - b.order);
  const out: Pick[] = [];
  const seenPacks = new Set<string>();
  for (const x of started) if (out.length < (opts.count ?? 3)) out.push({ pack: x.pack, ep: x.ep, reason: x.reason });
  // one per setting on the first pass, so the picks show the variety; fill from the rest after
  for (const pass of [0, 1]) {
    for (const x of fresh) {
      if (out.length >= (opts.count ?? 3)) break;
      if (out.some((o) => o.ep.id === x.ep.id)) continue;
      if (pass === 0 && seenPacks.has(x.pack.id) && x.pack.id !== opts.lastPackId) continue;
      seenPacks.add(x.pack.id);
      out.push({ pack: x.pack, ep: x.ep, reason: x.reason });
    }
  }
  const n = opts.count ?? 3;
  const order = ['starter', 'core', 'stretch'];
  const dist = (lv?: string) => Math.min(...want.map((w) => Math.abs(order.indexOf(w) - order.indexOf(lv ?? 'core'))));
  const taken = (id: string) => out.some((o) => o.ep.id === id);
  // nothing new at this level: the nearest other level, then (everything finished) a replay at the right level
  for (const x of [...open].sort((a, b) => dist(a.ep.level) - dist(b.ep.level))) if (out.length < n && !taken(x.ep.id)) out.push({ pack: x.pack, ep: x.ep, reason: 'level' });
  for (const x of [...all].sort((a, b) => dist(a.ep.level) - dist(b.ep.level))) if (out.length < n && !taken(x.ep.id)) out.push({ pack: x.pack, ep: x.ep, reason: 'replay' });
  return out;
}
