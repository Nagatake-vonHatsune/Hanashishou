import { describe, expect, it } from 'vitest';
import { buildFeedback, refCode, shortHash, type FeedbackContext } from '../../src/feedback';

const ctx: FeedbackContext = { screen: 'play', target: 'ja', uiLang: 'en', supportLang: 'ms', band: 2, version: '0.1.0', packId: 'office', episodeId: 'report_deadline', sceneId: 's1_ask' };

describe('feedback', () => {
  it('points at a choice by its ladder key and level', () => {
    expect(refCode(ctx, { kind: 'choice', text: 'x', ladder: 'polite_chase', lvl: 2 })).toBe('HS·ja·office/report_deadline/s1_ask·ladder:polite_chase@2');
  });

  it('points at a line by a stable hash of its text, and at a Level Check question by id', () => {
    expect(refCode(ctx, { kind: 'line', text: 'Hello' })).toBe(`HS·ja·office/report_deadline/s1_ask·line:${shortHash('Hello')}`);
    expect(refCode({ ...ctx, packId: undefined, screen: 'levelcheck' }, { kind: 'question', text: 'q', itemId: 'w_b1_2' })).toBe('HS·ja·levelcheck·q:w_b1_2');
  });

  it('builds a copyable text with the place, the line and the app details', () => {
    const text = buildFeedback(ctx, 'wording', 'Sounds unnatural', { kind: 'line', speaker: '田中', text: '資料をお願いします。' }, new Date('2026-10-31T00:00:00Z'));
    expect(text).toContain('Type: Wording or translation');
    expect(text).toContain('Message: Sounds unnatural');
    expect(text).toContain('Line (田中): "資料をお願いします。"');
    expect(text).toContain('Where: office / report_deadline / s1_ask');
    expect(text).toContain('learning ja · interface en · explanations ms · band 2 · 2026-10-31');
  });
});
