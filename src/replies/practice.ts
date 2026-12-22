// The weak-reply practice round: three to five quick questions built from the replies a student found weak.
// Pure: the component passes in text lookups, so this is unit-tested without the UI.

import type { WeakReply } from '../app/player';
import type { Band, Ladder } from '../content/types';

export interface ReplyQuestion {
  kind: 'works' | 'why' | 'up';
  prompt: { key: string; vars?: Record<string, string> };
  options: string[];
  answer: number;
  explain: { key: string; vars?: Record<string, string>; why?: Record<string, string> }; // why: a wrong reply's own reason, by support language
  /** Options are lines in the learnt language (works, up) or explanations in the interface language (why). */
  learnt: boolean;
}

export type Rng = () => number;

const shuffle = <T>(items: T[], rng: Rng): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function ask(kind: ReplyQuestion['kind'], prompt: ReplyQuestion['prompt'], right: string, wrong: string[], explain: ReplyQuestion['explain'], learnt: boolean, rng: Rng): ReplyQuestion {
  const options = shuffle([right, ...wrong], rng);
  return { kind, prompt, options, answer: options.indexOf(right), explain, learnt };
}

/**
 * One "which reply works" question per weak reply (up to three), one "why does it work" question
 * (the right reason, never "it is longer"), and one ladder question when a ladder exists.
 */
export function replyQuestions(weak: WeakReply[], ladders: Record<string, Ladder>, band: Band, nameOf: (id?: string) => string, rng: Rng = Math.random): ReplyQuestion[] {
  const usable = weak.filter((w) => w.better);
  const out: ReplyQuestion[] = [];
  for (const w of usable.slice(0, 3)) {
    const who = nameOf(w.who);
    out.push(ask('works', { key: 'reply.q.works', vars: { who } }, w.better!, [w.text, ...w.others.filter((o) => o !== w.text).slice(0, 1)], { key: `reply.why.${w.reason}`, vars: { who }, ...(w.why ? { why: w.why } : {}) }, true, rng));
  }
  const first = usable[0];
  if (first) {
    out.push(ask('why', { key: 'reply.q.why' }, `reply.reason.${first.reason}`, ['reply.reason.longer', 'reply.reason.harder'], { key: 'reply.q.why.explain' }, false, rng));
  }
  const withLadder = usable.find((w) => w.ladder && ladders[w.ladder]);
  if (withLadder) {
    const ladder = ladders[withLadder.ladder!];
    const at = (withLadder.betterLvl ?? band) as Band;
    const hi = Math.min(4, at + 1) as Band;
    const lo = Math.max(1, hi - 2) as Band;
    const features = [...new Set(([2, 3, 4] as Band[]).filter((b) => b > lo && b <= hi).flatMap((b) => ladder[String(b) as '1'].features))];
    out.push(ask('up', { key: 'reply.q.up' }, ladder[String(hi) as '1'].text, [ladder[String(lo) as '1'].text], { key: 'reply.q.up.explain', vars: { features: features.join('|') } }, true, rng));
  }
  // at least three questions: repeat the first "which works" with the options in a new order
  while (out.length < 3 && out.length) {
    const q = out[0];
    const options = shuffle(q.options, rng);
    out.push({ ...q, options, answer: options.indexOf(q.options[q.answer]) });
  }
  return out.slice(0, 5);
}
