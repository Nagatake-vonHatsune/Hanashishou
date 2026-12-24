// Exam practice: content/exam/<lang>/part<N>.json → public/content/exam/<lang>/bank.json. Checks every set so writers find
// mistakes before learners do: the right number of options, one right answer, the answer letters spread out, the right
// option not usually the longest, Part 6 blanks that match their questions, and scripts for the listening parts.
// Japanese texts may carry readings, {漢字|かんじ}; the rest come from content/exam/ja/furigana.json (scripts/exam-furigana.ts).
// Called from build-content.ts.

import fs from 'node:fs';
import path from 'node:path';
import { EXAM_PARTS, EXAM_SKILLS, isListening, optionCount, type ExamBank, type ExamPart, type ExamPicture, type ExamSet } from '../src/exam/types';
import type { Text3 } from '../src/focus/types';
import { splitRuby, type RubySpans } from '../src/i18n/ruby';

interface Ctx {
  src: string; // content/
  out: string; // public/content/
  err: (where: string, msg: string) => void;
  warn: (where: string, msg: string) => void;
}

export const EXAM_LANGS = ['en', 'ms', 'ja'] as const;
/** The languages a learner of each language may read the reasons in (a learner of Malay does not need Malay). */
export const WHY_LANGS: Record<string, string[]> = { en: ['en', 'ja', 'ms'], ms: ['en', 'ja'], ja: ['en', 'ms'] };

const DOC_KINDS = ['email', 'notice', 'ad', 'article', 'chat', 'schedule', 'form', 'letter', 'memo', 'review', 'invoice', 'web'];
/** No answer letter may be right in fewer than this share of a part's questions (or more than the top share). */
export const MIN_LETTER_SHARE = 0.15;
export const MAX_LETTER_SHARE = 0.35;
/** Part 2 has three answers, so each letter's share is higher. */
export const LETTER_SHARE_3: [number, number] = [0.22, 0.45];
/** The right option may be the single longest in at most this share of a part's questions. */
export const MAX_LONGEST_SHARE = 0.4;

const PICTURE_LANGS = ['en', 'ms', 'ja'];
/** A picture is drawn flat, so it stays small: the app keeps every one offline. */
export const MAX_PICTURE_KB = 60;

/** The Part 1 pictures (content/exam/pictures.json): alt text in each interface language and a small file for each. */
function readPictures(ctx: Ctx): Record<string, ExamPicture> {
  const label = 'exam/pictures.json';
  const file = path.join(ctx.src, 'exam', 'pictures.json');
  if (!fs.existsSync(file)) return {};
  const all = (JSON.parse(fs.readFileSync(file, 'utf8')) as { pictures: Record<string, { alt: Record<string, string> }> }).pictures;
  const out: Record<string, ExamPicture> = {};
  for (const [name, p] of Object.entries(all)) {
    for (const l of PICTURE_LANGS) if (!p.alt?.[l]?.trim()) ctx.err(`${label} ${name}`, `has no alt text in "${l}"`);
    const f = path.join(ctx.src, '..', 'public', 'visuals', 'photos', `${name}.webp`);
    if (!fs.existsSync(f)) ctx.err(`${label} ${name}`, `public/visuals/photos/${name}.webp is missing`);
    else if (fs.statSync(f).size > MAX_PICTURE_KB * 1024) ctx.err(`${label} ${name}`, `the picture is over ${MAX_PICTURE_KB} KB`);
    out[name] = { file: name, alt: p.alt };
  }
  return out;
}

/** Drops the reviewers' back-translations and takes the inline readings out of every text into `ruby`. */
function strip(v: unknown, ruby: Record<string, RubySpans>): unknown {
  if (typeof v === 'string') {
    if (!/\{[^{}|]+\|/.test(v)) return v;
    const { text, spans } = splitRuby(v);
    ruby[text] = spans;
    return text;
  }
  if (Array.isArray(v)) return v.map((x) => strip(x, ruby));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'ja_en').map(([k, x]) => [k, strip(x, ruby)]));
  return v;
}

export function buildExam(ctx: Ctx, langs: readonly string[] = EXAM_LANGS): { sets: number; questions: number } {
  const total = { sets: 0, questions: 0 };
  const pictures = readPictures(ctx);
  for (const lang of langs) {
    const r = buildLang(ctx, lang, pictures);
    total.sets += r.sets;
    total.questions += r.questions;
  }
  return total;
}

function buildLang(ctx: Ctx, lang: string, pictures: Record<string, ExamPicture>): { sets: number; questions: number } {
  const dir = path.join(ctx.src, 'exam', lang);
  const outDir = path.join(ctx.out, 'exam', lang);
  fs.mkdirSync(outDir, { recursive: true });
  const bank: ExamBank = { sets: [] };
  const { err, warn } = ctx;
  const setIds = new Set<string>();
  const qIds = new Set<string>();
  const shownPictures = new Set<string>();
  const missing: Record<string, number> = {};
  const text = (where: string, t: Text3 | undefined, what: string) => {
    if (!t?.en?.trim()) err(where, `needs an English ${what}`);
    for (const l of WHY_LANGS[lang] ?? ['en']) if (l !== 'en' && !(t as unknown as Record<string, string> | undefined)?.[l]?.trim()) missing[l] = (missing[l] ?? 0) + 1;
  };
  if (!fs.existsSync(dir)) {
    fs.writeFileSync(path.join(outDir, 'bank.json'), JSON.stringify(bank));
    return { sets: 0, questions: 0 };
  }
  for (const part of EXAM_PARTS) {
    const file = path.join(dir, `part${part}.json`);
    const label = `exam/${lang}/part${part}.json`;
    if (!fs.existsSync(file)) {
      err(label, 'missing');
      continue;
    }
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as { sets: ExamSet[] };
    const size = optionCount(part);
    const letters = Array.from({ length: size }, () => 0);
    let longest = 0;
    let count = 0;
    for (const set of data.sets) {
      const w = `${label} ${set.id}`;
      if (!set.id?.trim()) err(label, 'a set has no id');
      if (setIds.has(set.id)) err(w, 'duplicate set id');
      setIds.add(set.id);
      if (lang !== 'en' && !set.id.startsWith(`${lang}-`)) err(w, `set ids start with "${lang}-", so they never meet another language's`);
      if (set.part !== part) err(w, `part must be ${part}`);
      if (![2, 3, 4].includes(set.band)) err(w, 'band must be 2, 3 or 4');
      const docs = set.docs ?? [];
      const script = set.script ?? [];
      for (const [i, d] of docs.entries()) {
        if (!DOC_KINDS.includes(d.kind)) err(`${w} doc ${i + 1}`, `unknown kind "${d.kind}"`);
        if (!d.body?.trim()) err(`${w} doc ${i + 1}`, 'needs a body');
      }
      if (!isListening(part) && script.length) err(w, 'only the listening parts have a script');
      if (isListening(part)) {
        if (docs.length) err(w, 'a listening set has no text to read');
        if (part === 1) {
          const name = set.picture as unknown as string; // the content file has the picture's name; the bank gets the picture
          if (script.length || set.questions.length !== 1) err(w, 'a Part 1 set is one picture and one question, with no script');
          if (!pictures[name]) err(w, `no picture "${name}" in content/exam/pictures.json`);
          if (shownPictures.has(name)) err(w, `the picture "${name}" already has a question`);
          shownPictures.add(name);
          set.picture = pictures[name];
        } else if (set.picture) err(w, 'only Part 1 has a picture');
        if (script.some((l) => !l.text?.trim())) err(w, 'a line of the script is empty');
        const speakers = new Set(script.map((l) => l.who ?? ''));
        if (part === 2 && (script.length !== 1 || set.questions.length !== 1)) err(w, 'a Part 2 set is one spoken line and one question');
        if (part === 3 && (speakers.size < 2 || script.some((l) => !l.who?.trim()) || script.length < 4)) err(w, 'a Part 3 set is a conversation: four lines or more, two named speakers or more');
        if (part === 4 && speakers.size !== 1) err(w, 'a Part 4 set is a talk by one person');
        if (part > 2) {
          if (set.questions.length !== 3) err(w, 'a conversation or a talk has three questions');
          text(w, set.scene, 'scene line');
        }
      }
      if (part === 5 && (docs.length || set.questions.length !== 1)) err(w, 'a Part 5 set is one question and no text');
      if (part === 6) {
        if (docs.length !== 1) err(w, 'a Part 6 set has exactly one text');
        if (set.questions.length !== 4) err(w, 'a Part 6 set has four questions');
        const blanks = [...(docs[0]?.body ?? '').matchAll(/\{\{(\d)\}\}/g)].map((m) => Number(m[1]));
        if (blanks.join(',') !== '1,2,3,4') err(w, `the text needs blanks {{1}} to {{4}} in order (got ${blanks.join(',') || 'none'})`);
        if (!set.questions.some((q) => q.skill === 'insert')) err(w, 'a Part 6 set needs one sentence-insertion question (skill "insert")');
      }
      if (part === 7) {
        if (docs.length < 1 || docs.length > 3) err(w, 'a Part 7 set has one to three texts');
        if (set.questions.length < 2 || set.questions.length > 5) err(w, 'a Part 7 set has two to five questions');
        if (docs.length > 1 && !set.questions.some((q) => q.skill === 'cross-reference')) err(w, 'a multiple-text set needs one question that joins the texts (skill "cross-reference")');
      }
      for (const q of set.questions) {
        const qw = `${w} ${q.id}`;
        if (!q.id?.trim()) err(w, 'a question has no id');
        if (qIds.has(q.id)) err(qw, 'duplicate question id');
        qIds.add(q.id);
        if (q.options?.length !== size) err(qw, `needs exactly ${size === 4 ? 'four' : 'three'} options`);
        if (new Set(q.options).size !== q.options.length) err(qw, 'options must differ');
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= size) err(qw, `answer must be 0 to ${size - 1}`);
        if (!(EXAM_SKILLS as readonly string[]).includes(q.skill)) err(qw, `unknown skill "${q.skill}"`);
        if (part === 5 && (q.prompt?.match(/___/g) ?? []).length !== 1) err(qw, 'prompt needs exactly one ___');
        if (part === 6 && q.prompt) err(qw, 'Part 6 questions have no prompt (the blank is the question)');
        if (part === 1 && q.prompt) err(qw, 'Part 1 questions have no prompt (the picture is the question)');
        if (part === 2 && q.prompt) err(qw, 'Part 2 questions have no prompt (the spoken line is the question)');
        if ((part === 3 || part === 4 || part === 7) && !q.prompt?.trim()) err(qw, 'needs a question');
        text(qw, q.why, 'explanation');
        letters[q.answer]++;
        count++;
        const lens = q.options.map((o) => splitRuby(o).text.length);
        const max = Math.max(...lens);
        if (lens[q.answer] === max && lens.filter((l) => l === max).length === 1) longest++;
      }
      bank.sets.push(set);
    }
    if (count >= 8) {
      const [lo, hi] = size === 3 ? LETTER_SHARE_3 : [MIN_LETTER_SHARE, MAX_LETTER_SHARE];
      letters.forEach((n, i) => {
        if (n / count < lo || n / count > hi) err(label, `answer (${'ABCD'[i]}) is right in ${n} of ${count} questions (keep each letter between ${lo * 100}% and ${hi * 100}%)`);
      });
      if (longest / count > MAX_LONGEST_SHARE) err(label, `the right option is the longest in ${longest} of ${count} questions (max ${MAX_LONGEST_SHARE * 100}%)`);
    }
  }
  for (const [l, n] of Object.entries(missing)) warn(`exam/${lang}`, `${n} explanation(s) or scene line(s) have no ${l} yet (English is shown)`);
  const inline: Record<string, RubySpans> = {};
  const out = strip(bank, inline) as ExamBank;
  if (lang === 'ja') {
    const f = path.join(dir, 'furigana.json');
    out.readings = { ...inline, ...(fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, 'utf8')) as Record<string, RubySpans>) : {}) };
  }
  fs.writeFileSync(path.join(outDir, 'bank.json'), JSON.stringify(out));
  return { sets: bank.sets.length, questions: bank.sets.reduce((n, s) => n + s.questions.length, 0) };
}

export type { ExamPart };
