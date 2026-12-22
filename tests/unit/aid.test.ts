import { describe, expect, it } from 'vitest';
import { AIDS, aidShows, isAid, leastAid, lessAid, moreAid, startAid } from '../../src/aid';

describe('help levels', () => {
  it('each level shows less than the one before, and the goal always stays', () => {
    const shown = AIDS.map((a) => Object.values(aidShows(a)).filter(Boolean).length);
    expect(shown).toEqual([4, 2, 1]);
    for (const a of AIDS) expect(aidShows(a).goal).toBe(true);
  });
  it('steps up and down one level and stops at the ends', () => {
    expect(AIDS.map(moreAid)).toEqual(['full', 'full', 'some']);
    expect(AIDS.map(lessAid)).toEqual(['some', 'none', 'none']);
  });
  it('keeps the level with the least help as the best', () => {
    expect(leastAid(undefined, 'full')).toBe('full');
    expect(leastAid('none', 'full')).toBe('none');
    expect(leastAid('full', 'some')).toBe('some');
  });
  it('starts from the last choice, or by band', () => {
    expect(startAid('none', 1)).toBe('none');
    expect(startAid(undefined, 2)).toBe('full');
    expect(startAid('junk', 3)).toBe('some');
    expect(isAid('some')).toBe(true);
  });
});
