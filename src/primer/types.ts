// The English primer (はじめの英語; Sam's request of 22 December 2026): short chapters for the lowest-level English
// learners, a gentle way into the scenarios. Each chapter: useful phrases, one or two sentence patterns, a short
// dialogue, a few practice tasks (the Focus item types without band or topic), a speaking turn, then links on to a
// real episode and a trouble-spot pack. Authored in content/primer/en/<NN>-<id>.json; the build checks the chapters,
// adds the titles of the episodes and packs they link to, and writes public/content/primer/en/.

import type { TaskItem, Text3 } from '../focus/types';

/** A phrase card: the English, said by the device voice; its meaning in the support language (`gloss.en` is a plain
 *  English note on when to use it, shown when the support language is English); an optional tip. */
export interface PrimerPhrase {
  text: string;
  gloss: Text3;
  note?: Text3;
}

/** A sentence pattern: a frame with one ___, two or three examples, and a note on how it works. */
export interface PrimerPattern {
  frame: string;
  examples: string[];
  note: Text3;
}

/** A dialogue line's meaning in the support languages. No English needed: the line itself is the English. */
export type SupportText = Omit<Text3, 'en'> & { en?: string };

export interface PrimerLine {
  speaker: string;
  text: string;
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

/** A practice task: a Focus grammar item without band, topic or work context (choose, fix, build, listen, say). */
export type PrimerTask = TaskItem & { id: string };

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

export type PrimerChapterOut = Omit<PrimerChapter, 'next'> & { next: PrimerNextOut[] };

/** One entry in public/content/primer/en/index.json. */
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
