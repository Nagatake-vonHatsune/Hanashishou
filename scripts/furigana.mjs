// Furigana generator (authoring tool, not part of the app or the build).
// Reads every Japanese story, opener and role-play, works out the text each line, choice and opener part shows on screen, and writes the kanji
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

/**
 * The strings a Japanese openers.json can put on screen (src/nodes/OpenerCard.tsx): the sender, the heading, each
 * paragraph of the easy and full passage (split on \n, as the card shows them), and every question and option.
 */
export function openerTexts(openers) {
  const out = new Set();
  for (const o of Object.values(openers)) {
    const checks = [o.check, o.easyCheck, ...(o.alts ?? [])].filter(Boolean);
    const parts = [o.from, o.title, ...[o.easy, o.text].filter(Boolean).flatMap((t) => t.split('\n')), ...checks.flatMap((c) => [c.q, ...c.options])];
    for (const t of parts) if (t && KANJI.test(t)) out.add(t);
  }
  return [...out];
}

/** The strings a pack's Japanese role-plays can put on screen (src/screens/RolePlay.tsx): both parts, key words, the listening question. */
export function rolePlayTexts(plays) {
  const out = new Set();
  for (const p of Object.values(plays)) {
    const ja = p.targets?.ja;
    if (!ja) continue;
    const parts = [...ja.turns.flatMap((t) => [t.them, ...t.keys, t.easy, t.full]), ja.end, ja.catch.q, ...ja.catch.options];
    for (const t of parts) if (t && KANJI.test(t)) out.add(t);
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
  預け: [['預', 'あず']],
  // Openers (22 Dec 2026)
  一日中: [['一日', 'いちにち'], ['中', 'じゅう']],
  年に一度: [['年', 'ねん'], ['一度', 'いちど']],
  '2人分': [['2人', 'ふたり'], ['分', 'ぶん']],
  '7日': [['7日', 'なのか']],
  '3日以内': [['3日', 'みっか'], ['以内', 'いない']],
  '2日': [['2日', 'ふつか']],
  '2日間': [['2日', 'ふつか'], ['間', 'かん']],
  何曜日: [['何', 'なん'], ['曜日', 'ようび']],
  何号室: [['何', 'なん'], ['号室', 'ごうしつ']],
  何名様: [['何', 'なん'], ['名様', 'めいさま']],
  何分: [['何', 'なん'], ['分', 'ぷん']],
  何て: [['何', 'なん']],
  何で: [['何', 'なん']],
  何だ: [['何', 'なん']],
  何の: [['何', 'なん']],
  何と: [['何', 'なん']],
  どこに止め: [['止', 'と']],
  水に気: [['水', 'みず'], ['気', 'き']],
  なくし物: [['物', 'もの']],
  かぜ薬: [['薬', 'ぐすり']],
  初めての方: [['初', 'はじ'], ['方', 'かた']],
  次の方: [['次', 'つぎ'], ['方', 'かた']],
  出かける方: [['出', 'で'], ['方', 'かた']],
  取引先の方: [['取引先', 'とりひきさき'], ['方', 'かた']],
  される方: [['方', 'かた']],
  された方: [['方', 'かた']],
  送る方: [['送', 'おく'], ['方', 'かた']],
  日本の: [['日本', 'にほん']],
  帆布: [['帆布', 'はんぷ']],
  たいていの方: [['方', 'かた']],
  いらっしゃった方: [['方', 'かた']],
  番の方: [['番', 'ばん'], ['方', 'かた']],
  // Role-plays (22 Dec 2026): clock times, counters and prices written in kanji
  四時: [['四時', 'よじ']],
  七時: [['七時', 'しちじ']],
  九時: [['九時', 'くじ']],
  何時に: [['何時', 'なんじ']],
  三分: [['三分', 'さんぷん']],
  十三分: [['十三分', 'じゅうさんぷん']],
  十分ぐらい: [['十分', 'じゅっぷん']],
  二十分: [['二十分', 'にじゅっぷん']],
  三十分: [['三十分', 'さんじゅっぷん']],
  四十分: [['四十分', 'よんじゅっぷん']],
  五十分: [['五十分', 'ごじゅっぷん']],
  三百: [['三百', 'さんびゃく']],
  六百: [['六百', 'ろっぴゃく']],
  八百円: [['八百', 'はっぴゃく'], ['円', 'えん']],
  三千: [['三千', 'さんぜん']],
  三日: [['三日', 'みっか']],
  十三日: [['十三日', 'じゅうさんにち']],
  一か月: [['一', 'いっ'], ['月', 'げつ']],
  一つ上: [['一', 'ひと'], ['上', 'うえ']],
  一時の間: [['一時', 'いちじ'], ['間', 'あいだ']],
  今度行: [['今度', 'こんど'], ['行', 'い']],
  角に: [['角', 'かど']],
  辛いです: [['辛', 'から']],
  辛いでしょ: [['辛', 'から']],
  隣の方: [['隣', 'となり'], ['方', 'かた']],
  作業員の方: [['作業員', 'さぎょういん'], ['方', 'かた']],
  お部屋の方: [['部屋', 'へや'], ['方', 'かた']],
  階の方: [['階', 'かい'], ['方', 'かた']],
  忙しい方: [['忙', 'いそが'], ['方', 'かた']],
  しまう方: [['方', 'かた']],
  そういう方の: [['方', 'かた']],
  十分間に: [['十分', 'じゅうぶん'], ['間', 'ま']],
  十分だけ: [['十分', 'じゅっぷん']],
  十分前: [['十分', 'じゅっぷん'], ['前', 'まえ']],
  より後: [['後', 'あと']],
  二十分前: [['二十分', 'にじゅっぷん'], ['前', 'まえ']],
  三十分前: [['三十分', 'さんじゅっぷん'], ['前', 'まえ']],
  十分から: [['十分', 'じゅっぷん']],
  十分です: [['十分', 'じゅうぶん']],
  四分: [['四分', 'よんぷん']],
  '20分': [['分', 'ぷん']],
  '40分': [['分', 'ぷん']],
  後ろの方: [['後', 'うし'], ['方', 'かた']],
  修理の方: [['修理', 'しゅうり'], ['方', 'かた']],
  絶対行った: [['絶対', 'ぜったい'], ['行', 'い']],
  昼の後: [['昼', 'ひる'], ['後', 'あと']],
  仕事の後: [['仕事', 'しごと'], ['後', 'あと']],
  映画の後: [['映画', 'えいが'], ['後', 'あと']],
  引っ越しの後: [['引', 'ひ'], ['越', 'こ'], ['後', 'あと']],
  運転した後: [['運転', 'うんてん'], ['後', 'あと']],
  日による: [['日', 'ひ']],
  でいる間: [['間', 'あいだ']],
  ている間: [['間', 'あいだ']],
  いつ開き: [['開', 'あ']],
  食堂を開く: [['食堂', 'しょくどう'], ['開', 'ひら']],
  まだ開いて: [['開', 'あ']],
  遅くまで開いて: [['遅', 'おそ'], ['開', 'あ']],
  入り口: [['入', 'い'], ['口', 'ぐち']],
  ライトの下: [['下', 'した']],
  来る: [['来', 'く']],
  どこか行った: [['行', 'い']],
  週末の市: [['週末', 'しゅうまつ'], ['市', 'いち']],
  空です: [['空', 'から']],
  ほとんど空: [['空', 'から']],
};

function applyOverrides(text, spans) {
  let out = spans;
  for (const [word, parts] of Object.entries(OVERRIDES)) {
    for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + word.length)) {
      // a word that starts with a digit only matches a whole number ('7日' is not the end of '17日')
      if (/^\d/.test(word) && /\d/.test(text[i - 1] ?? '')) continue;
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
    const openersFile = path.join(dir, 'openers.json');
    if (fs.existsSync(openersFile)) {
      for (const text of openerTexts(JSON.parse(fs.readFileSync(openersFile, 'utf8')))) {
        const spans = applyOverrides(text, annotate(tokenizer, text));
        if (spans.length) map[text] = spans;
      }
    }
    const playsFile = path.join(ROOT, 'content', 'roleplays', `${pack}.json`);
    if (fs.existsSync(playsFile)) {
      for (const text of rolePlayTexts(JSON.parse(fs.readFileSync(playsFile, 'utf8')))) {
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
