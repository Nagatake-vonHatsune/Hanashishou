// Episodes on paper for the class booklets: content/packs/<pack>/story/en/<story>.ink, or targets/<lang>/story/<story>.ink
// (+ openers.json and the characters) → public/content/paper/<lang>/<pack>.json, one script per episode (src/classlesson/paper.ts). Called from build-content.ts.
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
  const read = <T,>(file: string, none: T): T => (fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as T) : none);
  for (const target of ['en', 'ms', 'ja'])
    for (const packId of fs.readdirSync(root).sort()) {
      const packFile = path.join(root, packId, 'pack.json');
      if (!fs.existsSync(packFile)) continue;
      const pack = JSON.parse(fs.readFileSync(packFile, 'utf8')) as RawPack;
      // Malay and Japanese keep their own stories, openers and people in targets/<lang>/; episode and scene ids are shared.
      const dir = target === 'en' ? path.join(root, packId) : path.join(root, packId, 'targets', target);
      const stories = target === 'en' ? path.join(dir, 'story', 'en') : path.join(dir, 'story');
      const people = target === 'en' ? pack.characters : read<RawPack['characters']>(path.join(dir, 'characters.json'), {});
      const openers = read<Record<string, Opener>>(path.join(dir, 'openers.json'), {});
      const out: PaperPack = { characters: Object.fromEntries(Object.entries(people ?? {}).map(([k, v]) => [k, v.name])), episodes: {} };
      for (const ep of pack.chapters.flatMap((c) => c.episodes)) {
        const file = path.join(stories, `${ep.story}.ink`);
        if (!fs.existsSync(file)) continue;
        const scenes = inkToPaper(fs.readFileSync(file, 'utf8'), ep.scenes.map((s) => s.id), [...Object.keys(people ?? {}), 'You']);
        if (!scenes.length) ctx.err(`packs/${packId} (${target})`, `episode ${ep.id} has nothing to print (src/classlesson/paper.ts read no scene)`);
        out.episodes[ep.id] = { ...(openers[ep.id] ? { opener: openers[ep.id] } : {}), scenes };
        episodes++;
      }
      const to = path.join(ctx.out, 'paper', target);
      fs.mkdirSync(to, { recursive: true });
      fs.writeFileSync(path.join(to, `${packId}.json`), JSON.stringify(out));
      packs++;
    }
  return { packs, episodes };
}
