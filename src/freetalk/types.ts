// The free talk arena (SPEC 8.8; Sam's request of 22 December 2026): the learner picks a place, a partner and a
// situation, then talks. Not a scene with one route: a partner has topics, and each topic has a few beats, questions
// the learner can ask, and lines for coming back to it. Either side can start, change topic, go back or wrap up, and
// the partner remembers what was said. Authored in content/freetalk/<learnt language>/<NN>-<place>.json, checked by
// scripts/freetalk-content.ts.

import type { Band } from '../content/types';
import type { Text3 } from '../focus/types';

/** Something the partner says: `en` is the spoken line for English learners; the others give its meaning. */
export type Line = Text3;

/** One idea at up to four levels. Higher is not longer: level 3 and 4 lines are the ones a fluent speaker would
 *  choose with this person (a hint, a shared joke, an easy way out), which `note` explains. */
export type Levels = Partial<Record<`${Band}`, string>>;

export const TONES = ['warm', 'casual', 'formal', 'blunt'] as const;
export type TalkTone = (typeof TONES)[number];

/** Something the learner can say. `cue` is the idea in a few words (all the learner sees with Some help). */
export interface Say {
  id: string;
  cue: Text3;
  say: Levels;
  /** Words or phrases that show this idea in a line the learner types in their own words. */
  keys: string[];
  /** Why the higher-level line works with this person. */
  note?: Text3;
}

export interface Reply extends Say {
  tone?: TalkTone;
  /** A plain "yes" or "no" typed by the learner means this reply. */
  pol?: 'yes' | 'no';
  react: Line[];
  /** What the partner now knows, for later lines: {food} in a line is replaced by it. */
  set?: Record<string, Line>;
  /** The beat that follows, in the same topic. Absent: this topic rests and the talk moves on. */
  next?: string;
  /** The question was put off, not answered: the partner comes back to it later. */
  later?: boolean;
  /** This line jars with this partner (too formal for a friend, too blunt for a stranger): shown after the talk. */
  off?: Text3;
}

export interface Beat {
  id: string;
  say: Line[]; // one is picked
  again?: Line; // asked again after the learner went off on something else
  needs?: string[]; // facts that must be known first
  replies: Reply[];
}

/** A question the learner can ask while on this topic. */
export interface Ask extends Say {
  answer: Line[];
  next?: string; // the partner turns it into a beat ("And you?")
}

export interface Topic {
  id: string;
  label: Text3;
  /** Who may raise it. A partner raises it with its first beat. */
  start: 'them' | 'you' | 'both';
  /** Facts that must be known before the learner can raise it (no bill before an order). */
  needs?: string[];
  /** The learner raising it. */
  open?: Say & { react: Line[]; next?: string };
  beats: Beat[];
  asks: Ask[];
  /** Beats the partner comes back with later, once the talk has moved on (they usually need a fact). */
  later?: Beat[];
  /** The partner, when the learner comes back to this topic. */
  back?: Line;
}

export interface Situation {
  id: string;
  label: Text3;
  scene: Text3;
  /** The partner's first words when the partner starts, and the topic they lead into. */
  hello: Line;
  topic?: string;
  /** Topics that do not fit this situation (no football chat in the lunch rush). */
  without?: string[];
  set?: Record<string, Line>;
}

/** Who someone is to the learner, for choosing among the places: it decides how they talk to each other. */
export const PARTNER_KINDS = ['friend', 'work', 'service', 'meet'] as const;
export type PartnerKind = (typeof PARTNER_KINDS)[number];

/** Something worth trying with this partner. It is done once the learner has said any one of `hits`: "<topic>/open",
 *  "<topic>/<question>" or "<topic>/<beat>/<reply>". Never needed to finish a talk. */
export interface Goal {
  id: string;
  text: Text3;
  hits: string[];
}

export interface Partner {
  id: string;
  name: string;
  avatar: string;
  kind: PartnerKind;
  role: Text3;
  /** Who they are and what they want from this talk. */
  about: Text3;
  /** How people talk with someone like this, here. */
  style: Text3;
  goals?: Goal[];
  situations: Situation[];
  /** The learner's first words when the learner starts. */
  greet: (Say & { react: Line[] })[];
  topics: Topic[];
  floor: Line[]; // leaves room for the learner to start something
  lost: Line[]; // did not follow the learner's own words
  moveOn: Line[]; // did not follow twice: lets it go
  wait: Line[]; // the learner is buying time
  dropped: Line; // comes back to a question the learner left ("You didn't tell me...")
  wrap: Line; // starts to end the talk
  hold?: Line; // the learner wraps up early: one more thing
  goodbye: (Say & { react: Line[] })[];
}

export interface Place {
  id: string;
  order: number;
  icon: string;
  title: Text3;
  scene: Text3;
  partners: Partner[];
}

export interface FreeTalkIndex {
  places: Place[];
}

// ---------- a talk under way ----------

/** What the learner does on their turn. `text` is what they said, when they typed their own words. */
export type Move =
  | { kind: 'greet' | 'reply' | 'open' | 'bye'; id: string; text?: string }
  | { kind: 'ask'; topic: string; id: string; text?: string }
  | { kind: 'back'; topic: string }
  | { kind: 'repeat'; text?: string }
  | { kind: 'time'; text?: string }
  | { kind: 'free'; text: string };

/** The partner's turn. `how` says what kind of move the partner made, for the learner to notice. */
export interface Turn {
  lines: Line[];
  how?: 'topic' | 'circle' | 'floor' | 'lost' | 'wrap';
  ended?: boolean;
  /** How the partner took the learner's typed words. */
  understood?: Move;
}

export interface Options {
  replies: (Say & { move: Move })[];
  asks: (Say & { move: Move })[];
  topics: (Say & { move: Move; label: Text3 })[];
  back: { topic: string; label: Text3; move: Move }[];
  byes: (Say & { move: Move })[];
}

/** The partner's side of a talk. The screen only knows this interface, so another kind of partner can be swapped in
 *  without touching it. ScriptedPartner (engine.ts) is the only one: it works offline from the written content. */
export interface TalkPartner {
  start(who: 'them' | 'you'): Turn | Promise<Turn>;
  respond(move: Move): Turn | Promise<Turn>;
  options(): Options;
}
