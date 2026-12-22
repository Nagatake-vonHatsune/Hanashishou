// Wrong replies ("traps") offered beside the graded right ones, each with a reason. Pure: unit-tested without the UI.
// Data: content/packs/<pack>/traps.json (English) and targets/<lang>/traps.json. Rules: docs/AUTHORING.md "Wrong replies".

import type { InkChoice } from '../engine/runner';
import type { Band, Trap, TrapKind } from '../content/types';

/** Low levels: plainly wrong. High levels: correct language, wrong for this person or this moment. */
export const LOW_KINDS: TrapKind[] = ['meaning', 'grammar', 'rude', 'unclear'];
export const HIGH_KINDS: TrapKind[] = ['register', 'face', 'implication', 'timing', 'overdone', 'literal', 'stance'];
export const TRAP_KINDS: TrapKind[] = [...LOW_KINDS, ...HIGH_KINDS];

export type Rng = () => number;

/** One reply on screen: a choice from the story, or the wrong reply. */
export type ReplyOption = { kind: 'choice'; choice: InkChoice } | { kind: 'trap'; trap: Trap };

/** The ladder key of a moment: the one its working replies share. */
export const ladderOf = (choices: InkChoice[]): string | undefined => choices.map((c) => c.tags.get('ladder')).find(Boolean);

/** A wrong reply for the student's band, or undefined when the moment has none. */
export function pickTrap(traps: Trap[] | undefined, band: Band, rng: Rng = Math.random): Trap | undefined {
  const fit = (traps ?? []).filter((t) => t.bands.includes(band));
  return fit[Math.floor(rng() * fit.length)];
}

/** The story's choices with the wrong reply mixed in, in a random order, so its place on screen gives nothing away. */
export function mixReplies(choices: InkChoice[], trap: Trap, rng: Rng = Math.random): ReplyOption[] {
  const out: ReplyOption[] = [...choices.map((choice) => ({ kind: 'choice' as const, choice })), { kind: 'trap' as const, trap }];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Why a reply is wrong, in the student's support language (English when it is missing). */
export const trapWhy = (trap: Pick<Trap, 'why'>, supportLang: string): string => trap.why[supportLang] ?? trap.why.en;

/** A reply that was not the way to go at this moment, explained after the student has answered. */
export interface NotThis {
  text: string;
  trap?: Trap; // a wrong reply, with its own reason
  reason?: 'blunt' | 'loop'; // a blunt or vague option from the story: the general reason
  tried?: boolean; // the student picked it first
}

/** Everything on offer that did not work and was not the final pick. */
export function notThese(choices: InkChoice[], picked: InkChoice, inLoop: boolean, trap?: { trap: Trap; tried: boolean }): NotThis[] {
  const out: NotThis[] = trap ? [{ text: trap.trap.text, trap: trap.trap, tried: trap.tried }] : [];
  for (const c of choices) {
    if (c === picked) continue;
    if (c.tags.get('tone') === 'blunt') out.push({ text: c.text, reason: 'blunt' });
    else if (inLoop && !c.tags.has('ladder')) out.push({ text: c.text, reason: 'loop' });
  }
  return out;
}
