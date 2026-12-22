// Exam practice: content/exam/en/part<N>.json → public/content/exam/en/reading.json. Checks every set so writers find
// mistakes before learners do: four options, one right answer, the answer letters spread out, the right option not
// usually the longest, Part 6 blanks that match their questions. Called from build-content.ts.

import fs from 'node:fs';
import path from 'node:path';
import { EXAM_PARTS, EXAM_SKILLS, type ExamBank, type ExamPart, type ExamSet } from '../src/exam/types';
import type { Text3 } from '../src/focus/types';

interface Ctx {
  src: string; // content/
  out: string; // public/content/
  err: (where: string, msg: string) => void;
  warn: (where: string, msg: string) => void;
}

const DOC_KINDS = ['email', 'notice', 'ad', 'article', 'chat', 'schedule', 'form', 'letter', 'memo', 'review', 'invoice', 'web'];
/** No answer letter may be right in fewer than this share of a part's questions (or more than the top share). */
export const MIN_LETTER_SHARE = 0.15;
export const MAX_LETTER_SHARE = 0.35;
/** The right option may be the single longest in at most this share of a part's questions. */
export const MAX_LONGEST_SHARE = 0.4;

function strip(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'ja_en').map(([k, x]) => [k, strip(x)]));
  return v;
}

export function buildExam(ctx: Ctx): { sets: number; questions: number } {
  const dir = path.join(ctx.src, 'exam', 'en');
  const outDir = path.join(ctx.out, 'exam', 'en');
  fs.mkdirSync(outDir, { recursive: true });
  const bank: ExamBank = { sets: [] };
  const { err, warn } = ctx;
  const setIds = new Set<string>();
  const qIds = new Set<string>();
  let missingJa = 0;
  let missingMs = 0;
  const text = (where: string, t: Text3 | undefined) => {
    if (!t?.en?.trim()) err(where, 'needs an English explanation');
    if (!t?.ja?.trim()) missingJa++;
    if (!t?.ms?.trim()) missingMs++;
  };
  if (!fs.existsSync(dir)) {
    fs.writeFileSync(path.join(outDir, 'reading.json'), JSON.stringify(bank));
    return { sets: 0, questions: 0 };
  }
  for (const part of EXAM_PARTS) {
    const file = path.join(dir, `part${part}.json`);
    const label = `exam/en/part${part}.json`;
    if (!fs.existsSync(file)) {
      err(label, 'missing');
      continue;
    }
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as { sets: ExamSet[] };
    const letters = [0, 0, 0, 0];
    let longest = 0;
    let count = 0;
    for (const set of data.sets) {
      const w = `${label} ${set.id}`;
      if (!set.id?.trim()) err(label, 'a set has no id');
      if (setIds.has(set.id)) err(w, 'duplicate set id');
      setIds.add(set.id);
      if (set.part !== part) err(w, `part must be ${part}`);
      if (![2, 3, 4].includes(set.band)) err(w, 'band must be 2, 3 or 4');
      const docs = set.docs ?? [];
      for (const [i, d] of docs.entries()) {
        if (!DOC_KINDS.includes(d.kind)) err(`${w} doc ${i + 1}`, `unknown kind "${d.kind}"`);
        if (!d.body?.trim()) err(`${w} doc ${i + 1}`, 'needs a body');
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
        if (q.options?.length !== 4) err(qw, 'needs exactly four options');
        if (new Set(q.options).size !== q.options.length) err(qw, 'options must differ');
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) err(qw, 'answer must be 0 to 3');
        if (!(EXAM_SKILLS as readonly string[]).includes(q.skill)) err(qw, `unknown skill "${q.skill}"`);
        if (part === 5 && (q.prompt?.match(/___/g) ?? []).length !== 1) err(qw, 'prompt needs exactly one ___');
        if (part === 6 && q.prompt) err(qw, 'Part 6 questions have no prompt (the blank is the question)');
        if (part === 7 && !q.prompt?.trim()) err(qw, 'needs a question');
        text(qw, q.why);
        letters[q.answer]++;
        count++;
        const lens = q.options.map((o) => o.length);
        const max = Math.max(...lens);
        if (lens[q.answer] === max && lens.filter((l) => l === max).length === 1) longest++;
      }
      bank.sets.push(set);
    }
    if (count >= 8) {
      letters.forEach((n, i) => {
        if (n / count < MIN_LETTER_SHARE || n / count > MAX_LETTER_SHARE) err(label, `answer (${'ABCD'[i]}) is right in ${n} of ${count} questions (keep each letter between ${MIN_LETTER_SHARE * 100}% and ${MAX_LETTER_SHARE * 100}%)`);
      });
      if (longest / count > MAX_LONGEST_SHARE) err(label, `the right option is the longest in ${longest} of ${count} questions (max ${MAX_LONGEST_SHARE * 100}%)`);
    }
  }
  if (missingJa) warn('exam/en', `${missingJa} explanation(s) have no Japanese yet (English is shown)`);
  if (missingMs) warn('exam/en', `${missingMs} explanation(s) have no Malay yet (English is shown)`);
  fs.writeFileSync(path.join(outDir, 'reading.json'), JSON.stringify(strip(bank)));
  const questions = bank.sets.reduce((n, s) => n + s.questions.length, 0);
  return { sets: bank.sets.length, questions };
}

export type { ExamPart };
