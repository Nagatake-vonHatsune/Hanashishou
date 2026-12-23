// Small kana over kanji outside the scenes: Focus drills, lessons, emails and talk cards, the word deck, the Level Check, the
// ladders and warm-ups, for people learning Japanese (Settings → Furigana, the same rule as the scenes).
//
// Every screen writes its text as an ordinary string. Rather than wrap each one by hand (and miss the next one somebody adds),
// this looks at each string as it is about to be drawn: a string that is a known Japanese text gets its readings, and so does
// Japanese quoted inside an English or Malay sentence. The readings are content/targets/ja/furigana.json, keyed by the exact
// text and written by scripts/furigana.mjs; a text with no entry is drawn as it is. Scenes keep their own readings (nodes/Furigana.tsx).

import { Fragment, options } from 'preact';
import type { ComponentChildren, VNode } from 'preact';
import type { Furigana } from '../content/types';
import type { Profile } from '../store';
import { kanaPiece, rubyNodes } from '../nodes/Furigana';

const HAN = /\p{Script=Han}/u;
/** A stretch of Japanese inside an English or Malay sentence. Same pattern as scripts/ja-texts.mjs. */
export const JA_RUN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〜～、。！？…・「」（）0-9]*\p{Script=Han}[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〜～、。！？…・「」（）0-9]*/gu;
/** Elements whose text is not drawn as normal text, or that already carry readings. */
const SKIP = new Set(['kana-text', 'ruby', 'rt', 'rp', 'option', 'title', 'textarea', 'text', 'tspan', 'style', 'script']);

let readings: Furigana | null = null;
/** The readings of the scenes loaded so far, for scene lines shown elsewhere (Phrasebook, results). */
const scenes: Furigana = {};
export const addSceneReadings = (map: Furigana | undefined) => void Object.assign(scenes, map);

/** Small kana are on when learning Japanese: always, never, or (automatic) at levels 1 and 2. */
export const showFurigana = ({ settings, level }: Pick<Profile, 'settings' | 'level'>): boolean =>
  settings.targetLang === 'ja' && (settings.furigana === 'on' || (settings.furigana !== 'off' && level.band <= 2));

/** The readings to draw with, or null for none. Called by App before it draws the screen. */
export function setReadings(map: Furigana | null) {
  readings = map;
}

/** The readings of a known text while they are on, for a screen that draws the text in pieces (a word in bold). */
export const spansOf = (text: string): Furigana[string] | undefined => (!readings ? undefined : Object.hasOwn(readings, text) ? readings[text] : Object.hasOwn(scenes, text) ? scenes[text] : undefined);

/** One string with its readings, or the string itself when it has none. */
export function withReadings(text: string, map: Furigana | null = readings): ComponentChildren {
  if (!map || !HAN.test(text)) return text;
  const own = Object.hasOwn(map, text) ? map[text] : Object.hasOwn(scenes, text) ? scenes[text] : undefined;
  if (own) return rubyNodes(text, own);
  const lead = text.length - text.trimStart().length;
  const core = text.trim();
  if (core !== text && Object.hasOwn(map, core)) return [text.slice(0, lead), rubyNodes(core, map[core]), text.slice(lead + core.length)];
  const out: ComponentChildren[] = [];
  let at = 0;
  for (const m of text.matchAll(JA_RUN)) {
    // the run as it stands, or without the quotation marks round it
    const run = [m[0], m[0].replace(/^[「（、。・…]+|[」）、。・…]+$/g, '')].find((r) => Object.hasOwn(map, r));
    if (run === undefined) continue;
    const start = m.index + m[0].indexOf(run);
    out.push(text.slice(at, start), rubyNodes(run, map[run]));
    at = start + run.length;
  }
  if (!at) return text;
  out.push(text.slice(at));
  return out;
}

const convert = (child: ComponentChildren): ComponentChildren => (typeof child === 'string' ? kanaPiece(withReadings(child)) : Array.isArray(child) ? child.map(convert) : child);

const before = options.vnode;
options.vnode = (vnode: VNode) => {
  if (readings && (vnode.type === Fragment || (typeof vnode.type === 'string' && !SKIP.has(vnode.type)))) {
    const props = vnode.props as { children?: ComponentChildren };
    const children = props.children;
    if (typeof children === 'string' ? HAN.test(children) : Array.isArray(children)) props.children = convert(children);
  }
  before?.(vnode);
};
