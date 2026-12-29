// Every question in the authored content, with its concept (src/concepts), so the variety check can count how many
// different questions each concept has. Reads content/ directly (no build needed). Used by tests/unit/variety.test.ts,
// tests/unit/concepts.test.ts and scripts/variety-doc.ts (docs/variety.md).

import fs from 'node:fs';
import path from 'node:path';
import { checkConcept, emailGapConcept, emailGapId, examConcept, grammarConcept, lessonConcept, primerConcept, recallConcept, sceneGameConcept } from '../src/concepts';
import { isItem } from '../src/focus/lesson';
import type { EmailPack, FocusPack, Lesson } from '../src/focus/types';
import type { ExamBank } from '../src/exam/types';
import type { CheckBank, MinigameData } from '../src/content/types';
import type { PrimerChapter } from '../src/primer/types';

const ROOT = path.resolve(import.meta.dirname, '..');
const C = (...p: string[]) => path.join(ROOT, 'content', ...p);
const readJson = <T>(f: string): T => JSON.parse(fs.readFileSync(f, 'utf8')) as T;
const jsonFiles = (dir: string) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(dir, f)) : []);

export const TARGETS = ['en', 'ms', 'ja'] as const;

export type QuestionKind = 'grammar' | 'lesson' | 'email-gap' | 'exam' | 'levelcheck' | 'scene-game' | 'recall' | 'primer';

export interface Question {
  kind: QuestionKind;
  target: string;
  id: string; // unique within its kind and learnt language
  concept: string;
  text: string; // what makes it a different question (the sentence, the options), for counting distinct questions
  source: string; // the file, relative to the repository
}

const rel = (f: string) => path.relative(ROOT, f);
const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

function focusDir(target: string) {
  return target === 'en' ? C('focus') : C('focus', 'targets', target);
}

function focusQuestions(target: string): Question[] {
  const out: Question[] = [];
  for (const f of jsonFiles(focusDir(target))) {
    const pack = readJson<FocusPack | unknown[]>(f);
    if (Array.isArray(pack) || !pack || typeof pack !== 'object' || !('kind' in pack)) continue;
    if (pack.kind === 'grammar') {
      for (const it of pack.items) {
        const body =
          it.type === 'choose' ? it.prompt : it.type === 'fix' ? it.sentence : it.type === 'build' ? it.target : it.type === 'say' ? it.text : `${it.frame ?? ''} ${it.options.map((o) => o.text).join('|')}`;
        out.push({ kind: 'grammar', target, id: `${pack.id}/${it.id}`, concept: grammarConcept(pack.id, it), text: norm(`${it.type}: ${body}`), source: rel(f) });
      }
    } else if (pack.kind === 'email') {
      for (const e of (pack as EmailPack).emails)
        for (const g of e.gaps)
          out.push({ kind: 'email-gap', target, id: `${pack.id}/${emailGapId(e.id, g.id)}`, concept: emailGapConcept(target, g), text: norm(g.options.map((o) => o.text).join('|')), source: rel(f) });
    }
  }
  for (const f of jsonFiles(path.join(focusDir(target), 'lessons'))) {
    const lesson = readJson<Lesson>(f);
    for (const st of lesson.stages)
      for (const s of st.steps) {
        if (!isItem(s)) continue;
        out.push({ kind: 'lesson', target, id: `${lesson.id}/${s.id}`, concept: lessonConcept(target, s), text: norm(`${s.prompt ?? ''} ${s.options.map((o) => o.text).join('|')}`), source: rel(f) });
      }
  }
  return out;
}

function examQuestions(target: string): Question[] {
  const out: Question[] = [];
  for (const f of jsonFiles(C('exam', target))) {
    if (path.basename(f) === 'furigana.json') continue;
    const bank = readJson<ExamBank>(f);
    for (const set of bank.sets)
      for (const q of set.questions) {
        const asks = q.prompt ?? (set.part === 2 ? set.script?.map((l) => l.text).join(' ') : undefined) ?? (set.part === 1 ? `picture ${String(set.picture)}` : undefined) ?? set.id;
        out.push({ kind: 'exam', target, id: q.id, concept: examConcept(q, target), text: norm(`${asks} ${q.options.join('|')}`), source: rel(f) });
      }
  }
  return out;
}

/** English primer practice tasks (content/primer/<lang>/<chapter>.json). */
function primerQuestions(target: string): Question[] {
  const out: Question[] = [];
  for (const f of jsonFiles(C('primer', target))) {
    const ch = readJson<PrimerChapter | Record<string, unknown>>(f) as PrimerChapter;
    if (!Array.isArray(ch.practice)) continue;
    for (const it of ch.practice) {
      const body =
        it.type === 'choose' ? it.prompt : it.type === 'fix' ? it.sentence : it.type === 'build' ? it.target : it.type === 'say' ? it.text : `${it.frame ?? ''} ${it.options.map((o) => o.text).join('|')}`;
      out.push({ kind: 'primer', target, id: `${ch.id}/${it.id}`, concept: primerConcept(target, ch.id, it), text: norm(`${it.type}: ${body}`), source: rel(f) });
    }
  }
  return out;
}

function checkQuestions(target: string): Question[] {
  const f = C('levelcheck', `${target}.json`);
  if (!fs.existsSync(f)) return [];
  return readJson<CheckBank>(f).items.map((it) => ({
    kind: 'levelcheck' as const,
    target,
    id: it.id,
    concept: checkConcept(target, it),
    text: norm(`${it.passage ?? ''} ${(it.script ?? []).map((l) => l.text).join(' ')} ${it.prompt} ${it.options.join('|')} ${(it.order ?? []).join('|')}`),
    source: rel(f),
  }));
}

/** Pack folders: content/packs/<pack> (English) and content/packs/<pack>/targets/<lang> (Malay, Japanese). */
function packDirs(target: string): { pack: string; dir: string; story: string }[] {
  return fs
    .readdirSync(C('packs'))
    .filter((p) => fs.statSync(C('packs', p)).isDirectory())
    .sort()
    .map((p) => (target === 'en' ? { pack: p, dir: C('packs', p), story: C('packs', p, 'story', 'en') } : { pack: p, dir: C('packs', p, 'targets', target), story: C('packs', p, 'targets', target, 'story') }))
    .filter((x) => fs.existsSync(x.dir));
}

function sceneQuestions(target: string): Question[] {
  const out: Question[] = [];
  for (const { pack, dir, story } of packDirs(target)) {
    const mf = path.join(dir, 'minigames.json');
    if (fs.existsSync(mf)) {
      for (const [id, data] of Object.entries(readJson<Record<string, MinigameData>>(mf))) {
        const body = data.type === 'sentence_builder' ? data.target : data.type === 'phrase_fit' ? data.chunks.map((c) => c.text).join(' ') : data.words.join('|');
        out.push({ kind: 'scene-game', target, id: `${pack}/${id}`, concept: sceneGameConcept(target, data), text: norm(body), source: rel(mf) });
      }
    }
    if (!fs.existsSync(story)) continue;
    for (const f of fs.readdirSync(story).filter((x) => x.endsWith('.ink')).sort()) {
      const episode = f.replace(/\.ink$/, '');
      for (const line of fs.readFileSync(path.join(story, f), 'utf8').split('\n')) {
        const m = /#recall:\s*([\w-]+)/.exec(line);
        if (m) out.push({ kind: 'recall', target, id: `${pack}/${episode}/${m[1]}`, concept: recallConcept(target, pack, episode, m[1]), text: norm(line), source: rel(path.join(story, f)) });
      }
    }
  }
  return out;
}

/** Every question in the content, in a stable order. */
export function allQuestions(): Question[] {
  return [...TARGETS.flatMap((t) => [...focusQuestions(t), ...checkQuestions(t), ...sceneQuestions(t), ...primerQuestions(t)]), ...TARGETS.flatMap(examQuestions)];
}

export interface ConceptCount {
  concept: string;
  kind: QuestionKind;
  target: string;
  questions: number; // distinct questions (by text)
  ids: string[];
}

/** Distinct questions per concept. */
export function conceptCounts(qs = allQuestions()): ConceptCount[] {
  const by = new Map<string, { kind: QuestionKind; target: string; texts: Set<string>; ids: string[] }>();
  for (const q of qs) {
    const cur = by.get(q.concept) ?? { kind: q.kind, target: q.target, texts: new Set<string>(), ids: [] };
    cur.texts.add(q.text);
    cur.ids.push(q.id);
    by.set(q.concept, cur);
  }
  return [...by.entries()].map(([concept, c]) => ({ concept, kind: c.kind, target: c.target, questions: c.texts.size, ids: c.ids })).sort((a, b) => a.concept.localeCompare(b.concept));
}

/** The fewest different questions a concept should have, so Redo my mistakes always has a fresh one to ask. */
export const MIN_VARIANTS = 6;

/**
 * Concepts that cannot reach MIN_VARIANTS, each with the reason. A key ending in ":" covers every concept that starts
 * with it. Keep this list short: write more questions before adding to it.
 */
export const VARIETY_ALLOWLIST: Record<string, string> = {
  // A recall check asks about one fact said earlier in that very conversation ("Which gate did the driver say?"), so it
  // is its own concept: another question would need another conversation. Redo asks it again with the options in a new
  // order, and the spaced review of the episode (src/review) asks it again in context.
  'recall:': 'one fact from one conversation; asked again in a new order, and in context when the episode comes back for review',
};

export const allowlisted = (concept: string) => Object.keys(VARIETY_ALLOWLIST).find((k) => (k.endsWith(':') ? concept.startsWith(k) : concept === k));
