// Inline readings for hand-written Japanese (the beginner chapters): {漢字|かんじ} in the authored text. Pure: the build
// turns it into plain text plus spans, in the same shape as the stories' furigana.json, so the app shows both the same way.

import { plain } from './text';

export type RubySpans = [number, number, string][];

const RUBY = /\{([^{}|]+)\|([^{}|]+)\}/g;

/** "{駅|えき}はどこ" → { text: "駅はどこ", spans: [[0, 1, "えき"]] }. */
export function splitRuby(source: string): { text: string; spans: RubySpans } {
  const spans: RubySpans = [];
  let text = '';
  let at = 0;
  for (const m of source.matchAll(RUBY)) {
    text += source.slice(at, m.index);
    spans.push([text.length, text.length + m[1].length, m[2]]);
    text += m[1];
    at = m.index + m[0].length;
  }
  return { text: text + source.slice(at), spans };
}

/** A sentence authored with spaces between its tiles, joined as it is shown, with its readings moved along. */
export function joinRuby(source: string): { text: string; spans: RubySpans } {
  const spaced = splitRuby(source);
  const text = plain(spaced.text);
  // Joining only removes spaces, so each character keeps its order: at[i] is where the i-th one ends up.
  const at: number[] = [];
  let j = 0;
  for (let i = 0; i <= spaced.text.length; i++) {
    at.push(j);
    if (spaced.text[i] === text[j]) j++;
  }
  return { text, spans: spaced.spans.map(([s, e, r]) => [at[s], at[e - 1] + 1, r]) };
}

/** The kanji in an authored text that have no reading. */
export function bareKanji(source: string): string {
  return (source.replace(RUBY, '').match(/\p{Script=Han}/gu) ?? []).filter((c) => c !== '々').join('');
}
