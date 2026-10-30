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

export const words = (text: string) => text.split(/\s+/).filter(Boolean);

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
