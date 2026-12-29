// One list of weak ideas across both apps: Kata-Kata's «Practise again» also shows what waits in «Redo my mistakes» here
// (Sam, 24 Dec 2026: «concept refining»). The learner taps a link; the ideas travel in the link itself, after the «#», which a
// browser never sends to a server, so nothing leaves the device. Only names of question sets and topics are passed on, no answers.
// Reader: katakata/src/core/hslist.ts (it drops anything that is not one of Hanashishou's own sets and topics).
//   #/semak?hs=<language>.<pack>.<topic>,…&more=<how many others: scenes, lessons, emails, exam questions>

import { conceptOf, isDue } from '../mistakes';
import { entryTarget, type Mistake } from '../store';
import { KATAKATA_URL } from './katakata';

const PART = /^[a-z0-9_-]{1,40}$/i;
export const WEAK_MAX = 40;

/** The Focus topics waiting in Redo now, in every learnt language, newest last, and how many other ideas wait. */
export function weakIdeas(mistakes: Mistake[], now = Date.now()): { topics: string[]; more: number } {
  const topics = new Set<string>();
  let more = 0;
  for (const m of mistakes.filter((x) => isDue(x, now))) {
    const [pack, topic, ...rest] = (m.kind === 'focus' && !m.lesson && conceptOf(m)) ? conceptOf(m)!.split(':') : [];
    if (m.kind === 'focus' && pack === m.focusPack && topic && !rest.length && PART.test(pack) && PART.test(topic)) topics.add(`${entryTarget(m)}.${pack}.${topic}`);
    else more++;
  }
  const list = [...topics].slice(-WEAK_MAX);
  return { topics: list, more: more + topics.size - list.length };
}

/** Kata-Kata's «Practise again» with these ideas on it, or null when nothing waits. */
export function weakLink(mistakes: Mistake[], now = Date.now()): string | null {
  const { topics, more } = weakIdeas(mistakes, now);
  if (!topics.length && !more) return null;
  return `${KATAKATA_URL}#/semak?hs=${topics.join(',')}${more ? `&more=${more}` : ''}`;
}
