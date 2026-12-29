// The ways a Focus grammar item can be asked. An item is asked its own way the first time (choose, fix or build). When it
// comes round again it may be asked another way, so a repeat round is not the same screens in a new order (Sam, 29 Dec 2026):
//   judge    the whole sentence is shown, right or with one of the item's own wrong answers in it: does it work here? When
//            it doesn't, the learner then picks what does (half the score each, as in Fix)
//   dictate  the device voice says the right sentence and the learner builds it from tiles (one order only: the one heard)
// Nothing new is authored for these: every sentence, wrong answer and reason is the item's own. Pure rules only.

import { plain, tiles } from '../i18n/text';
import { applyFix } from './logic';
import type { ChooseItem, FixItem, GrammarItem, TaskItem } from './types';

export type ItemForm = 'own' | 'judge' | 'dictate';
export const DICTATE_TILES: [number, number] = [3, 10];

/** Words that sound alike: never offered as a wrong tile in a dictation, because the ear can't tell them apart. */
const SOUND_ALIKE = [['their', 'there', "they're"], ['its', "it's"], ['your', "you're"], ['to', 'too', 'two'], ['by', 'buy', 'bye'], ['for', 'four'], ['whose', "who's"], ['affect', 'effect'], ['then', 'than'], ['passed', 'past'], ['were', 'where', "we're"], ['a', 'are', 'uh']];
const key = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/[.,!?;:"“”、。？！]/g, '');
const soundsLike = (a: string, b: string) => key(a) === key(b) || SOUND_ALIKE.some((g) => g.includes(key(a)) && g.includes(key(b)));

type Judged = Pick<ChooseItem, 'type' | 'prompt' | 'options'> | Pick<FixItem, 'type' | 'sentence' | 'options'>;
const judgeable = (it: TaskItem | GrammarItem): it is Extract<TaskItem, { type: 'choose' | 'fix' }> => it.type === 'choose' || it.type === 'fix';

/** The item's sentence with option `i` in it (0 is the right one); -1 is a Fix item's own mistake. */
export function sentenceWith(item: Judged, i: number): string {
  if (item.type === 'choose') return item.prompt.replace('___', item.options[i].text);
  return i < 0 ? item.sentence.replace(/\[([^\]]+)\]/, '$1') : applyFix(item.sentence, item.options[i].text);
}

/** The wrong sentences a judge question may show: each wrong answer in its place, and a Fix item's own mistake. An empty
 *  wrong answer in a Fix item ("delete it") is a sentence too. "(no article)" and other notes in brackets are not. */
export function wrongChoices(item: Judged): number[] {
  const right = plain(sentenceWith(item, 0));
  const all = [...(item.type === 'fix' ? [-1] : []), ...item.options.map((_, i) => i).slice(1)];
  return all.filter((i) => (i < 0 || !/^\(/.test(item.options[i].text)) && plain(sentenceWith(item, i)) !== right);
}

/** The right sentence of an item, as authored (with its tile spaces). */
export const rightSentence = (item: TaskItem | GrammarItem): string | undefined =>
  item.type === 'choose' ? sentenceWith(item, 0) : item.type === 'fix' ? item.corrected : item.type === 'build' ? item.target : undefined;

/** Wrong tiles for a dictation: the item's own wrong answers that are one tile and sound different from every right one. */
export function dictateDistractors(item: TaskItem | GrammarItem): string[] {
  const right = tiles(rightSentence(item) ?? '');
  const from = item.type === 'build' ? (item.distractors ?? []) : judgeable(item) ? item.options.slice(1).map((o) => o.text) : [];
  return [...new Set(from)].filter((d) => tiles(d).length === 1 && !/^\(/.test(d) && !right.some((r) => soundsLike(r, d))).slice(0, 2);
}

/** Every way this item can be asked, its own way first. */
export function formsOf(item: TaskItem | GrammarItem, opts: { voice: boolean }): ItemForm[] {
  const out: ItemForm[] = ['own'];
  if (judgeable(item) && item.options.every((o) => o.verdict !== 'blunt') && wrongChoices(item).length) out.push('judge');
  const n = tiles(rightSentence(item) ?? '').length;
  if (opts.voice && n >= DICTATE_TILES[0] && n <= DICTATE_TILES[1]) out.push('dictate');
  return out;
}

/** The way to ask an item now: its own way until it has been met, then any of its ways. */
export function pickForm(item: TaskItem | GrammarItem, met: boolean, opts: { voice: boolean; rng?: () => number }): ItemForm {
  if (!met) return 'own';
  const forms = formsOf(item, opts);
  return forms[Math.floor((opts.rng ?? Math.random)() * forms.length)];
}
