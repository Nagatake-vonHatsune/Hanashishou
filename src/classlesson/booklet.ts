// Class lesson booklets (Sam, 22 Dec 2026: «print out the lesson ala Cikgu Sensai so the digital class can also be made into printed
// materials»). Each class lesson (src/classlesson/plan.ts) prints as a student booklet and a teacher booklet, part by part: the
// warm-up and trouble-spot rounds as worksheet items, each episode's opener and script (the replies the app offers at each choice),
// the Focus lesson's steps, the talk card, and Part 5 exam questions; the teacher copy marks the answers and ends with the key.
//
// What goes on paper is drawn from a seed (the lesson and a version letter, A, B or C), so a student copy and the teacher key of the
// same version always match, and version B is a fresh paper for another class. Pure: no DOM, no state; the screen is
// src/screens/ClassPrint.tsx, which loads the content and draws it.
import type { ExamBank, ExamQuestion } from '../exam/types';
import type { GrammarItem, GrammarPack } from '../focus/types';

export const PRINT_KINDS = ['student', 'teacher'] as const;
export type PrintKind = (typeof PRINT_KINDS)[number];
export const PRINT_VERSIONS = ['A', 'B', 'C'] as const;
export type PrintVersion = (typeof PRINT_VERSIONS)[number];

/** Items a warm-up or trouble-spot round puts on paper. */
export const PAPER_GRAMMAR = 8;
/** Part 5 questions in the exam-style check. */
export const PAPER_EXAM = 6;

/** `#/class/<pack>/<chapter>/<part>/print[/<kind>[-b|-c]]`: no kind is the student booklet, no version is A. Anything else is null. */
export function parsePrintArg(arg: string | undefined): { kind: PrintKind; version: PrintVersion } | null {
  if (!arg) return { kind: 'student', version: 'A' };
  const m = /^(student|teacher)(?:-([abc]))?$/.exec(arg.toLowerCase());
  if (!m) return null;
  return { kind: m[1] as PrintKind, version: (m[2]?.toUpperCase() ?? 'A') as PrintVersion };
}

export const printArg = (kind: PrintKind, version: PrintVersion): string => `${kind}${version === 'A' ? '' : '-' + version.toLowerCase()}`;

/** A small seeded generator (mulberry32), so a printout is the same every time. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The seed of a lesson's printout: the lesson id and the version, hashed. */
export function printSeed(lessonId: string, version: PrintVersion): number {
  let h = 2166136261;
  for (const ch of `${lessonId}#${version}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function shuffled<T>(xs: readonly T[], rng: () => number): T[] {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A shuffled order of `n` options and where the first (the right one, in the content's convention) went. */
export function optionOrder(n: number, rng: () => number, right = 0): { order: number[]; answer: number } {
  const order = shuffled(Array.from({ length: n }, (_, i) => i), rng);
  return { order, answer: order.indexOf(right) };
}

/** Grammar items for a round on paper: up to `n`, mixing the item types the pack has, never the same item twice. Items that need a
 *  screen to work are kept only as paper allows: a `listen` item becomes «your teacher says one; circle it» (the screen draws it). */
export function paperGrammar(pack: GrammarPack, n: number, rng: () => number): GrammarItem[] {
  const byType = new Map<string, GrammarItem[]>();
  for (const it of shuffled(pack.items, rng)) byType.set(it.type, [...(byType.get(it.type) ?? []), it]);
  const lists = [...byType.values()];
  const out: GrammarItem[] = [];
  // Take the types in turns, so a round of 8 has some of each.
  for (let i = 0; out.length < n && lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length && out.length < n) out.push(l[i]);
  return out;
}

/** Part 5 questions for the exam-style check: `n` from different sets, at bands 2 and 3 first. */
export function paperExam(bank: ExamBank, n: number, rng: () => number): ExamQuestion[] {
  const sets = bank.sets.filter((s) => s.part === 5);
  const easy = shuffled(sets.filter((s) => s.band <= 3), rng);
  const hard = shuffled(sets.filter((s) => s.band > 3), rng);
  return [...easy, ...hard].flatMap((s) => s.questions.slice(0, 1)).slice(0, n);
}

/** Option letters on paper. */
export const letter = (i: number): string => 'ABCDEFGH'[i] ?? String(i + 1);

/** `**target**` marks in a Focus model line, split into plain and bold runs. */
export function boldRuns(text: string): Array<{ text: string; bold: boolean }> {
  return text
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((p) => (/^\*\*[^*]+\*\*$/.test(p) ? { text: p.slice(2, -2), bold: true } : { text: p, bold: false }));
}

/** A fix item's sentence without its [brackets], and the bracketed part. */
export function unbracket(sentence: string): { text: string; wrong: string } {
  const m = /^(.*?)\[([^\]]+)\](.*)$/.exec(sentence);
  return m ? { text: `${m[1]}${m[2]}${m[3]}`, wrong: m[2] } : { text: sentence, wrong: '' };
}
