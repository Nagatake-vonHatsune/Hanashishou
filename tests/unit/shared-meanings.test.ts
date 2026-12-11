// Shared meanings from the Kata-Kata multilingual ledger (scripts/ledger-links.ts, src/vocab/shared.ts).

import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deckWords, INDEX_FILE, indexJson, linkProblems, loadTabs, sharedIndex } from '../../scripts/ledger-links';
import { sharedRows, type SharedIndex } from '../../src/vocab/shared';

const tabs = loadTabs();
const committed = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8')) as SharedIndex;

describe('shared meanings', () => {
  it('has sound links and a current index', () => {
    expect(linkProblems(tabs)).toEqual([]);
    expect(indexJson(sharedIndex(tabs, deckWords()))).toBe(fs.readFileSync(INDEX_FILE, 'utf8'));
  });

  it('catches a link to a missing sense', () => {
    const broken = { ...tabs, links: [...tabs.links, { ...tabs.links[0], ID: 'R-9999', 'To ID': 'S-9999' }] };
    expect(linkProblems(broken).join('\n')).toContain('S-9999');
  });

  it('shows sampai with its two meanings and the English word for the first', () => {
    const rows = sharedRows(committed, 'ms', 'sampai', 'en');
    expect(rows.map((r) => r.gloss)).toEqual(['to arrive', 'until']);
    expect(rows[0].words).toContainEqual({ lang: 'en', text: 'arrive' });
    // Only the other languages' words: hingga is Malay like sampai, so it isn't listed.
    expect(rows[1].words).toEqual([]);
  });

  it('uses Japanese glosses for Japanese support', () => {
    expect(sharedRows(committed, 'ms', 'sampai', 'ja').map((r) => r.gloss)).toEqual(['着く', '〜まで']);
  });

  it('leaves out a meaning that only repeats the card and gives nothing before the index loads', () => {
    expect(sharedRows(null, 'ms', 'sampai', 'en')).toEqual([]);
    const x: SharedIndex = { words: { en: {}, ms: { kata: ['S-1'] }, ja: {} }, senses: { 'S-1': { en: 'word', ja: '言葉', words: { en: [], ms: ['kata'], ja: [] } } } };
    expect(sharedRows(x, 'ms', 'kata', 'en', ['Word.'])).toEqual([]);
  });
});
