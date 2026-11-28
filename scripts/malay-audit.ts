// Malay course audit: reads the Kata-Kata ledger (read only) and every Malay episode, then
//   - works out each episode's course chapter tag (content/packs/<pack>/targets/ms/course.json, docs/AUTHORING.md),
//   - classifies every word met in the stories that the ledger does not place (groups a, b, c).
// The stories are walked with the app's own StoryRunner, every choice path, at bands 1 and 2.
//
// Usage (needs `npm run content` first, because it reads the compiled stories in public/content):
//   npx tsx scripts/malay-audit.ts --ledger <path to malay-ledger.csv>            report only; lists tags that differ from course.json
//   npx tsx scripts/malay-audit.ts --ledger <csv> --write                         rewrite every course.json (plannedChapter is kept)
//   npx tsx scripts/malay-audit.ts --ledger <csv> --words-out <file.json>         dump the per-word data (used for the bridge batch)
//   npx tsx scripts/malay-audit.ts --ledger <csv> --rule old                      the step 6a-2 rule (practice-pool rows count as placed)
//   npx tsx scripts/malay-audit.ts --status-out <file.csv>                       write the firstMet word status table (docs/STAGE-3-alignment-words.csv)
// The ledger defaults to docs/katakata-malay-ledger.csv (Sam's copy of the Kata-Kata ledger, refreshed by Sam), then
// $KATAKATA_LEDGER, then ../katakata/content/ledger/malay-ledger.csv, then ../nagatake-vonhatsune/katakata/... (a read-only
// clone). Ledger rules (⚡ "ChN (extension)" and practice-pool rows are unplaced): scripts/malay-ledger.ts. Nothing outside
// this repo is written.

import fs from 'node:fs';
import path from 'node:path';
import { StoryRunner, type StepResult } from '../src/engine/runner';
import type { Band } from '../src/content/types';
import { readLedger, route, type LedgerRow } from './malay-ledger';

const ROOT = path.resolve(import.meta.dirname, '..');
const PACKS = path.join(ROOT, 'content', 'packs');
const OUT = path.join(ROOT, 'public', 'content', 'ms', 'packs');

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
const RULE = opt('rule') ?? 'new'; // 'old' = step 6a-2, 'new' = step 6a-3 (Sam, 14 Nov 2026: practice-pool rows are unplaced); ⚡ rows are unplaced in both

// ---------- ledger ----------
const ledgerPath = [opt('ledger'), path.join(ROOT, 'docs', 'katakata-malay-ledger.csv'), process.env.KATAKATA_LEDGER, path.join(ROOT, '..', 'katakata', 'content', 'ledger', 'malay-ledger.csv'), path.join(ROOT, '..', 'nagatake-vonhatsune', 'katakata', 'content', 'ledger', 'malay-ledger.csv')].find(
  (p) => p && fs.existsSync(p),
);
if (!ledgerPath) throw new Error('ledger not found: pass --ledger <path to malay-ledger.csv>');

const ledger: LedgerRow[] = readLedger(fs.readFileSync(ledgerPath, 'utf8'), RULE === 'old' ? 'old' : 'new');
const live = ledger.filter((r) => r.status !== 'Retired');

/** Tokens of a headword: slash alternatives each match, brackets ignored. */
const tokenize = (s: string): string[] => [...s.toLowerCase().matchAll(/[\p{L}]+(?:['-][\p{L}]+)*/gu)].map((m) => m[0]);
const phraseIndex = new Map<string, LedgerRow>(); // "tok tok" → row
let maxLen = 1;
for (const r of live) {
  for (const alt of r.malay.split('/')) {
    const toks = tokenize(alt.replace(/\([^)]*\)/g, ' '));
    if (!toks.length) continue;
    maxLen = Math.max(maxLen, toks.length);
    const k = toks.join(' ');
    const old = phraseIndex.get(k);
    // two live rows with one spelling: prefer the one with a placement
    if (!old || (old.chapter === null && r.chapter !== null)) phraseIndex.set(k, r);
  }
}

// ---------- names and non-words (Sam's list in the step 6a-2 report, "Names skipped") ----------
const NAMES = new Set(
  `aini aisyah arif daniel faiz farah hassan jess jie ken kenji kumar lee lily lim ling mila mina mira nira ong priya raju rina siti tan tanaka wei wong
   azula jinx miku gasing ipoh kl kyoto lrt malaysia melaka melbourne osaka pinang sabah sentral tokyo
   bakery co dental grab hanashishou mynet myvi parts skybox smile sunny unlimited seri melayu thai pad mochi
   alpha kilo tango victor whiskey vbk vkb wva em me my jx aa end rm shishi-ou`.split(/\s+/),
);
const DIGITS = new Set('kosong sifar satu dua tiga empat lima enam tujuh lapan sembilan'.split(' '));
const isSkipped = (t: string): boolean => {
  if (NAMES.has(t) || t.length === 1) return true;
  const parts = t.split('-');
  if (parts.length >= 2 && parts.every((p) => p.length <= 2)) return true; // spelled-out letters or syllables: t-a, t-a-n-a-k-a, ta-na-ka
  return parts.length >= 3 && parts.every((p) => DIGITS.has(p)); // a number plate read out digit by digit: lapan-satu-dua
};

// ---------- walking the stories ----------
interface Line { text: string; kind: 'dialogue' | 'narration' | 'choice' | 'game' | 'pattern'; speaker?: string }
const packIds = fs.readdirSync(PACKS).sort();
const episodeLines = new Map<string, { pack: string; band1: Line[]; band2: Line[] }>();
const planned = new Map<string, number | null>();
const courseFiles = new Map<string, Record<string, { chapter: number; plannedChapter: number | null; firstMet: string[] }>>();

for (const packId of packIds) {
  const meta = JSON.parse(fs.readFileSync(path.join(PACKS, packId, 'pack.json'), 'utf8')) as { chapters: { episodes: { id: string; story: string; scenes: { id: string }[] }[] }[] };
  const cf = path.join(PACKS, packId, 'targets', 'ms', 'course.json');
  if (!fs.existsSync(cf)) continue;
  const course = JSON.parse(fs.readFileSync(cf, 'utf8'));
  courseFiles.set(packId, course);
  const data = JSON.parse(fs.readFileSync(path.join(OUT, `${packId}.json`), 'utf8')) as { stories: Record<string, Record<string, Record<string, unknown>>> };
  for (const ep of meta.chapters.flatMap((c) => c.episodes)) {
    const compiled = data.stories[ep.story]?.ms;
    if (!compiled) continue;
    planned.set(ep.id, course[ep.id]?.plannedChapter ?? null);
    const rec = { pack: packId, band1: [] as Line[], band2: [] as Line[] };
    for (const [band, into] of [[1, rec.band1], [2, rec.band2]] as [Band, Line[]][]) {
      for (const scene of ep.scenes) {
        const r = new StoryRunner(compiled);
        r.startScene(scene.id, band);
        const explore = (step: StepResult, depth: number): void => {
          for (const l of step.lines) {
            const kind: Line['kind'] = l.tags.has('game') ? 'game' : l.tags.has('pattern') ? 'pattern' : l.speaker ? 'dialogue' : 'narration';
            into.push({ text: l.text, kind, speaker: l.speaker });
          }
          for (const c of step.choices) into.push({ text: c.text, kind: 'choice' });
          if (step.ended) return;
          if (depth >= 12) throw new Error(`${ep.id}/${scene.id} band ${band}: loop never exits`);
          const saved = r.saveState();
          for (const c of step.choices) {
            r.loadState(saved);
            r.choose(c.index);
            explore(r.step(), depth + 1);
          }
        };
        explore(r.step(), 0);
      }
    }
    episodeLines.set(ep.id, rec);
  }
}

// ---------- matching words to the ledger ----------
const GATE = { di: 9, nya: 2, kah: 2, lah: 2 }; // lah: Sam, 14 Nov 2026 ("your call"): -lah forms like -kah
interface Hit { word: string; row: LedgerRow | null; chapter: number | null; via?: string }

/** One line → its words, each resolved to a ledger row (own row, else the base word of a regular di-, -nya or -kah form). */
function resolve(text: string): Hit[] {
  const toks = tokenize(text);
  const hits: Hit[] = [];
  for (let i = 0; i < toks.length; ) {
    let done = false;
    for (let n = Math.min(maxLen, toks.length - i); n >= 1 && !done; n--) {
      const key = toks.slice(i, i + n).join(' ');
      const row = phraseIndex.get(key);
      if (row) {
        hits.push({ word: key, row, chapter: row.chapter });
        i += n;
        done = true;
      }
    }
    if (done) continue;
    const t = toks[i++];
    if (isSkipped(t)) continue;
    let hit: Hit = { word: t, row: null, chapter: null };
    const tries: [string, string, number][] = [];
    if (/^di[\p{L}]{3,}/u.test(t)) tries.push([t.slice(2), 'di-', GATE.di]);
    if (/[\p{L}]{3,}nya$/u.test(t)) tries.push([t.slice(0, -3), '-nya', GATE.nya]);
    if (/[\p{L}]{3,}kah$/u.test(t)) tries.push([t.slice(0, -3), '-kah', GATE.kah]);
    if (/[\p{L}]{3,}lah$/u.test(t)) tries.push([t.slice(0, -3), '-lah', GATE.lah]);
    for (const [base, via, gate] of tries) {
      const row = phraseIndex.get(base);
      if (row) {
        hit = { word: t, row, chapter: row.chapter === null ? null : Math.max(row.chapter, gate), via };
        break;
      }
    }
    hits.push(hit);
  }
  return hits;
}

// ---------- tags ----------
const tagOf = (epId: string) => {
  const rec = episodeLines.get(epId)!;
  const seen = new Map<string, Hit>();
  for (const l of rec.band1) for (const h of resolve(l.text)) if (!seen.has(h.word)) seen.set(h.word, h);
  const placed = [...seen.values()].filter((h) => h.chapter !== null);
  const need = Math.max(planned.get(epId) ?? 1, ...placed.map((h) => h.chapter!));
  const driver = placed.filter((h) => h.chapter === need).map((h) => h.word).sort();
  const unplaced = [...seen.values()].filter((h) => h.chapter === null);
  const firstMet = unplaced.map((h) => h.word).sort();
  return { chapter: need, firstMet, driver, unplaced };
};

const fmt = (o: unknown) => JSON.stringify(o, null, 2) + '\n';
const changes: string[] = [];
let tagsChanged = 0;
for (const [packId, course] of courseFiles) {
  for (const epId of Object.keys(course)) {
    const was = course[epId];
    const t = tagOf(epId);
    const now = { chapter: t.chapter, plannedChapter: was.plannedChapter, firstMet: t.firstMet };
    const added = now.firstMet.filter((w) => !was.firstMet.includes(w));
    const removed = was.firstMet.filter((w) => !now.firstMet.includes(w));
    if (now.chapter !== was.chapter || added.length || removed.length) {
      tagsChanged++;
      changes.push(`${packId}/${epId}: chapter ${was.chapter} → ${now.chapter}${added.length ? `; firstMet +${added.join(', ')}` : ''}${removed.length ? `; firstMet −${removed.join(', ')}` : ''}${now.chapter !== was.chapter ? `; driver(s): ${t.driver.join(', ')}` : ''}`);
    }
    course[epId] = now;
  }
  if (flag('write')) fs.writeFileSync(path.join(PACKS, packId, 'targets', 'ms', 'course.json'), fmt(course));
}
console.log(`ledger: ${ledgerPath} (${live.length} live rows, ${ledger.length - live.length} retired); rule: ${RULE}`);
console.log(`episodes: ${episodeLines.size}; tags that differ from course.json: ${tagsChanged}${flag('write') ? ' (written)' : ''}`);
for (const c of changes) console.log('  ' + c);
const byChapter: Record<number, number> = {};
for (const course of courseFiles.values()) for (const t of Object.values(course)) byChapter[t.chapter] = (byChapter[t.chapter] ?? 0) + 1;
console.log('chapters:', JSON.stringify(byChapter));

// ---------- the met-first word list (groups a, b, c) ----------
interface WordInfo { word: string; band: 1 | 2; status: 'a' | 'b' | 'c'; ledgerIds: string[]; cards: string[]; eps: Set<string>; packs: Set<string>; lines: { ep: string; text: string; kind: Line['kind']; band: number }[]; kinds: Set<Line['kind']> }
const words = new Map<string, WordInfo>();
for (const [epId, rec] of episodeLines) {
  for (const [band, lines] of [[1, rec.band1], [2, rec.band2]] as [1 | 2, Line[]][]) {
    for (const l of lines) {
      for (const h of resolve(l.text)) {
        if (h.chapter !== null) continue;
        let w = words.get(h.word);
        if (!w) {
          const status = h.row ? (h.row.jambatan ? 'b' : 'a') : 'c';
          w = { word: h.word, band, status, ledgerIds: h.row ? [h.row.id] : [], cards: h.row ? h.row.cards.split(/[;,]\s*/).filter(Boolean) : [], eps: new Set(), packs: new Set(), lines: [], kinds: new Set() };
          words.set(h.word, w);
        }
        if (band < w.band) w.band = band;
        w.eps.add(epId);
        w.packs.add(rec.pack);
        w.kinds.add(l.kind);
        if (!w.lines.some((x) => x.ep === epId && x.text === l.text)) w.lines.push({ ep: epId, text: l.text, kind: l.kind, band });
      }
    }
  }
}
const groups = { a: 0, b: 0, c: 0 };
for (const w of words.values()) groups[w.status]++;
console.log(`met-first words: ${words.size}; (a) ${groups.a}, (b) ${groups.b}, (c) ${groups.c}`);
const out = opt('words-out');
if (out) {
  const rows = [...words.values()].sort((x, y) => x.word.localeCompare(y.word)).map((w) => ({ ...w, eps: [...w.eps].sort(), packs: [...w.packs].sort(), kinds: [...w.kinds].sort() }));
  fs.writeFileSync(out, JSON.stringify(rows, null, 1));
  console.log(`wrote ${out}`);
}

// ---------- the firstMet word status table (Stage 3 alignment, task 3) ----------
const statusOut = opt('status-out');
if (statusOut) {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const table = new Map<string, { row: LedgerRow | null; eps: Set<string> }>();
  for (const [packId, course] of courseFiles) {
    for (const epId of Object.keys(course)) {
      for (const h of tagOf(epId).unplaced) {
        const t = table.get(h.word) ?? { row: h.row, eps: new Set<string>() };
        t.eps.add(`${packId}/${epId}`);
        table.set(h.word, t);
      }
    }
  }
  const lines = ['word,episodes,band,ledger ID,Kata-Kata place,card ID,route'];
  for (const [word, t] of [...table].sort((a, b) => a[0].localeCompare(b[0]))) {
    const band = String(words.get(word)?.band ?? 1);
    lines.push([word, [...t.eps].sort().join('; '), band, t.row?.id ?? '', t.row?.place ?? '', t.row?.cards ?? '', route(t.row)].map(esc).join(','));
  }
  fs.writeFileSync(statusOut, lines.join('\n') + '\n');
  const routes: Record<string, number> = {};
  for (const t of table.values()) {
    const r = route(t.row).replace(/ Ch\d+$/, ' ChN');
    routes[r] = (routes[r] ?? 0) + 1;
  }
  console.log(`wrote ${statusOut}: ${table.size} firstMet words; routes ${JSON.stringify(routes)}`);
}
