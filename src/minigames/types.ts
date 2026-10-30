// Standard minigame interface (SPEC 8): input is the prompt data from the script, output is a score and mistakes.
// New minigames register in registry.ts; the story engine only knows `#game: type:id`.

import type { FunctionComponent } from 'preact';
import type { Bilingual } from '../i18n';
import type { PackData } from '../content/types';

export interface Mistake {
  expected: string;
  got: string;
}

export interface MinigameResult {
  score: number; // 0..1
  mistakes: Mistake[];
}

export interface MinigameProps<D> {
  data: D;
  hint?: Bilingual;
  onDone: (result: MinigameResult) => void;
  say: (text: string, slow?: boolean) => void;
  pack: PackData; // the scene's content pack (e.g. vocabulary cards)
  supportLang: string;
}

export interface MinigameModule<D = any> {
  type: string;
  title: string; // UI string key
  component: FunctionComponent<MinigameProps<D>>;
}
