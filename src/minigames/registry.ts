import type { MinigameModule } from './types';
import { sentenceBuilder } from './sentence-builder/SentenceBuilder';

const modules: MinigameModule[] = [sentenceBuilder];

export const minigames: Record<string, MinigameModule> = Object.fromEntries(modules.map((m) => [m.type, m]));
