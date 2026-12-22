// Kana and first kanji (Japanese learners): the sets build without errors and cover the script, every round can be answered
// (one right option, four different ones), and the readings map of the Japanese beginner chapters covers what the screens show.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildKana } from '../../scripts/kana-content';
import { takeRuby } from '../../scripts/primer-content';
import { again, KANA_ROUND, kanaKey, kanaRound, suggestedSet, type KanaQuestion } from '../../src/kana/logic';
import type { KanaBank } from '../../src/kana/types';
import { bareKanji, joinRuby, splitRuby } from '../../src/i18n/ruby';
import { plain, tiles } from '../../src/i18n/text';
import { href, parseRoute } from '../../src/app/hooks';
import { KATAKATA_STAGES, katakataChapterUrl } from '../../src/primer/katakata';
import type { PrimerChapter } from '../../src/primer/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const errors: string[] = [];
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kana-'));
buildKana({ src: CONTENT, out, err: (w, m) => errors.push(`${w}: ${m}`) });
const bank = JSON.parse(fs.readFileSync(path.join(out, 'kana', 'ja.json'), 'utf8')) as KanaBank;
const rngFrom = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const face = (q: KanaQuestion, e: KanaQuestion['target']) => (q.show === 't' ? e.t : q.show === 'r' ? e.r : e.en);

describe('kana sets', () => {
  it('build without errors and teach every basic kana once', () => {
    expect(errors).toEqual([]);
    const all = (s: string) => bank.sets.filter((x) => x.script === s).flatMap((x) => x.chars.map((c) => c.c));
    for (const c of 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん') expect(all('hiragana'), c).toContain(c);
    for (const c of 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン') expect(all('katakana'), c).toContain(c);
    expect(all('kanji').length).toBeGreaterThanOrEqual(80);
  });

  it('every round has four different options and exactly one right answer', () => {
    for (const set of bank.sets)
      for (let seed = 1; seed <= 40; seed++) {
        const qs = kanaRound(bank, set, rngFrom(seed));
        expect(qs.length, set.id).toBeGreaterThanOrEqual(Math.min(KANA_ROUND, set.words.length));
        for (const q of qs) {
          const where = `${set.id} ${q.ask}>${q.show} ${q.target.t}`;
          expect(q.options.length, where).toBe(4);
          expect(new Set(q.options.map((o) => face(q, o))).size, where).toBe(4);
          expect(q.options.filter((o) => o.t === q.target.t).length, where).toBe(1);
          // No other option has the same sound as a word or character asked by ear.
          if (q.ask === 'sound') expect(q.options.filter((o) => o.r === q.target.r).length, where).toBe(1);
        }
      }
  });

  it('offers a look-alike as a wrong option when the set names one', () => {
    const k2 = bank.sets.find((s) => s.id === 'k2')!;
    const q = Array.from({ length: 60 }, (_, i) => kanaRound(bank, k2, rngFrom(i + 1))).flat().find((x) => x.target.t === 'ツ')!;
    expect(q.options.map((o) => o.t)).toContain('シ');
  });

  it('practising the missed ones keeps the questions; the next set is the first not finished', () => {
    const qs = kanaRound(bank, bank.sets[0], rngFrom(3)).slice(0, 3);
    expect(again(qs, rngFrom(9)).map((q) => q.target.t).sort()).toEqual(qs.map((q) => q.target.t).sort());
    expect(suggestedSet(bank, {})?.id).toBe(bank.sets[0].id);
    expect(suggestedSet(bank, { [kanaKey(bank.sets[0].id)]: {} })?.id).toBe(bank.sets[1].id);
  });

  it('the route opens a set', () => {
    expect(parseRoute(href.kana('h1'))).toEqual({ name: 'kana', set: 'h1' });
  });
});

describe('readings in the Japanese beginner chapters', () => {
  it('splits inline readings into plain text and spans', () => {
    expect(splitRuby('{駅|えき}はどこですか。')).toEqual({ text: '駅はどこですか。', spans: [[0, 1, 'えき']] });
    expect(splitRuby('お{名前|なまえ}と{住所|じゅうしょ}')).toEqual({ text: 'お名前と住所', spans: [[1, 3, 'なまえ'], [4, 6, 'じゅうしょ']] });
    expect(bareKanji('{駅|えき}の前')).toBe('前');
    expect(joinRuby('この {野菜|やさい} カレー を {二|ふた}つ')).toEqual({ text: 'この野菜カレーを二つ', spans: [[2, 4, 'やさい'], [8, 9, 'ふた']] });
  });

  it('every text with kanji that a chapter shows has its readings', () => {
    const dir = path.join(CONTENT, 'primer', 'ja');
    for (const f of fs.readdirSync(dir)) {
      const { chapter: c, ruby } = takeRuby(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as PrimerChapter, (t, k) => expect(`${t}: ${k}`).toBe(''));
      const shown = [
        ...c.phrases.map((p) => p.text), ...c.patterns.flatMap((p) => [...p.frame.split('___'), ...p.examples]),
        ...c.dialogue.lines.flatMap((l) => [l.speaker, l.text]), ...c.talk.phrases, ...c.talk.models,
        ...c.practice.flatMap((p) =>
          p.type === 'choose' ? [...p.prompt.split('___'), p.prompt.replace('___', p.options[0].text), ...p.options.map((o) => o.text)]
          : p.type === 'build' ? [...tiles(p.target), plain(p.target), ...(p.distractors ?? [])]
          : p.type === 'say' ? [p.text] : p.options.map((o) => o.text)),
      ];
      for (const s of shown) if (/\p{Script=Han}/u.test(s)) expect(ruby[s], `${f}: ${s}`).toBeTruthy();
      expect(JSON.stringify(c)).not.toMatch(/\{[^{}"]+\|[^{}"]+\}/);
    }
  });
});

describe('Malay beginners', () => {
  it('go to Kata-Kata: 18 chapters, each a study page there', () => {
    expect(KATAKATA_STAGES.flatMap((s) => s.chapters.map((c) => c.chapter))).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(katakataChapterUrl(3)).toBe('https://katakata.vonhatsune.workers.dev/#/sedia/3');
  });
});
