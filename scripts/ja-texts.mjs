// Every Japanese text the app shows to a learner of Japanese outside the scenes: Focus packs, lessons, emails and talk cards, the
// Level Check, the word deck, the ladders, minigames and model answers, and the Japanese quoted inside English and Malay notes.
// Used by scripts/furigana.mjs (to write their readings) and by the unit test (to check that none is missing).

import fs from 'node:fs';
import path from 'node:path';

export const HAN = /\p{Script=Han}/u;
/** A stretch of Japanese inside an English or Malay sentence. Same pattern as src/app/readings.tsx. */
export const JA_RUN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〜～、。！？…・「」（）0-9]*\p{Script=Han}[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々〜～、。！？…・「」（）0-9]*/gu;

const CJK = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\u3000-\\u303F\\uFF00-\\uFFEF';
const GAP = new RegExp(`(?<=[${CJK}])\\s+(?=[${CJK}])`, 'gu');
/** Same as src/i18n/text.ts plain(). */
const plain = (s) => s.replace(GAP, '');

const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const files = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => path.join(dir, f)) : []);

/** The files, read when the learnt language is Japanese. */
export function jaFiles(root) {
  const focus = path.join(root, 'content/focus/targets/ja');
  const packs = path.join(root, 'content/packs');
  return [
    ...files(focus),
    ...files(path.join(focus, 'lessons')),
    path.join(root, 'content/levelcheck/ja.json'),
    path.join(root, 'content/targets/ja/ja.json'),
    path.join(root, 'content/buytime/ja.json'),
    ...fs.readdirSync(packs).sort().flatMap((p) => ['vocab', 'ladders', 'traps', 'minigames'].map((n) => path.join(packs, p, 'targets/ja', `${n}.json`)).filter((f) => fs.existsSync(f))),
  ];
}

/**
 * One text and the parts of it that the app shows on their own: `full` is what the reading is worked out from (the whole sentence, so
 * the context is right), `parts` are [start, end] in it. A text shown whole is a part too.
 */
function cut(full, pieces) {
  const parts = [[0, full.length]];
  let at = 0;
  for (const p of pieces) {
    const i = full.indexOf(p, at);
    if (i < 0) continue;
    at = i + p.length;
    if (HAN.test(p)) parts.push([i, at]);
  }
  return { full, parts };
}

function sentence(text, o) {
  const out = [{ full: text, parts: [[0, text.length]] }];
  if (text.includes('___')) {
    // a gap: the text before and after it, with the right answer in place for the context
    const answer = (Array.isArray(o.options) && (o.options[0]?.text ?? o.options[0])) || o.answer || '';
    const [a, b] = text.split('___');
    out.push(cut(a + answer + b, [a, answer, b].filter(Boolean)));
  } else if (/\{\{\w+\}\}/.test(text)) {
    // an email: line by line, with the right option of each gap in place
    for (const line of text.split('\n')) {
      const pieces = line.split(/(\{\{\w+\}\})/).map((x) => {
        const id = /^\{\{(\w+)\}\}$/.exec(x)?.[1];
        return id ? (o.gaps.find((g) => g.id === id)?.options.find((z) => z.register === 'right')?.text ?? '') : x;
      });
      if (HAN.test(pieces.join(''))) out.push(cut(pieces.join(''), pieces.filter(Boolean)));
    }
  } else if (text.includes('**')) {
    const pieces = text.split('**');
    out.push(cut(pieces.join(''), pieces.filter(Boolean)));
  } else if (/\[[^\]]+\]/.test(text) || (/ /.test(text) && plain(text) !== text)) {
    // tiles and tokens: one by one, and the sentence without the spaces
    const bare = text.replace(/\[([^\]]+)\]/, '$1');
    const pieces = bare.split(/\s+/).filter(Boolean);
    out.push(cut(plain(bare), pieces));
    const wrong = /\[([^\]]+)\]([^\s]*)/.exec(text);
    if (wrong) out.push({ full: wrong[1] + wrong[2], parts: [[0, (wrong[1] + wrong[2]).length]] });
  }
  return out;
}

/** Walks one file. Texts in {en, ms, ...} notes give their Japanese stretches; every other string with kanji is a Japanese text. */
function walk(node, add, o = {}) {
  if (typeof node === 'string') {
    if (HAN.test(node)) for (const s of sentence(node, o)) add(s);
  } else if (Array.isArray(node)) {
    for (const x of node) walk(x, add, o);
  } else if (node && typeof node === 'object') {
    if (typeof node.en === 'string') {
      // a note in the support languages; `ja` in it is interface text, not learnt language
      for (const lang of ['en', 'ms']) for (const m of (node[lang] ?? '').matchAll(JA_RUN)) add({ full: m[0], parts: [[0, m[0].length]] });
      return;
    }
    for (const [k, v] of Object.entries(node)) if (k !== 'id') walk(v, add, node);
  }
}

/** All texts of all files: [{ full, parts, file }]. */
export function jaTexts(root) {
  const out = [];
  for (const f of jaFiles(root)) {
    const file = path.relative(root, f);
    const data = json(f);
    const add = (s) => out.push({ ...s, file });
    walk(data, add);
    // the words of the deck are keys
    if (f.endsWith('vocab.json')) for (const w of Object.keys(data)) if (HAN.test(w)) add({ full: w, parts: [[0, w.length]] });
    // «why» in the word deck is written in English
    if (f.endsWith('vocab.json'))
      for (const v of Object.values(data)) for (const why of [v.nuance?.why, v.usage?.why]) for (const m of (why ?? '').matchAll(JA_RUN)) add({ full: m[0], parts: [[0, m[0].length]] });
    // items whose sentence is built from its lines (a lesson's slip): the corrected text
    const slips = (n) => {
      if (Array.isArray(n)) n.forEach(slips);
      else if (n && typeof n === 'object') {
        if (n.kind === 'slip' && Array.isArray(n.options)) {
          const pieces = n.options.map((x) => (x.verdict === 'correct' ? x.text : (x.fix ?? '')));
          add(cut(pieces.join(' '), []));
        }
        Object.values(n).forEach(slips);
      }
    };
    slips(data);
  }
  return out;
}
