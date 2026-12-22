// "Redo my mistakes": missed questions, kept per learnt language (latest 40), one record per concept (src/concepts).
//
// Growth, not memory (Sam, 22 Dec 2026): after a miss the fix is shown and the learner picks the right answer there
// and then, but that does not clear anything. Redo my mistakes later asks a DIFFERENT question of the same concept
// (fresh sentence, options in a new order); the missed question comes back only when the concept has no other. A right
// answer on a question of the concept the learner has not missed clears it: in Redo at once, in normal play once the
// last miss is at least CLEAR_GAP_MS old (so the next item of the same round does not clear it before any review).
// Cleared, it comes back for spaced checks days later (SPACING_DAYS) before it leaves the list.
//
// Records saved before concepts have neither `concept` nor `missed`: conceptOf and missedOf derive what they can from
// the ids (recall questions at once; Focus items and scene games once their content is loaded, see src/screens/Redo.tsx).

import { getProfile, update, MAX_MISTAKES, type Mistake } from '../store';
import type { TargetLang } from '../content/types';
import { recallConcept } from '../concepts';

const id = () => Math.random().toString(36).slice(2, 10);
type New<K extends Mistake['kind']> = Omit<Extract<Mistake, { kind: K }>, 'id' | 'at' | 'kind'>;

/** In normal play, a right answer clears a concept only when its last miss is at least this old. */
export const CLEAR_GAP_MS = 10 * 60 * 1000;

/**
 * Spaced review (Sam, 22 Dec 2026: «so what students missed comes back days later»): a concept cleared by a right answer
 * on a fresh question is not dropped but comes back in Redo my mistakes after these many days, one question each time; a
 * right answer moves it to the next gap, a miss starts it over, and after the last check it leaves the list. Until a check
 * is due the record waits out of Redo, and right answers on it do not count.
 */
export const SPACING_DAYS = [2, 6, 14];
const DAY = 86_400_000;

/** True when a record can come up in Redo now: not yet cleared, or its spaced check has come round. */
export const isDue = (m: Mistake, now = Date.now()) => m.due === undefined || m.due <= now;

/** The record after a right answer: scheduled for its next spaced check, or null when the last check is passed. */
export function advance(m: Mistake, now = Date.now()): Mistake | null {
  const step = (m.step ?? 0) + 1;
  if (step > SPACING_DAYS.length) return null;
  return { ...m, step, due: now + SPACING_DAYS[step - 1] * DAY };
}

/** Apply `advance` to the records that match (they are due), dropping those that pass their last check. */
function advanceWhere(match: (x: Mistake) => boolean, now: number) {
  update('mistakes', (all) => (all ?? []).flatMap((x) => (match(x) ? (advance(x, now) ?? []) : [x])));
}

const sameTarget = (m: Mistake, target: TargetLang) => m.target === target;

/** The question id a record was made for (before concepts, the only one). */
export function legacyQuestionId(m: Mistake): string {
  switch (m.kind) {
    case 'recall':
      return `${m.packId}/${m.episodeId}/${m.label}`;
    case 'game':
      return `${m.packId}/${m.gameId}`;
    case 'focus':
      return `${m.focusPack}/${m.unitId}`;
    case 'exam':
      return m.questionId;
  }
}

/** The ids of the questions missed on this record's concept. */
export const missedOf = (m: Mistake): string[] => (m.missed?.length ? m.missed : [legacyQuestionId(m)]);

/** The record's concept, where it can be known without loading content (undefined for an old Focus or game record). */
export function conceptOf(m: Mistake): string | undefined {
  if (m.concept) return m.concept;
  if (m.kind === 'recall') return recallConcept(m.target, m.packId, m.episodeId, m.label);
  return undefined;
}

/**
 * A miss on a concept: one record per learnt language and concept. A second miss on the concept adds its question to
 * `missed` and moves the record to the back of the queue. Without a concept, the record is matched by `legacySame`.
 */
function put(m: Mistake, questionId: string, legacySame: (x: Mistake) => boolean) {
  update('mistakes', (all) => {
    const list = all ?? [];
    const same = (x: Mistake) => sameTarget(x, m.target) && (m.concept ? conceptOf(x) === m.concept : legacySame(x));
    const before = list.filter(same).flatMap(missedOf);
    const missed = [...new Set([...before, questionId])];
    return [...list.filter((x) => !same(x)), { ...m, missed }].slice(-MAX_MISTAKES);
  });
}

/**
 * A right answer on a question of a concept. Clears the concept's records when the question is not one the learner
 * missed (or `repeat`: the concept has no other question), and, outside Redo, when the last miss is old enough.
 */
export function rightOnConcept(target: TargetLang, concept: string, questionId: string, opts: { redo?: boolean; repeat?: boolean; now?: number } = {}) {
  const now = opts.now ?? Date.now();
  const clears = (x: Mistake) =>
    sameTarget(x, target) && conceptOf(x) === concept && isDue(x, now) && (opts.repeat || !missedOf(x).includes(questionId)) && (opts.redo || now - x.at >= CLEAR_GAP_MS);
  if (!(getProfile().mistakes ?? []).some(clears)) return;
  advanceWhere(clears, now);
}

/** A clean answer in Redo on a record found by id: its next spaced check, or gone after the last (no-op if not due). */
export function passMistake(mistakeId: string, now = Date.now()) {
  const due = (x: Mistake) => x.id === mistakeId && isDue(x, now);
  if (!(getProfile().mistakes ?? []).some(due)) return;
  advanceWhere(due, now);
}

/** Add a question the learner missed in Redo to a record found by id (its concept may have been derived there). */
export function missAgain(mistakeId: string, concept: string, questionId: string) {
  update('mistakes', (all) => {
    const list = all ?? [];
    const m = list.find((x) => x.id === mistakeId);
    if (!m) return list;
    const missed = [...new Set([...missedOf(m), questionId])];
    // A miss starts the spaced checks over.
    const { step: _step, due: _due, ...rest } = m;
    return [...list.filter((x) => x.id !== mistakeId), { ...rest, concept, missed, at: Date.now() } as Mistake].slice(-MAX_MISTAKES);
  });
}

// ---------- scenes ----------

const sameRecall = (m: Mistake, packId: string, sceneId: string, label: string) => m.kind === 'recall' && m.packId === packId && m.sceneId === sceneId && m.label === label;
const sameGame = (m: Mistake, packId: string, gameId: string) => m.kind === 'game' && m.packId === packId && m.gameId === gameId;

/** A missed recall check. Its concept is the question itself (one fact said earlier in that conversation). */
export function missRecall(m: New<'recall'>) {
  const concept = m.concept ?? recallConcept(m.target, m.packId, m.episodeId, m.label);
  put({ ...m, concept, kind: 'recall', id: id(), at: Date.now() }, `${m.packId}/${m.episodeId}/${m.label}`, (x) => sameRecall(x, m.packId, m.sceneId, m.label));
}

/** A recall check answered right in a scene: the only question of its concept, so it clears once the miss is old enough. */
export function rightRecall(target: TargetLang, packId: string, episodeId: string, label: string, opts: { now?: number } = {}) {
  rightOnConcept(target, recallConcept(target, packId, episodeId, label), `${packId}/${episodeId}/${label}`, { repeat: true, now: opts.now });
}

/** A minigame in a scene with mistakes (`concept`: scene-game:<lang>:<type>). */
export function missGame(m: New<'game'>) {
  put({ ...m, kind: 'game', id: id(), at: Date.now() }, `${m.packId}/${m.gameId}`, (x) => sameGame(x, m.packId, m.gameId));
}

/** Before concepts: a clean recall answer cleared its record at once. Kept for old callers. */
export function clearRecall(target: TargetLang, packId: string, sceneId: string, label: string) {
  if (!(getProfile().mistakes ?? []).some((x) => sameTarget(x, target) && sameRecall(x, packId, sceneId, label))) return;
  update('mistakes', (all) => all.filter((x) => !(sameTarget(x, target) && sameRecall(x, packId, sceneId, label))));
}

export function clearGame(target: TargetLang, packId: string, gameId: string) {
  if (!(getProfile().mistakes ?? []).some((x) => sameTarget(x, target) && sameGame(x, packId, gameId))) return;
  update('mistakes', (all) => all.filter((x) => !(sameTarget(x, target) && sameGame(x, packId, gameId))));
}

export const clearMistake = (mistakeId: string) => update('mistakes', (all) => (all ?? []).filter((x) => x.id !== mistakeId));

/** Mistakes for one learnt language, oldest first (so the longest-waiting come up first), spaced checks not yet due included. */
export const mistakesFor = (target: TargetLang, all = getProfile().mistakes ?? []) => all.filter((m) => m.target === target);
/** The ones Redo my mistakes asks now. */
export const dueMistakesFor = (target: TargetLang, all = getProfile().mistakes ?? [], now = Date.now()) => mistakesFor(target, all).filter((m) => isDue(m, now));
/** The cleared ones waiting for a spaced check, soonest first. */
export const upcomingMistakesFor = (target: TargetLang, all = getProfile().mistakes ?? [], now = Date.now()) =>
  mistakesFor(target, all)
    .filter((m) => !isDue(m, now))
    .sort((a, b) => a.due! - b.due!);

// ---------- Focus packs (src/focus): a grammar item, a lesson item or an email gap that did not go perfectly ----------

const sameFocus = (m: Mistake, focusPack: string, unitId: string) => m.kind === 'focus' && m.focusPack === focusPack && m.unitId === unitId;

export function missFocus(m: New<'focus'>) {
  put({ ...m, kind: 'focus', id: id(), at: Date.now() }, `${m.focusPack}/${m.unitId}`, (x) => sameFocus(x, m.focusPack, m.unitId));
}

/** Before concepts (and for callers that pass none): a clean answer on the same item clears its record. */
export function clearFocus(target: TargetLang, focusPack: string, unitId: string) {
  if (!(getProfile().mistakes ?? []).some((x) => sameTarget(x, target) && sameFocus(x, focusPack, unitId))) return;
  update('mistakes', (all) => all.filter((x) => !(sameTarget(x, target) && sameFocus(x, focusPack, unitId))));
}

// ---------- Exam practice ----------

/** A missed exam question (concept exam:<skill>). */
export function missExam(m: New<'exam'> & { concept: string }) {
  put({ ...m, kind: 'exam', id: id(), at: Date.now() }, m.questionId, (x) => x.kind === 'exam' && x.questionId === m.questionId);
}
