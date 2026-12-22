// First steps (Sam's request of 22 December 2026): short chapters for the lowest-level English learners (はじめての英語) and
// Japanese learners (はじめての日本語), a gentle way into the scenarios. Malay beginners go to Kata-Kata (src/primer/katakata.ts). Each chapter: useful phrases, one or two sentence patterns, a short
// dialogue, a few practice tasks (the Focus item types without band or topic), a speaking turn, then links on to a
// real episode and a Focus grammar pack. Authored in content/primer/<lang>/<NN>-<id>.json; the build checks the chapters,
// adds the titles of the episodes and packs they link to, and writes public/content/primer/<lang>/. Japanese is written
// with readings inline, {漢字|かんじ}; the build turns them into plain text and the chapter's `ruby` map.

import type { Furigana } from '../content/types';
import type { TaskItem, Text3 } from '../focus/types';

/** The learnt languages with chapters here. */
export const PRIMER_LANGS = ['en', 'ja'] as const;
export type PrimerLang = (typeof PRIMER_LANGS)[number];
export const hasPrimer = (target: string): target is PrimerLang => (PRIMER_LANGS as readonly string[]).includes(target);

/** A phrase card: the phrase, said by the device voice; its meaning in the support language (for English learners
 *  `gloss.en` is a plain note on when to use it, for the others it is the English meaning); an optional tip. `romaji`
 *  (Japanese, the first chapters only) helps before the kana are learnt. */
export interface PrimerPhrase {
  text: string;
  romaji?: string;
  gloss: Text3;
  note?: Text3;
}

/** A sentence pattern: a frame with one ___, two or three examples, and a note on how it works. */
export interface PrimerPattern {
  frame: string;
  examples: string[];
  note: Text3;
}

/** A dialogue line's meaning in the support languages. English learners need no `en`: the line itself is the English. */
export type SupportText = Omit<Text3, 'en'> & { en?: string };

export interface PrimerLine {
  speaker: string;
  text: string;
  romaji?: string;
  gloss: SupportText;
}

export interface PrimerDialogue {
  title: Text3; // the situation, e.g. "In the lift at your condo"
  lines: PrimerLine[];
}

/** The learner's own turn: a task, the phrases to use, and two model answers to read aloud. */
export interface PrimerTalk {
  task: Text3;
  phrases: string[];
  models: string[];
}

/** Where the chapter leads: an episode (pack/episode ids), or a Focus grammar pack, optionally one topic. */
export type PrimerNext =
  | { kind: 'episode'; pack: string; episode: string }
  | { kind: 'focus'; pack: string; topic?: string };

/** The same, with titles added by the build (en, ja, ms) and, for an episode, its setting's icon. */
export type PrimerNextOut = PrimerNext & { title: Text3; icon: string; topicTitle?: Text3 };

/** A practice task: a Focus grammar item without band, topic or work context (choose, fix, build, listen, say). `cue`: the
 *  situation or the meaning to express, in the support language, shown above the task. */
export type PrimerTask = TaskItem & { id: string; cue?: Text3 };

export interface PrimerChapter {
  id: string;
  order: number;
  icon: string;
  title: Text3;
  summary: Text3;
  goal: Text3; // "You can …": what the learner can do after the chapter
  phrases: PrimerPhrase[];
  patterns: PrimerPattern[];
  dialogue: PrimerDialogue;
  practice: PrimerTask[];
  talk: PrimerTalk;
  next: PrimerNext[];
}

/** `ruby`: readings for every Japanese text the chapter shows, keyed by the exact text (as in the stories' furigana). */
export type PrimerChapterOut = Omit<PrimerChapter, 'next'> & { next: PrimerNextOut[]; ruby?: Furigana };

/** One entry in public/content/primer/<lang>/index.json. */
export interface PrimerMeta {
  id: string;
  order: number;
  icon: string;
  title: Text3;
  summary: Text3;
  phrases: number;
  tasks: number;
}

export interface PrimerIndex {
  chapters: PrimerMeta[];
}

/** The steps of a chapter, in order. */
export const PRIMER_STEPS = ['phrases', 'patterns', 'dialogue', 'practice', 'talk', 'next'] as const;
export type PrimerStep = (typeof PRIMER_STEPS)[number];
