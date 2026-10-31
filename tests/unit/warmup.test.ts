import { describe, expect, it } from 'vitest';
import { newWarmup, warmupAnswer, warmupDone, WARMUP_QUESTIONS } from '../../src/warmup';

describe('warm-up game', () => {
  it('starts one band below the level (never below 1) and climbs after two right in a row', () => {
    expect(newWarmup(1).band).toBe(1);
    let s = newWarmup(3);
    expect(s.band).toBe(2);
    s = warmupAnswer(warmupAnswer(s, true), true);
    expect(s.band).toBe(3);
  });
  it('never goes more than one band above the level, and eases down after two misses', () => {
    let s = newWarmup(2);
    for (let i = 0; i < 6; i++) s = warmupAnswer(s, true);
    expect(s.band).toBe(3);
    s = warmupAnswer(warmupAnswer(s, false), false);
    expect(s.band).toBe(2);
  });
  it('ends after a fixed number of questions', () => {
    let s = newWarmup(2);
    for (let i = 0; i < WARMUP_QUESTIONS; i++) s = warmupAnswer(s, i % 2 === 0);
    expect(warmupDone(s)).toBe(true);
    expect(s.right).toBe(WARMUP_QUESTIONS / 2);
  });
});
