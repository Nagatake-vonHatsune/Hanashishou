// The link that puts Hanashishou's weak ideas on Kata-Kata's «Practise again» (src/bridge/weak.ts).
import { describe, expect, it } from 'vitest';
import { KATAKATA_URL } from '../../src/bridge/katakata';
import { WEAK_MAX, weakIdeas, weakLink } from '../../src/bridge/weak';
import type { Mistake } from '../../src/store';

const NOW = 1_000_000;
const focus = (pack: string, topic: string, x: Record<string, unknown> = {}) =>
  ({ id: `${pack}-${topic}`, kind: 'focus', target: 'en', focusPack: pack, unitId: 'u1', at: 1, concept: `${pack}:${topic}`, ...x }) as unknown as Mistake;

describe('one list of weak ideas', () => {
  it('names the Focus topics that wait, per language, and counts everything else', () => {
    const exam = { id: 'e', kind: 'exam', target: 'en', setId: 's', questionId: 'q', at: 1, concept: 'exam:inference' } as unknown as Mistake;
    const list = [focus('tenses', 'pp_ps'), focus('ms-change', 'pairs', { target: 'ms' }), focus('tenses', 'pp_ps', { id: 'again' }), exam, focus('email', 'softener', { concept: 'email:en:softener' }), focus('l', 'x', { lesson: true, concept: 'slip:en:article' })];
    expect(weakIdeas(list, NOW)).toEqual({ topics: ['en.tenses.pp_ps', 'ms.ms-change.pairs'], more: 3 });
    expect(weakLink(list, NOW)).toBe(`${KATAKATA_URL}#/semak?hs=en.tenses.pp_ps,ms.ms-change.pairs&more=3`);
  });
  it('leaves out what waits for a later check; nothing waiting: no link', () => {
    expect(weakLink([focus('tenses', 'pp_ps', { step: 1, due: NOW + 1 })], NOW)).toBeNull();
    expect(weakLink([], NOW)).toBeNull();
    expect(weakLink([focus('tenses', 'pp_ps', { step: 1, due: NOW })], NOW)).toContain('en.tenses.pp_ps');
  });
  it('puts only plain names in the link, everything after the #, and stays short', () => {
    const odd = [focus('tenses', 'a&more=9'), focus('x"><script>', 'y'), focus('tenses', 'a b'), focus('tenses', 'ok')];
    expect(weakLink(odd, NOW)).toBe(`${KATAKATA_URL}#/semak?hs=en.tenses.ok&more=3`);
    const many = Array.from({ length: 60 }, (_, i) => focus('tenses', `t${i}`));
    const got = weakIdeas(many, NOW);
    expect([got.topics.length, got.more]).toEqual([WEAK_MAX, 60 - WEAK_MAX]);
    expect(new URL(weakLink(many, NOW)!).search).toBe('');
  });
});
