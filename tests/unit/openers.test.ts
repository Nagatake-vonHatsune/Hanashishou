// Openers: the passage read or heard before an episode starts (src/nodes/OpenerCard.tsx, docs/AUTHORING.md "Openers").

import { describe, expect, it, beforeAll } from 'vitest';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { openerFor, openerSpeech } from '../../src/nodes/OpenerCard';
import type { ContentIndex, Opener, PackData } from '../../src/content/types';

const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'public', 'content');

beforeAll(() => {
  if (!fs.existsSync(path.join(OUT, 'index.json'))) execSync('npx tsx scripts/build-content.ts', { cwd: ROOT, stdio: 'pipe' });
});

const sample: Opener = {
  kind: 'email',
  title: 'Your booking',
  easy: 'Short.',
  text: 'Longer text.',
  check: { q: 'Q?', options: ['a', 'b', 'c'] },
  easyCheck: { q: 'Easy Q?', options: ['x', 'y', 'z'] },
};

describe('openers', () => {
  it('bands 1 and 2 get the easy version, bands 3 and 4 the full one', () => {
    expect(openerFor(sample, 1)).toEqual({ text: 'Short.', check: sample.easyCheck });
    expect(openerFor(sample, 2).text).toBe('Short.');
    expect(openerFor(sample, 3)).toEqual({ text: 'Longer text.', check: sample.check });
    const noEasy: Opener = { kind: 'scene', text: 'Only.', check: sample.check };
    expect(openerFor(noEasy, 1)).toEqual({ text: 'Only.', check: sample.check });
  });

  it('read aloud: the heading, then the passage', () => {
    expect(openerSpeech(sample, 'Longer text.')).toBe('Your booking. Longer text.');
    expect(openerSpeech({ kind: 'scene', text: 'A.', check: sample.check }, 'A.')).toBe('A.');
  });

  it('compiled openers belong to real episodes and have a right answer listed first', () => {
    const idx: ContentIndex = JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'), 'utf8'));
    let count = 0;
    for (const target of idx.targets) {
      for (const p of idx.byTarget[target]?.packs ?? []) {
        const data: PackData = JSON.parse(fs.readFileSync(path.join(OUT, target, 'packs', `${p.id}.json`), 'utf8'));
        const episodes = new Set(p.chapters.flatMap((c) => c.episodes.map((e) => e.id)));
        for (const [id, o] of Object.entries(data.openers ?? {})) {
          count++;
          expect(episodes.has(id), `${target}/${p.id}/${id}`).toBe(true);
          for (const c of [o.check, o.easyCheck].filter(Boolean)) {
            expect(c!.options.length).toBeGreaterThanOrEqual(3);
            expect(new Set(c!.options).size).toBe(c!.options.length);
          }
        }
      }
    }
    expect(count).toBeGreaterThan(0);
  });
});
