// Lesson mode content: content/focus/lessons/<id>.json → public/content/focus/lessons/<id>.json, the lessons in
// focus/index.json, and docs/lesson-review.csv (wrong options that are arguably acceptable English, for Sam).
// The rules live in src/focus/lesson.ts (checkLesson). Used by the content build and by `npm run check:lessons`.

import fs from 'node:fs';
import path from 'node:path';
import { checkLesson, lessonItems, lessonStats, meaningProblem, normalise, reviewCsv, type LessonStats, type ReviewRow } from '../src/focus/lesson';
import type { EmailPack, FocusPack, GrammarPack, Lesson, LessonMeta, Text3 } from '../src/focus/types';
import { hasOptions } from '../src/focus/types';

export interface LessonCheck {
  lessons: Lesson[];
  stats: Record<string, LessonStats>;
  errors: string[];
  reviews: ReviewRow[];
  missing: Record<string, number>; // support-language gaps, for a warning
}

export const lessonsDir = (src: string) => path.join(src, 'focus', 'lessons');
export const reviewFile = (src: string, target = 'en') => path.join(path.dirname(src), 'docs', target === 'en' ? 'lesson-review.csv' : `lesson-review-${target}.csv`);

/** Read and check every lesson. `supportLangs` are the non-English support languages (ja, ms). `focusDir` is the
 *  learnt language's Focus folder (content/focus for English learners, content/focus/targets/<lang> for the others). */
export function checkAllLessons(src: string, supportLangs: string[], focusDir = path.join(src, 'focus'), target = 'en'): LessonCheck {
  const dir = path.join(focusDir, 'lessons');
  const label = path.relative(src, dir).split(path.sep).join('/');
  const res: LessonCheck = { lessons: [], stats: {}, errors: [], reviews: [], missing: {} };
  if (!fs.existsSync(dir)) return res;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  for (const f of files) {
    const lesson = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Lesson;
    if (`${lesson.id}.json` !== f) res.errors.push(`${label}/${f}: id "${lesson.id}" does not match the file name`);
    res.lessons.push(lesson);
  }

  // Sentences marked right anywhere: the grammar packs' right answers, and every lesson's correct options and fixes.
  const known = new Map<string, string>();
  for (const f of fs.readdirSync(focusDir).filter((x) => x.endsWith('.json') && x !== 'self-check.json')) {
    const p = JSON.parse(fs.readFileSync(path.join(focusDir, f), 'utf8')) as GrammarPack;
    if (p.kind !== 'grammar') continue;
    for (const it of p.items) {
      const where = `the ${p.id} pack (${it.id})`;
      if (it.type === 'choose') known.set(normalise(it.prompt.replace('___', it.options[0].text)), where);
      if (it.type === 'fix') known.set(normalise(it.corrected), where);
      if (it.type === 'build') known.set(normalise(it.target), where);
    }
  }
  for (const l of res.lessons)
    for (const st of l.stages ?? [])
      for (const s of st.steps ?? []) {
        if (!('options' in s)) continue;
        for (const o of s.options ?? []) {
          if (o.verdict === 'correct') known.set(normalise(o.text), `${l.id} (${s.id})`);
          if (o.fix) known.set(normalise(o.fix), `${l.id} (${s.id}, as the fix)`);
        }
      }

  const ids = new Set<string>();
  const onText = (t: Text3 | undefined) => {
    if (!t?.en) return;
    for (const lang of supportLangs) if (!(t as unknown as Record<string, string>)[lang]?.trim()) res.missing[lang] = (res.missing[lang] ?? 0) + 1;
    if (supportLangs.includes('ja') && t.ja && !t.ja_en) res.missing.ja_en = (res.missing.ja_en ?? 0) + 1;
  };
  for (const l of res.lessons) {
    if (ids.has(l.id)) res.errors.push(`${label}: duplicate lesson id "${l.id}"`);
    ids.add(l.id);
    const r = checkLesson(l, { knownCorrect: known, onText, target });
    res.errors.push(...r.errors.map((e) => `${label}/${l.id}.json ${e}`));
    res.reviews.push(...r.reviews);
    res.stats[l.id] = lessonStats(l);
  }
  return res;
}

/** Options with a meaning that passes the rule, per lesson and per Focus pack (grammar: choose and fix items; email:
 *  gap options). For the report in npm run check:lessons; the build fails on any option without one. */
export function meaningCounts(src: string, lessons: Lesson[]): { where: string; options: number; withMeaning: number }[] {
  const out: { where: string; options: number; withMeaning: number }[] = [];
  const count = (where: string, opts: { meaning?: Text3 }[]) =>
    out.push({ where, options: opts.length, withMeaning: opts.filter((o) => !meaningProblem(o.meaning)).length });
  for (const l of lessons) count(l.id, lessonItems(l).flatMap(({ item }) => item.options));
  const focusDir = path.join(src, 'focus');
  for (const f of fs.readdirSync(focusDir).filter((x) => x.endsWith('.json') && x !== 'self-check.json').sort()) {
    const p = JSON.parse(fs.readFileSync(path.join(focusDir, f), 'utf8')) as FocusPack;
    if (p.kind === 'grammar') count(`${p.id} (pack)`, (p as GrammarPack).items.flatMap((it) => (hasOptions(it) ? it.options : [])));
    if (p.kind === 'email') count(`${p.id} (pack)`, (p as EmailPack).emails.flatMap((e) => e.gaps.flatMap((g) => g.options)));
  }
  return out;
}

/** Remove reviewer-only fields (ja_en, and the author's review reasons) from the shipped lesson. */
function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) if (k !== 'ja_en' && k !== 'review' && k !== 'decision') o[k] = strip(x);
    return o;
  }
  return v;
}

export function writeReview(src: string, reviews: ReviewRow[], target = 'en') {
  const file = reviewFile(src, target);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const csv = reviewCsv(reviews);
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== csv) fs.writeFileSync(file, csv);
}

interface Ctx {
  src: string;
  out: string;
  focusDir: string; // the learnt language's Focus folder (lessons are in its lessons/ folder)
  outDir: string; // where its Focus is written (public/content/focus or public/content/focus/<lang>)
  target: string; // the learnt language
  packIds: string[];
  supportLangs: string[];
  err: (where: string, msg: string) => void;
  warn: (where: string, msg: string) => void;
}

/** Check and write the lessons; returns their index entries. */
export function buildLessons(ctx: Ctx): LessonMeta[] {
  const res = checkAllLessons(ctx.src, ctx.supportLangs, ctx.focusDir, ctx.target);
  const label = path.relative(ctx.src, path.join(ctx.focusDir, 'lessons')).split(path.sep).join('/');
  for (const e of res.errors) ctx.err('lesson', e);
  const metas: LessonMeta[] = [];
  for (const l of res.lessons) {
    if (l.pack && !ctx.packIds.includes(l.pack)) ctx.err(`${label}/${l.id}.json`, `pack "${l.pack}" is not a Focus pack`);
    const s = res.stats[l.id];
    metas.push({
      id: l.id, pack: l.pack, ...(l.group ? { group: l.group } : {}), icon: l.icon, order: l.order, title: l.title, summary: l.summary, bands: s.bands, minutes: s.minutes,
      stages: l.stages.map((st) => ({ id: st.id, minutes: st.minutes })), items: s.items, options: s.options, wrong: s.wrong, blunt: s.blunt,
    });
    const outFile = path.join(ctx.outDir, 'lessons', `${l.id}.json`);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, JSON.stringify(strip(l)));
  }
  if (res.lessons.length) writeReview(ctx.src, res.reviews, ctx.target);
  for (const [l, n] of Object.entries(res.missing)) ctx.warn(label, `${n} text(s) without ${l === 'ja_en' ? 'a JA → EN back-translation' : `a "${l}" translation`}`);
  if (res.reviews.length) ctx.warn(label, `${res.reviews.length} wrong option(s) to review in ${path.relative(path.dirname(ctx.src), reviewFile(ctx.src, ctx.target))}`);
  return metas.sort((a, b) => a.order - b.order);
}
