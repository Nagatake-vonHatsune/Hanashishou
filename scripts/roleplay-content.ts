// Role-plays: content/roleplays/<pack>.json → public/content/<target>/roleplays/<pack>.json, one per learnt language.
// Source shape (docs/AUTHORING.md "Role-plays"): the situation and each turn's goal once, in three support languages; the talk
// itself per learnt language under "targets". A target may give its own "setup" or "goals" where its version is set elsewhere.
import fs from 'node:fs';
import path from 'node:path';
import type { PackMeta } from '../src/content/types';
import { TURNS_MAX, TURNS_MIN, type RolePlay } from '../src/roleplay/shape';

type T3 = { en: string; ja?: string; ms?: string };
interface TargetSource {
  who: string;
  setup?: T3;
  goals?: Record<string, T3>; // turn number (from 1) → the goal for this language's version
  turns: { them?: string; keys: string[]; easy: string; full: string }[];
  end: string;
  catch: { q: string; options: string[] };
}
export interface RolePlaySource {
  setup: T3;
  goals: T3[];
  targets: Record<string, TargetSource>;
}

const JA_ONLY = /[\u3040-\u30ff\u4e00-\u9fff]/;
/** Malaysian, not Indonesian; and words Sam dropped from the shared list (as for openers). */
const NOT_MS = ['set', 'lupakan', 'fon', 'nol', 'Maret', 'Juni', 'Juli', 'Agustus', 'Desember', 'persen', 'saudara', 'saudari', 'bisa'];

export function buildRolePlays(o: {
  src: string;
  out: string;
  byTarget: Record<string, { packs: PackMeta[] }>;
  characters: (target: string, packId: string) => Record<string, unknown>;
  err: (w: string, m: string) => void;
  warn: (w: string, m: string) => void;
}): { count: number } {
  const dir = path.join(o.src, 'roleplays');
  let count = 0;
  if (!fs.existsSync(dir)) return { count };
  const targets = Object.keys(o.byTarget);
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
    const packId = f.replace('.json', '');
    const all = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Record<string, RolePlaySource>;
    const out: Record<string, Record<string, RolePlay>> = Object.fromEntries(targets.map((t) => [t, {}]));
    for (const [id, rp] of Object.entries(all)) {
      const w = `roleplays/${f} "${id}"`;
      const text3 = (v: T3 | undefined, what: string, langs: string[]) => {
        for (const l of langs) if (!v?.[l as keyof T3]?.trim()) o.err(w, `${what} has no "${l}"`);
      };
      text3(rp.setup, 'setup', ['en', 'ja', 'ms']);
      if (rp.goals.length < TURNS_MIN || rp.goals.length > TURNS_MAX) o.err(w, `needs ${TURNS_MIN} to ${TURNS_MAX} goals`);
      rp.goals.forEach((g, n) => text3(g, `goal ${n + 1}`, ['en', 'ja', 'ms']));
      for (const target of targets) {
        const x = rp.targets[target];
        const tw = `${w} (${target})`;
        const pack = o.byTarget[target].packs.find((p) => p.id === packId);
        const known = pack?.chapters.some((c) => c.episodes.some((e) => e.id === id));
        if (!known) {
          if (x) o.err(tw, 'is not an episode in this language');
          continue;
        }
        if (!x) {
          o.err(tw, 'has no version for this language');
          continue;
        }
        if (!(x.who in o.characters(target, packId))) o.err(tw, `"${x.who}" is not in this pack's characters`);
        if (x.turns.length !== rp.goals.length) o.err(tw, `has ${x.turns.length} turns for ${rp.goals.length} goals`);
        const others = ['en', 'ja', 'ms'].filter((l) => l !== target);
        if (x.setup) text3(x.setup, 'setup', others);
        for (const [n, g] of Object.entries(x.goals ?? {})) {
          text3(g, `goal ${n}`, others);
          if (!rp.goals[Number(n) - 1]) o.err(tw, `goals "${n}" is not a turn`);
        }
        x.turns.forEach((t, n) => {
          if (!t.them && n > 0) o.err(tw, `turn ${n + 1}: only the first turn may have no line from the other person`);
          if (!t.easy?.trim() || !t.full?.trim()) o.err(tw, `turn ${n + 1} needs an easy and a full line`);
          if (t.easy === t.full) o.err(tw, `turn ${n + 1}: the easy and full lines are the same`);
          if ((t.keys?.length ?? 0) < 1 || t.keys.length > 4) o.err(tw, `turn ${n + 1} needs one to four key words`);
        });
        if (!x.end?.trim()) o.err(tw, 'has no end line');
        if (!x.catch?.q || x.catch.options?.length !== 3 || new Set(x.catch.options).size !== 3) o.err(tw, 'the listening question needs three different options (the right one first)');
        const words = [...x.turns.flatMap((t) => [t.them ?? '', ...t.keys, t.easy, t.full]), x.end, x.catch.q, ...x.catch.options];
        for (const s of words) {
          if (target === 'ja' ? !JA_ONLY.test(s) && /[a-z]{4}/i.test(s) : JA_ONLY.test(s)) o.err(tw, `"${s}" is not in the language being learnt`);
          if (/[–—]/.test(s)) o.err(tw, `"${s}" has a dash`);
        }
        const ms = target === 'ms' ? words.join(' ') : '';
        for (const bad of NOT_MS) if (new RegExp(`(^|[^\\p{L}])${bad}([^\\p{L}]|$)`, 'iu').test(ms)) o.err(tw, `uses «${bad}» (docs/AUTHORING.md, Malay content)`);
        out[target][id] = {
          who: x.who,
          setup: x.setup ?? rp.setup,
          turns: x.turns.map((t, n) => ({ ...t, goal: x.goals?.[String(n + 1)] ?? rp.goals[n] })) as RolePlay['turns'],
          end: x.end,
          catch: x.catch,
        } as RolePlay;
        count++;
      }
    }
    for (const target of targets) {
      const pack = o.byTarget[target].packs.find((p) => p.id === packId);
      if (!pack) continue;
      const missing = pack.chapters.flatMap((c) => c.episodes).filter((e) => !out[target][e.id]).map((e) => e.id);
      if (missing.length) o.warn(`roleplays/${f} (${target})`, `no role-play yet: ${missing.join(', ')}`);
      const file = path.join(o.out, target, 'roleplays', f);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(out[target]));
    }
  }
  return { count };
}
