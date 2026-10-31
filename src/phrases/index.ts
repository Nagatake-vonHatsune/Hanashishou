// Phrasebook: lines the student starred during a conversation, kept per learnt language, practised in the game room
// as Sentence Builder puzzles. Tiles are made on the device: words for English and Malay, word groups for Japanese.

import { getProfile, phraseKey, update, type SavedPhrase } from '../store';
import type { SentenceBuilderData, TargetLang } from '../content/types';

export const MAX_TILES = 7;
export const MIN_TILES = 3;

export const isSaved = (target: TargetLang, text: string) => !!getProfile().phrases?.[phraseKey(target, text)];

export function toggleSaved(p: Omit<SavedPhrase, 'savedAt'>): boolean {
  const key = phraseKey(p.target, p.text);
  let saved = false;
  update('phrases', (all) => {
    const next = { ...(all ?? {}) };
    if (next[key]) delete next[key];
    else {
      next[key] = { ...p, savedAt: Date.now() };
      saved = true;
    }
    return next;
  });
  return saved;
}

export const removePhrase = (target: TargetLang, text: string) =>
  update('phrases', (all) => {
    const next = { ...(all ?? {}) };
    delete next[phraseKey(target, text)];
    return next;
  });

/** The phrasebook for one learnt language, newest first. */
export const phrasesFor = (target: TargetLang, all = getProfile().phrases ?? {}) =>
  Object.values(all).filter((p) => p.target === target).sort((a, b) => b.savedAt - a.savedAt);

/** Merge neighbours until there are at most `max` groups, keeping groups roughly even. */
function cap(parts: string[], max: number, joiner: string): string[] {
  const out = [...parts];
  while (out.length > max) {
    // merge the shortest neighbouring pair
    let best = 0;
    for (let i = 1; i < out.length - 1; i++) if (out[i].length + out[i + 1].length < out[best].length + out[best + 1].length) best = i;
    out.splice(best, 2, out[best] + joiner + out[best + 1]);
  }
  return out;
}

const HIRAGANA_ONLY = /^[\p{Script=Hiragana}ー]+$/u;
const PUNCT_ONLY = /^[\p{P}\s]+$/u;

/** Japanese word groups: particles and endings (hiragana) and punctuation join the word before them. */
export function japaneseGroups(text: string, joinKana = true): string[] {
  const seg = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  const raw = seg ? [...seg.segment(text)].map((s) => s.segment) : [...text];
  const out: string[] = [];
  for (const tok of raw) {
    if (!tok.trim()) continue;
    const attach = out.length > 0 && (PUNCT_ONLY.test(tok) || (joinKana && HIRAGANA_ONLY.test(tok) && !/[。！？、]$/.test(out[out.length - 1])));
    if (attach) out[out.length - 1] += tok;
    else out.push(tok);
  }
  return out;
}

/** Tiles for a phrase (joined by spaces, as authored minigames are), or null when it is too short to practise. */
export function phraseTiles(text: string, target: TargetLang): string[] | null {
  let parts: string[];
  if (target === 'ja') {
    parts = japaneseGroups(text);
    if (parts.length < MIN_TILES) parts = japaneseGroups(text, false);
    parts = cap(parts, MAX_TILES, '');
  } else {
    parts = cap(text.split(/\s+/).filter(Boolean), MAX_TILES, ' ');
  }
  return parts.length >= MIN_TILES ? parts : null;
}

/** A Sentence Builder puzzle for a saved phrase. Multi-word English/Malay tiles keep their inner spaces with a no-break space. */
export function phrasePuzzle(p: SavedPhrase, back = false): SentenceBuilderData | null {
  const parts = phraseTiles(p.text, p.target);
  if (!parts) return null;
  return { type: 'sentence_builder', direction: back ? 'back' : 'front', target: parts.map((x) => x.replace(/ /g, ' ')).join(' '), distractors: [] };
}
