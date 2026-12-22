// Exam practice (試験対策): original practice items in the style of an exam's question types, for English learners.
// First set: TOEIC-style reading (Parts 5, 6 and 7). Authored in content/exam/en/part<N>.json; the build checks them
// and writes public/content/exam/en/reading.json. Every item is written for Hanashishou, never copied from a test.

import type { Text3 } from '../focus/types';

export type ExamPart = 5 | 6 | 7;
export const EXAM_PARTS: ExamPart[] = [5, 6, 7];
/** What the learner can start: one part, or a short mixed test of all three. */
export type ExamKind = ExamPart | 'mini';
export const EXAM_KINDS: ExamKind[] = [5, 6, 7, 'mini'];
export type ExamMode = 'practice' | 'timed';
export type ExamBand = 2 | 3 | 4;

/** One text the learner reads: an email, a notice, a chat log... Part 6 texts mark their blanks {{1}} to {{4}}. */
export interface ExamDoc {
  kind: 'email' | 'notice' | 'ad' | 'article' | 'chat' | 'schedule' | 'form' | 'letter' | 'memo' | 'review' | 'invoice' | 'web';
  title?: string;
  head?: string[]; // header lines shown above the body, e.g. "From: ...", "Subject: ..."
  body: string; // paragraphs separated by a blank line; a chat log or schedule uses one line per entry
}

export interface ExamQuestion {
  id: string;
  prompt?: string; // Part 5: the sentence with one ___; Part 7: the question. Part 6: none (the blank is the question)
  options: string[]; // exactly four, shown as (A) to (D); each session shuffles their order
  answer: number; // index of the right option
  skill: string; // what the item tests (see EXAM_SKILLS)
  why: Text3; // why the answer is right (and the trap, where there is one)
  concept?: string; // overrides the derived concept "exam:<skill>" (src/concepts)
}

export interface ExamSet {
  id: string;
  part: ExamPart;
  band: ExamBand;
  docs?: ExamDoc[]; // Part 6: one; Part 7: one to three; Part 5: none
  questions: ExamQuestion[];
}

export interface ExamBank {
  sets: ExamSet[];
}

export const EXAM_SKILLS = [
  'word-form', 'tense', 'agreement', 'preposition', 'conjunction', 'pronoun', 'vocabulary', 'comparison', // grammar and words
  'insert', // Part 6: choose the sentence that fits
  'main-idea', 'detail', 'inference', 'not-true', 'synonym', 'purpose', 'cross-reference', // reading
] as const;
