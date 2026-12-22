// Help levels for speaking practice, shared by the role-plays (src/screens/RolePlay.tsx) and free talk (Sam, 22 Dec 2026:
// «guided in class or solo play with the student given full aid some aid or no aid»). Pure: what each level shows, and
// one step more or less help. The picker is AidPicker.tsx; the last choice is kept in settings.aid.
//
//             other person's words      your turn
//   full      heard and written         what to say, key words, a whole line to read out
//   some      heard; text on a tap      what to say, key words
//   none      heard; text on a tap      what to say
import type { Band } from '../content/types';

export const AIDS = ['full', 'some', 'none'] as const;
export type Aid = (typeof AIDS)[number];
export const AID_ICON: Record<Aid, string> = { full: '🟢', some: '🟡', none: '⚪' };

export interface AidShows {
  partnerText: boolean; // the other person's words are written at once (otherwise heard first, text on a tap)
  goal: boolean; // what to get across, in the learner's own language: always, or the talk could not go on
  keys: boolean; // two to four key words
  line: boolean; // a whole line to say
}

export const aidShows = (aid: Aid): AidShows => ({ partnerText: aid === 'full', goal: true, keys: aid !== 'none', line: aid === 'full' });

/** One step more help (for one turn, when the learner is stuck). Full stays full. */
export const moreAid = (aid: Aid): Aid => AIDS[Math.max(0, AIDS.indexOf(aid) - 1)];
/** One step less help (the next round, when it went well). None stays none. */
export const lessAid = (aid: Aid): Aid => AIDS[Math.min(AIDS.length - 1, AIDS.indexOf(aid) + 1)];
/** The level with less help of the two (a learner's best so far). */
export const leastAid = (a: Aid | undefined, b: Aid): Aid => (a && AIDS.indexOf(a) > AIDS.indexOf(b) ? a : b);

export const isAid = (v: unknown): v is Aid => (AIDS as readonly unknown[]).includes(v);

/** The level to start at: the learner's last choice, or by band the first time (hesitant speakers start with a line to read). */
export const startAid = (saved: unknown, band: Band): Aid => (isAid(saved) ? saved : band <= 2 ? 'full' : 'some');
