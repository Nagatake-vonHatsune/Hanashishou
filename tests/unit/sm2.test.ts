import { describe, expect, it } from 'vitest';
import { scheduler } from '../../src/vocab/scheduler';

const DAY = 86_400_000;

describe('SM-2 scheduler', () => {
  it('grows the interval on correct answers and resets on a wrong one', () => {
    let s = scheduler.initial(0);
    s = scheduler.review(s, 4, 0);
    expect(s.interval).toBe(1);
    s = scheduler.review(s, 4, 0);
    expect(s.interval).toBe(6);
    s = scheduler.review(s, 4, 0);
    expect(s.interval).toBe(15);
    expect(s.due).toBe(15 * DAY);
    s = scheduler.review(s, 0, 0);
    expect(s.interval).toBe(0);
    expect(s.lapses).toBe(1);
    expect(s.due).toBeLessThan(DAY);
  });

  it('never lets ease fall below 1.3', () => {
    let s = scheduler.initial(0);
    for (let i = 0; i < 20; i++) s = scheduler.review(s, 0, 0);
    expect(s.ease).toBeGreaterThanOrEqual(1.3);
  });
});
