import { describe, expect, it } from 'vitest';
import { choiceValue, initialLevel, recordSignal, RULES, type Signal } from '../../src/level';

const sig = (value: number, extra: Partial<Signal> = {}): Signal => ({ kind: 'choice', value, band: 2, at: 0, ...extra });

describe('level system', () => {
  it('scores choices relative to the band', () => {
    expect(choiceValue(3, 2)).toBe(1);
    expect(choiceValue(2, 2)).toBe(0.7);
    expect(choiceValue(1, 2)).toBe(0.35);
    expect(choiceValue(1, 3)).toBe(0);
  });

  it('does not move before enough signals', () => {
    let s = initialLevel(2);
    for (let i = 0; i < RULES.minSignals - 1; i++) s = recordSignal(s, sig(1)).state;
    expect(s.band).toBe(2);
  });

  it('moves up after sustained strong performance, then resets the window', () => {
    let s = initialLevel(2);
    let change = null;
    for (let i = 0; i < RULES.minSignals; i++) ({ state: s, change } = recordSignal(s, sig(1)));
    expect(change).toBe('up');
    expect(s.band).toBe(3);
    expect(s.recent).toHaveLength(0);
  });

  it('moves down silently on weak performance and never below Foundation', () => {
    let s = initialLevel(2);
    for (let i = 0; i < RULES.minSignals; i++) s = recordSignal(s, sig(0)).state;
    expect(s.band).toBe(1);
    for (let i = 0; i < RULES.minSignals * 2; i++) s = recordSignal(s, sig(0)).state;
    expect(s.band).toBe(1);
  });

  it('counts stretch moments double', () => {
    // 4 weak signals and 4 strong stretch signals: (4*0.35 + 4*2*1) / 12 = 0.78 → up.
    let s = initialLevel(2);
    let last;
    for (let i = 0; i < 4; i++) s = recordSignal(s, sig(0.35)).state;
    for (let i = 0; i < 4; i++) {
      last = recordSignal(s, sig(1, { stretch: true }));
      s = last.state;
    }
    expect(last!.change).toBe('up');
    expect(s.band).toBe(3);
    // Without the stretch weighting the same signals average 0.675 and would not move.
    let plain = initialLevel(2);
    for (let i = 0; i < 4; i++) plain = recordSignal(plain, sig(0.35)).state;
    for (let i = 0; i < 4; i++) plain = recordSignal(plain, sig(1)).state;
    expect(plain.band).toBe(2);
  });
});
