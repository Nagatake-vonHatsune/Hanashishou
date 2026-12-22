// Role-plays (src/roleplay, content/roleplays): the rules, and the built content for every learnt language.
import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { lineFor, mostHelp, nextRolePlay, recordRolePlay, rolePlayRecord, TURNS_MAX, TURNS_MIN, type RolePlayPack } from '../../src/roleplay';
import { href, parseRoute } from '../../src/app/hooks';
import { resetProgress, update } from '../../src/store';
import type { ContentIndex, PackData, PackMeta } from '../../src/content/types';

const OUT = path.resolve(import.meta.dirname, '../../public/content');
const json = <T>(p: string): T => JSON.parse(fs.readFileSync(path.join(OUT, p), 'utf8')) as T;
const index = json<ContentIndex>('index.json');
const all = index.targets.flatMap((target) =>
  index.byTarget[target].packs
    .filter((p) => fs.existsSync(path.join(OUT, target, 'roleplays', `${p.id}.json`)))
    .map((p) => ({ target, pack: p, plays: json<RolePlayPack>(`${target}/roleplays/${p.id}.json`), data: json<PackData>(`${target}/packs/${p.id}.json`) })),
);

describe('role-play rules', () => {
  beforeEach(() => resetProgress());
  it('the easy line is for bands 1 and 2, the full one for 3 and 4', () => {
    const turn = { easy: 'e', full: 'f' };
    expect([1, 2, 3, 4].map((b) => lineFor(turn, b as 1))).toEqual(['e', 'e', 'f', 'f']);
  });
  it('a round counts as the most help used in it, and the record keeps the round with the least', () => {
    expect(mostHelp(undefined, 'none')).toBe('none');
    expect(mostHelp('some', 'full')).toBe('full');
    expect(mostHelp('some', 'none')).toBe('some');
    recordRolePlay('daily-life', 'mamak_order', 'some');
    recordRolePlay('daily-life', 'mamak_order', 'full');
    expect(rolePlayRecord('daily-life', 'mamak_order')).toMatchObject({ aid: 'some', times: 2 });
  });
  it('a class run saves nothing, and each learnt language has its own record', () => {
    expect(recordRolePlay('daily-life', 'mamak_order', 'none', { record: false })).toBeUndefined();
    expect(rolePlayRecord('daily-life', 'mamak_order')).toBeUndefined();
    recordRolePlay('daily-life', 'mamak_order', 'none');
    update('settings', (s) => ({ ...s, targetLang: 'ms' }));
    expect(rolePlayRecord('daily-life', 'mamak_order')).toBeUndefined();
  });
  it('goes on to the next episode that has one, and stops after the last', () => {
    const pack = { chapters: [{ id: 'a', episodes: [{ id: 'x' }, { id: 'y' }] }, { id: 'b', episodes: [{ id: 'z' }] }] } as unknown as PackMeta;
    const has = { x: {}, z: {} } as unknown as RolePlayPack;
    expect(nextRolePlay(pack, has, 'x')).toBe('z');
    expect(nextRolePlay(pack, has, 'z')).toBeUndefined();
  });
  it('the route round-trips', () => {
    expect(parseRoute(href.rolePlay('daily-life', 'mamak_order'))).toEqual({ name: 'roleplay', packId: 'daily-life', episodeId: 'mamak_order' });
    expect(parseRoute(href.rolePlay())).toMatchObject({ name: 'roleplay', packId: undefined });
  });
});

describe('role-play content', () => {
  it('has role-plays in every learnt language, the same ones in each', () => {
    const by = Object.fromEntries(index.targets.map((t) => [t, all.filter((x) => x.target === t).flatMap((x) => Object.keys(x.plays).map((e) => `${x.pack.id}/${e}`)).sort()]));
    expect(by.en.length).toBeGreaterThan(0);
    expect(by.ms).toEqual(by.en);
    expect(by.ja).toEqual(by.en);
  });
  it('every turn has something to get across, key words and two lines; the other person is a character', () => {
    for (const { target, pack, plays, data } of all)
      for (const [id, rp] of Object.entries(plays)) {
        const w = `${target}/${pack.id}/${id}`;
        expect(data.characters[rp.who], w).toBeTruthy();
        expect(rp.turns.length, w).toBeGreaterThanOrEqual(TURNS_MIN);
        expect(rp.turns.length, w).toBeLessThanOrEqual(TURNS_MAX);
        rp.turns.forEach((x, n) => {
          expect(x.goal.en && x.keys.length && x.easy && x.full, `${w} ${n + 1}`).toBeTruthy();
          if (n) expect(x.them, `${w} ${n + 1}`).toBeTruthy();
        });
      }
  });
  it('full lines are not just longer: they stay within reach of the easy ones', () => {
    // Advanced talk is better judged, not padded (Sam, 22 Dec 2026). A cap on the average keeps the content honest.
    for (const target of index.targets) {
      const turns = all.filter((x) => x.target === target).flatMap((x) => Object.values(x.plays).flatMap((p) => p.turns));
      const len = (k: 'easy' | 'full') => turns.reduce((n, x) => n + x[k].length, 0) / turns.length;
      expect(len('full') / len('easy'), target).toBeLessThan(1.9);
    }
  });
  it('the talk is new: no line is copied from the scene', () => {
    const copied: string[] = [];
    for (const { target, pack, plays, data } of all) {
      const models = new Set(Object.values(data.ladders).flatMap((l) => Object.values(l).map((s) => s.text)));
      for (const [id, rp] of Object.entries(plays)) for (const x of rp.turns) for (const s of [x.easy, x.full]) if (models.has(s)) copied.push(`${target}/${pack.id}/${id}: ${s}`);
    }
    expect(copied).toEqual([]);
  });
  it('has readings for every Japanese text that contains kanji', () => {
    const missing: string[] = [];
    for (const { target, plays, data } of all) {
      if (target !== 'ja') continue;
      for (const [id, rp] of Object.entries(plays))
        for (const s of [...rp.turns.flatMap((x) => [x.them, ...x.keys, x.easy, x.full]), rp.end, rp.catch.q, ...rp.catch.options])
          if (s && /\p{Script=Han}/u.test(s) && !data.furigana?.[s]) missing.push(`${id}: ${s}`);
    }
    expect(missing.slice(0, 20), `run: node scripts/furigana.mjs (${missing.length} missing)`).toEqual([]);
  });
});
