// Choosing another language to learn: explanations never stay in that language, and come back afterwards.
import { describe, expect, it } from 'vitest';
import { defaultSettings, learn } from '../../src/store';

describe('switching the language being learnt', () => {
  const s = { ...defaultSettings, targetLang: 'en' as const, uiLang: 'en' as const, supportLang: 'ja' as const };
  it('moves explanations out of the learnt language and brings them back', () => {
    const ja = learn(s, 'ja');
    expect([ja.targetLang, ja.supportLang]).toEqual(['ja', 'en']);
    expect(learn(ja, 'en').supportLang).toBe('ja');
    expect(learn(ja, 'ms').supportLang).toBe('ja');
    expect(learn(learn(ja, 'en'), 'ms').supportBefore).toBeUndefined();
  });
  it('uses the interface language meanwhile, and leaves a choice alone', () => {
    expect(learn({ ...s, uiLang: 'ms' }, 'ja').supportLang).toBe('ms');
    expect(learn(s, 'ms').supportLang).toBe('ja');
    expect(learn({ ...learn(s, 'ja'), supportLang: 'ms', supportBefore: undefined }, 'en').supportLang).toBe('ms');
  });
});
