// Shapes of the compiled content that scripts/build-content.ts writes to public/content/.

export type Band = 1 | 2 | 3 | 4;
export const BANDS: Band[] = [1, 2, 3, 4];

export interface SceneMeta {
  id: string; // also the ink knot name
  minutes: number;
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
  characters: Record<string, Character>;
  chapters: ChapterMeta[];
}

export interface FrameworkMeta {
  type: string;
}

export interface ContentIndex {
  builtAt: string;
  languages: string[];
  packs: PackMeta[];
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

export interface PhraseFitData {
  type: 'phrase_fit';
  chunks: string[]; // in correct order
  distractors?: string[];
}

export type MinigameData = SentenceBuilderData | PhraseFitData | ({ type: string } & Record<string, unknown>);

export interface VocabCard {
  band: Band;
  pos: string;
  synonyms: string[];
  antonyms: string[];
  collocations: string[];
  examples: Record<string, string>;
}

export interface PackData {
  id: string;
  stories: Record<string, Record<string, Record<string, unknown>>>; // storyId → language → compiled ink JSON
  ladders: Record<string, Ladder>;
  minigames: Record<string, MinigameData>;
  vocab: Record<string, VocabCard>;
}

export type Strings = Record<string, string>;
