import type { MinigameModule } from './types';
import { sentenceBuilder } from './sentence-builder/SentenceBuilder';
import { phraseFit } from './phrase-fit/PhraseFit';
import { vocabQuiz } from './vocab-quiz/VocabQuizGame';

const modules: MinigameModule[] = [sentenceBuilder, phraseFit, vocabQuiz];

export const minigames: Record<string, MinigameModule> = Object.fromEntries(modules.map((m) => [m.type, m]));
