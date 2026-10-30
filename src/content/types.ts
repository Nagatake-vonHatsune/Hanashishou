// Shapes of the compiled content that scripts/build-content.ts writes to public/content/.

export type Band = 1 | 2 | 3 | 4;
export const BANDS: Band[] = [1, 2, 3, 4];

export interface SceneMeta {
  id: string; // also the ink knot name
  minutes: number;
  bands: Band[]; // bands this scene has choices for (Random picker difficulty filter)
  pattern?: string;
  framework?: string;
  ladders: string[];
  features: string[]; // every ladder feature this scene practises (drives the Evaluator's next step)
  games: string[];
}

export interface EpisodeMeta {
  id: string;
  story: string;
  minutes: number;
  scenes: SceneMeta[];
  bands: Band[]; // bands the episode's choices cover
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

export interface SentenceBuilderData {
  type: 'sentence_builder';
  direction: 'front' | 'back';
  target: string;
  distractors?: string[];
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
}

export type Strings = Record<string, string>;
