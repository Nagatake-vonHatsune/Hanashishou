import { createContext } from 'preact';
import type { NotepadMode } from '../notepad';
import type { Level4 } from '../store';
import type { Character, ContentIndex, PackData } from '../content/types';

export interface PlayContextValue {
  packId: string;
  pack: PackData;
  index: ContentIndex;
  characters: Record<string, Character>;
  supportLang: string;
  notepad: NotepadMode;
  assist: Level4;
  lineText: 'show' | 'tap';
  canSpeak: boolean;
  say: (text: string, slow?: boolean) => void;
  pairReader?: string; // pair mode: the student who reads the other characters' lines aloud
}

export const PlayContext = createContext<PlayContextValue>(null as unknown as PlayContextValue);
