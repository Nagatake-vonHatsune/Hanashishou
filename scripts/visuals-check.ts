// Checks content/visuals/scenes.json (src/visuals): every key is an episode, every entry has alt text in en, ms and ja,
// and a ready entry has both WebP files in public/visuals/scenes/. Files with no entry are reported too.

import fs from 'node:fs';
import path from 'node:path';
import { VISUAL_LANGS, VISUAL_WIDTHS, type VisualManifest } from '../src/visuals';

export function checkVisuals(o: { root: string; src: string; err: (w: string, m: string) => void; warn: (w: string, m: string) => void }) {
  const file = path.join(o.src, 'visuals', 'scenes.json');
  const where = 'content/visuals/scenes.json';
  if (!fs.existsSync(file)) return { total: 0, ready: 0 };
  const m = JSON.parse(fs.readFileSync(file, 'utf8')) as VisualManifest;
  const packsDir = path.join(o.src, 'packs');
  const episodes = new Set<string>();
  for (const p of fs.readdirSync(packsDir)) {
    const meta = path.join(packsDir, p, 'pack.json');
    if (!fs.existsSync(meta)) continue;
    const pack = JSON.parse(fs.readFileSync(meta, 'utf8')) as { chapters: { episodes: { id: string }[] }[] };
    for (const c of pack.chapters) for (const e of c.episodes) episodes.add(e.id);
  }
  const dir = path.join(o.root, 'public', 'visuals', 'scenes');
  const expected = new Set<string>();
  let ready = 0;
  for (const [id, v] of Object.entries(m.scenes ?? {})) {
    const w = `${where} "${id}"`;
    if (!episodes.has(id)) o.err(w, 'is not an episode in any pack');
    if (!/^[a-z0-9_-]+$/.test(v.file ?? '')) o.err(w, `file "${v.file}" must be lowercase letters, digits, _ or -`);
    for (const l of VISUAL_LANGS) if (!v.alt?.[l]?.trim()) o.err(w, `has no alt text in "${l}"`);
    for (const width of VISUAL_WIDTHS) {
      const name = `${v.file}-${width}.webp`;
      expected.add(name);
      const f = path.join(dir, name);
      if (v.ready && !fs.existsSync(f)) o.err(w, `is ready but public/visuals/scenes/${name} is missing`);
      if (v.ready && fs.existsSync(f) && fs.statSync(f).size > 250 * 1024) o.err(w, `${name} is over 250 KB; compress it`);
    }
    if (v.ready) ready++;
  }
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith('.webp') && !expected.has(f)) o.warn(`public/visuals/scenes/${f}`, 'has no entry in content/visuals/scenes.json');
  return { total: Object.keys(m.scenes ?? {}).length, ready };
}
