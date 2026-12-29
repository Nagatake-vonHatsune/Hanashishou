// The other ways a Focus item is asked when it comes round again (src/focus/forms.ts), over every pack in the three languages.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { dictateDistractors, formsOf, pickForm, rightSentence, sentenceWith, wrongChoices } from '../../src/focus/forms';
import { plain, tiles } from '../../src/i18n/text';
import type { GrammarItem, GrammarPack } from '../../src/focus/types';

const root = path.resolve(import.meta.dirname, '../../content/focus');
const packs = ['', 'targets/ja', 'targets/ms'].map((d) =>
  fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(root, d, f), 'utf8')) as GrammarPack).filter((p) => p.kind === 'grammar'));
const items = packs.map((ps) => ps.flatMap((p) => p.items));

describe('the ways a Focus item is asked', () => {
  it('an item is asked its own way first, and with no voice never as a dictation', () => {
    for (const it of items.flat()) {
      expect(pickForm(it, false, { voice: true, rng: () => 0.99 })).toBe('own');
      expect(formsOf(it, { voice: false })).not.toContain('dictate');
    }
  });
  it('most items that come back can be asked another way, in every language', () => {
    for (const list of items) {
      const other = list.filter((it) => it.type !== 'listen' && it.type !== 'say');
      expect(other.filter((it) => formsOf(it, { voice: true }).length > 1).length / other.length).toBeGreaterThan(0.9);
    }
  });
  it('a sentence to judge has no gap or bracket left in it, and its wrong versions differ from the right one', () => {
    for (const it of items.flat()) {
      if (it.type !== 'choose' && it.type !== 'fix') continue;
      for (const i of [0, ...wrongChoices(it)]) expect(sentenceWith(it, i), it.id).not.toMatch(/___|\[|\]|\(no /);
      expect(wrongChoices(it).length, it.id).toBeGreaterThan(0);
      if (it.type === 'fix') expect(plain(sentenceWith(it, 0)).replace(/\s/g, ''), it.id).toBe(plain(it.corrected).replace(/\s/g, ''));
    }
  });
  it('a dictation never offers a wrong tile that is in the sentence or sounds like a word in it', () => {
    for (const it of items.flat()) {
      const t = tiles(rightSentence(it) ?? '').map((x) => x.toLowerCase());
      for (const d of dictateDistractors(it)) expect(t, it.id).not.toContain(d.toLowerCase());
    }
    const gap = { type: 'choose', prompt: 'The team lost ___ files.', options: [{ text: 'their' }, { text: 'there' }, { text: 'them' }] } as unknown as GrammarItem;
    expect(dictateDistractors(gap)).toEqual(['them']);
  });
});
