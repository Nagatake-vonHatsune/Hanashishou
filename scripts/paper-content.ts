// Episodes on paper for the class booklets: content/packs/<pack>/story/en/<story>.ink (+ openers.json, the pack's characters)
// → public/content/paper/<pack>.json, one script per English episode (src/classlesson/paper.ts). Called from build-content.ts.
// Fails the build when an episode gives nothing to print, so a new story can't silently drop out of the booklets.

import fs from 'node:fs';
import path from 'node:path';
import { inkToPaper, type PaperPack } from '../src/classlesson/paper';
import type { Opener } from '../src/content/types';

interface Ctx {
  src: string; // content/
  out: string; // public/content/
  err: (where: string, msg: string) => void;
}

interface RawPack {
  characters?: Record<string, { name: string }>;
  chapters: Array<{ episodes: Array<{ id: string; story: string; scenes: Array<{ id: string }> }> }>;
}

export function buildPaper(ctx: Ctx): { packs: number; episodes: number } {
  const root = path.join(ctx.src, 'packs');
  let packs = 0;
  let episodes = 0;
  for (const packId of fs.readdirSync(root).sort()) {
    const dir = path.join(root, packId);
    const packFile = path.join(dir, 'pack.json');
    if (!fs.existsSync(packFile)) continue;
    const pack = JSON.parse(fs.readFileSync(packFile, 'utf8')) as RawPack;
    const openers = fs.existsSync(path.join(dir, 'openers.json')) ? (JSON.parse(fs.readFileSync(path.join(dir, 'openers.json'), 'utf8')) as Record<string, Opener>) : {};
    const out: PaperPack = { characters: Object.fromEntries(Object.entries(pack.characters ?? {}).map(([k, v]) => [k, v.name])), episodes: {} };
    for (const ep of pack.chapters.flatMap((c) => c.episodes)) {
      const file = path.join(dir, 'story', 'en', `${ep.story}.ink`);
      if (!fs.existsSync(file)) continue;
      const scenes = inkToPaper(fs.readFileSync(file, 'utf8'), ep.scenes.map((s) => s.id));
      if (!scenes.length) ctx.err(`packs/${packId}`, `episode ${ep.id} has nothing to print (src/classlesson/paper.ts read no scene)`);
      out.episodes[ep.id] = { ...(openers[ep.id] ? { opener: openers[ep.id] } : {}), scenes };
      episodes++;
    }
    fs.mkdirSync(path.join(ctx.out, 'paper'), { recursive: true });
    fs.writeFileSync(path.join(ctx.out, 'paper', `${packId}.json`), JSON.stringify(out));
    packs++;
  }
  return { packs, episodes };
}
