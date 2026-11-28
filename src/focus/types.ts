// Focus packs: targeted practice outside the scene mode (grammar, finish the email, free talk). English only.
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

interface PackBase {
  id: string;
  kind: FocusKind;
  icon: string;
  order: number;
  title: Text3;
  summary: Text3;
}

// ---------- grammar ----------

export interface Option {
  text: string; // "" in a fix item means "delete the word"
  why: Text3;
}

interface ItemBase {
  id: string;
  band: FocusBand;
  topic: string; // key into the pack's topics
  context: string; // the work situation (Malaysia), in English
  rule: Text3; // the short rule note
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
  direction?: 'front' | 'back';
  hint?: Text3;
}

export type GrammarItem = ChooseItem | FixItem | BuildItem;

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
}

export interface EmailGap {
  id: string; // appears in the body as {{id}}
  part: GapPart;
  options: GapOption[];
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
  title: Text3;
  summary: Text3;
  bands: FocusBand[];
  count: number;
  perBand: Partial<Record<FocusBand, number>>;
}

export interface FocusIndex {
  packs: FocusPackMeta[];
  selfCheck: Text3[]; // the email self-check list
}

/** Something to practise in a round: a grammar item, an email or a talk card. */
export type FocusUnit = { id: string; band: FocusBand };
