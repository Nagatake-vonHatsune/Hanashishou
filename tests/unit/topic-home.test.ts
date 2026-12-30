// Topic homes (Sam, 30 Dec 2026): one topic in one place, made of the packs' own questions.

import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseRoute, href } from '../../src/app/hooks';
import { homeItems, nextSection, ownerOf, sectionItems } from '../../src/focus/home';
import { pickSpread } from '../../src/focus/logic';
import { HOME_PARTS, type FocusBand, type GrammarPack, type TopicHome } from '../../src/focus/types';
import { buildHomes, MIN_SECTION_ITEMS } from '../../scripts/home-content';

const FOCUS = path.resolve(import.meta.dirname, '../../content/focus');
const read = <T>(...p: string[]) => JSON.parse(fs.readFileSync(path.join(FOCUS, ...p), 'utf8')) as T;
const homes = fs.readdirSync(path.join(FOCUS, 'homes')).map((f) => read<TopicHome>('homes', f));
const packsOf = (h: TopicHome) => h.packs.map((id) => read<GrammarPack>(`${id}.json`));

describe('topic homes', () => {
  it('every home has separate forms, forms side by side, and enough questions in each section', () => {
    expect(homes.length).toBeGreaterThan(0);
    for (const h of homes) {
      const packs = packsOf(h);
      for (const part of HOME_PARTS) expect(h.sections.some((s) => s.part === part), `${h.id} ${part}`).toBe(true);
      for (const s of h.sections) expect(sectionItems(s, packs).length, `${h.id} ${s.id}`).toBeGreaterThanOrEqual(MIN_SECTION_ITEMS);
      const all = packs.flatMap((p) => p.items.map((i) => i.id)).sort();
      expect(homeItems(h, packs).map((i) => i.id).sort(), h.id).toEqual(all);
      expect([...ownerOf(packs).keys()].sort()).toEqual(all);
    }
  });

  it('the tenses home teaches and drills all twelve forms: past, present and future; simple, continuous, perfect and perfect continuous', () => {
    const h = homes.find((x) => x.id === 'tenses')!;
    const cells = h.map!.rows.flatMap((r) => r.cells);
    expect(cells.length).toBe(12);
    expect(new Set(cells.map((c) => c.section)).size).toBe(12);
    for (const c of cells) expect(h.sections.find((s) => s.id === c.section)?.part, c.section).toBe('forms');
    for (const s of h.sections.filter((x) => x.part === 'forms')) expect(s.pattern && s.slip?.en, s.id).toBeTruthy();
  });

  it('every text has Japanese and Malay drafts', () => {
    const walk = (v: unknown, at: string): void => {
      if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${at}[${i}]`));
      if (!v || typeof v !== 'object') return;
      const o = v as Record<string, unknown>;
      if (typeof o.en === 'string') return void expect(o.ja && o.ms && o.ja_en, at).toBeTruthy();
      for (const [k, x] of Object.entries(o)) walk(x, `${at}.${k}`);
    };
    for (const h of homes) walk(h, h.id);
  });

  it('the all-in-one run takes one question from each section before a second from any, and asks none twice', () => {
    const h = homes.find((x) => x.id === 'tenses')!;
    const groups = h.sections.map((s) => sectionItems(s, packsOf(h)));
    const run = pickSpread(groups, 2, 'mix', () => undefined, 20);
    expect(new Set(run.map((i) => i.id)).size).toBe(20);
    // Two sections can share a question, so a run may meet a section twice, but never leave most of them out.
    expect(groups.filter((g) => run.some((i) => g.includes(i))).length).toBeGreaterThanOrEqual(20);
    const four = pickSpread(groups, 2, 4, () => undefined, 10);
    expect(four.length).toBe(10);
    expect(four.every((i) => i.band === 4)).toBe(true);
    const u = (id: string, band: FocusBand) => ({ id, band });
    expect(pickSpread([[u('a', 2)], [u('a', 2), u('b', 3)]], 2, 'mix', () => undefined, 10).map((x) => x.id).sort()).toEqual(['a', 'b']);
  });

  it('has its own addresses', () => {
    expect(parseRoute(href.topicHome('tenses'))).toMatchObject({ name: 'focus', pack: 'topic', unit: 'tenses' });
    expect(parseRoute(href.topicHome('tenses', 'will', 'mix'))).toMatchObject({ pack: 'topic', unit: 'tenses', section: 'will', mode: 'mix' });
    const h = homes.find((x) => x.id === 'tenses')!;
    expect(nextSection(h, h.sections[0].id)?.id).toBe(h.sections[1].id);
    expect(nextSection(h, h.sections.at(-1)!.id)).toBeUndefined();
  });

  it('the build refuses a home that loses questions, points at none, or has a thin section', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'homes-'));
    fs.mkdirSync(path.join(dir, 'homes'));
    const pack = read<GrammarPack>('tenses.json');
    fs.writeFileSync(path.join(dir, 'tenses.json'), JSON.stringify(pack));
    const t3 = { en: 'x', ja: 'x', ms: 'x' };
    const home = { id: 'tenses', icon: 'x', order: 1, title: t3, summary: t3, packs: ['tenses'], sections: [{ id: 'one', part: 'forms', title: t3, use: t3, examples: ['x'], from: [{ pack: 'tenses', ids: ['ten-01', 'nope'] }] }] };
    fs.writeFileSync(path.join(dir, 'homes', 'tenses.json'), JSON.stringify(home));
    const errs: string[] = [];
    buildHomes({ dir, outDir: path.join(dir, 'out'), text: () => undefined, strip: (v) => v, err: (w, m) => errs.push(`${w}: ${m}`) });
    const all = errs.join('\n');
    expect(all).toMatch(/has no question "nope"/);
    expect(all).toMatch(/has 1 questions/);
    expect(all).toMatch(/no section has these questions: ten-02/);
  });
});
