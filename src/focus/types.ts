// Focus packs: targeted practice outside the scene mode (grammar, finish the email, free talk, lessons). English learners'
// packs are in content/focus/, Malay and Japanese learners' in content/focus/targets/<lang>/ (the same formats).
// Authored in content/focus/<pack>.json; the build checks them and writes public/content/focus/.

import type { Band } from '../content/types';

/** A short explanation in English plus the support languages. `ja_en` (a literal back-translation of the
 *  Japanese, for reviewers) is removed by the build. */
export interface Text3 {
  en: string;
  ja?: string;
  ms?: string;
  ja_en?: string;
}

export type FocusBand = Extract<Band, 2 | 3 | 4>;
export const FOCUS_BANDS: FocusBand[] = [2, 3, 4];

export type FocusKind = 'grammar' | 'email' | 'talk';

/** Optional shelf on Focus home: packs in a group are listed under its own heading after the other packs.
 *  'trouble' = trouble spots: English and Malay for Japanese speakers (articles, plurals ...; affixes, the passive ...), Japanese for
 *  Malay speakers (forms, verb pairs, counters ...). */
export const PACK_GROUPS = ['trouble'] as const;
export type PackGroup = (typeof PACK_GROUPS)[number];

interface PackBase {
  id: string;
  kind: FocusKind;
  icon: string;
  order: number;
  group?: PackGroup;
  /** Practice only (the sounds pack): rounds save tries and Redo my mistakes but send no level signal. */
  practice?: boolean;
  title: Text3;
  summary: Text3;
}

// ---------- grammar ----------

/** The eight error types for wrong options (typical slips of Japanese speakers; see src/focus/lesson.ts). A sentence
 *  that is grammatical but too direct for the situation is not an error type: it has the verdict "blunt". */
export const ERROR_TYPES = ['article', 'plural', 'tense', 'preposition', 'word_order', 'dropped_subject', 'agreement', 'false_friend'] as const;
/** Malay learners' error types (typical slips of Japanese speakers learning Malay). */
export const ERROR_TYPES_MS = ['affix', 'aspect', 'preposition', 'word_order', 'plural', 'passive', 'negation', 'false_friend'] as const;
/** Japanese learners' error types (typical slips of Malay speakers learning Japanese). */
export const ERROR_TYPES_JA = ['particle', 'conjugation', 'aspect', 'transitivity', 'keigo', 'counter', 'word_order', 'false_friend'] as const;
export type ErrorType = (typeof ERROR_TYPES)[number] | (typeof ERROR_TYPES_MS)[number] | (typeof ERROR_TYPES_JA)[number];
/** The error types of a learnt language's lessons. */
export const errorTypesFor = (target: string): readonly string[] => (target === 'ms' ? ERROR_TYPES_MS : target === 'ja' ? ERROR_TYPES_JA : ERROR_TYPES);
/** The interface key of an error type's label (add ".why" for its explanation): English learners' types are
 *  lesson.error.<type>, the others lesson.error.<lang>.<type> (the same name can mean a different slip). */
export const errorKey = (error: string, target: string) => (target === 'en' ? `lesson.error.${error}` : `lesson.error.${target}.${error}`);

/** The three verdicts: right; wrong (not good English); blunt (grammatical, but wrong for the situation: too direct). */
export const VERDICTS = ['correct', 'wrong', 'blunt'] as const;
export type VerdictKind = (typeof VERDICTS)[number];
export const MEANING_MAX_WORDS = 20;

/**
 * An option's verdict (Lesson mode, 28 Nov 2026). Correct options carry the band they show (the level ladder: 2 ≈ B1,
 * 3 ≈ B2, 4 ≈ C1); wrong ones carry an error type and a note of 25 words or fewer on why they fail; blunt ones (good
 * English, too direct for the situation) carry a note and the softer version as their fix. Optional, so the grammar
 * packs written before it still load unchanged: without a verdict, the first option is right (see optionVerdict).
 */
export interface VerdictFields {
  verdict?: VerdictKind;
  band?: FocusBand; // correct options: the level this wording shows
  error?: ErrorType; // wrong options
  note?: Text3; // wrong and blunt options: why it fails (English: 25 words or fewer)
  fix?: string; // wrong options: the corrected sentence (needed in a "find the slip" item); blunt options: the softer version
  /** Every option, right or wrong: the key word or phrase and what it means as used here, then why it works or does not
   *  fit ("until = continuing up to a time; for a deadline use 'by'"). English: 20 words or fewer, with " = ". */
  meaning?: Text3;
  review?: string; // wrong options the author thinks are arguably acceptable: why. Goes to docs/lesson-review.csv for Sam.
  decision?: string; // Sam's decision on a review row (written to the CSV's decision column; reviewer-only)
}

export interface Option extends VerdictFields {
  text: string; // "" in a fix item means "delete the word"
  why: Text3;
}

interface ItemBase {
  id: string;
  band: FocusBand;
  topic: string; // key into the pack's topics
  context: string; // the work situation (Malaysia), in English
  rule: Text3; // the short rule note
  concept?: string; // overrides the derived concept "<pack>:<topic>" (src/concepts)
}

/** Choose the right form. The first option is the right one (the screen shuffles them). */
export interface ChooseItem extends ItemBase {
  type: 'choose';
  prompt: string; // contains ___ where the answer goes
  options: Option[];
}

/** Fix the mistake: tap the wrong part (in [brackets]), then choose the correction (first option right). */
export interface FixItem extends ItemBase {
  type: 'fix';
  sentence: string;
  options: Option[];
  corrected: string; // the whole corrected sentence
}

/** Build the sentence with the Sentence Builder minigame. */
export interface BuildItem extends ItemBase {
  type: 'build';
  target: string;
  distractors?: string[];
  direction?: 'front';
  hint?: Text3;
}

/** Hear and pick (sounds packs): the device voice says one option, drawn at random each showing; the learner taps the
 *  one they heard. The options are a minimal set (light, right), so each is a real word with a meaning, and its `why`
 *  says how to make its sound. `frame` (optional) puts the word in a sentence: one ___ where it goes. */
export interface ListenItem extends ItemBase {
  type: 'listen';
  options: Option[];
  frame?: string;
}

/** Say it (sounds packs): hear the sentence (normal and slow), say it aloud, then rate how it went. Nothing is recorded
 *  or uploaded; the rule note is the tip on the sound. `focus` lists the words with the sound (highlighted). */
export interface SayItem extends ItemBase {
  type: 'say';
  text: string;
  focus: string[];
}

export type GrammarItem = ChooseItem | FixItem | BuildItem | ListenItem | SayItem;
/** A grammar item without the pack's labels (band, topic, work context): the task itself, as the English primer uses it
 *  (src/primer). Every GrammarItem is a TaskItem. */
type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type TaskItem = DistOmit<GrammarItem, 'band' | 'topic' | 'context'>;
export type TaskOf<K extends GrammarItem['type']> = Extract<TaskItem, { type: K }>;
/** Item types whose options are tapped (choose, fix, listen). */
export const hasOptions = (it: GrammarItem): it is ChooseItem | FixItem | ListenItem => it.type === 'choose' || it.type === 'fix' || it.type === 'listen';
/** Self-ratings after a say-it item and their scores (Again goes to Redo my mistakes). */
export const SAY_RATINGS = [{ key: 'clear', score: 1 }, { key: 'nearly', score: 0.5 }, { key: 'again', score: 0 }] as const;

export interface GrammarPack extends PackBase {
  kind: 'grammar';
  topics: Record<string, Text3>;
  items: GrammarItem[];
}

// ---------- finish the email ----------

export type Register = 'casual' | 'right' | 'stiff';
export const GAP_PARTS = ['opening', 'purpose', 'request', 'softener', 'closing'] as const;
export type GapPart = (typeof GAP_PARTS)[number];

export interface GapOption {
  text: string;
  register: Register;
  why: Text3;
  meaning?: Text3; // as for VerdictFields.meaning
}

export interface EmailGap {
  id: string; // appears in the body as {{id}}
  part: GapPart;
  options: GapOption[];
  concept?: string; // overrides the derived concept "email:<lang>:<part>" (src/concepts)
}

export interface Email {
  id: string;
  band: FocusBand;
  topic: Text3;
  brief: { who: Text3; why: Text3; relationship: Text3 };
  subject: string;
  body: string; // lines separated by \n, gaps as {{gapId}}
  gaps: EmailGap[];
  write: { part: GapPart; task: Text3; models: Record<FocusBand, string> };
}

export interface EmailPack extends PackBase {
  kind: 'email';
  emails: Email[];
}

// ---------- free talk ----------

export interface TalkCard {
  id: string;
  band: FocusBand;
  topic: Text3;
  questions: string[]; // three guiding questions, in English
  framework: string; // key in content/shared/frameworks.json
  phrases: string[]; // 4 to 6 useful phrases
  models: Record<FocusBand, string>;
}

export interface TalkPack extends PackBase {
  kind: 'talk';
  cards: TalkCard[];
}

export type FocusPack = GrammarPack | EmailPack | TalkPack;

/** One entry in public/content/focus/index.json. */
export interface FocusPackMeta {
  id: string;
  kind: FocusKind;
  icon: string;
  order: number;
  group?: PackGroup;
  practice?: boolean;
  title: Text3;
  summary: Text3;
  bands: FocusBand[];
  count: number;
  perBand: Partial<Record<FocusBand, number>>;
}

// ---------- topic homes (Sam, 30 Dec 2026: "all tenses together and with their dedicated section ... and also the all in one version") ----------

/** The parts of a topic home: a section for each form, forms side by side, and harder uses. The all-in-one run is the home itself. */
export const HOME_PARTS = ['forms', 'contrasts', 'advanced'] as const;
export type HomePart = (typeof HOME_PARTS)[number];
/** The id of the all-in-one run in a home's address: #/focus/topic/<home>/all?mode=mix. No section may use it. */
export const HOME_ALL = 'all';

/** Questions of a pack: all of its items, those of some topics, or items by id (both lists: either is enough). */
export interface HomeSource {
  pack: string;
  topics?: string[];
  ids?: string[];
}

export interface HomeSection {
  id: string;
  part: HomePart;
  title: Text3;
  /** The pattern, in English: "have / has + done". */
  pattern?: string;
  /** What it is for, in a sentence or two: read before the drill. */
  use: Text3;
  /** Words that often come with it. */
  signals?: string[];
  examples: string[];
  /** The slip to look out for. */
  slip?: Text3;
  from: HomeSource[];
}

/** One topic in one place (content/focus/homes/<id>.json). It has no questions of its own: its sections point at the items of the
 *  packs, so an answer here and one in the pack are the same answer (progress, Redo my mistakes, homework). */
export interface TopicHome {
  id: string; // also the id of the pack that the all-in-one run counts as (the topic's main pack)
  icon: string;
  order: number;
  title: Text3;
  summary: Text3;
  /** The packs it brings together, in order: listed inside the home and no longer one by one on Focus home. */
  packs: string[];
  /** The forms at a glance: each cell opens a section. */
  map?: { cols: Text3[]; rows: { label: Text3; cells: { section: string; example: string }[] }[] };
  sections: HomeSection[];
}

/** One entry in index.json's homes. */
export interface TopicHomeMeta extends Pick<TopicHome, 'id' | 'icon' | 'order' | 'title' | 'summary' | 'packs'> {
  sections: number;
  count: number;
  bands: FocusBand[];
}

export interface FocusIndex {
  packs: FocusPackMeta[];
  homes?: TopicHomeMeta[]; // absent in builds before them
  selfCheck: Text3[]; // the email self-check list
  lessons?: LessonMeta[]; // Lesson mode (absent in builds before it)
}

// ---------- lessons (Lesson mode: a 25 to 30 minute lesson, teacher-led in class view or self-paced) ----------

export const STAGE_IDS = ['warmup', 'input', 'controlled', 'freer', 'wrapup'] as const;
export type StageId = (typeof STAGE_IDS)[number];

/** The four item formats: (a) choice, (b) spot the error, (c) near-miss pair, (d) find the Japanese-speaker slip. */
export const LESSON_FORMATS = ['choice', 'spot', 'pair', 'slip'] as const;
export type LessonFormat = (typeof LESSON_FORMATS)[number];

export interface LessonOption extends VerdictFields {
  text: string;
  verdict: VerdictKind;
  why?: Text3; // correct options: optional note on what this level adds
}

interface LessonItemBase {
  id: string;
  band: FocusBand; // the level the item practises
  context?: string; // the situation (Malaysia), in English
  prompt?: string; // English: the question or situation
  options: LessonOption[];
  rule?: Text3;
  concept?: string; // overrides the derived concept "slip:<lang>:<error type>" (src/concepts)
}
/** (a) Tap every sentence that works: correct answers at two or three levels plus one or two wrong ones. */
export interface ChoiceItem extends LessonItemBase { kind: 'choice' }
/** (b) Spot the error: one wrong sentence; the learner says the fixed sentence aloud, then sees the model answers. */
export interface SpotItem extends LessonItemBase { kind: 'spot' }
/** (c) Near-miss pair: two almost identical sentences, one right, one wrong. */
export interface PairItem extends LessonItemBase { kind: 'pair' }
/** (d) Find the slip: a short message of 3 or 4 lines, one with a typical Japanese-speaker mistake (with its fix). */
export interface SlipItem extends LessonItemBase { kind: 'slip'; l1: Text3 }
export type LessonItem = ChoiceItem | SpotItem | PairItem | SlipItem;

/** A model text for noticing (lines with **target forms**), or a recap of points (no lines). */
export interface ModelStep {
  kind: 'model';
  id: string;
  title: Text3;
  lines?: { speaker: string; text: string }[];
  points: Text3[];
}

/** A speaking task: questions, phrases, an optional timer, a self-rating, then model answers at bands 2 to 4. */
export interface TalkStep {
  kind: 'talk';
  id: string;
  band: FocusBand;
  task: Text3;
  questions: string[];
  phrases: string[];
  models: Record<FocusBand, string>;
}

export type LessonStep = ModelStep | TalkStep | LessonItem;

export interface LessonStage {
  id: StageId;
  minutes: number;
  intro: Text3; // what to do in this part (shown on the part's opening card)
  teacher?: Text3; // a tip for the teacher, shown in class view only
  steps: LessonStep[];
}

/** Where a lesson is listed: with the Focus lessons (no group), or under the "Business" or "Daily life" heading (in this
 *  order, after the Focus lessons). */
export const LESSON_GROUPS = ['business', 'daily'] as const;
export type LessonGroup = (typeof LESSON_GROUPS)[number];

export interface Lesson {
  id: string;
  pack?: string; // the Focus pack it deepens
  group?: LessonGroup; // listed under its own heading after the Focus lessons
  icon: string;
  order: number;
  title: Text3;
  summary: Text3;
  goal: Text3;
  stages: LessonStage[];
  /** A second exit check: items for a lesson done again (src/focus/lesson.ts, planAgain). */
  spare?: LessonItem[];
}

/** One entry in index.json's lessons. */
export interface LessonMeta {
  id: string;
  pack?: string;
  group?: LessonGroup;
  icon: string;
  order: number;
  title: Text3;
  summary: Text3;
  bands: FocusBand[];
  minutes: number;
  stages: { id: StageId; minutes: number }[];
  items: number;
  options: number;
  wrong: number;
  blunt?: number; // absent in builds before the "blunt" verdict
}

/** Something to practise in a round: a grammar item, an email or a talk card. */
export type FocusUnit = { id: string; band: FocusBand };
