import { describe, expect, it } from 'vitest';
import { checkRecall, highlight, words } from '../../src/notepad';

describe('notepad', () => {
  it('highlights note values in a line', () => {
    const segs = highlight("Hello, I'm at Gate B already.", ['Gate B']);
    expect(segs.filter((s) => s.mark).map((s) => s.text)).toEqual(['Gate B']);
    expect(segs.map((s) => s.text).join('')).toBe("Hello, I'm at Gate B already.");
  });

  it('compares tapped words with the key points', () => {
    const line = 'Silver Myvi, plate VBK 2391.';
    const w = words(line);
    const notes = [
      { label: 'car', value: 'Silver Myvi', lineId: 'x' },
      { label: 'plate', value: 'VBK 2391', lineId: 'x' },
    ];
    const picked = new Set([w.indexOf('VBK'), w.indexOf('2391.')]);
    const r = checkRecall(w, picked, notes);
    expect(r.hits.map((n) => n.label)).toEqual(['plate']);
    expect(r.missed.map((n) => n.label)).toEqual(['car']);
    expect(r.extras).toEqual([]);
    expect(r.score).toBe(0.5);
  });
});
