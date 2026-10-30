// Notepad (SPEC 7): key details from #note tags. Assist mode highlights them; recall mode lets the student
// tap the words they think matter and compares their picks with the script's key points.

export type NotepadMode = 'assist' | 'recall' | 'off';

export interface Note {
  label: string;
  value: string;
  lineId: string;
}

export interface Segment {
  text: string;
  mark: boolean;
}

/** Split text into plain and highlighted segments for the given note values (case-insensitive). */
export function highlight(text: string, values: string[]): Segment[] {
  const ranges: [number, number][] = [];
  const lower = text.toLowerCase();
  for (const v of values) {
    const i = lower.indexOf(v.toLowerCase());
    if (i !== -1) ranges.push([i, i + v.length]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const out: Segment[] = [];
  let pos = 0;
  for (const [a, b] of ranges) {
    if (a < pos) continue;
    if (a > pos) out.push({ text: text.slice(pos, a), mark: false });
    out.push({ text: text.slice(a, b), mark: true });
    pos = b;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), mark: false });
  return out;
}

export const normalise = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '');

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
let jaSegmenter: Intl.Segmenter | null | undefined;

/** Tappable words of a line. Japanese has no spaces, so it is split with Intl.Segmenter (punctuation stays
 *  attached to the word before it); everything else splits on spaces. */
export function words(text: string): string[] {
  if (!CJK.test(text)) return text.split(/\s+/).filter(Boolean);
  if (jaSegmenter === undefined) jaSegmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  if (!jaSegmenter) return text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (const s of jaSegmenter.segment(text)) {
    const seg = s.segment.trim();
    if (!seg) continue;
    if (!s.isWordLike && out.length) out[out.length - 1] += seg;
    else out.push(seg);
  }
  return out;
}

export interface RecallCheck {
  hits: Note[];
  missed: Note[];
  extras: string[];
  score: number;
}

/** A key point counts as caught when at least half of its words were tapped. */
export function checkRecall(lineWords: string[], picked: Set<number>, notes: Note[]): RecallCheck {
  const tapped = [...picked].map((i) => normalise(lineWords[i])).filter(Boolean);
  const tappedSet = new Set(tapped);
  const keyWords = new Set<string>();
  const hits: Note[] = [];
  const missed: Note[] = [];
  for (const n of notes) {
    const parts = words(n.value).map(normalise).filter(Boolean);
    parts.forEach((p) => keyWords.add(p));
    const caught = parts.filter((p) => tappedSet.has(p)).length;
    (caught >= Math.ceil(parts.length / 2) ? hits : missed).push(n);
  }
  const extras = tapped.filter((w) => !keyWords.has(w));
  const score = notes.length ? Math.max(0, hits.length / notes.length - 0.1 * extras.length) : 1;
  return { hits, missed, extras, score };
}
