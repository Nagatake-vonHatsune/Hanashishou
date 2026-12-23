// Mixed test (Exam practice, 試験対策; Sam, 22 Dec 2026: pre-test drill and revision for TOEIC and other proficiency
// tests). A timed set drawn across concepts (src/concepts) from the learnt language's Focus grammar packs (choose the
// form, fix the mistake), Exam Part 5 and, a few per test, Part 6 and 7 questions, scored by concept so the results show which
// ideas the learner is weak on. Pure functions only: no UI, no store (recording is in ./record.ts).

import { examConcept, grammarConcept } from '../concepts';
import type { ChooseItem, FixItem, GrammarPack, Text3 } from '../focus/types';
import { singleQuestionSet, type Rng } from './logic';
import { isListening, type ExamBank, type ExamQuestion, type ExamSet } from './types';

/** The two sizes on offer: questions and the time allowed. */
export const MIXED_SIZES = {
  20: { questions: 20, seconds: 12 * 60 },
  40: { questions: 40, seconds: 25 * 60 },
} as const;
export type MixedSize = keyof typeof MIXED_SIZES;
export const MIXED_SIZE_LIST: MixedSize[] = [20, 40];
/** Route kind for a size ("mixed-20"), and back. */
export const mixedKind = (size: MixedSize) => `mixed-${size}`;
export const parseMixedKind = (kind?: string): MixedSize | undefined => MIXED_SIZE_LIST.find((s) => kind === mixedKind(s));

/**
 * At most this share of a test reads a text (Part 6 or 7): those take far longer than a sentence, and the test should
 * leave time for every question. 20 questions: 4 texts; 40 questions: 8 (one for each reading skill).
 */
export const DOC_SHARE = 0.2;
export const maxDocs = (size: number) => Math.round(size * DOC_SHARE);

/** A question the mixed test can ask, as authored. `id` is the id Redo my mistakes knows it by. */
export type MixedSource =
  | { src: 'focus'; id: string; concept: string; packId: string; item: ChooseItem | FixItem }
  | { src: 'exam'; id: string; concept: string; set: ExamSet; q: ExamQuestion };

/** A question in one test: options in this test's order (`answer` follows the right one). */
export interface MixedQuestion {
  id: string;
  concept: string;
  source: MixedSource;
  options: string[]; // a fix item's "" means "delete the word" (the screen labels it)
  answer: number;
  /** For an exam question: its set (Part 6 and 7 with their texts) holding just this question, options in this test's order. */
  set?: ExamSet;
  /** For a Focus item: the option index as authored for each shown option (to find its explanation). */
  order: number[];
}

/** Reads a text (Part 6 or 7), so it counts against maxDocs. */
export const readsText = (s: MixedSource) => s.src === 'exam' && s.set.part !== 5;

/**
 * Everything the mixed test can ask: the choose and fix items of the grammar packs (not practice-only packs such as the
 * sounds packs), and every reading question of the exam bank (Part 6 and 7 as a single question with its text). The
 * listening parts are left out, so the test can be taken anywhere.
 */
export function mixedPool(packs: GrammarPack[], bank: ExamBank, target = 'en'): MixedSource[] {
  const out: MixedSource[] = [];
  for (const pack of packs) {
    if (pack.kind !== 'grammar' || pack.practice) continue;
    for (const item of pack.items) {
      if ((item.type !== 'choose' && item.type !== 'fix') || item.options.length < 2) continue;
      out.push({ src: 'focus', id: `${pack.id}/${item.id}`, concept: grammarConcept(pack.id, item), packId: pack.id, item });
    }
  }
  for (const set of bank.sets) {
    if (isListening(set.part)) continue;
    for (const q of set.questions) {
      const one = singleQuestionSet(set, q.id);
      if (one) out.push({ src: 'exam', id: q.id, concept: examConcept(q, target), set: one, q });
    }
  }
  return out;
}

/** The concepts a pool can test (each name needs a label: see conceptLabel in the screen). */
export const mixedConcepts = (pool: MixedSource[]) => [...new Set(pool.map((s) => s.concept))];

function shuffle<T>(list: T[], rng: Rng): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const rightIndex = (s: MixedSource) => (s.src === 'focus' ? 0 : s.q.answer); // Focus items: the first option is right
const optionTexts = (s: MixedSource) => (s.src === 'focus' ? s.item.options.map((o) => o.text) : s.q.options);

/** One question with its options in a new order. */
export function shuffleQuestion(s: MixedSource, rng: Rng = Math.random): MixedQuestion {
  const texts = optionTexts(s);
  const order = shuffle(texts.map((_, i) => i), rng);
  const options = order.map((i) => texts[i]);
  const answer = order.indexOf(rightIndex(s));
  const q: MixedQuestion = { id: s.id, concept: s.concept, source: s, options, answer, order };
  if (s.src === 'exam') q.set = { ...s.set, questions: [{ ...s.q, options, answer }] };
  return q;
}

/** Display order: sentences first (Focus items and Part 5, mixed together), then Part 6, then Part 7 (as in the test). */
const section = (s: MixedSource) => (s.src === 'focus' ? 0 : s.set.part === 5 ? 0 : s.set.part === 6 ? 1 : 2);

export interface BuildOpts {
  /** Concepts with a pending Redo mistake, in the order they should come first. */
  pending?: string[];
  /** Question ids of the learner's last mixed test: used only when a concept has nothing else. */
  last?: Iterable<string>;
  rng?: Rng;
}

/**
 * Build one test of `size` questions. Concepts take turns (round-robin): each pass asks one question of each concept,
 * the concepts with a pending Redo mistake first and the others in a random order, until the test is full. No question
 * twice in a test; questions from the last test only when the concept has no other; at most maxDocs(size) questions
 * read a text. Options are shuffled. The result is ordered as the test shows it (sentences, then texts).
 */
export function buildMixedTest(pool: MixedSource[], size: number, opts: BuildOpts = {}): MixedQuestion[] {
  const rng = opts.rng ?? Math.random;
  const last = new Set(opts.last ?? []);
  const byConcept = new Map<string, MixedSource[]>();
  for (const s of shuffle(pool, rng)) {
    const list = byConcept.get(s.concept) ?? [];
    if (!list.some((x) => x.id === s.id)) list.push(s); // the same question twice in the pool counts once
    byConcept.set(s.concept, list);
  }
  const pending = [...new Set(opts.pending ?? [])].filter((c) => byConcept.has(c));
  const docCap = maxDocs(size);
  const used = new Set<string>();
  const picked: MixedSource[] = [];
  let docs = 0;
  while (picked.length < size) {
    const rest = shuffle([...byConcept.keys()].filter((c) => !pending.includes(c)), rng);
    let added = 0;
    for (const concept of [...pending, ...rest]) {
      if (picked.length >= size) break;
      const open = byConcept.get(concept)!.filter((s) => !used.has(s.id) && (docs < docCap || !readsText(s)));
      if (!open.length) continue;
      // Not in the last test first, then a sentence before a text (shorter), else the shuffled pool order.
      const best = [...open].sort((a, b) => Number(last.has(a.id)) - Number(last.has(b.id)) || Number(readsText(a)) - Number(readsText(b)))[0];
      used.add(best.id);
      picked.push(best);
      if (readsText(best)) docs++;
      added++;
    }
    if (!added) break; // the pool is used up
  }
  // Sentences shuffled together; the texts after them, each set's questions side by side.
  const ordered = [
    ...shuffle(picked.filter((s) => section(s) === 0), rng),
    ...[1, 2].flatMap((sec) => picked.filter((s) => section(s) === sec).sort((a, b) => (a.src === 'exam' && b.src === 'exam' ? a.set.id.localeCompare(b.set.id) : 0))),
  ];
  return ordered.map((s) => shuffleQuestion(s, rng));
}

// ---------- scoring ----------

export interface ConceptScore {
  concept: string;
  right: number;
  total: number;
}

export interface MixedScore {
  right: number;
  total: number;
  unanswered: number;
  byConcept: ConceptScore[]; // weakest first
}

/** Weakest first: the lowest share right, then the most missed, then the most asked; ties by concept key. */
export const weakestFirst = (a: ConceptScore, b: ConceptScore) =>
  a.right / a.total - b.right / b.total || b.total - b.right - (a.total - a.right) || b.total - a.total || a.concept.localeCompare(b.concept);

/** `answers`: question id → the option picked, in this test's order. No answer (time ran out) is not right. */
export function scoreMixed(questions: MixedQuestion[], answers: Record<string, number>): MixedScore {
  const by = new Map<string, ConceptScore>();
  let right = 0;
  let unanswered = 0;
  for (const q of questions) {
    const c = by.get(q.concept) ?? { concept: q.concept, right: 0, total: 0 };
    c.total++;
    if (answers[q.id] === q.answer) {
      c.right++;
      right++;
    }
    if (answers[q.id] === undefined) unanswered++;
    by.set(q.concept, c);
  }
  return { right, total: questions.length, unanswered, byConcept: [...by.values()].sort(weakestFirst) };
}

/** The explanation of a Focus option shown at `index` in this test (undefined for an exam question). */
export function focusWhy(q: MixedQuestion, index: number): Text3 | undefined {
  if (q.source.src !== 'focus') return undefined;
  return q.source.item.options[q.order[index]]?.why;
}

/** The pending concepts in Redo my mistakes, oldest first, from records and a way to find a record's concept. */
export function pendingConcepts<M>(mistakes: M[], conceptOfRecord: (m: M) => string | undefined): string[] {
  const out: string[] = [];
  for (const m of mistakes) {
    const c = conceptOfRecord(m);
    if (c && !out.includes(c)) out.push(c);
  }
  return out;
}
