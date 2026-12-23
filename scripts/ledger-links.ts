// The Kata-Kata multilingual ledger in Hanashishou (design note v2, phase P4): the copies of its Senses, English, Japanese and
// Links tabs in docs/ (katakata-senses.csv and so on, copied from Kata-Kata's content/ledger/ snapshots) and the Malay ledger copy
// docs/katakata-malay-ledger.csv.
//
// A word joins a meaning (S- sense) through a Links row of type «sense»; two words share it when both link with fit «exact».
// This script checks the links (both ends exist, live words link to live senses), lists Hanashishou deck words with no row in the
// tabs, and builds src/vocab/shared-meanings.json, the index the word cards read to show each word's shared meanings with the
// same meaning's words in the other languages (Sam's choice, 11 Dec 2026).
//
//   npm run audit:links            check, report, and fail when the index is out of date
//   npm run audit:links -- --write  rewrite the index
import fs from 'node:fs';
import path from 'node:path';
import { parseCsv } from './malay-ledger';

const ROOT = path.resolve(import.meta.dirname, '..');
export const INDEX_FILE = path.join(ROOT, 'src', 'vocab', 'shared-meanings.json');

type Row = Record<string, string>;
export type Lang = 'en' | 'ms' | 'ja';
export interface SharedSense {
  en: string;
  ja: string;
  words: Record<Lang, string[]>;
}
export interface SharedIndex {
  words: Record<Lang, Record<string, string[]>>;
  senses: Record<string, SharedSense>;
}

function table(file: string): Row[] {
  const [head, ...rows] = parseCsv(fs.readFileSync(path.join(ROOT, 'docs', file), 'utf8'));
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}

export function loadTabs() {
  return {
    ledger: table('katakata-malay-ledger.csv'),
    senses: table('katakata-senses.csv'),
    english: table('katakata-english.csv'),
    japanese: table('katakata-japanese.csv'),
    links: table('katakata-links.csv'),
  };
}
export type Tabs = ReturnType<typeof loadTabs>;

/** Hanashishou's deck words for each learnt language: English in content/packs/<p>/vocab.json, the others under targets/<lang>/. */
export function deckWords(root = ROOT): Record<Lang, Set<string>> {
  const out: Record<Lang, Set<string>> = { en: new Set(), ms: new Set(), ja: new Set() };
  const packs = path.join(root, 'content', 'packs');
  for (const p of fs.readdirSync(packs).sort()) {
    const files: [Lang, string][] = [['en', path.join(packs, p, 'vocab.json')], ['ms', path.join(packs, p, 'targets', 'ms', 'vocab.json')], ['ja', path.join(packs, p, 'targets', 'ja', 'vocab.json')]];
    for (const [l, f] of files) if (fs.existsSync(f)) for (const w of Object.keys(JSON.parse(fs.readFileSync(f, 'utf8')))) out[l].add(w);
  }
  return out;
}

const live = (s: string) => s !== 'Retired';
/** The forms a word cell stands for: the whole cell and each «/» alternative without «(…)» notes, lower-cased for Malay and English. */
const forms = (cell: string, lang: Lang) => {
  const f = [cell.trim(), ...cell.split('/').map((a) => a.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim())].filter(Boolean);
  return [...new Set(lang === 'ja' ? f : f.map((x) => x.toLowerCase()))];
};

function wordRows(t: Tabs) {
  const rows = new Map<string, { lang: Lang; form: string; live: boolean }>();
  for (const r of t.ledger) rows.set(r.ID, { lang: 'ms', form: r.Malay.trim(), live: live(r['Review status']) });
  for (const r of t.english) rows.set(r.ID, { lang: 'en', form: r.English.trim(), live: live(r['Review status']) });
  for (const r of t.japanese) rows.set(r.ID, { lang: 'ja', form: r.Japanese.trim(), live: live(r.Status) });
  return rows;
}

function resolve(senses: Map<string, Row>, id: string): Row | undefined {
  let s = senses.get(id);
  for (let i = 0; s && s.Status === 'Merged' && i < 5; i++) s = senses.get(s['Merged into']);
  return s && s.Status !== 'Merged' && s.Status !== 'Retired' ? s : undefined;
}

/** Broken links in the copies: an end that is no row, a live sense link to a sense that leads nowhere. */
export function linkProblems(t: Tabs): string[] {
  const out: string[] = [];
  const words = wordRows(t);
  const senses = new Map(t.senses.map((s) => [s.ID, s]));
  for (const l of t.links) {
    if (!live(l.Status)) continue;
    if (!words.has(l['From ID'])) out.push(`${l.ID}: from «${l['From ID']}», which is no word row`);
    if (l.Type === 'sense') {
      if (!resolve(senses, l['To ID'])) out.push(`${l.ID}: sense «${l['To ID']}» leads to no live sense`);
    } else if (l['To ID'] && !words.has(l['To ID'])) out.push(`${l.ID}: to «${l['To ID']}», which is no word row`);
  }
  return out;
}

/** The index the word cards read, for the given deck words. */
export function sharedIndex(t: Tabs, deck: Record<Lang, Set<string>>): SharedIndex {
  const words = wordRows(t);
  const senses = new Map(t.senses.map((s) => [s.ID, s]));
  // Words only Kata-Kata's English or Japanese course teaches (hello, seven, 月曜日 …) stay off the cards here, as on Kata-Kata's own Malay cards:
  // they are the beginner words the gloss already says.
  const course = new Set([...t.english, ...t.japanese].filter((r) => /^Kata-Kata (English|Japanese) course/.test(r.Origin)).map((r) => r.ID));
  const of = new Map<string, string[]>(); // word row ID → sense IDs
  const exact = new Map<string, Record<Lang, string[]>>();
  for (const l of t.links) {
    if (l.Type !== 'sense' || !live(l.Status)) continue;
    const w = words.get(l['From ID']);
    const s = resolve(senses, l['To ID']);
    if (!w || !w.live || !s || course.has(l['From ID'])) continue;
    const list = of.get(l['From ID']) ?? [];
    if (!list.includes(s.ID)) list.push(s.ID);
    of.set(l['From ID'], list);
    if (l['Fit / subtype'] === 'exact') {
      const e = exact.get(s.ID) ?? { en: [], ms: [], ja: [] };
      if (!e[w.lang].includes(w.form)) e[w.lang].push(w.form);
      exact.set(s.ID, e);
    }
  }
  const index: SharedIndex = { words: { en: {}, ms: {}, ja: {} }, senses: {} };
  const used = new Set<string>();
  const byForm: Record<Lang, Map<string, string[]>> = { en: new Map(), ms: new Map(), ja: new Map() };
  for (const [id, w] of words) {
    if (!w.live || !of.has(id)) continue;
    for (const f of forms(w.form, w.lang)) byForm[w.lang].set(f, [...new Set([...(byForm[w.lang].get(f) ?? []), ...of.get(id)!])]);
  }
  for (const lang of ['en', 'ms', 'ja'] as Lang[])
    for (const word of [...deck[lang]].sort()) {
      const ids = byForm[lang].get(lang === 'ja' ? word : word.toLowerCase());
      if (!ids?.length) continue;
      index.words[lang][word] = ids;
      ids.forEach((s) => used.add(s));
    }
  for (const id of [...used].sort()) {
    const s = senses.get(id)!;
    index.senses[id] = { en: s['Gloss (EN)'].trim(), ja: s['Gloss (JA)'].trim(), words: exact.get(id) ?? { en: [], ms: [], ja: [] } };
  }
  return index;
}

export const indexJson = (x: SharedIndex) => JSON.stringify(x, null, 1) + '\n';

function main() {
  const t = loadTabs();
  const deck = deckWords();
  const problems = linkProblems(t);
  const index = sharedIndex(t, deck);
  const want = indexJson(index);
  if (process.argv.includes('--write')) {
    fs.writeFileSync(INDEX_FILE, want);
    console.log(`wrote ${path.relative(ROOT, INDEX_FILE)}`);
  } else if (!fs.existsSync(INDEX_FILE) || fs.readFileSync(INDEX_FILE, 'utf8') !== want)
    problems.push('src/vocab/shared-meanings.json is out of date: run npm run audit:links -- --write');
  for (const l of ['en', 'ms', 'ja'] as Lang[]) {
    const none = [...deck[l]].filter((w) => !(w in index.words[l]));
    console.log(`${l}: ${deck[l].size} deck words, ${deck[l].size - none.length} with shared meanings${none.length ? `; none for ${none.join(', ')}` : ''}`);
  }
  console.log(`links: ${t.links.length} checked, ${Object.keys(index.senses).length} senses in the index`);
  if (problems.length) {
    console.error(problems.map((p) => `  ✗ ${p}`).join('\n'));
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
