// Readings for the Japanese exam practice (authoring tool): writes content/exam/ja/furigana.json, { shown text: [[start, end, kana], ...] },
// in the same form as the other readings (scripts/furigana.mjs) but without a tokenizer: every kanji word is looked up in the
// readings the app already has (content/targets/ja/furigana.json and each pack's furigana.json), the longest match first and the
// one met before the same letters preferred, then in WORDS below. It stops and lists any kanji it cannot read.
//
// Run:  npx tsx scripts/exam-furigana.ts [--list]     (--list prints every word with its reading, to check by eye)

import fs from 'node:fs';
import path from 'node:path';
import { singleQuestionSet, splitBlanks } from '../src/exam/logic';
import { EXAM_PARTS, type ExamSet } from '../src/exam/types';

const ROOT = path.resolve(import.meta.dirname, '..');
const C = (...p: string[]) => path.join(ROOT, 'content', ...p);
const HAN = /\p{Script=Han}/u;
const json = <T>(f: string) => JSON.parse(fs.readFileSync(f, 'utf8')) as T;
type Spans = [number, number, string][];

/** Words the app had no reading for, or reads differently here: "word" or "before|word|after" (any part may be empty). */
const WORDS: Record<string, string> = json(path.join(import.meta.dirname, 'exam-readings.json'));

// ---------- what is shown ----------

export function shownTexts(set: ExamSet): string[] {
  const out: string[] = [];
  const body = (b: string) => b.split(/\n\s*\n/).flatMap((p) => splitBlanks(p).filter((x): x is string => typeof x === 'string'));
  const docs = (s: ExamSet) => (s.docs ?? []).flatMap((d) => [d.title ?? '', ...(d.head ?? []), ...body(d.body)]);
  out.push(...docs(set));
  // One question on its own (Redo, the mixed test) shows a text with its other gaps filled in.
  if (set.part === 6) for (const q of set.questions) out.push(...docs(singleQuestionSet(set, q.id)!));
  for (const l of set.script ?? []) out.push(l.who ?? '', l.text);
  for (const q of set.questions) {
    if (q.prompt) out.push(q.prompt.replace('___', '_______'));
    out.push(...q.options, q.why.en, q.why.ms ?? '');
  }
  return out.filter((t) => HAN.test(t));
}

// ---------- the words already read ----------

const seen = new Map<string, Map<string, number>>(); // "word" / "word|next" / "word|next2" → reading → times
const note = (k: string, r: string) => {
  const m = seen.get(k) ?? new Map<string, number>();
  m.set(r, (m.get(r) ?? 0) + 1);
  seen.set(k, m);
};
const sources = [C('targets', 'ja', 'furigana.json'), ...fs.readdirSync(C('packs')).map((p) => C('packs', p, 'targets', 'ja', 'furigana.json'))].filter((f) => fs.existsSync(f));
let longestWord = 1;
for (const f of sources)
  for (const [text, spans] of Object.entries(json<Record<string, Spans>>(f)))
    for (const [s, e, r] of spans) {
      const w = text.slice(s, e);
      longestWord = Math.max(longestWord, w.length);
      note(w, r);
      note(`${w}|${text.slice(e, e + 1)}`, r);
      note(`${w}|${text.slice(e, e + 2)}`, r);
    }
const best = (m?: Map<string, number>) => m && [...m.entries()].sort((a, b) => b[1] - a[1])[0][0];

const rules = Object.entries(WORDS)
  .map(([k, r]) => (k.includes('|') ? { p: k.split('|'), r } : { p: ['', k, ''], r }))
  .sort((a, b) => b.p[1].length - a.p[1].length || b.p.join('').length - a.p.join('').length);

const unknown = new Map<string, string>();
const used = new Map<string, Set<string>>();

export function read(text: string): Spans {
  const out: Spans = [];
  let i = 0;
  while (i < text.length) {
    if (!HAN.test(text[i]) && text[i] !== '々') {
      i++;
      continue;
    }
    let end = i;
    while (end < text.length && (HAN.test(text[end]) || text[end] === '々')) end++;
    let hit: [number, string] | undefined;
    for (let n = Math.min(end - i, Math.max(longestWord, rules[0].p[1].length)); n > 0 && !hit; n--) {
      const w = text.slice(i, i + n);
      const own = rules.find(({ p: [b, k, a] }) => k === w && text.slice(0, i).endsWith(b) && text.startsWith(a, i + n));
      const r = own?.r ?? (w === '々' ? undefined : best(seen.get(`${w}|${text.slice(i + n, i + n + 2)}`)) ?? best(seen.get(`${w}|${text.slice(i + n, i + n + 1)}`)) ?? best(seen.get(w)));
      if (r) hit = [n, r];
    }
    if (!hit) {
      unknown.set(text.slice(i, end), text);
      i = end;
      continue;
    }
    out.push([i, i + hit[0], hit[1]]);
    const key = `${text.slice(i, i + hit[0])}${text.slice(i + hit[0], i + hit[0] + 1)}`;
    used.set(`${key} ${hit[1]}`, (used.get(`${key} ${hit[1]}`) ?? new Set()).add(text.slice(Math.max(0, i - 6), i + hit[0] + 4)));
    i += hit[0];
  }
  return out;
}

const map: Record<string, Spans> = {};
for (const part of EXAM_PARTS) for (const set of json<{ sets: ExamSet[] }>(C('exam', 'ja', `part${part}.json`)).sets) for (const text of shownTexts(set)) map[text] ??= read(text);
if (process.argv.includes('--list')) for (const [k, ctx] of [...used.entries()].sort()) console.log(k, '\t', [...ctx].slice(0, 2).join(' / '));
if (unknown.size) {
  console.error(`${unknown.size} word(s) without a reading; add them to scripts/exam-readings.json:`);
  for (const [w, t] of unknown) console.error(`  ${w}\t${t.slice(0, 60)}`);
  process.exitCode = 1;
}
fs.writeFileSync(C('exam', 'ja', 'furigana.json'), `${JSON.stringify(Object.fromEntries(Object.entries(map).filter(([, s]) => s.length)), null, 0).replace(/\]\],"/g, ']],\n"')}\n`);
console.log(`${Object.keys(map).length} text(s) with readings`);
