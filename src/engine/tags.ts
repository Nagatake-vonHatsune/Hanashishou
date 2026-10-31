// ink tag parsing, shared by the browser engine and scripts/build-content.ts.
// Tags are written `#key: value` or bare `#key`. See docs/AUTHORING.md.

export const KNOWN_TAGS = [
  'speaker', 'tone', 'lvl', 'explain', 'note', 'speak', 'recall', 'game', 'pattern',
  'framework', 'stretch', 'ladder', 'vocab', 'predict', 'loop', 'correct', 'remember',
] as const;

export type TagKey = (typeof KNOWN_TAGS)[number];
export const TONES = ['warm', 'neutral', 'blunt', 'formal'] as const;
export type Tone = (typeof TONES)[number];

export interface Tag {
  key: string;
  value: string;
}

export function parseTag(raw: string): Tag {
  const text = raw.trim();
  const i = text.indexOf(':');
  if (i === -1) return { key: text.toLowerCase(), value: '' };
  return { key: text.slice(0, i).trim().toLowerCase(), value: text.slice(i + 1).trim() };
}

export class TagSet {
  readonly list: Tag[];
  constructor(raw: string[] | Tag[] = []) {
    this.list = raw.map((t) => (typeof t === 'string' ? parseTag(t) : t));
  }
  has(key: TagKey): boolean {
    return this.list.some((t) => t.key === key);
  }
  get(key: TagKey): string | undefined {
    return this.list.find((t) => t.key === key)?.value;
  }
  all(key: TagKey): string[] {
    return this.list.filter((t) => t.key === key).map((t) => t.value);
  }
  num(key: TagKey): number | undefined {
    const v = this.get(key);
    return v === undefined || v === '' ? undefined : Number(v);
  }
}

export interface NoteTag {
  label: string;
  value: string;
}

/** `#note: pickup=Gate B` → { label: 'pickup', value: 'Gate B' } */
export function parseNote(value: string): NoteTag | null {
  const i = value.indexOf('=');
  if (i <= 0) return null;
  return { label: value.slice(0, i).trim(), value: value.slice(i + 1).trim() };
}

/** `#game: sentence_builder:grab_01` → { type, id } */
export function parseGame(value: string): { type: string; id: string } | null {
  const i = value.indexOf(':');
  if (i <= 0) return null;
  return { type: value.slice(0, i).trim(), id: value.slice(i + 1).trim() };
}

/** `Driver: Hello` → { speaker: 'Driver', text: 'Hello' }. Lines without a short name prefix are narration. */
export function splitSpeaker(line: string): { speaker?: string; text: string } {
  // English and Malay: `Name: text`. Japanese: `名前：text` (full-width colon, no space needed).
  const m = /^([A-Z][\w .'-]{0,30}):\s+(.*)$/s.exec(line.trim()) ?? /^([^\s：:]{1,15})：\s*(.*)$/su.exec(line.trim());
  if (!m) return { text: line.trim() };
  return { speaker: m[1].trim(), text: m[2].trim() };
}
