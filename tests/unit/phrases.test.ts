import { describe, expect, it, beforeEach } from 'vitest';
import { japaneseGroups, phrasePuzzle, phraseTiles, toggleSaved, phrasesFor, isSaved, MAX_TILES } from '../../src/phrases';
import { missRecall, missGame, clearRecall, clearGame, mistakesFor } from '../../src/mistakes';
import { resetProgress, getProfile, MAX_MISTAKES } from '../../src/store';
import { tiles } from '../../src/i18n/text';

describe('phrase tiles', () => {
  it('splits English and Malay into words, capped at seven tiles', () => {
    expect(phraseTiles('Could you freeze it from Monday?', 'en')).toEqual(['Could', 'you', 'freeze', 'it', 'from', 'Monday?']);
    const long = phraseTiles('I really wish I could, but it is a work thing I cannot get out of.', 'en')!;
    expect(long.length).toBe(MAX_TILES);
    expect(long.join(' ')).toBe('I really wish I could, but it is a work thing I cannot get out of.');
    expect(phraseTiles('Thanks!', 'ms')).toBeNull();
  });
  it('groups Japanese so particles and endings stay with their word', () => {
    expect(japaneseGroups('今朝からデータが使えません。')).toEqual(['今朝から', 'データが', '使えません。']);
    expect(phraseTiles('今朝からデータが使えません。', 'ja')).toEqual(['今朝から', 'データが', '使えません。']);
  });
  it('keeps multi-word tiles together in the puzzle', () => {
    const p = phrasePuzzle({ target: 'en', text: 'I really wish I could, but it is a work thing I cannot get out of.', mine: true, packId: 'x', episodeId: 'e', sceneId: 's', savedAt: 0 })!;
    expect(tiles(p.target).length).toBe(MAX_TILES);
    expect(p.direction).toBe('front');
  });
});

describe('phrasebook and mistakes store', () => {
  beforeEach(async () => resetProgress());
  it('stars and unstars a line, per learnt language', () => {
    const p = { target: 'ja' as const, text: 'ありがとうございます。', mine: true, packId: 'p', episodeId: 'e', sceneId: 's' };
    expect(toggleSaved(p)).toBe(true);
    expect(isSaved('ja', p.text)).toBe(true);
    expect(isSaved('en', p.text)).toBe(false);
    expect(phrasesFor('ja')).toHaveLength(1);
    expect(toggleSaved(p)).toBe(false);
    expect(phrasesFor('ja')).toHaveLength(0);
  });
  it('keeps one entry per recall question or game, clears on a clean answer, and caps the list', () => {
    const r = { target: 'en' as const, packId: 'p', episodeId: 'e', sceneId: 's', label: 'plan', prompt: 'Which plan?', options: ['A', 'B'], answer: 1 };
    missRecall(r);
    missRecall(r);
    missGame({ target: 'en', packId: 'p', episodeId: 'e', gameId: 'g1' });
    expect(mistakesFor('en')).toHaveLength(2);
    expect(mistakesFor('ja')).toHaveLength(0);
    clearRecall('en', 'p', 's', 'plan');
    clearGame('en', 'p', 'g1');
    expect(mistakesFor('en')).toHaveLength(0);
    for (let i = 0; i < MAX_MISTAKES + 5; i++) missGame({ target: 'en', packId: 'p', episodeId: 'e', gameId: `g${i}` });
    expect(getProfile().mistakes).toHaveLength(MAX_MISTAKES);
  });
});
