// Focus results into the existing modules: level signals (SPEC 6.2) and Redo my mistakes. The learner never sees a
// demotion: only a move up is reported back, as in scenes.

import { applySignal } from '../app/signals';
import { SPEAK_VALUES, type SpeakRating } from '../level';
import { clearFocus, missFocus, rightOnConcept } from '../mistakes';
import { currentTarget, getProfile, update } from '../store';
import { feedsLevel, isClean, isStretch } from './logic';
import type { Band } from '../content/types';
import type { FocusBand } from './types';
import type { LessonPlan } from './lesson';

export const unitKey = (pack: string, unit: string) => `${pack}/${unit}`;

/**
 * Whether a Focus run saves anything for the device's learner. A phone run always does. A class run (the screen is
 * on a TV and the learner is a room full of people) does not, unless the "Record for this learner" switch is on.
 * Redo my mistakes is the learner's own practice, so it never asks: it calls the functions below with the default.
 */
export const recordsFor = (s: { focusView?: 'personal' | 'class'; focusRecord?: boolean }) => (s.focusView ?? 'personal') !== 'class' || s.focusRecord === true;

export interface RecordOpts {
  record?: boolean; // false: save nothing (no level signal, no mistake, no unit result). Default true.
}

export interface Recorded {
  levelUp?: Band; // the new band, when this answer moved the learner up
}

function saveUnit(pack: string, unit: string, score: number) {
  update('focus', (f) => {
    const cur = f?.units?.[unitKey(pack, unit)] ?? { tries: 0, right: 0, last: 0, lastRight: false };
    const clean = isClean(score);
    return {
      ...f,
      units: { ...(f?.units ?? {}), [unitKey(pack, unit)]: { tries: cur.tries + 1, right: cur.right + (clean ? 1 : 0), last: Date.now(), lastRight: clean } },
      drafts: f?.drafts ?? {},
    };
  });
}

function signal(kind: 'minigame' | 'speak', band: FocusBand, value: number): Recorded {
  const learner = getProfile().level.band;
  if (!feedsLevel(learner, band)) return {};
  const { change, state } = applySignal({ kind, value, stretch: isStretch(learner, band, value) || undefined });
  return change === 'up' ? { levelUp: state.band } : {};
}

/** How one answer meets Redo my mistakes (see src/mistakes): the concept it tests and, in Redo, which record it
 *  answers. Without a concept (older callers and tests), a clean answer clears the same item's record, as before. */
export interface ConceptOpts {
  concept?: string;
  redo?: boolean; // answered in Redo my mistakes: a right answer clears the concept at once
  repeat?: boolean; // the concept had no other question, so this one was asked again
}

/** A grammar item, an email (gap choices) or a lesson item (`lesson`: `pack` is then the lesson id): minigame
 *  accuracy, and a mistake unless it went perfectly (for a lesson item, a wrong or a blunt pick). With a concept, a
 *  miss joins that concept's record and a clean answer on a question not missed before clears it (src/mistakes). */
export function recordScored(pack: string, unit: string, band: FocusBand, score: number, opts: { mistakes?: boolean; signal?: boolean; lesson?: boolean } & ConceptOpts & RecordOpts = {}): Recorded {
  if (opts.record === false) return {};
  saveUnit(pack, unit, score);
  const target = currentTarget();
  if (opts.mistakes !== false) {
    if (opts.concept) {
      if (isClean(score)) rightOnConcept(target, opts.concept, `${pack}/${unit}`, { redo: opts.redo, repeat: opts.repeat });
      else missFocus({ target, focusPack: pack, unitId: unit, concept: opts.concept, ...(opts.lesson ? { lesson: true } : {}) });
    } else if (isClean(score)) clearFocus(target, pack, unit);
    else missFocus({ target, focusPack: pack, unitId: unit, ...(opts.lesson ? { lesson: true } : {}) });
  }
  // Redo my mistakes does not feed the level (as in scenes): it is practice of something already scored.
  return opts.signal === false ? {} : signal('minigame', band, score);
}

/** One email gap as a question of its concept (email:<lang>:<part>): right register first time or not. Called for
 *  each gap when the email is finished; the email's own score goes through recordScored with mistakes: false. */
export function recordGap(pack: string, gapUnit: string, concept: string, clean: boolean, opts: ConceptOpts & RecordOpts = {}) {
  if (opts.record === false) return;
  const target = currentTarget();
  if (clean) rightOnConcept(target, concept, `${pack}/${gapUnit}`, { redo: opts.redo, repeat: opts.repeat });
  else missFocus({ target, focusPack: pack, unitId: gapUnit, concept });
}

/** A free-talk card: the learner's own speak-aloud rating. */
export function recordTalk(pack: string, unit: string, band: FocusBand, rating: SpeakRating, opts: RecordOpts = {}): Recorded {
  if (opts.record === false) return {};
  const value = SPEAK_VALUES[rating];
  saveUnit(pack, unit, value);
  return signal('speak', band, value);
}

export const unitRecord = (pack: string, unit: string) => getProfile().focus?.units?.[unitKey(pack, unit)];

/** The learner's own email draft. Kept on this device only. A class run neither shows nor changes it: the learner's
 *  private text must not appear on the classroom screen. */
export const draftFor = (emailId: string, opts: RecordOpts = {}) => (opts.record === false ? '' : (getProfile().focus?.drafts?.[emailId] ?? ''));
export const saveDraft = (emailId: string, text: string, opts: RecordOpts = {}) => {
  if (opts.record === false) return;
  update('focus', (f) => ({ ...f, units: f?.units ?? {}, drafts: { ...(f?.drafts ?? {}), [emailId]: text } }));
};

// ---------- where the learner is in a lesson (a reload resumes at the start of the current part) ----------

export interface LessonPos {
  stage: number; // the part the learner was in (resume at its intro card)
  scores: Record<string, number>; // scores of the parts before it
  recorded: string[]; // item and talk-step ids already recorded in this run (never recorded twice)
  at: number;
  plan?: LessonPlan; // the questions of a repeat run (planAgain), so a reload shows the same ones
}

/** A position older than this is a new lesson, not a reload. */
export const LESSON_POS_MAX_AGE = 12 * 60 * 60 * 1000;
// A class run that records nothing keeps its place in this tab only (sessionStorage), never in the learner's profile.
const sessionKey = (lessonId: string) => `hanashishou.lessonPos.${lessonId}`;

export function lessonPos(lessonId: string, opts: RecordOpts = {}, now = Date.now()): LessonPos | undefined {
  let pos: LessonPos | undefined;
  if (opts.record === false) {
    try {
      const raw = sessionStorage.getItem(sessionKey(lessonId));
      pos = raw ? (JSON.parse(raw) as LessonPos) : undefined;
    } catch {
      pos = undefined;
    }
  } else pos = getProfile().focus?.lessons?.[lessonId];
  if (!pos || typeof pos.stage !== 'number' || now - (pos.at ?? 0) > LESSON_POS_MAX_AGE) return undefined;
  return { stage: pos.stage, scores: pos.scores ?? {}, recorded: pos.recorded ?? [], at: pos.at, ...(pos.plan ? { plan: pos.plan } : {}) };
}

export function saveLessonPos(lessonId: string, pos: Omit<LessonPos, 'at'>, opts: RecordOpts = {}) {
  const full: LessonPos = { ...pos, at: Date.now() };
  if (opts.record === false) {
    try {
      sessionStorage.setItem(sessionKey(lessonId), JSON.stringify(full));
    } catch {
      /* private mode or storage blocked: no resume */
    }
    return;
  }
  update('focus', (f) => ({ ...f, units: f?.units ?? {}, drafts: f?.drafts ?? {}, lessons: { ...(f?.lessons ?? {}), [lessonId]: full } }));
}

export function clearLessonPos(lessonId: string, opts: RecordOpts = {}) {
  if (opts.record === false) {
    try {
      sessionStorage.removeItem(sessionKey(lessonId));
    } catch {
      /* nothing to clear */
    }
    return;
  }
  if (!getProfile().focus?.lessons?.[lessonId]) return;
  update('focus', (f) => {
    const lessons = { ...(f?.lessons ?? {}) };
    delete lessons[lessonId];
    return { ...f, units: f?.units ?? {}, drafts: f?.drafts ?? {}, lessons };
  });
}
