// Furigana generator (authoring tool, not part of the app or the build).
// Reads every Japanese story, works out the text each line and choice shows on screen, and writes the kanji
// readings to content/packs/<pack>/targets/ja/furigana.json as { "text": [[start, end, "reading"], ...] }.
// The app shows them over kanji (Settings: Furigana). Readings come from a dictionary-based tokenizer and need
// native review like the rest of the Japanese.
//
// Run:  npm i --no-save kuromoji@0.1.2 && node scripts/furigana.mjs

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let kuromoji;
try {
  kuromoji = require(process.env.KUROMOJI_PATH ?? 'kuromoji');
} catch {
  console.error('kuromoji is not installed. Run: npm i --no-save kuromoji@0.1.2');
  process.exit(1);
}
const dicPath = path.join(path.dirname(require.resolve(process.env.KUROMOJI_PATH ?? 'kuromoji')), '..', 'dict');
const ROOT = path.resolve(import.meta.dirname, '..');
const PACKS = path.join(ROOT, 'content', 'packs');

const KANJI = /\p{Script=Han}/u;
const kata2hira = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

/** Same rule as src/engine/tags.ts splitSpeaker. */
function stripSpeaker(line) {
  const m = /^([A-Z][\w .'-]{0,30}):\s+(.*)$/s.exec(line) ?? /^([^\s：:]{1,15})：\s*(.*)$/su.exec(line);
  return (m ? m[2] : line).trim();
}

/** Expand inline conditionals {cond: A|B} and sequences {a|b} into every variant. */
function variants(text) {
  const m = /\{([^{}]*)\}/.exec(text);
  if (!m) return [text];
  const body = m[1].includes(':') ? m[1].slice(m[1].indexOf(':') + 1) : m[1];
  return body.split('|').flatMap((alt) => variants(text.slice(0, m.index) + alt + text.slice(m.index + m[0].length)));
}

/** The strings an ink file can put on screen: dialogue, narration and choice texts. */
export function displayedTexts(src) {
  const out = new Set();
  for (let raw of src.split('\n')) {
    let line = raw.replace(/\/\/.*$/, '').trim();
    if (!line || /^(VAR|CONST|INCLUDE|===|=|~|->|}|- else:)/.test(line)) continue;
    if (/^\{[^}]*:\s*$/.test(line) || line === '{stopping:' || /^\{\s*(stopping|cycle|shuffle|once)\s*:/.test(line)) continue;
    const choice = /^[*+]+\s*(\{[^}]*\}\s*)*\[(.*?)\]/.exec(line);
    if (choice) line = choice[2];
    else if (/^[*+]/.test(line)) line = line.replace(/^[*+]+\s*(\{[^}]*\}\s*)*/, '');
    line = line.replace(/^-\s*/, '').replace(/\s*->.*$/, '');
    const hash = line.search(/\s#/);
    if (hash >= 0) line = line.slice(0, hash);
    if (line.startsWith('#')) continue;
    for (const v of variants(line)) {
      const text = stripSpeaker(v.trim());
      if (KANJI.test(text)) out.add(text);
    }
  }
  return [...out];
}

/** Ruby spans for one text: only over the kanji part of each token (okurigana is left bare). */
function annotate(tokenizer, text) {
  const spans = [];
  let pos = 0;
  for (const tok of tokenizer.tokenize(text)) {
    const surface = tok.surface_form;
    const start = text.indexOf(surface, pos);
    pos = start + surface.length;
    if (!KANJI.test(surface) || !tok.reading || tok.reading === '*') continue;
    let reading = kata2hira(tok.reading);
    let s = 0;
    let e = surface.length;
    // trim kana shared at both ends (使え/つかえ → 使/つか)
    while (s < e && !KANJI.test(surface[e - 1]) && reading.endsWith(kata2hira(surface[e - 1]))) {
      reading = reading.slice(0, -1);
      e--;
    }
    while (s < e && !KANJI.test(surface[s]) && reading.startsWith(kata2hira(surface[s]))) {
      reading = reading.slice(1);
      s++;
    }
    if (reading && reading !== surface.slice(s, e)) spans.push([start + s, start + e, reading]);
  }
  return spans;
}

/**
 * Corrections where the tokenizer picks the wrong reading in context. Word → [kanji part, reading] pairs.
 * Add to this list when a reviewer reports a wrong reading (the feedback code names the line).
 */
const OVERRIDES = {
  林課長: [['林', 'はやし'], ['課長', 'かちょう']],
  正しく: [['正', 'ただ']],
  正しい: [['正', 'ただ']],
  来られ: [['来', 'こ']],
  みんな車に: [['車', 'くるま']],
  試着室: [['試着室', 'しちゃくしつ']],
  試着: [['試着', 'しちゃく']],
  辛いもの: [['辛', 'から']],
  辛いの: [['辛', 'から']],
  辛くし: [['辛', 'から']],
  辛くな: [['辛', 'から']],
  何時まで: [['何時', 'なんじ']],
  杏仁豆腐: [['杏仁', 'あんにん'], ['豆腐', 'とうふ']],
  月曜日着: [['月曜日', 'げつようび'], ['着', 'ちゃく']],
  一点: [['一点', 'いってん']],
  今日中: [['今日中', 'きょうじゅう']],
  清掃の方: [['清掃', 'せいそう'], ['方', 'かた']],
  '20日': [['20日', 'はつか']],
  'デモの3日前': [['3日', 'みっか'], ['前', 'まえ']],
  'デモまで3日': [['3日', 'みっか']],
  '10分': [['分', 'ぷん']],
  角を: [['角', 'かど']],
  管理人: [['管理人', 'かんりにん']],
  一晩中: [['一晩中', 'ひとばんじゅう']],
  の分別: [['分別', 'ぶんべつ']],
  分別の: [['分別', 'ぶんべつ']],
  角が: [['角', 'かど']],
  何色: [['何色', 'なにいろ']],
  一人: [['一人', 'ひとり']],
  二日: [['二日', 'ふつか']],
  '1分': [['分', 'ぷん']],
  '30分': [['分', 'ぷん']],
  一週間: [['一', 'いっ'], ['週間', 'しゅうかん']],
  二人: [['二人', 'ふたり']],
  十分後: [['十分', 'じゅっぷん'], ['後', 'ご']],
  一本取: [['一本', 'いっぽん'], ['取', 'と']],
  一回: [['一回', 'いっかい']],
  一個: [['一個', 'いっこ']],
};

function applyOverrides(text, spans) {
  let out = spans;
  for (const [word, parts] of Object.entries(OVERRIDES)) {
    for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + word.length)) {
      const end = i + word.length;
      out = out.filter(([s, e]) => e <= i || s >= end);
      let from = i;
      for (const [kanji, reading] of parts) {
        const at = text.indexOf(kanji, from);
        if (at === -1 || at >= end) continue;
        out.push([at, at + kanji.length, reading]);
        from = at + kanji.length;
      }
    }
  }
  return out.sort((a, b) => a[0] - b[0]);
}

kuromoji.builder({ dicPath }).build((err, tokenizer) => {
  if (err) throw err;
  let total = 0;
  for (const pack of fs.readdirSync(PACKS)) {
    const dir = path.join(PACKS, pack, 'targets', 'ja');
    const storyDir = path.join(dir, 'story');
    if (!fs.existsSync(storyDir)) continue;
    const map = {};
    for (const f of fs.readdirSync(storyDir).filter((x) => x.endsWith('.ink')).sort()) {
      for (const text of displayedTexts(fs.readFileSync(path.join(storyDir, f), 'utf8'))) {
        const spans = applyOverrides(text, annotate(tokenizer, text));
        if (spans.length) map[text] = spans;
      }
    }
    const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(path.join(dir, 'furigana.json'), JSON.stringify(sorted, null, 0).replace(/\],"/g, '],\n"') + '\n');
    total += Object.keys(sorted).length;
    console.log(`${pack}: ${Object.keys(sorted).length} lines`);
  }
  console.log(`furigana for ${total} Japanese lines`);
});
