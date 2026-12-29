// Vocabulary Trainer quiz modes (SPEC 8.1). Questions are generated from card data; every answer has a
// one-line explanation so the quiz teaches as well as tests.

import type { Band, VocabCard } from '../content/types';
import type { VocabEntry } from '../store';

export const QUIZ_MODES = ['synonym', 'antonym', 'best_word', 'usage', 'opposite', 'nuance'] as const;
export type QuizMode = (typeof QUIZ_MODES)[number];
export type ModeChoice = QuizMode | 'mixed';

export interface Question {
  word: string;
  mode: QuizMode;
  sentence?: string; // gap sentence, situation or sentence to oppose
  options: string[];
  answer: number;
  explain: string;
}

export type ModeStats = Record<string, { right: number; total: number }>;

export type Rng = () => number;

export function seededRng(seed: number): Rng {
  let s = seed % 2147483647 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const shuffleWith = <T>(items: T[], rng: Rng): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export function availableModes(card: VocabCard): QuizMode[] {
  const modes: QuizMode[] = ['best_word'];
  if (card.synonyms.length) modes.push('synonym');
  if (card.antonyms.length) modes.push('antonym');
  if (card.usage) modes.push('usage');
  if (card.opposite) modes.push('opposite');
  if (card.nuance) modes.push('nuance');
  return modes;
}

/** Mixed mode leans towards the student's weakest modes (lower accuracy → higher weight). */
export function pickMode(available: QuizMode[], stats: ModeStats, rng: Rng): QuizMode {
  const weights = available.map((m) => {
    const s = stats[m];
    const acc = s && s.total ? s.right / s.total : 0.5;
    return 1.2 - acc;
  });
  let r = rng() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < available.length; i++) {
    r -= weights[i];
    if (r <= 0) return available[i];
  }
  return available[available.length - 1];
}

/** Other headwords of the same part of speech, used as distractors for synonym/antonym questions. */
function otherWords(word: string, card: VocabCard, all: Record<string, VocabCard>, exclude: string[], rng: Rng, n: number): string[] {
  const lower = (xs: string[]) => xs.map((w) => w.toLowerCase());
  const banned = new Set(lower([word, ...card.synonyms, ...card.antonyms, ...exclude]));
  const mine = new Set(lower([word, ...card.synonyms]));
  // Skip headwords that are close in meaning to this word (shared synonyms), so a "wrong" option is never right.
  const related = (w: string, c: VocabCard) => lower([w, ...c.synonyms]).some((x) => mine.has(x));
  const pool = Object.entries(all).filter(([w, c]) => !banned.has(w.toLowerCase()) && !related(w, c));
  const samePos = pool.filter(([, c]) => c.pos === card.pos).map(([w]) => w);
  const rest = pool.filter(([, c]) => c.pos !== card.pos).map(([w]) => w);
  return [...shuffleWith(samePos, rng), ...shuffleWith(rest, rng)].slice(0, n);
}

function build(word: string, mode: QuizMode, sentence: string | undefined, correct: string, wrong: string[], explain: string, rng: Rng): Question {
  const options = shuffleWith([correct, ...wrong.slice(0, 3)], rng);
  return { word, mode, sentence, options, answer: options.indexOf(correct), explain };
}

export function makeQuestion(word: string, card: VocabCard, mode: QuizMode, all: Record<string, VocabCard>, rng: Rng): Question {
  switch (mode) {
    case 'synonym': {
      const syn = card.synonyms[Math.floor(rng() * card.synonyms.length)];
      const note = card.notes?.[syn];
      return build(word, mode, undefined, syn, otherWords(word, card, all, [], rng, 2),
        `"${word}" and "${syn}" are close in meaning${note ? ` (${syn}: ${note})` : ''}.`, rng);
    }
    case 'antonym': {
      const ant = card.antonyms[Math.floor(rng() * card.antonyms.length)];
      // A synonym makes a good trap: it looks related but means the same, not the opposite.
      const trap = card.synonyms.length ? [card.synonyms[0]] : [];
      const note = card.notes?.[ant];
      return build(word, mode, undefined, ant, [...trap, ...otherWords(word, card, all, trap, rng, 2 - trap.length)],
        `"${ant}" is the opposite of "${word}"${note ? ` (${note})` : ''}.`, rng);
    }
    case 'best_word': {
      const answer = card.gap.answer ?? word;
      return build(word, mode, card.gap.sentence, answer, card.gap.distractors,
        card.gap.why ?? `"${answer}" fits: ${card.gap.sentence.replace('___', answer)}`, rng);
    }
    case 'usage': {
      const right = Object.values(card.examples)[0];
      return build(word, mode, undefined, right, card.usage!.wrong, card.usage!.why, rng);
    }
    case 'opposite': {
      const o = card.opposite!;
      return build(word, mode, o.sentence, o.answer, o.distractors, o.why ?? `"${o.answer}" says the opposite of the original.`, rng);
    }
    case 'nuance': {
      const n = card.nuance!;
      const others = n.options.filter((w) => w !== word);
      return build(word, mode, n.situation, word, others, n.why, rng);
    }
  }
}

export function questionFor(word: string, card: VocabCard, choice: ModeChoice, all: Record<string, VocabCard>, stats: ModeStats, rng: Rng): Question {
  const modes = availableModes(card);
  const mode = choice !== 'mixed' && modes.includes(choice) ? choice : pickMode(modes, stats, rng);
  return makeQuestion(word, card, mode, all, rng);
}

const distance = (band: Band, cardBand: Band) => (cardBand === band || cardBand === band + 1 ? 0 : Math.abs(cardBand - band) + 1);

/** Learnt already, here or in Kata-Kata (whose words come with a schedule and no review here yet), so not a new card. */
export const isMet = (e: VocabEntry): boolean => !!e.lastReviewed || e.srs.reps > 0;

/**
 * A short daily review: due cards first (oldest due first), then a few new cards, favouring the student's
 * band and the band above (SPEC 8.1 "link to levels").
 */
export function buildReview(
  deck: Record<string, VocabEntry>,
  cardOf: (e: VocabEntry) => VocabCard | undefined,
  band: Band,
  now: number,
  opts: { max?: number; newMax?: number; mode?: ModeChoice } = {},
): string[] {
  const max = opts.max ?? 15;
  const newMax = opts.newMax ?? 5;
  const entries = Object.values(deck).filter((e) => {
    const c = cardOf(e);
    if (!c) return false;
    return !opts.mode || opts.mode === 'mixed' || availableModes(c).includes(opts.mode);
  });
  const isNew = (e: VocabEntry) => !isMet(e);
  const due = entries.filter((e) => !isNew(e) && e.srs.due <= now).sort((a, b) => a.srs.due - b.srs.due);
  const fresh = entries
    .filter(isNew)
    .sort((a, b) => distance(band, cardOf(a)!.band) - distance(band, cardOf(b)!.band) || a.addedAt - b.addedAt)
    .slice(0, newMax);
  return [...due, ...fresh].slice(0, max).map((e) => e.word);
}

/** Cards to review today: everything due, plus up to `newMax` new cards (matches buildReview). */
export function dueToday(deck: Record<string, VocabEntry>, now = Date.now(), newMax = 5): number {
  const all = Object.values(deck);
  const due = all.filter((e) => isMet(e) && e.srs.due <= now).length;
  const fresh = all.filter((e) => !isMet(e)).length;
  return due + Math.min(fresh, newMax);
}
