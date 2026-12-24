// The full mock test (SPEC 8.3; Sam, 24 Dec 2026): 200 questions in one sitting, in the shape of the TOEIC Listening &
// Reading test as IIBC's format page gives it (read 24 Dec 2026): listening 6 + 25 + 39 + 30 questions in about 45 minutes,
// reading 30 + 16 + 29 (single texts) + 25 (two or three texts together) in 75. Every learnt language has it. The test can be
// paused and finished another day: its state is a list of set ids, a seed for the order of the options, the answers and the
// time left. Pure functions only: no UI, no store (saving is in ./record.ts).

import { examConcept } from '../concepts';
import { shuffleSessionOptions, type Rng } from './logic';
import { weakestFirst, type ConceptScore } from './mixed';
import { isListening, type ExamBank, type ExamPart, type ExamSet } from './types';

export type MockSection = 'listen' | 'read';
/** One block of the test: how many questions it takes from which sets. */
export interface MockBlock {
  key: string;
  section: MockSection;
  part: ExamPart;
  questions: number;
  /** Part 7 only: one text, or two and three texts together. */
  texts?: 'one' | 'many';
}
export const MOCK_SHAPE: MockBlock[] = [
  { key: '1', section: 'listen', part: 1, questions: 6 },
  { key: '2', section: 'listen', part: 2, questions: 25 },
  { key: '3', section: 'listen', part: 3, questions: 39 },
  { key: '4', section: 'listen', part: 4, questions: 30 },
  { key: '5', section: 'read', part: 5, questions: 30 },
  { key: '6', section: 'read', part: 6, questions: 16 },
  { key: '7a', section: 'read', part: 7, questions: 29, texts: 'one' },
  { key: '7b', section: 'read', part: 7, questions: 25, texts: 'many' },
];
export const MOCK_SECONDS: Record<MockSection, number> = { listen: 45 * 60, read: 75 * 60 };
export const MOCK_QUESTIONS = MOCK_SHAPE.reduce((n, b) => n + b.questions, 0);

export const sectionOf = (set: ExamSet): MockSection => (isListening(set.part) ? 'listen' : 'read');
const inBlock = (b: MockBlock) => (s: ExamSet) => s.part === b.part && (!b.texts || (b.texts === 'many') === ((s.docs?.length ?? 1) > 1));

function shuffle<T>(list: T[], rng: Rng): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Sets whose questions add up to exactly `want`, repeating as little as the bank allows: unseen sets cost nothing, a seen
 * one costs more the more recently it was seen (its place in the order, for each question). Ties fall at random. With no
 * exact fit (a bank too small) it takes as many questions as fit under `want`.
 */
export function chooseSets(pool: ExamSet[], want: number, seen: Record<string, number>, rng: Rng): ExamSet[] {
  const order = [...new Set(pool.map((s) => seen[s.id] ?? 0))].sort((a, b) => a - b);
  const cost = (s: ExamSet) => (seen[s.id] ? (1000 + order.indexOf(seen[s.id])) * s.questions.length : 0);
  // best[n]: the cheapest way found so far to take n questions.
  const best: ({ cost: number; sets: ExamSet[] } | undefined)[] = [{ cost: 0, sets: [] }];
  for (const s of shuffle(pool, rng)) {
    const size = s.questions.length;
    for (let n = want; n >= size; n--) {
      const from = best[n - size];
      if (!from) continue;
      const c = from.cost + cost(s);
      if (!best[n] || c < best[n]!.cost) best[n] = { cost: c, sets: [...from.sets, s] };
    }
  }
  for (let n = want; n > 0; n--) if (best[n]) return best[n]!.sets;
  return [];
}

/**
 * chooseSets, looking one test ahead: while enough unseen questions stay behind for another whole block, it picks so that
 * they can fill it exactly (three- and four-question sets do not always add up).
 */
function chooseAhead(pool: ExamSet[], want: number, seen: Record<string, number>, rng: Rng): ExamSet[] {
  const count = (sets: ExamSet[]) => sets.reduce((n, s) => n + s.questions.length, 0);
  const fresh = pool.filter((s) => !seen[s.id]);
  let first: ExamSet[] | undefined;
  for (let i = 0; i < 40; i++) {
    const sets = chooseSets(pool, want, seen, rng);
    first ??= sets;
    const rest = fresh.filter((s) => !sets.includes(s));
    if (count(rest) < want || count(chooseSets(rest, want, {}, rng)) === want) return sets;
  }
  return first!;
}

/** The sets of one mock, in the order of the test; inside a block the easier bands come first. */
export function pickMock(bank: ExamBank, seen: Record<string, number> = {}, rng: Rng = Math.random): ExamSet[] {
  return MOCK_SHAPE.flatMap((b) => {
    const sets = chooseAhead(bank.sets.filter(inBlock(b)), b.questions, seen, rng);
    return shuffle(sets, rng).sort((x, y) => (x.docs?.length ?? 0) - (y.docs?.length ?? 0) || x.band - y.band);
  });
}

/** Can the bank fill a whole mock? (Every language does; a unit test checks it.) */
export const mockReady = (bank: ExamBank) =>
  MOCK_SHAPE.every((b) => chooseSets(bank.sets.filter(inBlock(b)), b.questions, {}, () => 0.5).reduce((n, s) => n + s.questions.length, 0) === b.questions);

// ---------- the saved test ----------

export interface MockState {
  /** Orders the options, so a test picked up again looks the same. */
  seed: number;
  startedAt: number;
  setIds: string[];
  section: MockSection;
  /** Listening is over and reading has not begun: a break, with no clock running. */
  rest?: boolean;
  /** The set on screen, counted from the start of the section. */
  idx: number;
  left: Record<MockSection, number>; // seconds
  answers: Record<string, number>; // question id → the option picked, in this test's order
  played: string[]; // recordings already heard
  finishedAt?: number;
}

export function newMock(bank: ExamBank, seen: Record<string, number>, now: number, rng: Rng = Math.random): MockState {
  return {
    seed: Math.floor(rng() * 2 ** 31),
    startedAt: now,
    setIds: pickMock(bank, seen, rng).map((s) => s.id),
    section: 'listen',
    idx: 0,
    left: { ...MOCK_SECONDS },
    answers: {},
    played: [],
  };
}

/** A small seeded generator (mulberry32) for one set of one test. */
function seeded(seed: number, id: string): Rng {
  let a = seed >>> 0;
  for (const c of id) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** The test's sets with their options in its own order, the same each time. A set an update removed is left out. */
export function mockSets(bank: ExamBank, m: Pick<MockState, 'seed' | 'setIds'>): ExamSet[] {
  const byId = new Map(bank.sets.map((s) => [s.id, s]));
  return m.setIds.flatMap((id) => {
    const s = byId.get(id);
    return s ? shuffleSessionOptions([s], seeded(m.seed, id)) : [];
  });
}

export const sectionSets = (sets: ExamSet[], section: MockSection) => sets.filter((s) => sectionOf(s) === section);

export interface MockScore {
  right: number;
  total: number;
  unanswered: number;
  sections: Record<MockSection, { right: number; total: number }>;
  byPart: Partial<Record<ExamPart, { right: number; total: number }>>;
  byConcept: ConceptScore[]; // weakest first
}

export function scoreMock(sets: ExamSet[], answers: Record<string, number>, target: string): MockScore {
  const s: MockScore = { right: 0, total: 0, unanswered: 0, sections: { listen: { right: 0, total: 0 }, read: { right: 0, total: 0 } }, byPart: {}, byConcept: [] };
  const by = new Map<string, ConceptScore>();
  for (const set of sets)
    for (const q of set.questions) {
      const concept = examConcept(q, target);
      if (!by.has(concept)) by.set(concept, { concept, right: 0, total: 0 });
      const ok = answers[q.id] === q.answer;
      for (const x of [s, s.sections[sectionOf(set)], (s.byPart[set.part] ??= { right: 0, total: 0 }), by.get(concept)!]) {
        x.total++;
        if (ok) x.right++;
      }
      if (answers[q.id] === undefined) s.unanswered++;
    }
  s.byConcept = [...by.values()].sort(weakestFirst);
  return s;
}

/** Seconds used so far, over both sections. */
export const mockSeconds = (m: Pick<MockState, 'left'>) => Math.round(MOCK_SECONDS.listen - m.left.listen + MOCK_SECONDS.read - m.left.read);
