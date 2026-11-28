// The Kata-Kata ledger rules used by scripts/malay-audit.ts, kept free of side effects so the unit tests can load them.
// Format and rules: docs/AUTHORING.md, "Course chapter tags (Malay)".

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/** A ⚡ extension place: "ChN (extension)", Kata-Kata's optional words for chapter N (not course core). */
const EXTENSION = /\bCh\d+\s*\(extension\)/gi;
export const isExtension = (place: string): boolean => new RegExp(EXTENSION.source, 'i').test(place);
export const isPracticePool = (place: string): boolean => /practice pool \(not core\)/i.test(place);
export const isJambatan = (place: string, cards = ''): boolean => /\bJambatan\s*·/.test(place) || /\bms-j-/.test(cards);

/**
 * Lowest explicit core ChN in a place string. "(moved from", "reviewed in", "reused" notes are ignored; "(primes ChN)" counts.
 * "ChN (extension)" is a ⚡ word, not core, so it never gives a chapter.
 */
export function placeChapter(place: string): number | null {
  let s = place.replace(EXTENSION, ' ');
  s = s.replace(/\(([^()]*)\)/g, (m, inner: string) => (/^primes\s/.test(inner) ? m : ' '));
  s = s.replace(/(reused|reviewed in|moved from)\s+Ch\d+/gi, ' ');
  const ns = [...s.matchAll(/\bCh(\d+)\b/g)].map((m) => Number(m[1]));
  return ns.length ? Math.min(...ns) : null;
}

export interface LedgerRow {
  id: string;
  malay: string;
  place: string;
  cards: string;
  status: string;
  /** The course chapter that teaches the word, or null when the row is unplaced (no core place, ⚡, or practice pool). */
  chapter: number | null;
  jambatan: boolean;
  practice: boolean;
  extension: boolean;
}

/**
 * Rule 'new' (step 6a-3, Sam 14 Nov 2026): practice-pool rows are unplaced. Rule 'old' (step 6a-2): they count as placed.
 * ⚡ extension rows are unplaced under both rules: they are optional words, and the old rule predates them.
 */
export function ledgerRow(r: { id: string; malay: string; place: string; cards: string; status: string }, rule: 'new' | 'old' = 'new'): LedgerRow {
  const practice = isPracticePool(r.place);
  const extension = isExtension(r.place);
  let chapter = placeChapter(r.place);
  if (extension || (rule === 'new' && practice)) chapter = null;
  return { ...r, chapter, jambatan: isJambatan(r.place, r.cards), practice, extension };
}

/** Read the ledger CSV text into rows (header names as in Kata-Kata's malay-ledger.csv). */
export function readLedger(text: string, rule: 'new' | 'old' = 'new'): LedgerRow[] {
  const raw = parseCsv(text);
  const head = raw[0];
  const col = (n: string) => {
    const i = head.indexOf(n);
    if (i < 0) throw new Error(`ledger has no "${n}" column`);
    return i;
  };
  const C = { id: col('ID'), malay: col('Malay'), place: col('Kata-Kata place'), cards: col('Kata-Kata (card IDs)'), status: col('Review status') };
  return raw.slice(1).map((r) => ledgerRow({ id: r[C.id], malay: r[C.malay], place: r[C.place] ?? '', cards: r[C.cards] ?? '', status: r[C.status] }, rule));
}

/** How Kata-Kata teaches a row: the route column of docs/STAGE-3-alignment-words.csv. */
export function route(row: LedgerRow | null): string {
  if (!row) return 'no row';
  if (row.jambatan) return 'Jambatan';
  const n = row.place.match(/\bCh(\d+)\s*\(extension\)/i);
  if (n) return `⚡ Ch${n[1]}`;
  if (row.practice) return 'practice pool';
  const core = placeChapter(row.place);
  if (core !== null) return `core Ch${core}`;
  return 'no place';
}
