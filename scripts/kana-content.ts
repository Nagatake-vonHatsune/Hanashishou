// Kana and first kanji (Japanese learners): content/kana/ja.json → public/content/kana/ja.json. Checks each set so a round
// can always be made from it, and that a kana set's words use only characters already met. Called from build-content.ts.

import fs from 'node:fs';
import path from 'node:path';
import { KANA_SCRIPTS, type KanaBank } from '../src/kana/types';
import type { Text3 } from '../src/focus/types';

interface Ctx {
  src: string;
  out: string;
  err: (where: string, msg: string) => void;
}

const SCRIPT_TEST = { hiragana: /^\p{Script=Hiragana}+$/u, katakana: /^[\p{Script=Katakana}ー]+$/u, kanji: /^\p{Script=Han}$/u };

export function buildKana(ctx: Ctx): { sets: number; chars: number; words: number } {
  const file = path.join(ctx.src, 'kana', 'ja.json');
  const outDir = path.join(ctx.out, 'kana');
  fs.mkdirSync(outDir, { recursive: true });
  const bank: KanaBank = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as KanaBank) : { sets: [] };
  const { err } = ctx;
  const ids = new Set<string>();
  const met: Record<string, Set<string>> = { hiragana: new Set(), katakana: new Set(), kanji: new Set() };
  const need = (where: string, t: Text3 | undefined, langs: string[], what: string) => {
    for (const l of langs) if (!(t as unknown as Record<string, string> | undefined)?.[l]?.trim()) err(where, `${what} needs ${l} text`);
  };
  let chars = 0;
  let words = 0;
  for (const s of bank.sets) {
    const w = `kana/ja.json ${s.id}`;
    if (!/^[a-z]\d+$/.test(s.id) || ids.has(s.id)) err(w, 'set ids are a letter and a number, each used once');
    ids.add(s.id);
    if (!KANA_SCRIPTS.includes(s.script)) err(w, `unknown script "${s.script}"`);
    need(w, s.title, ['en', 'ja', 'ms'], 'title');
    if (s.note) need(w, s.note, ['en', 'ms'], 'note');
    if (s.chars.length < 8) err(w, 'needs at least 8 characters');
    if (s.words.length < 8) err(w, 'needs at least 8 words');
    for (const c of s.chars) {
      chars++;
      if (!SCRIPT_TEST[s.script].test(c.c)) err(w, `"${c.c}" is not ${s.script}`);
      if (met[s.script].has(c.c)) err(w, `"${c.c}" is taught twice`);
      met[s.script].add(c.c);
      if (!c.r?.trim()) err(w, `"${c.c}" needs its sound`);
      if (s.script === 'kanji' && (!c.en?.trim() || !c.ms?.trim())) err(w, `"${c.c}" needs a meaning in en and ms`);
    }
    const seen = new Set<string>();
    for (const x of s.words) {
      words++;
      const ww = `${w} "${x.t}"`;
      if (seen.has(x.t)) err(ww, 'is listed twice');
      seen.add(x.t);
      if (!x.r?.trim() || !x.en?.trim() || !x.ms?.trim()) err(ww, 'needs its reading and a meaning in en and ms');
      if (s.script === 'kanji') {
        if (!s.chars.some((c) => x.t.includes(c.c))) err(ww, 'uses none of the set\'s kanji');
        if (!/^[\p{Script=Hiragana}ー]+$/u.test(x.r)) err(ww, 'the reading must be hiragana');
      } else {
        const all = [...met[s.script]].join('');
        for (const c of x.t) if (!all.includes(c)) err(ww, `uses ${c}, which is not taught yet`);
      }
    }
    for (const g of s.look) if ([...g].length < 2) err(w, `look-alikes "${g}" need two characters`);
  }
  fs.writeFileSync(path.join(outDir, 'ja.json'), JSON.stringify(bank));
  return { sets: bank.sets.length, chars, words };
}
