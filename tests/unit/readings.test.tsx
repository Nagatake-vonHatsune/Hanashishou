// Small kana outside the scenes: every Japanese text has them, and the hook that draws them does so in the right places only.

import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { VNode } from 'preact';
import { addSceneReadings, JA_RUN, setReadings, showFurigana, withReadings } from '../../src/app/readings';
import type { Furigana } from '../../src/content/types';
import { HAN, JA_RUN as JA_RUN_SCRIPT, jaTexts } from '../../scripts/ja-texts.mjs';

const root = path.resolve(__dirname, '../..');
const map: Furigana = JSON.parse(fs.readFileSync(path.join(root, 'content/targets/ja/furigana.json'), 'utf8'));

/** What a reader sees, with each reading in square brackets after its kanji. */
function shown(node: unknown): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(shown).join('');
  const { type, props } = node as VNode<{ children?: unknown }>;
  if (type === 'rp') return '';
  if (type === 'rt') return `[${shown(props.children)}]`;
  return shown(props.children);
}

describe('readings outside the scenes', () => {
  it('has them for every text with kanji', () => {
    const missing = new Set<string>();
    let checked = 0;
    for (const { full, parts, file } of jaTexts(root))
      for (const [a, b] of parts) {
        const part = full.slice(a, b);
        if (!HAN.test(part)) continue;
        checked++;
        if (!map[part]) missing.add(`${file}: ${part}`);
      }
    expect(checked).toBeGreaterThan(8000);
    expect([...missing].slice(0, 20), `run: node scripts/furigana.mjs (${missing.size} missing)`).toEqual([]);
  });

  it('reads the everyday words a dictionary tool gets wrong', () => {
    const of = (text: string, word: string) => map[text]?.filter(([a, b]) => text.slice(a, b) === word).map(([, , r]) => r);
    expect(of('東京の方ですか？', '方')).toEqual(['かた']);
    expect(of('はい！今、何対何ですか？', '何')).toEqual(['なん', 'なん']);
    expect(of('うわ！何て答えたんですか？', '何')).toEqual(['なん']);
    expect(of('もう一杯', '一杯')).toEqual(['いっぱい']);
    expect(of('お腹が空いた', '空')).toEqual(['す']);
  });

  it('reads these words with their own sound wherever they appear, in every file', () => {
    // word -> how the whole word is read. The tokenizer or the exam's word look-up gave each of these a sound the word never has.
    const WORDS: Record<string, string> = {
      取り皿: 'とりざら', 焼き魚: 'やきざかな', ごみ箱: 'ごみばこ', 落ち葉: 'おちば', 怒鳴り声: 'どなりごえ', 入り口: 'いりぐち', 海沿い: 'うみぞい',
      目覚まし時計: 'めざましどけい', 航空会社: 'こうくうがいしゃ', 杏仁豆腐: 'あんにんどうふ', 届け物: 'とどけもの', 木の実: 'きのみ', 食パン: 'しょくパン',
      負け組: 'まけぐみ', ネタ切れ: 'ネタぎれ', 立ち入り: 'たちいり', 割引き: 'わりびき', 先立ち: 'さきだち', 差し支え: 'さしつかえ', 一方ならぬ: 'ひとかたならぬ',
      何千人: 'なんぜんにん', 何百: 'なんびゃく', 何歳: 'なんさい', か国: 'かこく', 二月一日: 'にがつついたち', 手伝: 'てつだ',
      回って: 'まわって', 別れ: 'わかれ', 逆さま: 'さかさま', 放して: 'はなして', 報われ: 'むくわれ', 倒れ: 'たおれ', 点け: 'つけ', 食う: 'くう', 好み: 'このみ', 混ざ: 'まざ',
      語り: 'かたり', 教わ: 'おそわ', 重ね: 'かさね', 光ら: 'ひから', 数え: 'かぞえ', 次いで: 'ついで', 停まっ: 'とまっ', 役立っ: 'やくだっ', 変な: 'へんな',
      一番上: 'いちばんうえ', いちばん上: 'いちばんうえ', 一枚上: 'いちまいうえ', 何卒: 'なにとぞ', スープ入り: 'スープいり', 植木鉢の下: 'うえきばちのした', 下を見: 'したをみ',
      組み立て直: 'くみたてなお', 降りそう: 'ふりそう', 電車が空: 'でんしゃがす', れば十分: 'ればじゅうぶん', お会いする方: 'おあいするかた', ロック済み: 'ロックずみ', 盛り上が: 'もりあが', 周りの声: 'まわりのこえ',
    };
    const files = ['content/targets/ja', 'content/exam/ja', ...fs.readdirSync(path.join(root, 'content/packs')).map((p) => `content/packs/${p}/targets/ja`)]
      .map((d) => path.join(root, d, 'furigana.json'))
      .filter((f) => fs.existsSync(f));
    const wrong: string[] = [];
    const met = new Set<string>();
    for (const f of files)
      for (const [text, spans] of Object.entries(JSON.parse(fs.readFileSync(f, 'utf8')) as Furigana))
        for (const [word, right] of Object.entries(WORDS))
          for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + 1)) {
            const end = i + word.length;
            // the letters belong to a longer word («大変な» is not «変な»)
            if (spans.some(([s, e]) => (s < i && e > i) || (s < end && e > end))) continue;
            let read = '';
            for (let at = i; at < end; ) {
              const span = spans.find(([s]) => s === at);
              read += span ? span[2] : text[at];
              at = span ? span[1] : at + 1;
            }
            met.add(word);
            if (read !== right) wrong.push(`${word} ${read}, not ${right}: ${text.slice(0, 60)}`);
          }
    expect(wrong, 'fix OVERRIDES in scripts/furigana.mjs, or scripts/exam-readings.json for the exam').toEqual([]);
    expect(met.size).toBe(Object.keys(WORDS).length);
  });

  it('puts each reading over kanji, inside the text, in order', () => {
    for (const [text, spans] of Object.entries(map)) {
      let at = 0;
      for (const [s, e, reading] of spans) {
        expect(s >= at && e > s && e <= text.length, text).toBe(true);
        expect(HAN.test(text.slice(s, e)), text).toBe(true);
        expect(reading, text).toMatch(/^[ぁ-ゖー]+$/);
        at = e;
      }
    }
  });

  it('leaves no kanji without a reading', () => {
    const bare = Object.entries(map).filter(([text, spans]) => [...text.matchAll(/\p{Script=Han}/gu)].some((m) => !spans.some(([s, e]) => m.index >= s && m.index < e)));
    expect(bare.map(([text]) => text).slice(0, 20), 'fix OVERRIDES in scripts/furigana.mjs').toEqual([]);
  });

  it('reads dates and counters by their number', () => {
    const all = Object.entries(map).flatMap(([text, spans]) => spans.map(([s, e, r]) => ({ text, word: text.slice(s, e), before: text.slice(0, s), r })));
    for (const x of all) {
      if (/\d$/.test(x.before) && x.word === '月') expect(x.r, x.text).toBe('がつ');
      if (/(^|\D)\d*[134680]$/.test(x.before) && x.word === '分') expect(x.r, x.text).toMatch(/ぷん|ぶん/);
    }
  });

  it('uses the same pattern for quoted Japanese as the script', () => {
    expect(JA_RUN.source).toBe(JA_RUN_SCRIPT.source);
  });
});

describe('drawing the readings', () => {
  const demo: Furigana = { 会議: [[0, 2, 'かいぎ']], '明日、会議です。': [[0, 2, 'あした'], [3, 5, 'かいぎ']] };
  afterEach(() => setReadings(null));

  it('gives a known text its readings and leaves others alone', () => {
    expect(shown(withReadings('明日、会議です。', demo))).toBe('明日[あした]、会議[かいぎ]です。');
    expect(withReadings('未知の文', demo)).toBe('未知の文');
    expect(withReadings('constructor', demo)).toBe('constructor');
    expect(withReadings('会議', null)).toBe('会議');
  });

  it('finds Japanese quoted in an English sentence', () => {
    expect(shown(withReadings('Use 会議 for a meeting, not 「会議」 twice.', demo))).toBe('Use 会議[かいぎ] for a meeting, not 「会議[かいぎ]」 twice.');
  });

  it('knows the lines of the scenes that are loaded, for the Phrasebook', () => {
    expect(withReadings('場面の文', demo)).toBe('場面の文');
    addSceneReadings({ 場面の文: [[0, 2, 'ばめん'], [3, 4, 'ぶん']] });
    expect(shown(withReadings('場面の文', demo))).toBe('場面[ばめん]の文[ぶん]');
    expect(withReadings('場面の文', null)).toBe('場面の文');
  });

  it('works on ordinary elements while it is on, and only then', () => {
    expect(shown(<p>会議</p>)).toBe('会議');
    setReadings(demo);
    expect(shown(<p>会議</p>)).toBe('会議[かいぎ]');
    expect(shown(<p>「{'会議'}」</p>)).toBe('「会議[かいぎ]」');
    expect(shown(<>{['会議', ' / ', '会議']}</>)).toBe('会議[かいぎ] / 会議[かいぎ]');
    // one piece in a button, whose children are laid out in a row
    expect((<button>明日、会議です。</button>).props.children).toMatchObject({ type: 'kana-text' });
    expect(shown(<option>会議</option>)).toBe('会議');
    expect(shown(<p>{withReadings('会議')}</p>)).toBe('会議[かいぎ]');
    expect((<p title="会議">x</p>).props.title).toBe('会議');
  });

  it('follows the setting: Japanese only, always, never or levels 1 and 2', () => {
    const at = (targetLang: string, furigana: string, band: number) => showFurigana({ settings: { targetLang, furigana }, level: { band } } as never);
    expect([at('ja', 'auto', 1), at('ja', 'auto', 2), at('ja', 'auto', 3), at('ja', 'on', 4), at('ja', 'off', 1), at('ms', 'on', 1)]).toEqual([true, true, false, true, false, false]);
  });
});
