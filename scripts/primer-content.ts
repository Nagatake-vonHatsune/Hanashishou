// The English primer: content/primer/en/<NN>-<id>.json → public/content/primer/en/<id>.json + index.json. Checks every
// chapter so writers find mistakes before learners do, checks that each "where next" link points at a real episode or
// Focus grammar pack (and topic), and adds those titles (en, ja, ms) so the app needs no other file to show them.
// Called from build-content.ts. Authoring rules: docs/AUTHORING.md, "English primer".

import fs from 'node:fs';
import path from 'node:path';
import { lengthBias, MAX_LONGEST_SHARE } from '../src/levelcheck';
import { applyFix, parseFix } from '../src/focus/logic';
import { meaningProblem } from '../src/focus/lesson';
import { tiles } from '../src/i18n/text';
import type { GrammarPack, Text3 } from '../src/focus/types';
import type { PrimerChapter, PrimerChapterOut, PrimerIndex, PrimerMeta, PrimerNextOut } from '../src/primer/types';

interface Ctx {
  src: string; // content/
  out: string; // public/content/
  supportLangs: string[]; // non-English support languages (ja, ms)
  err: (where: string, msg: string) => void;
  warn: (where: string, msg: string) => void;
}

/** Limits that keep a chapter short enough for one sitting (about 15 to 20 minutes). */
export const PRIMER_LIMITS = {
  phrases: [6, 14],
  patterns: [1, 3],
  examples: [2, 4],
  lines: [4, 10],
  tasks: [6, 12],
  taskTypes: 3, // at least this many different task types in a chapter
  talkPhrases: [2, 6],
  models: [2, 3],
} as const;
const TASK_TYPES = ['choose', 'fix', 'build', 'listen', 'say'];

function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'ja_en').map(([k, x]) => [k, strip(x)]));
  return v;
}

const readJson = (p: string) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : undefined);

export function buildPrimer(ctx: Ctx): { chapters: number; tasks: number } {
  const dir = path.join(ctx.src, 'primer', 'en');
  const outDir = path.join(ctx.out, 'primer', 'en');
  fs.mkdirSync(outDir, { recursive: true });
  const index: PrimerIndex = { chapters: [] };
  if (!fs.existsSync(dir)) {
    fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index));
    return { chapters: 0, tasks: 0 };
  }
  const { err, warn } = ctx;
  let missingJaEn = 0;
  // A phrase's meaning is a translation of the English phrase itself, so it needs no back-translation.
  const text = (where: string, t: Text3 | undefined, what: string, backTranslate = true) => {
    if (!t?.en?.trim()) return err(where, `${what} needs English text`);
    for (const l of ctx.supportLangs) if (!(t as unknown as Record<string, string>)[l]?.trim()) err(where, `${what} needs ${l} text`);
    if (backTranslate && t.ja && !t.ja_en) missingJaEn++;
  };
  const range = (where: string, n: number, [lo, hi]: readonly [number, number], what: string) => {
    if (n < lo || n > hi) err(where, `needs ${lo} to ${hi} ${what} (has ${n})`);
  };
  const ids = new Set<string>();
  const orders = new Set<number>();
  const taskIds = new Set<string>();
  const choose: { kind: string; options: string[] }[] = [];
  let tasks = 0;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  for (const file of files) {
    const where = `primer/en/${file}`;
    const ch = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as PrimerChapter;
    const m = /^(\d\d)-([a-z0-9-]+)\.json$/.exec(file);
    if (!m) err(where, 'file name must be NN-<id>.json');
    else {
      if (m[2] !== ch.id) err(where, `id "${ch.id}" does not match the file name`);
      if (Number(m[1]) !== ch.order) err(where, `order ${ch.order} does not match the file name`);
    }
    if (ids.has(ch.id)) err(where, 'duplicate chapter id');
    if (orders.has(ch.order)) err(where, 'duplicate order');
    ids.add(ch.id);
    orders.add(ch.order);
    if (!ch.icon?.trim()) err(where, 'needs an icon');
    text(where, ch.title, 'title');
    text(where, ch.summary, 'summary');
    text(where, ch.goal, 'goal');

    range(where, ch.phrases?.length ?? 0, PRIMER_LIMITS.phrases, 'phrases');
    const seen = new Set<string>();
    for (const [i, p] of (ch.phrases ?? []).entries()) {
      const w = `${where} phrase ${i + 1}`;
      if (!p.text?.trim()) err(w, 'needs the English');
      if (seen.has(p.text)) err(w, `"${p.text}" is listed twice`);
      seen.add(p.text);
      text(w, p.gloss, 'meaning', false);
      if (p.note) text(w, p.note, 'note');
    }

    range(where, ch.patterns?.length ?? 0, PRIMER_LIMITS.patterns, 'patterns');
    for (const [i, p] of (ch.patterns ?? []).entries()) {
      const w = `${where} pattern ${i + 1}`;
      if ((p.frame?.match(/___/g) ?? []).length !== 1) err(w, 'frame needs exactly one ___');
      range(w, p.examples?.length ?? 0, PRIMER_LIMITS.examples, 'examples');
      const [a, b] = (p.frame ?? '').split('___').map((s) => s.trim());
      for (const e of p.examples ?? []) if (!e.startsWith(a) || (b && !e.endsWith(b))) err(w, `example "${e}" does not follow the frame "${p.frame}"`);
      text(w, p.note, 'note');
    }

    const d = ch.dialogue;
    text(`${where} dialogue`, d?.title, 'situation');
    range(`${where} dialogue`, d?.lines?.length ?? 0, PRIMER_LIMITS.lines, 'lines');
    if (new Set((d?.lines ?? []).map((l) => l.speaker)).size < 2) err(`${where} dialogue`, 'needs at least two speakers');
    for (const [i, l] of (d?.lines ?? []).entries()) {
      const w = `${where} dialogue line ${i + 1}`;
      if (!l.speaker?.trim() || !l.text?.trim()) err(w, 'needs a speaker and the English');
      for (const lg of ctx.supportLangs) if (!(l.gloss as Record<string, string> | undefined)?.[lg]?.trim()) err(w, `meaning needs ${lg} text`);
    }

    range(where, ch.practice?.length ?? 0, PRIMER_LIMITS.tasks, 'practice tasks');
    if (new Set((ch.practice ?? []).map((t) => t.type)).size < PRIMER_LIMITS.taskTypes) err(where, `practice needs at least ${PRIMER_LIMITS.taskTypes} kinds of task`);
    for (const it of ch.practice ?? []) {
      const w = `${where} ${it.id}`;
      tasks++;
      if (!it.id?.startsWith(`${ch.id}-`)) err(w, `task ids start with the chapter id ("${ch.id}-")`);
      if (taskIds.has(it.id)) err(w, 'duplicate task id');
      taskIds.add(it.id);
      if (!TASK_TYPES.includes(it.type)) err(w, `unknown type "${it.type}"`);
      text(w, it.rule, 'rule note');
      if (it.type === 'choose' || it.type === 'fix' || it.type === 'listen') {
        const [lo, hi] = it.type === 'listen' ? [2, 4] : [3, 4];
        if (it.options.length < lo || it.options.length > hi) err(w, `needs ${lo} to ${hi} options`);
        if (new Set(it.options.map((o) => o.text.toLowerCase())).size !== it.options.length) err(w, 'options must differ');
        it.options.forEach((o, i) => {
          text(`${w} option ${i + 1}`, o.why, 'explanation');
          if (o.meaning) {
            const mp = meaningProblem(o.meaning);
            if (mp) err(`${w} option ${i + 1}`, mp);
            else text(`${w} option ${i + 1}`, o.meaning, 'meaning');
          }
        });
      }
      if (it.type === 'choose') {
        if ((it.prompt.match(/___/g) ?? []).length !== 1) err(w, 'prompt needs exactly one ___');
        choose.push({ kind: 'choice', options: it.options.map((o) => o.text) });
      }
      if (it.type === 'listen' && it.frame !== undefined && (it.frame.match(/___/g) ?? []).length !== 1) err(w, 'frame needs exactly one ___');
      if (it.type === 'fix') {
        const p = parseFix(it.sentence);
        if (p.wrong < 0 || (it.sentence.match(/\[/g) ?? []).length !== 1) err(w, 'sentence needs exactly one [wrong part]');
        if (applyFix(it.sentence, it.options[0].text) !== applyFix(it.corrected, '')) err(w, 'the first option does not turn the sentence into "corrected"');
      }
      if (it.type === 'build') {
        if (tiles(it.target).length < 3) err(w, 'build tasks need at least 3 tiles');
        if (it.hint) text(w, it.hint, 'hint');
      }
      if (it.type === 'say') {
        if (!it.text?.trim()) err(w, 'needs the sentence to say');
        if (!it.focus?.length) err(w, 'needs the focus words');
        for (const f of it.focus ?? []) if (!new RegExp(`\\b${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(it.text)) err(w, `focus word "${f}" is not in the sentence`);
      }
    }

    text(`${where} talk`, ch.talk?.task, 'speaking task');
    range(`${where} talk`, ch.talk?.phrases?.length ?? 0, PRIMER_LIMITS.talkPhrases, 'useful phrases');
    range(`${where} talk`, ch.talk?.models?.length ?? 0, PRIMER_LIMITS.models, 'model answers');

    // Where next: real episodes and Focus grammar packs only, with their titles added.
    const next: PrimerNextOut[] = [];
    if (!(ch.next ?? []).some((n) => n.kind === 'episode')) err(where, 'needs at least one episode in "next"');
    for (const n of ch.next ?? []) {
      const w = `${where} next ${n.kind} ${n.pack}`;
      if (n.kind === 'episode') {
        const pack = readJson(path.join(ctx.src, 'packs', n.pack, 'pack.json')) as { icon: string; chapters: { episodes: { id: string }[] }[] } | undefined;
        if (!pack) { err(w, 'no such pack'); continue; }
        if (!pack.chapters.some((c) => c.episodes.some((e) => e.id === n.episode))) { err(w, `no episode "${n.episode}" in this pack`); continue; }
        const title = { en: '' } as Text3;
        for (const l of ['en', ...ctx.supportLangs]) {
          const s = readJson(path.join(ctx.src, 'packs', n.pack, 'lang', `${l}.json`)) as Record<string, string> | undefined;
          const v = s?.[`episode.${n.episode}.title`];
          if (v) (title as unknown as Record<string, string>)[l] = v;
        }
        if (!title.en) err(w, `episode "${n.episode}" has no English title`);
        next.push({ ...n, title, icon: pack.icon });
      } else if (n.kind === 'focus') {
        const pack = readJson(path.join(ctx.src, 'focus', `${n.pack}.json`)) as GrammarPack | undefined;
        if (!pack) { err(w, 'no such Focus pack (English learners)'); continue; }
        if (pack.kind !== 'grammar') { err(w, 'only grammar packs can be linked'); continue; }
        if (n.topic !== undefined && !pack.topics[n.topic]) { err(w, `no topic "${n.topic}" in this pack`); continue; }
        if (n.topic !== undefined && !pack.items.some((i) => i.topic === n.topic && i.band === 2)) warn(w, `topic "${n.topic}" has no band 2 items (the link opens band 2)`);
        next.push({ ...n, title: pack.title, icon: pack.icon, ...(n.topic ? { topicTitle: pack.topics[n.topic] } : {}) });
      } else err(w, `unknown kind "${(n as { kind: string }).kind}"`);
    }

    const out: PrimerChapterOut = { ...ch, next };
    fs.writeFileSync(path.join(outDir, `${ch.id}.json`), JSON.stringify(strip(out)));
    const meta: PrimerMeta = { id: ch.id, order: ch.order, icon: ch.icon, title: ch.title, summary: ch.summary, phrases: ch.phrases?.length ?? 0, tasks: ch.practice?.length ?? 0 };
    index.chapters.push(strip(meta) as PrimerMeta);
  }
  const bias = lengthBias(choose as never);
  if (bias.total && bias.longest / bias.total > MAX_LONGEST_SHARE + 0.1) err('primer/en', `the right option is the longest in ${bias.longest} of ${bias.total} choose tasks (max ${(MAX_LONGEST_SHARE + 0.1) * 100}%)`);
  if (bias.total && bias.shortest / bias.total > MAX_LONGEST_SHARE + 0.1) err('primer/en', `the right option is the shortest in ${bias.shortest} of ${bias.total} choose tasks (max ${(MAX_LONGEST_SHARE + 0.1) * 100}%)`);
  if (missingJaEn) warn('primer/en', `${missingJaEn} Japanese string(s) without a back-translation (ja_en)`);
  index.chapters.sort((a, b) => a.order - b.order);
  fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index));
  return { chapters: index.chapters.length, tasks };
}
