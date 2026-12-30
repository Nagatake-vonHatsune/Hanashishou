// Furigana generator (authoring tool, not part of the app or the build).
// Reads every Japanese story, opener and role-play, works out the text each line, choice and opener part shows on screen, and writes the kanji
// readings to content/packs/<pack>/targets/ja/furigana.json as { "text": [[start, end, "reading"], ...] }.
// The other Japanese a learner sees (Focus, lessons, Level Check, word deck, ladders, minigames, and the Japanese quoted in notes;
// scripts/ja-texts.mjs) goes to content/targets/ja/furigana.json in the same form.
// The app shows them over kanji (Settings: Furigana). Readings come from a dictionary-based tokenizer and need
// native review like the rest of the Japanese.
//
// Run:  npm i --no-save kuromoji@0.1.2 && node scripts/furigana.mjs

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { jaTexts } from './ja-texts.mjs';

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
  杏仁豆腐: [['杏仁', 'あんにん'], ['豆腐', 'どうふ']],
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
  くれる方: [['方', 'かた']],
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
  ライトの下: [['下', 'した']],
  どこか行った: [['行', 'い']],
  週末の市: [['週末', 'しゅうまつ'], ['市', 'いち']],
  空です: [['空', 'から']],
  ほとんど空: [['空', 'から']],
  // Focus, lessons, Level Check and the word deck (22 Dec 2026)
  お手数: [['手数', 'てすう']],
  その間: [['間', 'あいだ']],
  間が: [['間', 'ま']],
  決まっている方: [['決', 'き'], ['方', 'かた']],
  お書き: [['書', 'か']],
  仕入先: [['仕入先', 'しいれさき']],
  入り口: [['入', 'い'], ['口', 'ぐち']],
  出口: [['出口', 'でぐち']],
  した後: [['後', 'あと']],
  後でも: [['後', 'あと']],
  する後: [['後', 'あと']],
  と後は: [['後', 'あと']],
  から行って: [['行', 'い']],
  '〜時': [['時', 'じ']],
  '〜年': [['年', 'ねん']],
  '〜日': [['日', 'にち']],
  '〜日前': [['日', 'にち'], ['前', 'まえ']],
  洗濯物: [['洗濯物', 'せんたくもの']],
  風呂場: [['風呂場', 'ふろば']],
  注文書: [['注文書', 'ちゅうもんしょ']],
  今お客様: [['今', 'いま'], ['客様', 'きゃくさま']],
  今___: [['今', 'いま']],
  今満: [['今', 'いま'], ['満', 'まん']],
  長ねぎ: [['長', 'なが']],
  分別: [['分別', 'ぶんべつ']],
  緑色: [['緑色', 'みどりいろ']],
  カチカチ音: [['音', 'おと']],
  午前中: [['午前中', 'ごぜんちゅう']],
  せき止め: [['止', 'ど']],
  痛み止め: [['痛', 'いた'], ['止', 'ど']],
  御礼: [['御礼', 'おれい']],
  先に行って: [['先', 'さき'], ['行', 'い']],
  の端: [['端', 'はし']],
  夜中: [['夜中', 'よなか']],
  後ろ倒し: [['後', 'うし'], ['倒', 'だお']],
  味玉: [['味玉', 'あじたま']],
  来る: [['来', 'く']],
  小魚: [['小魚', 'こざかな']],
  並べ: [['並', 'なら']],
  行き先: [['行', 'い'], ['先', 'さき']],
  に堪え: [['堪', 'た']],
  前職: [['前職', 'ぜんしょく']],
  商店主: [['商店主', 'しょうてんしゅ']],
  空く: [['空', 'あ']],
  教示: [['教示', 'きょうじ']],
  何人: [['何人', 'なんにん']],
  折りたたみ傘: [['折', 'お'], ['傘', 'がさ']],
  一本化: [['一本化', 'いっぽんか']],
  毎日車: [['毎日', 'まいにち'], ['車', 'くるま']],
  水が漏: [['水', 'みず'], ['漏', 'も']],
  上階: [['上階', 'じょうかい']],
  丸覚え: [['丸覚', 'まるおぼ']],
  健診: [['健診', 'けんしん']],
  再診: [['再診', 'さいしん']],
  半年: [['半年', 'はんとし']],
  半年に一度: [['半年', 'はんとし'], ['一度', 'いちど']],
  年休: [['年休', 'ねんきゅう']],
  '〜強': [['強', 'きょう']],
  '〜弱': [['弱', 'じゃく']],
  日本酒: [['日本酒', 'にほんしゅ']],
  約束: [['約束', 'やくそく']],
  数日: [['数日', 'すうじつ']],
  残る: [['残', 'のこ']],
  熱さまし: [['熱', 'ねつ']],
  排水口: [['排水口', 'はいすいこう']],
  一回り: [['一回', 'ひとまわ']],
  腹痛: [['腹痛', 'ふくつう']],
  行く行く: [['行', 'い'], ['行', 'い']],
  一目で: [['一目', 'ひとめ']],
  行の角: [['行', 'こう'], ['角', 'かど']],
  日本: [['日本', 'にほん']],
  一冊: [['一冊', 'いっさつ']],
  一本: [['一本', 'いっぽん']],
  一歩: [['一歩', 'いっぽ']],
  一階: [['一階', 'いっかい']],
  一曲: [['一曲', 'いっきょく']],
  三本: [['三本', 'さんぼん']],
  三十分: [['三十分', 'さんじゅっぷん']],
  四人: [['四人', 'よにん']],
  七日: [['七日', 'なのか']],
  何本: [['何本', 'なんぼん']],
  何泊: [['何泊', 'なんぱく']],
  何階: [['何階', 'なんがい']],
  回も行った: [['回', 'かい'], ['行', 'い']],
  電車で行って: [['電車', 'でんしゃ'], ['行', 'い']],
  行ってしま: [['行', 'い']],
  ている間に: [['間', 'あいだ']],
  日本語: [['日本語', 'にほんご']],
  唐揚げ: [['唐揚', 'からあ']],
  三階: [['三', 'さん'], ['階', 'がい']],
  何時が: [['何時', 'なんじ']],
  窓口は何時: [['窓口', 'まどぐち'], ['何時', 'なんじ']],
  一言: [['一言', 'ひとこと']],
  明後日: [['明後日', 'あさって']],
  三重線: [['三重線', 'さんじゅうせん']],
  今お送: [['今', 'いま'], ['送', 'おく']],
  今いら: [['今', 'いま']],
  今むり: [['今', 'いま']],
  端っこ: [['端', 'はし']],
  なら端: [['端', 'はし']],
  'の 端': [['端', 'はし']],
  空になった: [['空', 'から']],
  時の間: [['時', 'じ'], ['間', 'あいだ']],
  留守の間: [['留守', 'るす'], ['間', 'あいだ']],
  休みの間: [['休', 'やす'], ['間', 'あいだ']],
  までの間: [['間', 'あいだ']],
  '___の間、': [['間', 'あいだ']],
  の角: [['角', 'かど']],
  辛い: [['辛', 'から']],
  辛さ: [['辛', 'から']],
  が開いてい: [['開', 'あ']],
  まだ開いてい: [['開', 'あ']],
  まで開いて: [['開', 'あ']],
  '時に開き': [['時', 'じ'], ['開', 'あ']],
  あの方: [['方', 'かた']],
  業者の方: [['業者', 'ぎょうしゃ'], ['方', 'かた']],
  講師の方: [['講師', 'こうし'], ['方', 'かた']],
  ほかの方: [['方', 'かた']],
  会場の方: [['会場', 'かいじょう'], ['方', 'かた']],
  社外の方: [['社外', 'しゃがい'], ['方', 'かた']],
  部屋の方: [['部屋', 'へや'], ['方', 'かた']],
  名の方: [['名', 'めい'], ['方', 'かた']],
  以外の方: [['以外', 'いがい'], ['方', 'かた']],
  たい方は: [['方', 'かた']],
  たい方に: [['方', 'かた']],
  られない方: [['方', 'かた']],
  可能な方: [['可能', 'かのう'], ['方', 'かた']],
  のある方: [['方', 'かた']],
  がある方: [['方', 'かた']],
  られた方で: [['方', 'かた']],
  夜に飲む方: [['夜', 'よる'], ['飲', 'の'], ['方', 'かた']],
  // Band 4 rewrites and wrong replies (23 Dec 2026)
  ゲートの便: [['便', 'びん']],
  日本人: [['日本人', 'にほんじん']],
  大変な方: [['大変', 'たいへん'], ['方', 'かた']],
  で端: [['端', 'はし']],
  '。端で': [['端', 'はし']],
  あ端: [['端', 'はし']],
  環七: [['環七', 'かんなな']],
  一つ上: [['一', 'ひと'], ['上', 'うえ']],
  五日: [['五日', 'いつか']],
  三日: [['三日', 'みっか']],
  チケット代: [['代', 'だい']],
  けた後: [['後', 'あと']],
  一パック: [['一', 'ひと']],
  一択: [['一択', 'いったく']],
  一票: [['一票', 'いっぴょう']],
  月曜着: [['月曜', 'げつよう'], ['着', 'ちゃく']],
  空いてるうち: [['空', 'す']],
  辛く: [['辛', 'から']],
  // the free talks
  この辺: [['辺', 'へん']],
  逆だったら: [['逆', 'ぎゃく']],
  角の下: [['角', 'かど'], ['下', 'した']],
  二晩: [['二晩', 'ふたばん']],
  背負い込む: [['背負', 'せお'], ['込', 'こ']],
  一回分です: [['一回', 'いっかい'], ['分', 'ぶん']],
  全部開いてます: [['全部', 'ぜんぶ'], ['開', 'あ']],
  皆さんこう: [['皆', 'みな']],
  鶏だけ: [['鶏', 'とり']],
  一つ後にし: [['一', 'ひと'], ['後', 'あと']],
  '、後にして': [['後', 'あと']],
  さっき話そら: [['話', 'はなし']],
  // Read through on 24 Dec 2026: people (方 = かた), counters from ひと/いっ, and words read the other way in context
  の方ですか: [['方', 'かた']],
  い方ですか: [['方', 'かた']],
  な方ですか: [['方', 'かた']],
  優しい方: [['優', 'やさ'], ['方', 'かた']],
  な方ですよ: [['方', 'かた']],
  どんな方ですか: [['方', 'かた']],
  前の方が: [['前', 'まえ'], ['方', 'かた']],
  人の方が新: [['人', 'にん'], ['方', 'かた'], ['新', 'あたら']],
  何対何: [['何', 'なん'], ['対', 'たい'], ['何', 'なん']],
  俺が行った: [['俺', 'おれ'], ['行', 'い']],
  市場の裏: [['市場', 'いちば'], ['裏', 'うら']],
  市場で何: [['市場', 'いちば'], ['何', 'なに']],
  市場で野菜: [['市場', 'いちば'], ['野菜', 'やさい']],
  今日は何時まで: [['今日', 'きょう'], ['何時', 'なんじ']],
  今ご相談: [['今', 'いま'], ['相談', 'そうだん']],
  今確認: [['今', 'いま'], ['確認', 'かくにん']],
  一杯: [['一杯', 'いっぱい']],
  一切れ: [['一', 'ひと'], ['切', 'き']],
  一呼吸: [['一', 'ひと'], ['呼吸', 'こきゅう']],
  一晩: [['一晩', 'ひとばん']],
  一晩分: [['一晩分', 'ひとばんぶん']],
  一部屋: [['一', 'ひと'], ['部屋', 'へや']],
  一桁: [['一', 'ひと'], ['桁', 'けた']],
  一匹: [['一匹', 'いっぴき']],
  一通: [['一通', 'いっつう']],
  一通り: [['一通', 'ひととお']],
  一件だけ: [['一件', 'いっけん']],
  もう一押し: [['一', 'ひと'], ['押', 'お']],
  一回分: [['一回', 'いっかい'], ['分', 'ぶん']],
  二つ: [['二', 'ふた']],
  四時間: [['四', 'よ'], ['時間', 'じかん']],
  九十分: [['九', 'きゅう'], ['十分', 'じゅっぷん']],
  '〜分ほど': [['分', 'ふん']],
  分単位: [['分', 'ふん'], ['単位', 'たんい']],
  十五日間: [['十五日', 'じゅうごにち'], ['間', 'かん']],
  十五日目: [['十五日', 'じゅうごにち'], ['目', 'め']],
  平日の日中: [['平日', 'へいじつ'], ['日中', 'にっちゅう']],
  腹が空い: [['腹', 'なか'], ['空', 'す']],
  通路を通: [['通路', 'つうろ'], ['通', 'とお']],
  通路で通: [['通路', 'つうろ'], ['通', 'とお']],
  階に降り: [['階', 'かい'], ['降', 'お']],
  いい思い出: [['思い出', 'おもいで']],
  ココナツ味: [['味', 'あじ']],
  ネット際: [['際', 'ぎわ']],
  鶏の照り: [['鶏', 'とり'], ['照', 'て']],
  一行だけ: [['一行', 'いちぎょう']],
  '〜気味': [['気味', 'ぎみ']],
  に応じ: [['応', 'おう']],
  何か話は: [['何', 'なに'], ['話', 'はなし']],
  話わかる: [['話', 'はなし']],
  でも入れます: [['入', 'はい']],
  'けど、入れます': [['入', 'はい']],
  車が入れ: [['車', 'くるま'], ['入', 'はい']],
  もう入れますか: [['入', 'はい']],
  もう入れない: [['入', 'はい']],
  早く入れます: [['早', 'はや'], ['入', 'はい']],
  プランでは入れ: [['入', 'はい']],
  まだ開いてもい: [['開', 'ひら']],
  もう十分: [['十分', 'じゅうぶん']],
  '通路**を**通って': [['通路', 'つうろ'], ['通', 'とお']],
  '通路___通って': [['通路', 'つうろ'], ['通', 'とお']],
  '一階**に**降り': [['一階', 'いっかい'], ['降', 'お']],
  '千 as a': [['千', 'せん']],
  // words the tokenizer reads by the wrong sound (取り皿 とりざら, not とりさら); the unit test lists them
  取り皿: [['取', 'と'], ['皿', 'ざら']],
  一方なら: [['一方', 'ひとかた']],
  水をや: [['水', 'みず']],
  ぐるぐる回って: [['回', 'まわ']],
  '7日間': [['7日', 'なのか'], ['間', 'かん']],
  焼き魚: [['焼', 'や'], ['魚', 'ざかな']],
  ストライキ中: [['中', 'ちゅう']],
  '9か国': [['国', 'こく']],
  木の実: [['木', 'き'], ['実', 'み']],
  航空会社: [['航空', 'こうくう'], ['会社', 'がいしゃ']],
  変なん: [['変', 'へん']],
  役立っ: [['役', 'やく'], ['立', 'だ']],
  別れた: [['別', 'わか']],
  逆さま: [['逆', 'さか']],
  作文の分: [['作文', 'さくぶん'], ['分', 'ぶん']],
  放して: [['放', 'はな']],
  怒鳴り声: [['怒鳴', 'どな'], ['声', 'ごえ']],
  食パン: [['食', 'しょく']],
  報われ: [['報', 'むく']],
  倒れ: [['倒', 'たお']],
  点け: [['点', 'つ']],
  と点く: [['点', 'つ']],
  食う: [['食', 'く']],
  好みじゃ: [['好', 'この']],
  ごみ箱: [['箱', 'ばこ']],
  混ざ: [['混', 'ま']],
  負け組: [['負', 'ま'], ['組', 'ぐみ']],
  立ち入り: [['立', 'た'], ['入', 'い']],
  'すぐ後、': [['後', 'あと']],
  '前、後、': [['前', 'まえ'], ['後', 'あと']],
  '11歩': [['歩', 'ぽ']],
  語り継: [['語', 'かた'], ['継', 'つ']],
  ネタ切れ: [['切', 'ぎ']],
  何千人: [['何', 'なん'], ['千人', 'ぜんにん']],
  三割引き: [['三', 'さん'], ['割', 'わり'], ['引', 'び']],
  教わ: [['教', 'おそ']],
  停まっ: [['停', 'と']],
  届け物: [['届', 'とど'], ['物', 'もの']],
  最初の二行: [['最初', 'さいしょ'], ['二', 'に'], ['行', 'ぎょう']],
  何百枚: [['何', 'なん'], ['百', 'びゃく'], ['枚', 'まい']],
  一番上: [['一番', 'いちばん'], ['上', 'うえ']],
  いちばん上: [['上', 'うえ']],
  何卒: [['何卒', 'なにとぞ']],
  スープ入り: [['入', 'い']],
  '下を見ただけ': [['下', 'した'], ['見', 'み']],
  お会いする方: [['会', 'あ'], ['方', 'かた']],
  ロック済み: [['済', 'ず']],
  植木鉢の下: [['植木鉢', 'うえきばち'], ['下', 'した']],
  組み立て直: [['組', 'く'], ['立', 'た'], ['直', 'なお']],
};

/** Counters after a figure, whose sound depends on the number: [figure + counter, reading of the counter or of the whole]. */
const DAYS = { 2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか' };
const bySound = (n, plain, afterThree, sharp, sharpFor) => (/3$/.test(n) && afterThree ? afterThree : sharpFor.test(n) ? sharp : plain);
const COUNTERS = {
  日: (n, before) => (/[0-9０-９][、〜～]$/.test(before) && !/月/.test(before.slice(-6)) ? { own: 'にち' } : DAYS[n] ? { whole: DAYS[n] } : n === '1' ? { whole: /月$/.test(before) ? 'ついたち' : 'いちにち' } : { own: 'にち' }),
  人: (n) => (n === '1' ? { whole: 'ひとり' } : n === '2' ? { whole: 'ふたり' } : { own: 'にん' }),
  月: () => ({ own: 'がつ' }),
  分: (n) => ({ own: bySound(n, 'ふん', 'ぷん', 'ぷん', /[134680]$/) }),
  本: (n) => ({ own: bySound(n, 'ほん', 'ぼん', 'ぽん', /[1680]$/) }),
  杯: (n) => ({ own: bySound(n, 'はい', 'ばい', 'ぱい', /[1680]$/) }),
  匹: (n) => ({ own: bySound(n, 'ひき', 'びき', 'ぴき', /[1680]$/) }),
  泊: (n) => ({ own: bySound(n, 'はく', 'ぱく', 'ぱく', /[14680]$/) }),
  階: (n) => ({ own: bySound(n, 'かい', 'がい', 'かい', /$^/) }),
  軒: (n) => ({ own: bySound(n, 'けん', 'げん', 'けん', /$^/) }),
};
/** «3分の1» is a fraction, «2人分» and «1日分» are portions, «2本船» and the like are not counters: left to the tokenizer. */
const COUNTED = /([0-9０-９]+)(日(?!本)|人(?!気|口|事|形)|月(?!曜)|分(?!の[0-9０-９]|別|析|野|割)|本(?![社船日当人])|杯|匹|泊|階|軒)/g;

function applyCounters(text, spans) {
  let out = spans;
  for (const m of text.matchAll(COUNTED)) {
    if (/[.．,，]$/.test(text.slice(0, m.index)) && m[2] !== '月') continue;
    const n = m[1].replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/^0+(?=.)/, '');
    const r = COUNTERS[m[2]](n, text.slice(0, m.index));
    const end = m.index + m[0].length;
    const start = r.whole ? m.index : end - 1;
    // the counter's own reading only, if the tokenizer joined it to the next word (「2日間」)
    const over = out.filter(([s, e]) => e > start && s < end);
    if (over.some(([, e]) => e > end)) {
      const [, e, reading] = over.find(([, x]) => x > end);
      const tail = text.slice(end, e);
      const rest = { 間: 'かん', 中: 'じゅう', 前: 'まえ', 後: 'ご', 末: 'まつ', 目: 'め', 分: 'ぶん', 以内: 'いない', 以上: 'いじょう', 当: 'あ' }[tail];
      if (!rest) {
        console.log(`counter not split: ${text.slice(m.index, e)} (${reading}) in ${text}`);
        continue;
      }
      out = out.filter((x) => !over.includes(x));
      out.push([end, e, rest]);
    }
    out = out.filter(([s, e]) => e <= start || s >= end);
    out.push([start, end, r.whole ?? r.own]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

const LONGEST_FIRST = Object.entries(OVERRIDES).sort(([a], [b]) => b.length - a.length);

/** Words the app also shows with nothing round them, where the tokenizer has no context to go by. */
const ALONE = { 方ですか: ['方', 'かた'], 入れますか: ['入', 'はい'], 十分: ['十分', 'じゅっぷん'], 何時: ['何時', 'なんじ'], 開いています: ['開', 'あ'], 開いている: ['開', 'あ'], 泊: ['泊', 'はく'], 万: ['万', 'まん'], 千: ['千', 'せん'], 様: ['様', 'さま'], 名様: ['名様', 'めいさま'], 角: ['角', 'かど'], 端: ['端', 'はし'], 本: ['本', 'ほん'], 働: ['働', 'はたら'], 働ん: ['働', 'はたら'], 金: ['金', 'かね'], 逆だったら: ['逆', 'ぎゃく'], 見直: ['見直', 'みなお'], 鶏: ['鶏', 'とり'] };

/** The first letters of a word on their own (what the free talks listen for): «いつ休» is the start of いつ休み, not 休(きゅう). */
const STEMS = { 手伝: [[0, 2, 'てつだ']], 教: [[0, 1, 'おし']], 何か飲: [[0, 1, 'なに'], [2, 3, 'の']], いつ休: [[2, 3, 'やす']], 盛り上が: [[0, 1, 'も'], [2, 3, 'あ']] };

function applyOverrides(text, tokens) {
  if (Object.hasOwn(STEMS, text)) return STEMS[text];
  const alone = Object.hasOwn(ALONE, text) && ALONE[text];
  if (alone) return [[0, alone[0].length, alone[1]]];
  let out = applyCounters(text, tokens);
  const done = []; // the longest word at a place wins («試着室» over «試着»)
  for (const [word, parts] of LONGEST_FIRST) {
    for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + word.length)) {
      // a word that starts with a digit only matches a whole number ('7日' is not the end of '17日')
      if (/^\d/.test(word) && /\d/.test(text[i - 1] ?? '')) continue;
      const end = i + word.length;
      if (done.some(([s, e]) => s < end && e > i)) continue;
      // «間が» is not part of 「時間が」: a word never starts inside one the tokenizer kept whole
      if (out.some(([s, e]) => s < i && e > i)) continue;
      done.push([i, end]);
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

  // Outside the scenes: each text is read whole, then cut into the parts the app shows on their own. Where the same part is read
  // differently in two sentences, the reading most sentences give it wins, and the others are listed for a look.
  const votes = new Map();
  for (const { full, parts, file } of jaTexts(ROOT)) {
    const spans = applyOverrides(full, annotate(tokenizer, full));
    for (const [a, b] of parts) {
      const part = full.slice(a, b);
      const own = spans.filter(([s, e]) => s >= a && e <= b).map(([s, e, r]) => [s - a, e - a, r]);
      if (!KANJI.test(part)) continue;
      const key = JSON.stringify(own);
      const v = votes.get(part) ?? votes.set(part, new Map()).get(part);
      const x = v.get(key) ?? v.set(key, { n: 0, spans: own, from: `${file}: ${full}` }).get(key);
      // a text shown whole (a tile, an option, a word) counts more than the same letters inside a longer sentence
      x.n += a === 0 && b === full.length ? 1.5 : 1;
    }
  }
  const map = {};
  for (const [part, v] of [...votes].sort(([a], [b]) => a.localeCompare(b))) {
    const [best, ...rest] = [...v.values()].sort((x, y) => y.n - x.n);
    if (best.spans.length) map[part] = best.spans;
    if (rest.length && process.env.VERBOSE) console.log(`two readings: ${part}\n   ${JSON.stringify(best.spans)}  ${best.from}\n   ${rest.map((r) => `${JSON.stringify(r.spans)}  ${r.from}`).join('\n   ')}`);
  }
  // The trouble-spot packs are full of deliberately wrong forms and counters, which the tokenizer misreads. Their readings were
  // written and read through by hand, so a text found only in those packs keeps the reading it has. Delete an entry to redo it.
  const before = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/targets/ja/furigana.json'), 'utf8'));
  const HAND = /ja-(forms|pairs|counters|giving|sounds)\.json$/;
  const elsewhere = new Set();
  const byHand = new Set();
  for (const { full, parts, file } of jaTexts(ROOT)) for (const [a, b] of parts) (HAND.test(file) ? byHand : elsewhere).add(full.slice(a, b));
  for (const part of byHand) if (!elsewhere.has(part) && before[part]) map[part] = before[part];
  fs.writeFileSync(path.join(ROOT, 'content/targets/ja/furigana.json'), JSON.stringify(map, null, 0).replace(/\],"/g, '],\n"') + '\n');
  console.log(`furigana for ${Object.keys(map).length} Japanese texts outside the scenes`);
});
