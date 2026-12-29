// Shapes of the compiled content that scripts/build-content.ts writes to public/content/.

export type Band = 1 | 2 | 3 | 4;
export const BANDS: Band[] = [1, 2, 3, 4];

export interface SceneMeta {
  id: string; // also the ink knot name
  minutes: number;
  emoji?: string; // a short emoji strip that sets the scene (visual guide, language-neutral)
  bands: Band[]; // bands this scene has choices for (Random picker difficulty filter)
  pattern?: string;
  framework?: string;
  ladders: string[];
  features: string[]; // every ladder feature this scene practises (drives the Evaluator's next step)
  games: string[];
  notes?: { label: string; value: string }[]; // #note facts this scene gives (recap when a later scene is started directly)
}

export interface EpisodeMeta {
  id: string;
  story: string;
  minutes: number;
  scenes: SceneMeta[];
  bands: Band[]; // bands the episode's choices cover
  links?: EpisodeLink[]; // follow-on conversations offered after this one (long sessions)
  emoji?: string; // the episode's emoji, shown in Browse and suggestions
  level?: EpisodeLevel; // how demanding the episode is overall, for picking where to start
}

/** Starter: short everyday exchanges with simple replies. Core: the main range. Stretch: harder, longer, more at stake. */
export const EPISODE_LEVELS = ['starter', 'core', 'stretch'] as const;
export type EpisodeLevel = (typeof EPISODE_LEVELS)[number];

/** A follow-on episode: "keep talking" after the results. packId defaults to the same pack. */
export interface EpisodeLink {
  packId?: string;
  episodeId: string;
}

export interface ChapterMeta {
  id: string;
  episodes: EpisodeMeta[];
}

export interface Character {
  name: string;
  avatar: string;
}

export interface PackMeta {
  id: string;
  order: number;
  icon: string;
  chapters: ChapterMeta[];
}

export type TargetLang = 'en' | 'ja' | 'ms';
export const TARGET_LANGS: TargetLang[] = ['en', 'ja', 'ms'];

export interface FrameworkMeta {
  type: string;
}

export interface ContentIndex {
  builtAt: string;
  languages: string[]; // support languages
  targets: string[]; // languages that can be learnt
  byTarget: Record<string, { packs: PackMeta[] }>;
  packs: PackMeta[]; // the packs for the current target (filled in by the loader)
  frameworks: Record<string, FrameworkMeta>;
}

export interface LadderStep {
  text: string;
  features: string[];
}
export type Ladder = Record<'1' | '2' | '3' | '4', LadderStep>;

/** What is wrong with a wrong reply. The first four are for bands 1 and 2, the rest for bands 3 and 4. */
export type TrapKind = 'meaning' | 'grammar' | 'rude' | 'unclear' | 'register' | 'face' | 'implication' | 'timing' | 'overdone' | 'literal' | 'stance';

/** A wrong reply shown beside the graded right ones at a key moment (traps.json, by ladder key). Never read aloud. */
export interface Trap {
  text: string; // in the language being learnt
  bands: Band[];
  tone: string; // how it sounds on the surface (the tone label), which is not always how it lands
  kind: TrapKind;
  why: Record<string, string>; // the reason, by support language
}

export interface SentenceBuilderData {
  type: 'sentence_builder';
  /** Optional; the only direction is from the front (Sam, 22 Dec 2026: no backwards building). */
  direction?: 'front';
  target: string;
  distractors?: string[];
  /** A dictation (Focus): the screen around the game says what to do and plays the sentence, so the game leaves out its own title and line. */
  dictation?: boolean;
}

export const CHUNK_ROLES = ['opener', 'request', 'reason', 'softener', 'detail', 'time', 'condition', 'check'] as const;
export type ChunkRole = (typeof CHUNK_ROLES)[number];

export interface PhraseFitData {
  type: 'phrase_fit';
  chunks: { text: string; role: ChunkRole }[]; // in correct order
  distractors?: string[];
}

export interface VocabQuizData {
  type: 'vocab_quiz';
  words: string[];
  count?: number;
}

export type MinigameData = SentenceBuilderData | PhraseFitData | VocabQuizData;

export interface VocabCard {
  band: Band;
  pos: string;
  synonyms: string[];
  antonyms: string[];
  notes?: Record<string, string>; // nuance notes on synonyms/antonyms, e.g. { "pressing": "more formal" }
  collocations: string[];
  examples: Record<string, string>; // band → sentence, at least two bands
  gap: { sentence: string; answer?: string; distractors: string[]; why?: string }; // best word
  usage?: { wrong: string[]; why: string }; // correct usage: the first example is the right answer
  opposite?: { sentence: string; answer: string; distractors: string[]; why?: string };
  nuance?: { options: string[]; situation: string; why: string };
}

export interface PackData {
  id: string;
  target: string;
  characters: Record<string, Character>;
  stories: Record<string, Record<string, Record<string, unknown>>>; // storyId → language → compiled ink JSON
  ladders: Record<string, Ladder>;
  minigames: Record<string, MinigameData>;
  vocab: Record<string, VocabCard>;
  furigana?: Furigana; // Japanese only: kanji readings for each line shown on screen
  traps?: Record<string, Trap[]>; // ladder key → wrong replies for that moment
  openers?: Record<string, Opener>; // episodeId → the passage read (or heard) before the conversation starts
}

// ---------- Openers (content/packs/<pack>/openers.json, targets/<lang>/openers.json) ----------

/**
 * What the passage looks like on screen. "scene" is a plain paragraph that sets the scene; the others are shaped like
 * the texts in exam reading and listening sections (TOEIC Part 4/7, SKBMW): a phone message, a notice, an email, an
 * announcement heard over a speaker.
 */
export const OPENER_KINDS = ['scene', 'message', 'notice', 'email', 'announcement'] as const;
export type OpenerKind = (typeof OPENER_KINDS)[number];

/** One comprehension question. The first option is the right answer; the screen shuffles them. */
export interface OpenerCheck {
  q: string;
  options: string[];
}

/**
 * The passage that opens an episode, in the language being learnt. Read on screen or listened to (text-to-speech).
 * `easy` is the version for bands 1 and 2 (falls back to `text`); `easyCheck` likewise for `check`.
 */
export interface Opener {
  kind: OpenerKind;
  title?: string; // a notice heading, an email subject
  from?: string; // who wrote or says it (email sender, the voice on the speaker)
  easy?: string;
  text: string;
  check: OpenerCheck;
  easyCheck?: OpenerCheck;
  /** More questions on the same passage, each answerable from both the easy and the full text. Each time the opener
   *  shows, one question is drawn from the check (or easyCheck) and these, so a replay asks something new. */
  alts?: OpenerCheck[];
}

/** Kanji readings per displayed text: [start, end, reading] spans (UTF-16 offsets into the text). */
export type Furigana = Record<string, [number, number, string][]>;

export type Strings = Record<string, string>;

// ---------- Level Check (content/levelcheck/<target>.json) ----------

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];
export const CHECK_SKILLS = ['words', 'reading', 'listening', 'situations'] as const;
export type CheckSkill = (typeof CHECK_SKILLS)[number];
/** What a words-and-grammar question asks for: fill the gap (default), the closest meaning, the sentence that uses the word
 *  properly, the gap in a short text, or the sentence with a mistake in it. */
export const CHECK_FORMS = ['gap', 'meaning', 'usage', 'text', 'wrong'] as const;
export type CheckForm = (typeof CHECK_FORMS)[number];

/** One question. The first option is the correct answer; the screen shuffles them. */
export interface CheckItem {
  id: string;
  skill: CheckSkill;
  level: CefrLevel;
  idea: string; // what it tests (src/levelcheck/ideas.ts), for the diagnosis and its practice link
  kind?: 'choice' | 'order'; // default choice: pick one of four options (the first is right)
  form?: CheckForm; // words and grammar only; absent = gap
  who?: string; // situations: who is speaking
  passage?: string; // reading: the text to read; words "text": the text with the gap
  script?: { who?: string; text: string }[]; // listening: what the device's voice reads (never shown before the result)
  prompt: string; // empty only for the form "wrong", where the options are the question
  options: string[]; // choice: four options, right one first; order: unused (empty)
  order?: string[]; // order: accepted sentences, tiles separated by spaces (the first sets the tiles)
}

/** Warm-up word for the Level Check: a verb or short phrase at a CEFR level, or a made-up word (level null). */
export interface WarmupWord {
  text: string;
  level: CefrLevel | null; // null: made up, to catch over-claiming
  kind: 'verb' | 'phrase';
}

export interface CheckBank {
  items: CheckItem[];
  warmup?: WarmupWord[];
}

// ---------- Buy time (content/buytime/<target>.json) ----------

export interface BuyTimePhrase {
  text: string;
  good: boolean;
  why?: Record<string, string>; // weak phrases: why, by support language
}
