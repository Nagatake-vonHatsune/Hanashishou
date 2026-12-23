// Concepts: what each question tests, so Redo my mistakes can ask about the same thing with a different question
// (Sam, 22 Dec 2026: "if they make a mistake, they can review that wrong question and choose the correct answer, and
// then it also tests them on that concept using a different question or questions in the future").
//
// Every question in the app has a concept key. Most are derived from data that was already there; an item may set an
// explicit `concept` to override the derived one. Pure functions only: the app, the build scripts and the unit tests
// (tests/unit/concepts.test.ts, tests/unit/variety.test.ts) share them.
//
//   Focus grammar item        <pack id>:<topic>                      tenses:pp_ps, articles:a_an, ms-aspect:done
//   lesson item               slip:<learnt language>:<error type>     slip:en:preposition, slip:ms:affix
//                             (the error type most of its wrong options share; "register" when its only misses are blunt)
//   email gap                 email:<learnt language>:<part>          email:en:softener
//   exam question             exam:<skill> (English)                  exam:word-form, exam:inference
//                             exam:<learnt language>:<skill>          exam:ms:affix, exam:ja:particle
//   Level Check question      levelcheck:<learnt language>:<skill>:<level>
//   scene minigame            scene-game:<learnt language>:<type>     scene-game:en:sentence_builder
//   scene recall question     recall:<learnt language>:<pack>/<episode>/<label>  (one question each: see docs/variety.md)
//   English primer task       primer:<learnt language>:<chapter>      (practice only: counted for variety, never in Redo)

import { errorTypesFor } from '../focus/types';

export const conceptKey = /^[a-z][a-z0-9_-]*(:[A-Za-z0-9_./-]+)+$/;

/** A Focus grammar item (grammar packs and trouble spots, every learnt language). */
export const grammarConcept = (packId: string, item: { topic: string; concept?: string }) => item.concept ?? `${packId}:${item.topic}`;

/** The topic part of a grammar concept, or undefined when the concept is not that pack's. */
export const topicOfConcept = (packId: string, concept: string) => (concept.startsWith(`${packId}:`) ? concept.slice(packId.length + 1) : undefined);

interface LessonOptionLike {
  verdict?: string;
  error?: string;
}

/**
 * A lesson item: the slip its wrong options test. When the wrong options carry different error types, the one most of
 * them share wins (ties: the order of the learnt language's error types). An item whose only misses are blunt options
 * tests register (good English, wrong for the situation).
 */
export function lessonConcept(target: string, item: { options: LessonOptionLike[]; concept?: string }): string {
  if (item.concept) return item.concept;
  const order = errorTypesFor(target);
  const count = new Map<string, number>();
  for (const o of item.options) if (o.verdict === 'wrong' && o.error) count.set(o.error, (count.get(o.error) ?? 0) + 1);
  if (!count.size) return `slip:${target}:register`;
  const best = [...count.entries()].sort((a, b) => b[1] - a[1] || order.indexOf(a[0]) - order.indexOf(b[0]))[0][0];
  return `slip:${target}:${best}`;
}

/** One gap of a finish-the-email task: its part of the email (opening, purpose, request, softener, closing). */
export const emailGapConcept = (target: string, gap: { part: string; concept?: string }) => gap.concept ?? `email:${target}:${gap.part}`;
/** The id of one email gap as a question: "<email id>/<gap id>". */
export const emailGapId = (emailId: string, gapId: string) => `${emailId}/${gapId}`;
/** The part an email concept asks about ("softener" in email:en:softener). */
export const emailPartOfConcept = (concept: string) => (concept.startsWith('email:') ? concept.split(':')[2] : undefined);

/** An exam practice question: the skill it tests (English keeps the key it had before Malay and Japanese joined). */
export const examConcept = (q: { skill: string; concept?: string }, target = 'en') => q.concept ?? (target === 'en' ? `exam:${q.skill}` : `exam:${target}:${q.skill}`);
/** The skill an exam concept asks about ("affix" in exam:ms:affix), for its name on screen. */
export const skillOfConcept = (concept: string) => (concept.startsWith('exam:') ? concept.split(':').pop() : undefined);

/** A Level Check question: its skill and level (the check is a placement test, so it never goes to Redo my mistakes). */
export const checkConcept = (target: string, item: { skill: string; level: string }) => `levelcheck:${target}:${item.skill}:${item.level}`;

/** A minigame inside a scene (sentence builder, phrase fit, vocabulary quiz). */
export const sceneGameConcept = (target: string, data: { type: string }) => `scene-game:${target}:${data.type}`;
/** The minigame type a scene-game concept asks about. */
export const gameTypeOfConcept = (concept: string) => (concept.startsWith('scene-game:') ? concept.split(':')[2] : undefined);

/** A recall check inside a scene: one fact said earlier in that conversation, so each is its own concept. */
export const recallConcept = (target: string, packId: string, episodeId: string, label: string) => `recall:${target}:${packId}/${episodeId}/${label}`;

/** A practice task in the English primer: its chapter. The primer is practice only, so it never goes to Redo. */
export const primerConcept = (target: string, chapterId: string, task: { concept?: string }) => task.concept ?? `primer:${target}:${chapterId}`;

// ---------- picking a fresh question ----------

export interface Fresh<T> {
  item: T;
  /** No other question of the concept was left: this one was missed before (shown again, options reshuffled). */
  repeat: boolean;
}

/**
 * The question to ask for a concept: one the learner has not missed, preferring `prefer` (the same format, say), then
 * the one seen longest ago (`seen`: when last answered, 0 for never), ties at random. When every question of the concept
 * was missed, the one missed longest ago (never the latest miss when there is another), flagged `repeat`.
 */
export function pickFresh<T>(pool: T[], idOf: (t: T) => string, missed: string[], opts: { prefer?: (t: T) => boolean; seen?: (t: T) => number; rng?: () => number } = {}): Fresh<T> | undefined {
  if (!pool.length) return undefined;
  const rng = opts.rng ?? Math.random;
  const missedSet = new Set(missed);
  const fresh = pool.filter((t) => !missedSet.has(idOf(t)));
  if (!fresh.length) {
    // Oldest miss first; the latest miss only when it is the only question.
    const rank = (t: T) => missed.indexOf(idOf(t));
    const others = pool.length > 1 ? pool.filter((t) => idOf(t) !== missed[missed.length - 1]) : pool;
    return { item: [...others].sort((a, b) => rank(a) - rank(b))[0], repeat: true };
  }
  const keyed = fresh.map((t) => ({ t, p: opts.prefer && !opts.prefer(t) ? 1 : 0, s: opts.seen?.(t) ?? 0, r: rng() }));
  keyed.sort((a, b) => a.p - b.p || a.s - b.s || a.r - b.r);
  return { item: keyed[0].t, repeat: false };
}
