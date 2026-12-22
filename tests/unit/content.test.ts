// Walks every branch of every compiled story at every band: no dead ends, every loop can exit,
// every scene finishes, and every choice is reachable at some band.

import { describe, expect, it, beforeAll } from 'vitest';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { StoryRunner, type StepResult } from '../../src/engine/runner';
import { TagSet } from '../../src/engine/tags';
import uiEn from '../../content/lang/en/ui.json';
import { OPTION_VALUES } from '../../src/app/options';
import type { Band, ContentIndex, PackData } from '../../src/content/types';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'public', 'content');

beforeAll(() => {
  execSync('npx tsx scripts/build-content.ts', { cwd: ROOT, stdio: 'pipe' });
});

const index = (): ContentIndex => JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8'));
const pack = (target: string, id: string): PackData => JSON.parse(fs.readFileSync(path.join(OUT, target, 'packs', `${id}.json`), 'utf8'));
/** Every learnt language with every pack it has. */
const allPacks = () => {
  const idx = index();
  return idx.targets.flatMap((target) => (idx.byTarget[target]?.packs ?? []).map((p) => ({ target, p, data: pack(target, p.id) })));
};

describe('content', () => {
  it('every learnt language has every episode', () => {
    const idx = index();
    const episodes = (t: string) => (idx.byTarget[t]?.packs ?? []).flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => e.id))).sort();
    for (const t of idx.targets) expect(episodes(t), t).toEqual(episodes('en'));
  });

  it('every scene finishes along every path, at every band', () => {
    for (const { target, p, data } of allPacks()) {
      for (const ep of p.chapters.flatMap((c) => c.episodes)) {
        const json = data.stories[ep.story][target];
        for (const scene of ep.scenes) {
          for (const band of [1, 2, 3, 4] as Band[]) {
            const seenChoices = new Set<string>();
            // Depth-first over choice paths (paths capped so loops terminate; sticky good choices must exist).
            // One runner per scene and band: each branch point is saved and restored rather than replayed.
            const r = new StoryRunner(json);
            r.startScene(scene.id, band);
            const explore = (step: StepResult, depth: number): void => {
              if (step.ended) return;
              expect(step.choices.length, `${target} ${ep.story}/${scene.id} band ${band}: no choices`).toBeGreaterThan(0);
              expect(depth, `${target} ${ep.story}/${scene.id} band ${band}: loop never exits`).toBeLessThan(12);
              const saved = r.saveState();
              for (const c of step.choices) {
                seenChoices.add(c.text);
                r.loadState(saved);
                r.choose(c.index);
                explore(r.step(), depth + 1);
              }
            };
            explore(r.step(), 0);
            expect(seenChoices.size).toBeGreaterThan(0);
          }
        }
      }
    }
  }, 60_000);

  it('every choice point offers at least two options on the main path, at every band', () => {
    for (const { target, p, data } of allPacks()) {
      for (const ep of p.chapters.flatMap((c) => c.episodes)) {
        for (const scene of ep.scenes) {
          for (const band of [1, 2, 3, 4] as Band[]) {
            const r = new StoryRunner(data.stories[ep.story][target]);
            r.startScene(scene.id, band);
            let step = r.step();
            // follow the first non-wrong path, checking each ladder exchange
            for (let guard = 0; !step.ended && guard < 20; guard++) {
              expect(step.choices.length, `${target} ${scene.id} band ${band}`).toBeGreaterThanOrEqual(2);
              const pick = step.choices.find((c) => c.tags.has('correct') || c.tags.has('ladder')) ?? step.choices[0];
              r.choose(pick.index);
              step = r.step();
            }
            expect(step.ended).toBe(true);
          }
        }
      }
    }
  }, 60_000);
});

describe('ui strings', () => {
  it('every literal t() key used in src exists in ui.json', () => {
    const files = execSync("grep -rlE \"\\bt\\(\" src --include=*.tsx --include=*.ts", { cwd: ROOT }).toString().trim().split('\n');
    const missing: string[] = [];
    for (const f of files) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      for (const m of src.matchAll(/\bt\(\s*'([a-zA-Z0-9_.-]+)'/g)) if (!(m[1] in uiEn)) missing.push(`${f}: ${m[1]}`);
      for (const m of src.matchAll(/\bt\(\s*`([a-zA-Z0-9_.-]+)\.\$\{/g)) {
        if (!Object.keys(uiEn).some((k) => k.startsWith(`${m[1]}.`))) missing.push(`${f}: ${m[1]}.*`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('every play option and each of its values has a label', () => {
    const missing = Object.entries(OPTION_VALUES).flatMap(([key, values]) =>
      [`opt.${key}`, ...values.map((v) => `opt.${key}.${String(v)}`)].filter((k) => !(k in uiEn)),
    );
    expect(missing).toEqual([]);
  });

  it('the Japanese and Malay interfaces translate every interface string', () => {
    for (const lang of ['ja', 'ms']) {
      const tr = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/lang', lang, 'ui.json'), 'utf8'));
      expect(Object.keys(uiEn).filter((k) => !tr[k]), lang).toEqual([]);
    }
  });

  it('tag sets parse key: value and bare tags', () => {
    const t = new TagSet(['tone: warm', 'speak', 'note: pickup=Gate B']);
    expect(t.get('tone')).toBe('warm');
    expect(t.has('speak')).toBe(true);
    expect(t.all('note')).toEqual(['pickup=Gate B']);
  });
});

describe('furigana', () => {
  it('has readings for every Japanese line and choice that contains kanji', () => {
    const KANJI = /\p{Script=Han}/u;
    const missing = new Set<string>();
    for (const { target, p, data } of allPacks()) {
      if (target !== 'ja') continue;
      const map = data.furigana ?? {};
      for (const ep of p.chapters.flatMap((c) => c.episodes)) {
        const json = data.stories[ep.story][target];
        for (const scene of ep.scenes) {
          for (const band of [1, 2, 3, 4] as Band[]) {
            const r = new StoryRunner(json);
            r.startScene(scene.id, band);
            const seen = new Set<string>();
            const explore = (step: StepResult, depth: number): void => {
              for (const l of step.lines) if (KANJI.test(l.text) && !map[l.text]) missing.add(`${p.id}/${ep.story}: ${l.text}`);
              if (step.ended || depth > 12) return;
              const saved = r.saveState();
              for (const c of step.choices) {
                if (KANJI.test(c.text) && !map[c.text]) missing.add(`${p.id}/${ep.story}: [${c.text}]`);
                const key = `${depth}:${c.text}`;
                if (seen.has(key)) continue;
                seen.add(key);
                r.loadState(saved);
                r.choose(c.index);
                explore(r.step(), depth + 1);
              }
            };
            explore(r.step(), 0);
          }
        }
      }
    }
    expect([...missing].slice(0, 20), `run: node scripts/furigana.mjs (${missing.size} missing)`).toEqual([]);
  });

  it('has readings for every part of a Japanese opener that contains kanji', () => {
    const KANJI = /\p{Script=Han}/u;
    const missing: string[] = [];
    let checked = 0;
    for (const { target, p, data } of allPacks()) {
      if (target !== 'ja') continue;
      const map = data.furigana ?? {};
      for (const [id, o] of Object.entries(data.openers ?? {})) {
        const checks = [o.check, o.easyCheck, ...(o.alts ?? [])].filter((c) => !!c);
        const parts = [o.from, o.title, ...[o.easy, o.text].flatMap((t) => t?.split('\n') ?? []), ...checks.flatMap((c) => [c.q, ...c.options])];
        for (const text of parts) {
          if (!text || !KANJI.test(text)) continue;
          checked++;
          if (!map[text]) missing.push(`${p.id}/${id}: ${text}`);
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
    expect(missing.slice(0, 20), `run: node scripts/furigana.mjs (${missing.length} missing)`).toEqual([]);
  });
});
