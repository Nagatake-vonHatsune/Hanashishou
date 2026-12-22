// The shape of a compiled role-play, shared by the app and scripts/roleplay-content.ts.
import type { Text3 } from '../focus/types';

export interface RolePlayTurn {
  them?: string; // the other person's line, spoken before the learner's turn (absent when the learner opens)
  goal: Text3; // what to get across, in the learner's own language
  keys: string[]; // two to four key words of the language being learnt
  easy: string; // a line to say at bands 1 and 2
  full: string; // a line to say at bands 3 and 4: better judged, not just longer
}

export interface RolePlay {
  who: string; // character key in the pack
  setup: Text3; // who you are, what has happened, what you want
  turns: RolePlayTurn[];
  end: string; // the other person's last line
  catch: { q: string; options: string[] }; // the listening question; the first option is right, the screen shuffles them
}

/** public/content/<target>/roleplays/<pack>.json: episode id → role-play. */
export type RolePlayPack = Record<string, RolePlay>;

export const TURNS_MIN = 4;
export const TURNS_MAX = 6;
