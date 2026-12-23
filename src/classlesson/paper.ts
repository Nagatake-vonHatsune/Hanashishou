// Episodes on paper (Sam, 22 Dec 2026: «print out the lesson ala Cikgu Sensai so the digital class can also be made into printed
// materials»). An episode's ink story becomes a script a class can read from a booklet: each scene's narration and lines in order,
// and at each choice the replies the app offers, with their level and tone (the teacher copy shows them; the learner picks or says
// one). Only the main path is kept: what a reply leads to (a wrong reply's comeback, a loop) stays in the app. Alternatives
// ({stopping: …}, {rel_x >= 1: A|B}) print their first branch, the one a good conversation reaches; a callback to an earlier
// episode ({mem_x != "": …}) prints its first-time branch.
//
// Pure: scripts/paper-content.ts runs it over every learnt language's stories at build time and writes public/content/paper/<lang>/<pack>.json;
// the booklet screen (src/screens/ClassPrint.tsx) only reads that file.
import type { Opener } from '../content/types';
import { parseTag, type Tag } from '../engine/tags';

export interface PaperOption {
  text: string;
  /** Reply level 1 to 4 (#lvl), when the story gives one. */
  lvl?: number;
  /** #tone: warm, neutral, blunt, formal. */
  tone?: string;
  /** A recall question's right answer (#correct). */
  correct?: boolean;
  /** The reply leads back round to the same question: it doesn't move the conversation on. */
  loops?: boolean;
}

export type PaperLine =
  | { t: 'narr'; text: string }
  | { t: 'say'; who: string; text: string }
  /** The replies at a choice: the learner says one. */
  | { t: 'reply'; options: PaperOption[] }
  /** A recall question (one option is #correct): the learner picks it. */
  | { t: 'recall'; options: PaperOption[] };

export interface PaperScene {
  id: string;
  lines: PaperLine[];
}

/** public/content/paper/<lang>/<pack>.json: the pack's episodes on paper, in a learnt language. */
export interface PaperPack {
  /** Speaker keys in the stories → the names the app shows. */
  characters: Record<string, string>;
  episodes: Record<string, { opener?: Opener; scenes: PaperScene[] }>;
}

const VAR_WORDS = /^(rel_|mem_|band\b|stopping|cycle|shuffle|once|not\b)/;
/** A test before the colon: a comparison, a known variable, or a bare lower-case one ({iced: ais|panas}). */
const isCond = (s: string) => /[<>=!]/.test(s) || VAR_WORDS.test(s.trim()) || /^[a-z]\w*$/.test(s.trim());

/** Split on `|` at brace depth 0. */
function topSplit(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (ch === '|' && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

/** Resolve inline ink logic to the text of its first branch: {cond: a|b} → a, {a|b} → a, {variable} → …. */
export function resolveInline(text: string): string {
  let s = text;
  for (let guard = 0; guard < 50 && /\{[^{}]*\}/.test(s); guard++) {
    s = s.replace(/\{([^{}]*)\}/, (_m, body: string) => {
      const colon = body.indexOf(':');
      if (colon !== -1 && isCond(body.slice(0, colon))) {
        // A callback to an earlier episode ({mem_x != "": …|…}) prints the first-time branch: a booklet stands on its own.
        const parts = topSplit(body.slice(colon + 1));
        return (body.slice(0, colon).includes('mem_') ? parts[1] ?? '' : parts[0]).trim();
      }
      if (body.includes('|')) return topSplit(body)[0].trim();
      return /^\s*[\w.]+\s*$/.test(body) ? '…' : body;
    });
  }
  return s;
}

/** Text and tags of a line (tags after the first #). */
function splitTags(line: string): { text: string; tags: Tag[] } {
  const hash = line.indexOf('#');
  if (hash === -1) return { text: line, tags: [] };
  return {
    text: line.slice(0, hash),
    tags: line
      .slice(hash + 1)
      .split('#')
      .map((x) => parseTag(x.replace(/\]\s*$/, '')))
      .filter((x) => x.key),
  };
}

const clean = (s: string) => resolveInline(s.replace(/->\s*[\w.]+\s*$/, '').replace(/<>/g, '')).replace(/\s+/g, ' ').trim();

/** "Name: text", a speaker of the scene (a short name before the colon). Japanese: 「名前：文」 (as splitSpeaker in engine/tags.ts). */
const SAY = /^([A-Z][\w'’.\- ()]{0,30}?):\s+(.+)$/;
const SAY_JA = /^([^\s：:]{1,15})：\s*(.+)$/u;

function choiceOption(raw: string): PaperOption | null {
  // `* {band <= 2} [text #tags]`, `+ (label) {cond} text [more #tags]`: the choice shows the text before and inside the brackets.
  let s = raw.replace(/^\s*([*+]\s*)+/, '').replace(/^\(\w+\)\s*/, '');
  while (/^\{[^{}]*\}\s*/.test(s)) s = s.replace(/^\{[^{}]*\}\s*/, '');
  const open = s.indexOf('[');
  const close = s.indexOf(']');
  if (open !== -1 && close > open) {
    const inside = splitTags(s.slice(open + 1, close));
    return option(clean(s.slice(0, open) + inside.text), [...inside.tags, ...splitTags(s.slice(close + 1)).tags]);
  }
  const plain = splitTags(s);
  return option(clean(plain.text), plain.tags);
}

function option(text: string, tags: Tag[]): PaperOption | null {
  if (!text) return null;
  const o: PaperOption = { text };
  const lvl = tags.find((x) => x.key === 'lvl');
  if (lvl && lvl.value !== '') o.lvl = Number(lvl.value);
  const tone = tags.find((x) => x.key === 'tone');
  if (tone?.value) o.tone = tone.value;
  if (tags.some((x) => x.key === 'correct')) o.correct = true;
  return o;
}

/** An ink story as scenes on paper. `scenes` (the pack's scene ids for the episode) keeps only those knots, in that order.
 *  `speakers` (the pack's characters, and You) tells a line somebody says from narration with a colon ("Your friend texts: …"). */
export function inkToPaper(src: string, scenes?: string[], speakers?: string[]): PaperScene[] {
  const out: PaperScene[] = [];
  let scene: PaperScene | null = null;
  let group: PaperOption[] | null = null;
  let inBranch = false;
  let stitch = '';
  // A multi-line block ({stopping: …} or {cond: …}): print its first branch only.
  let block: { kind: 'alt' | 'cond'; taken: boolean; skip: boolean } | null = null;

  const closeGroup = () => {
    if (scene && group && group.length) {
      const recall = group.some((o) => o.correct);
      scene.lines.push(recall ? { t: 'recall', options: group } : { t: 'reply', options: group });
    }
    group = null;
  };
  const text = (raw: string) => {
    if (!scene) return;
    const { text: t, tags } = splitTags(raw);
    if (tags.some((x) => x.key === 'game')) return;
    const s = clean(t);
    if (!s) return;
    const m = SAY.exec(s) ?? SAY_JA.exec(s);
    scene.lines.push(m && (!speakers || speakers.includes(m[1].trim())) ? { t: 'say', who: m[1].trim(), text: m[2].trim() } : { t: 'narr', text: s });
  };

  for (const rawLine of src.split('\n')) {
    const line = rawLine.replace(/\/\/.*$/, '').replace(/\s+$/, '');
    const trimmed = line.trim();
    if (!trimmed) continue;
    const knot = /^={2,}\s*(\w+)\s*=*$/.exec(trimmed);
    if (knot) {
      closeGroup();
      inBranch = false;
      block = null;
      scene = { id: knot[1], lines: [] };
      stitch = knot[1];
      out.push(scene);
      continue;
    }
    if (/^=\s*\w+\s*$/.test(trimmed)) {
      // a stitch: the main path goes on in it
      closeGroup();
      inBranch = false;
      stitch = trimmed.replace(/^=\s*/, '').trim();
      continue;
    }
    const divert = /^->\s*([\w.]+)/.exec(trimmed);
    if (divert && inBranch && group && group.length && (divert[1] === stitch || divert[1] === scene?.id)) group[group.length - 1].loops = true;
    if (/^(VAR|CONST|INCLUDE|EXTERNAL|~|->|<-)/.test(trimmed)) continue;
    if (block) {
      if (trimmed === '}') {
        block = null;
        continue;
      }
      if (block.kind === 'alt' && /^-\s/.test(trimmed)) {
        if (block.taken) block.skip = true;
        else {
          block.taken = true;
          text(trimmed.replace(/^-\s*/, ''));
        }
        continue;
      }
      if (block.kind === 'cond' && /^-\s*else\s*:/.test(trimmed)) {
        block.skip = !block.skip;
        continue;
      }
      if (!block.skip && !inBranch) text(trimmed);
      continue;
    }
    if (/^\{[^}]*:\s*$/.test(trimmed)) {
      const head = trimmed.slice(1, -1).trim();
      const alt = /^(stopping|cycle|shuffle|once)$/.test(head.replace(/:$/, '').trim());
      // a memory callback starts skipped and prints its `- else:` branch
      block = { kind: alt ? 'alt' : 'cond', taken: false, skip: !alt && head.includes('mem_') };
      continue;
    }
    if (/^[*+]/.test(trimmed) && !/^\s/.test(line)) {
      // a choice at the top level of the flow
      if (!group) group = [];
      const o = choiceOption(trimmed);
      if (o) group.push(o);
      inBranch = true;
      continue;
    }
    if (/^-(\s|$)/.test(trimmed) && !/^\s/.test(line)) {
      // a gather: the flow joins again
      closeGroup();
      inBranch = false;
      const rest = trimmed.replace(/^-\s*(\(\w+\)\s*)?/, '');
      if (rest) text(rest);
      continue;
    }
    if (inBranch && /^\s/.test(line)) continue;
    if (inBranch) {
      // an unindented line after the choices: the story goes on (as the files are written, branches are indented)
      closeGroup();
      inBranch = false;
    }
    text(trimmed);
  }
  closeGroup();
  const kept = scenes ? scenes.map((id) => out.find((s) => s.id === id)).filter((s): s is PaperScene => !!s) : out;
  return kept.filter((s) => s.lines.length > 0);
}
