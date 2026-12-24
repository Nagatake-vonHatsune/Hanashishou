// Focus packs: round selection, level and mistakes rules, fix-the-mistake parsing, and the content itself.

import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { applyFix, bandDistance, feedsLevel, fixDisplay, isStretch, itemScore, parseFix, pickRound, tx } from '../../src/focus/logic';
import { recordScored, recordTalk, unitRecord } from '../../src/focus/record';
import { TROUBLE_PACKS } from '../../src/classlesson/plan';
import { getProfile, update } from '../../src/store';
import { initialLevel } from '../../src/level';
import { FOCUS_BANDS, SAY_RATINGS, type EmailPack, type FocusBand, type GrammarPack, type TalkPack, type Text3 } from '../../src/focus/types';
import frameworks from '../../content/shared/frameworks.json';

const FOCUS = path.resolve(import.meta.dirname, '../../content/focus');
const read = <T>(f: string): T => JSON.parse(fs.readFileSync(path.join(FOCUS, f), 'utf8')) as T;
const units = (bands: FocusBand[]) => bands.map((band, i) => ({ id: `u${i}`, band }));
const seq = (vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length];
};

describe('Focus round selection', () => {
  it('Mixed favours the learner band and the band above, like the vocabulary deck', () => {
    expect(bandDistance(2, 2)).toBe(0);
    expect(bandDistance(2, 3)).toBe(0);
    expect(bandDistance(2, 4)).toBeGreaterThan(0);
    const pool = units([2, 2, 2, 3, 3, 3, 4, 4, 4, 4]);
    const round = pickRound(pool, 2, 'mix', () => undefined, 6, seq([0.3, 0.7, 0.1, 0.9]));
    expect(round).toHaveLength(6);
    expect(round.every((u) => u.band === 2 || u.band === 3)).toBe(true);
    // A band-4 learner gets band 4 first.
    expect(pickRound(pool, 4, 'mix', () => undefined, 4).every((u) => u.band === 4)).toBe(true);
  });

  it('by band only draws that band', () => {
    const round = pickRound(units([2, 3, 3, 4]), 2, 3, () => undefined);
    expect(round.map((u) => u.band)).toEqual([3, 3]);
  });

  it('puts unseen and missed items before ones already answered right', () => {
    const pool = units([2, 2, 2]);
    const seen = (u: { id: string }) => (u.id === 'u0' ? { tries: 1, right: 1, last: 1, lastRight: true } : u.id === 'u1' ? { tries: 1, right: 0, last: 1, lastRight: false } : undefined);
    expect(pickRound(pool, 2, 'mix', seen, 2).map((u) => u.id).sort()).toEqual(['u1', 'u2']);
  });
});

describe('Focus level rules', () => {
  it('only work at or above the learner band feeds the level; above counts double when it goes well', () => {
    expect(feedsLevel(3, 2)).toBe(false);
    expect(feedsLevel(3, 3)).toBe(true);
    expect(isStretch(2, 3, 1)).toBe(true);
    expect(isStretch(2, 3, 0)).toBe(false);
    expect(isStretch(3, 3, 1)).toBe(false);
  });

  it('scores the first try only', () => {
    const choose = { type: 'choose' } as never;
    const fix = { type: 'fix' } as never;
    expect(itemScore(choose, { firstTry: true })).toBe(1);
    expect(itemScore(choose, { firstTry: false })).toBe(0);
    expect(itemScore(fix, { foundFirst: true, fixedFirst: false })).toBe(0.5);
    expect(itemScore({ type: 'build' } as never, { builder: 0.75 })).toBe(0.75);
  });
});

describe('Focus results into the level and mistakes modules', () => {
  beforeEach(() => {
    update('level', () => initialLevel(2));
    update('mistakes', () => []);
    update('focus', () => ({ units: {}, drafts: {} }));
  });

  it('a missed item becomes a mistake and a clean answer clears it', () => {
    recordScored('tenses', 'ten-01', 2, 0);
    expect(getProfile().mistakes.filter((m) => m.kind === 'focus')).toHaveLength(1);
    recordScored('tenses', 'ten-01', 2, 1);
    expect(getProfile().mistakes).toHaveLength(0);
    expect(unitRecord('tenses', 'ten-01')).toMatchObject({ tries: 2, right: 1, lastRight: true });
  });

  it('feeds minigame accuracy at or above the band, and skips easier review', () => {
    recordScored('tenses', 'ten-01', 2, 1);
    expect(getProfile().level.recent).toEqual([{ value: 1, weight: 1 }]);
    recordScored('tenses', 'ten-11', 3, 1); // above the band: a stretch, double weight
    expect(getProfile().level.recent.at(-1)).toEqual({ value: 1, weight: 2 });
    update('level', () => initialLevel(3));
    recordScored('tenses', 'ten-02', 2, 1);
    expect(getProfile().level.recent).toHaveLength(0);
  });

  it('the redo round does not feed the level', () => {
    recordScored('tenses', 'ten-01', 2, 1, { signal: false });
    expect(getProfile().level.recent).toHaveLength(0);
  });

  it('free talk feeds the speak-aloud self-rating and never shows a move down', () => {
    recordTalk('talk', 'small-talk', 2, 'hesitated');
    expect(getProfile().level.recent).toEqual([{ value: 0.5, weight: 0.5 }]);
    update('level', () => ({ band: 3, recent: Array(10).fill({ value: 0, weight: 1 }), sinceChange: 10 }));
    expect(recordTalk('talk', 'opinion-proposal', 3, 'skipped').levelUp).toBeUndefined();
  });
});

describe('fix the mistake', () => {
  it('splits the sentence into tokens with the bracketed part as one', () => {
    expect(parseFix('Could you [explain me] how it works?')).toEqual({ tokens: ['Could', 'you', 'explain me', 'how', 'it', 'works?'], wrong: 2 });
    expect(fixDisplay('Let us discuss [about] it.')).toBe('Let us discuss about it.');
    expect(applyFix('Let us discuss [about] it.', '')).toBe('Let us discuss it.');
  });
});

/** Every Text3 in a content file. `meanings`: only the option meanings (true), or everything else (false). */
const texts = (v: unknown, meanings?: boolean, key = ''): Text3[] => {
  if (Array.isArray(v)) return v.flatMap((x) => texts(x, meanings, key));
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.en === 'string' && ('ja' in o || 'ms' in o)) return meanings === undefined || meanings === (key === 'meaning') ? [o as unknown as Text3] : [];
    return Object.entries(o).flatMap(([k, x]) => texts(x, meanings, k));
  }
  return [];
};

describe('Focus content (Sam, 15 Nov 2026 brief)', () => {
  const grammar = ['tenses', 'prepositions', 'softening'].map((id) => read<GrammarPack>(`${id}.json`));

  // Grown from about 30 to about 45 items (Sam, 12 Dec 2026: more alternative
  // questions so repeated rounds of 10 don't become a memory trick).
  it('three grammar packs of about 45 items, about 15 per band, all three item types', () => {
    for (const g of grammar) {
      expect(g.items.length).toBeGreaterThanOrEqual(42);
      expect(g.items.length).toBeLessThanOrEqual(48);
      for (const b of FOCUS_BANDS) {
        const n = g.items.filter((i) => i.band === b).length;
        expect(n, `${g.id} band ${b}`).toBeGreaterThanOrEqual(13);
        expect(n, `${g.id} band ${b}`).toBeLessThanOrEqual(17);
      }
      expect(new Set(g.items.map((i) => i.type))).toEqual(new Set(['choose', 'fix', 'build']));
      for (const i of g.items) {
        expect(i.rule.en, i.id).toBeTruthy();
        expect(i.context, i.id).toBeTruthy();
        if (i.type === 'choose' || i.type === 'fix' || i.type === 'listen') for (const o of i.options) expect(o.why.en, i.id).toBeTruthy();
        if (i.type === 'fix') expect(applyFix(i.sentence, i.options[0].text)).toBe(i.corrected);
      }
    }
  });

  // Trouble spots for Japanese speakers (Sam, 12 Dec 2026): their own shelf on Focus home.
  // 45 items each, 15 per band; the variety pass (Sam, 22 Dec 2026) added items where a topic had fewer than 6.
  it('trouble-spot grammar packs: 45 items or more, 15 to 18 per band, all three item types, on the trouble shelf', () => {
    for (const id of TROUBLE_PACKS.filter((x) => x !== 'sounds')) {
      const g = read<GrammarPack>(`${id}.json`);
      expect(g.group, id).toBe('trouble');
      expect(g.items.length, id).toBeGreaterThanOrEqual(45);
      for (const b of FOCUS_BANDS) {
        const n = g.items.filter((i) => i.band === b).length;
        expect(n, `${id} band ${b}`).toBeGreaterThanOrEqual(15);
        expect(n, `${id} band ${b}`).toBeLessThanOrEqual(18);
      }
      for (const k of Object.keys(g.topics)) expect(g.items.filter((i) => i.topic === k).length, `${id} ${k}`).toBeGreaterThanOrEqual(6);
      expect(new Set(g.items.map((i) => i.type))).toEqual(new Set(['choose', 'fix', 'build']));
      for (const i of g.items) if (i.type === 'fix') expect(applyFix(i.sentence, i.options[0].text), i.id).toBe(i.corrected);
    }
  });

  // The sounds pack (L/R and th): device voice only, practice only (no level signal).
  it('sounds pack: 45 practice items or more, hear-and-pick minimal pairs and say-it sentences, 15 to 17 per band', () => {
    const g = read<GrammarPack>('sounds.json');
    expect(g.group).toBe('trouble');
    expect(g.practice).toBe(true);
    expect(g.items.length).toBeGreaterThanOrEqual(45);
    for (const b of FOCUS_BANDS) {
      const n = g.items.filter((i) => i.band === b).length;
      expect(n, `band ${b}`).toBeGreaterThanOrEqual(15);
      expect(n, `band ${b}`).toBeLessThanOrEqual(17);
    }
    expect(new Set(g.items.map((i) => i.type))).toEqual(new Set(['listen', 'say']));
    for (const i of g.items) {
      if (i.type === 'listen') {
        expect(i.options.length, i.id).toBeGreaterThanOrEqual(2);
        for (const o of i.options) expect(o.meaning?.en, i.id).toMatch(/ = /);
        if (i.frame) expect(i.frame.split('___'), i.id).toHaveLength(2);
      }
      if (i.type === 'say') for (const f of i.focus) expect(i.text.toLowerCase(), i.id).toContain(f.toLowerCase());
    }
  });

  it('listen scores the first pick; say scores the learner\'s own rating', () => {
    expect(itemScore({ type: 'listen' } as never, { firstTry: true })).toBe(1);
    expect(itemScore({ type: 'listen' } as never, { firstTry: false })).toBe(0);
    expect(SAY_RATINGS.map((r) => itemScore({ type: 'say' } as never, { rating: r.score }))).toEqual([1, 0.5, 0]);
  });

  it('a practice pack sends no level signal but keeps the try', () => {
    const before = JSON.stringify(getProfile().level);
    const r = recordScored('sounds', 'snd-01', 4, 1, { signal: false });
    expect(r.levelUp).toBeUndefined();
    expect(JSON.stringify(getProfile().level)).toBe(before);
    expect(unitRecord('sounds', 'snd-01')?.tries).toBe(1);
  });

  it('eight emails on the eight topics, each with 3 to 5 gaps in three registers and models at bands 2-4', () => {
    const e = read<EmailPack>('emails.json');
    expect(e.emails.map((x) => x.id)).toEqual(['ask-info', 'reschedule', 'confirm', 'chase', 'decline', 'introduce', 'apologise', 'complaint']);
    for (const m of e.emails) {
      expect(m.gaps.length).toBeGreaterThanOrEqual(3);
      expect(m.gaps.length).toBeLessThanOrEqual(5);
      for (const g of m.gaps) expect(g.options.map((o) => o.register).sort()).toEqual(['casual', 'right', 'stiff']);
      for (const b of FOCUS_BANDS) expect(m.write.models[b]).toBeTruthy();
    }
    expect(read<Text3[]>('self-check.json')).toHaveLength(5);
  });

  it('twelve talk cards with 3 questions, a known framework, 4-6 phrases and three models', () => {
    const t = read<TalkPack>('talk.json');
    expect(t.cards).toHaveLength(12);
    expect(new Set(t.cards.map((c) => c.band))).toEqual(new Set([2, 3, 4]));
    for (const c of t.cards) {
      expect(c.questions).toHaveLength(3);
      expect(Object.keys(frameworks)).toContain(c.framework);
      expect(c.phrases.length).toBeGreaterThanOrEqual(4);
      expect(c.phrases.length).toBeLessThanOrEqual(6);
      for (const b of FOCUS_BANDS) expect(c.models[b]).toBeTruthy();
    }
  });

  it('every explanation has a Japanese and a Malay draft, and the Japanese has a back-translation', () => {
    const all = fs.readdirSync(FOCUS).filter((f) => f.endsWith('.json')).flatMap((f) => texts(read(f), false));
    expect(all.length).toBeGreaterThan(400);
    for (const t of all) {
      expect(t.ja, t.en).toBeTruthy();
      expect(t.ja_en, t.en).toBeTruthy();
      expect(t.ms, t.en).toBeTruthy();
    }
    // Malaysian Malay, not Indonesian (AGENTS.md).
    const ms = all.map((t) => t.ms).join(' ');
    for (const w of [' nol ', 'Maret', 'Agustus', 'Desember', 'persen']) expect(ms).not.toContain(w);
  });

  // Option meanings (Sam's brief of 28 Nov 2026): English first, with Japanese drafts and back-translations.
  // Malay drafts for them are still to come, so only the Japanese is required here.
  it('every option meaning has a Japanese draft and a back-translation', () => {
    const all = fs.readdirSync(FOCUS).filter((f) => f.endsWith('.json')).flatMap((f) => texts(read(f), true));
    expect(all.length).toBeGreaterThanOrEqual(336);
    for (const t of all) {
      expect(t.ja, t.en).toBeTruthy();
      expect(t.ja_en, t.en).toBeTruthy();
    }
  });

  it('shows the support language under the English', () => {
    const t = { en: 'Hello', ja: 'こんにちは', ms: 'Helo' };
    expect(tx(t, 'ja')).toMatchObject({ en: 'Hello', support: 'こんにちは', lang: 'ja' });
    expect(tx(t, 'en').support).toBeUndefined();
  });
});
