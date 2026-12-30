// Topic homes (Sam, 30 Dec 2026): content/focus/homes/<id>.json -> public/content/focus/homes/<id>.json, and an entry in the index. Checks that
// every section points at real questions, enough of them, and that no question of the home's packs is left out. Called from focus-content.ts.

import fs from 'node:fs';
import path from 'node:path';
import { homeItems, sectionItems } from '../src/focus/home';
import { FOCUS_BANDS, HOME_ALL, HOME_PARTS, type FocusPack, type GrammarPack, type Text3, type TopicHome, type TopicHomeMeta } from '../src/focus/types';

/** A section with fewer questions would show the same ones again in its second round. */
export const MIN_SECTION_ITEMS = 6;

interface Ctx {
  dir: string; // the learnt language's packs
  outDir: string;
  text: (where: string, t: Text3 | undefined, what: string) => void;
  strip: (v: unknown) => unknown;
  err: (where: string, msg: string) => void;
}

export function buildHomes({ dir, outDir, text, strip, err }: Ctx): TopicHomeMeta[] {
  const src = path.join(dir, 'homes');
  if (!fs.existsSync(src)) return [];
  const metas: TopicHomeMeta[] = [];
  const taken = new Map<string, string>(); // pack -> the home that lists it
  for (const file of fs.readdirSync(src).filter((f) => f.endsWith('.json')).sort()) {
    const where = `focus/homes/${file}`;
    const home = JSON.parse(fs.readFileSync(path.join(src, file), 'utf8')) as TopicHome;
    if (`${home.id}.json` !== file) err(where, `id "${home.id}" does not match the file name`);
    if (!home.packs.includes(home.id)) err(where, `the id must be one of its packs (the all-in-one run counts as "${home.id}")`);
    text(where, home.title, 'title');
    text(where, home.summary, 'summary');
    const packs: GrammarPack[] = [];
    for (const id of home.packs) {
      if (taken.has(id)) err(where, `pack "${id}" is already in the home "${taken.get(id)}"`);
      taken.set(id, home.id);
      const f = path.join(dir, `${id}.json`);
      const pack = fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, 'utf8')) as FocusPack) : undefined;
      if (pack?.kind !== 'grammar') err(where, `"${id}" is not a grammar pack`);
      else packs.push(pack);
    }
    const all = packs.flatMap((p) => p.items.map((i) => i.id));
    if (new Set(all).size !== all.length) err(where, 'two of its packs use the same question id');
    const ids = new Set<string>();
    for (const s of home.sections) {
      const w = `${where} ${s.id}`;
      if (!/^[a-z0-9-]+$/.test(s.id) || s.id === HOME_ALL || ids.has(s.id)) err(w, 'needs its own id (small letters, digits and "-"; not "all")');
      ids.add(s.id);
      if (!(HOME_PARTS as readonly string[]).includes(s.part)) err(w, `unknown part "${s.part}"`);
      text(w, s.title, 'title');
      text(w, s.use, 'use');
      if (s.slip) text(w, s.slip, 'slip');
      if (!s.examples?.length) err(w, 'needs an example');
      for (const f of s.from) {
        const pack = packs.find((p) => p.id === f.pack);
        if (!pack) err(w, `takes questions from "${f.pack}", which is not one of the home's packs`);
        for (const k of f.topics ?? []) if (pack && !pack.topics[k]) err(w, `"${f.pack}" has no topic "${k}"`);
        for (const i of f.ids ?? []) if (pack && !pack.items.some((x) => x.id === i)) err(w, `"${f.pack}" has no question "${i}"`);
      }
      const n = sectionItems(s, packs).length;
      if (n < MIN_SECTION_ITEMS) err(w, `has ${n} questions (${MIN_SECTION_ITEMS} at least)`);
    }
    for (const r of home.map?.rows ?? []) {
      if (r.cells.length !== home.map!.cols.length) err(where, `the map row "${r.label.en}" needs ${home.map!.cols.length} cells`);
      for (const c of r.cells) if (!ids.has(c.section)) err(where, `the map opens "${c.section}", which is not a section`);
    }
    const items = homeItems(home, packs);
    const left = all.filter((id) => !items.some((i) => i.id === id));
    if (left.length) err(where, `no section has these questions: ${left.join(', ')}`);
    metas.push({
      id: home.id, icon: home.icon, order: home.order, title: home.title, summary: home.summary, packs: home.packs,
      sections: home.sections.length, count: items.length, bands: FOCUS_BANDS.filter((b) => items.some((i) => i.band === b)),
    });
    fs.mkdirSync(path.join(outDir, 'homes'), { recursive: true });
    fs.writeFileSync(path.join(outDir, 'homes', file), JSON.stringify(strip(home)));
  }
  return metas.sort((a, b) => a.order - b.order);
}
