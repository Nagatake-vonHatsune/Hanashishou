// Topic homes (Sam, 30 Dec 2026): pure rules, shared by the build check, the screens and the tests. A home points at the items of
// its packs; nothing is copied, so what a learner did in a pack counts in its home and the other way round.

import { FOCUS_BANDS, HOME_ALL, type FocusBand, type GrammarItem, type GrammarPack, type HomeSection, type HomeSource, type TopicHome } from './types';

/** An all-in-one Mixed run is longer than a round, so it can meet every form. */
export const ALL_SIZE = 20;

const fromSource = (src: HomeSource, pack: GrammarPack | undefined): GrammarItem[] =>
  (pack?.items ?? []).filter((i) => (!src.topics && !src.ids) || src.topics?.includes(i.topic) || src.ids?.includes(i.id));

/** A section's questions, each once, in the order of its sources. */
export function sectionItems(section: HomeSection, packs: GrammarPack[]): GrammarItem[] {
  const out = new Map<string, GrammarItem>();
  for (const src of section.from) for (const it of fromSource(src, packs.find((p) => p.id === src.pack))) out.set(it.id, it);
  return [...out.values()];
}

/** The questions of a whole home (section "all"), each once. */
export const homeItems = (home: TopicHome, packs: GrammarPack[]) => [...new Map(home.sections.flatMap((s) => sectionItems(s, packs)).map((i) => [i.id, i])).values()];

/** Which pack each question belongs to: answers are saved there. */
export const ownerOf = (packs: GrammarPack[]) => new Map(packs.flatMap((p) => p.items.map((i) => [i.id, p] as const)));

export const perBand = (items: { band: FocusBand }[]) => FOCUS_BANDS.map((b) => ({ band: b, n: items.filter((i) => i.band === b).length })).filter((x) => x.n > 0);

/** The section after this one, for going on from the end of a round (undefined after the last). */
export const nextSection = (home: TopicHome, id: string): HomeSection | undefined => (id === HOME_ALL ? undefined : home.sections[home.sections.findIndex((s) => s.id === id) + 1]);
