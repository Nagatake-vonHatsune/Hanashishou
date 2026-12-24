// Exam practice (試験対策): original practice items in the style of an exam's question types, for every learnt language.
// Reading (Parts 5, 6 and 7) and listening (Parts 1 to 4, read aloud by the device's voice; Part 1 is about a picture). For English the parts
// follow the TOEIC Listening & Reading test; Malay and Japanese use the same seven formats as general practice, with no
// exam's name or layout claimed. Authored in content/exam/<language>/part<N>.json; the build checks them and writes
// public/content/exam/<language>/bank.json. Every item is written for Hanashishou, never copied from a test.

import type { Text3 } from '../focus/types';

export type ListeningPart = 1 | 2 | 3 | 4;
export type ReadingPart = 5 | 6 | 7;
export type ExamPart = ListeningPart | ReadingPart;
export const LISTENING_PARTS: ListeningPart[] = [1, 2, 3, 4];
export const READING_PARTS: ReadingPart[] = [5, 6, 7];
export const EXAM_PARTS: ExamPart[] = [...LISTENING_PARTS, ...READING_PARTS];
export const isListening = (part: ExamPart): part is ListeningPart => part < 5;
/** What the learner can start: one part, or a short test of the three reading ('mini') or listening ('listen') parts. */
export type ExamKind = ExamPart | 'mini' | 'listen';
export const READING_KINDS: ExamKind[] = [5, 6, 7, 'mini'];
export const LISTENING_KINDS: ExamKind[] = [1, 2, 3, 4, 'listen'];
/** Part 2 has three spoken answers; every other part has four written ones. */
export const optionCount = (part: ExamPart) => (part === 2 ? 3 : 4);
/** Parts whose answers are only heard: the buttons carry letters until the question is answered. */
export const spokenOptions = (part: ExamPart) => part <= 2;
export type ExamMode = 'practice' | 'timed';
export type ExamBand = 2 | 3 | 4;

/** One text the learner reads: an email, a notice, a chat log... Part 6 texts mark their blanks {{1}} to {{4}}. */
export interface ExamDoc {
  kind: 'email' | 'notice' | 'ad' | 'article' | 'chat' | 'schedule' | 'form' | 'letter' | 'memo' | 'review' | 'invoice' | 'web';
  title?: string;
  head?: string[]; // header lines shown above the body, e.g. "From: ...", "Subject: ..."
  body: string; // paragraphs separated by a blank line; a chat log or schedule uses one line per entry
}

/** One spoken line of a listening set. `who` names the speaker in the written version; each name gets its own voice. */
export interface ExamLine {
  who?: string;
  text: string;
}

export interface ExamQuestion {
  id: string;
  prompt?: string; // Part 1: none (the picture is the question); Part 5: the sentence with one ___; Parts 3, 4 and 7: the question. Part 6: none (the blank is the question); Part 2: none (it is heard)
  options: string[]; // four, shown as (A) to (D); Part 2: three, heard and not shown. Each session shuffles their order
  answer: number; // index of the right option
  skill: string; // what the item tests (see EXAM_SKILLS)
  why: Text3; // why the answer is right (and the trap, where there is one)
  concept?: string; // overrides the derived concept "exam:<skill>" (src/concepts)
}

/** A Part 1 picture: public/visuals/photos/<file>.webp. The alt text says roughly what is there, never the answer. */
export interface ExamPicture {
  file: string;
  alt: Record<string, string>; // en, ms, ja
}
export const PICTURE_SIZE = { width: 960, height: 720 } as const;
export const pictureSrc = (p: ExamPicture) => `visuals/photos/${p.file}.webp`;

export interface ExamSet {
  id: string;
  part: ExamPart;
  band: ExamBand;
  docs?: ExamDoc[]; // Part 6: one; Part 7: one to three; the others: none
  script?: ExamLine[]; // Part 2: the one line to answer; Part 3: a conversation; Part 4: a talk by one person
  picture?: ExamPicture; // Part 1 (the content file has only its name in content/exam/pictures.json)
  scene?: Text3; // Parts 3 and 4: where it is and who is talking, shown before it plays
  questions: ExamQuestion[];
}

export interface ExamBank {
  sets: ExamSet[];
  /** Japanese: readings for the texts as shown, [start, end, kana] (content/exam/ja/furigana.json). */
  readings?: Record<string, [number, number, string][]>;
}

export const EXAM_SKILLS = [
  'word-form', 'tense', 'agreement', 'preposition', 'conjunction', 'pronoun', 'vocabulary', 'comparison', // grammar and words
  'quantity', 'negation', // how many or how much; no, not, without (English and Malay)
  'affix', 'aspect', 'passive', 'classifier', // Malay (the last two in Japanese as well, passive in English too)
  'particle', 'verb-form', 'pattern', 'keigo', // Japanese
  'insert', // Part 6: choose the sentence that fits
  'main-idea', 'detail', 'inference', 'not-true', 'synonym', 'purpose', 'cross-reference', // reading
  'photo-people', 'photo-things', // Part 1: what people are doing; where things are and what state they are in
  'respond', 'listen-main', 'listen-detail', 'listen-inference', 'listen-next', // listening
] as const;
