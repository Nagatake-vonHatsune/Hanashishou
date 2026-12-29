// Deep-link parameters from Kata-Kata (concept ladder plan, section E). Pure parsing and the return-chip allowlist.
// Grammar (all in the hash query, after "?" or "&"):
//   target=en|ms|ja     #/focus/lesson/<id>, #/focus/<pack>, #/primer/<chapter>, #/play/<pack>/<episode> and #/check only. Never applied without a confirm
//                       card. A lesson, a Focus pack or a First steps chapter belongs to one learnt language, so the link names that language.
//   topic=<topic id>    #/focus/<pack>?mode=2|3|4|mix. Narrows the round to one topic; an unknown topic is ignored with a note.
//   from=katakata&concept=<id>&back=<hash route>   any route. The return chip; back must pass `safeBack`.
// Parameters never write to the profile; the only write is the learner's confirmed target switch.

export const KATAKATA_ORIGIN = 'https://katakata.vonhatsune.workers.dev/';

export type LinkTarget = 'en' | 'ms' | 'ja';
export const LINK_TARGETS: readonly LinkTarget[] = ['en', 'ms', 'ja'];

/** A Kata-Kata screen to come back to. Hash routes only; every segment is letters, digits, "_" or "-"
 *  (no dots, so no "..", no "%", "?", "#", "\" or ":"; so no host, scheme or encoded slash can get through). */
const SEG = '[A-Za-z0-9_-]{1,40}';
const BACK_PATTERNS: RegExp[] = [
  new RegExp(`^#/kala(/${SEG}){0,3}$`),
  new RegExp(`^#/banding(/${SEG}){0,3}$`),
  new RegExp(`^#/sambung(/${SEG}){0,3}$`),
  new RegExp(`^#/sifat(/${SEG}){0,3}$`),
  new RegExp(`^#/nombor(/${SEG}){0,2}$`),
  new RegExp(`^#/sedia(/${SEG}){1,2}$`),
  new RegExp(`^#/konsep(/${SEG}){1,2}$`),
  new RegExp(`^#/main(/${SEG}){0,1}$`),
  /^#\/jambatan$/,
  /^#\/((en|ja)\/)?rekod$/, // «My record», which links to the Level Check
  /^#\/semak$/, // «Practise again», which lists what waits in both apps (src/bridge/weak.ts)
  // Kata-Kata's English and Japanese courses: a chapter, its reading or its drill (Sam, 22 and 23 Dec 2026).
  new RegExp(`^#/(en|ja)/(sedia|bacaan|latihan)(/${SEG}){1,2}$`),
];
export const BACK_MAX = 120;

/** The back value if it is an allowed Kata-Kata hash route, otherwise null. Input is the already-decoded query value. */
export function safeBack(value: string | null | undefined): string | null {
  if (typeof value !== 'string' || value.length > BACK_MAX) return null;
  return BACK_PATTERNS.some((re) => re.test(value)) ? value : null;
}

const CONCEPT = /^[a-z0-9][a-z0-9-]{0,40}$/;
const TOPIC = /^[A-Za-z0-9_-]{1,40}$/;

export interface ReturnChip {
  back: string;
  concept?: string;
}

export interface LinkParams {
  target?: LinkTarget;
  topic?: string;
  chip?: ReturnChip;
}

/** Everything the link parameters in a query mean. Anything malformed is dropped, never thrown. */
export function parseLinkParams(q: URLSearchParams): LinkParams {
  const out: LinkParams = {};
  const target = q.get('target');
  if (LINK_TARGETS.includes(target as LinkTarget)) out.target = target as LinkTarget;
  const topic = q.get('topic');
  if (topic && TOPIC.test(topic)) out.topic = topic;
  if (q.get('from') === 'katakata') {
    const back = safeBack(q.get('back'));
    if (back) {
      const concept = q.get('concept');
      out.chip = { back, ...(concept && CONCEPT.test(concept) ? { concept } : {}) };
    }
  }
  return out;
}

/** Where the chip goes. The host is fixed; `back` is re-checked so a value that never went through parseLinkParams is safe too. */
export function chipHref(chip: ReturnChip): string | null {
  const back = safeBack(chip.back);
  return back ? `${KATAKATA_ORIGIN}${back}` : null;
}

/** The same hash with its `target` parameter removed (after the learner decided). */
export function withoutTarget(hash: string): string {
  const i = hash.indexOf('?');
  if (i < 0) return hash;
  const q = new URLSearchParams(hash.slice(i + 1));
  q.delete('target');
  const qs = q.toString();
  return hash.slice(0, i) + (qs ? `?${qs}` : '');
}
