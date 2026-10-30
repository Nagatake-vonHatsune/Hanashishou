import { createContext } from 'preact';
import type { NotepadMode } from '../notepad';
import type { Character, ContentIndex, PackData } from '../content/types';

export interface PlayContextValue {
  packId: string;
  pack: PackData;
  index: ContentIndex;
  characters: Record<string, Character>;
  supportLang: string;
  notepad: NotepadMode;
  canSpeak: boolean;
  say: (text: string, slow?: boolean) => void;
}

export const PlayContext = createContext<PlayContextValue>(null as unknown as PlayContextValue);
