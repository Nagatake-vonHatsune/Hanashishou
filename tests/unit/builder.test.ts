import { describe, expect, it } from 'vitest';
import { check, newBuilder, place, remove, reveal } from '../../src/minigames/sentence-builder/useBuilder';

const tiles = [{ id: 0, text: 'c' }, { id: 1, text: 'a' }, { id: 2, text: 'b' }, { id: 3, text: 'x' }];
const textOf = (id: number) => tiles[id].text;
const target = ['a', 'b', 'c'];

describe('tile games: free placement', () => {
  it('lets the student place, take back and re-place any tile before checking', () => {
    let s = newBuilder(3);
    s = place(s, 0);
    s = place(s, 1);
    expect(s.slots).toEqual([0, 1, null]);
    s = remove(s, 0);
    expect(s.slots).toEqual([null, 1, null]);
    s = place(s, 2);
    expect(s.slots).toEqual([2, 1, null]);
  });
  it('always builds front to back: a tile goes in the first free slot (no backwards mode, Sam 22 Dec 2026)', () => {
    expect(place(newBuilder(3), 0).slots).toEqual([0, null, null]);
    expect(place(place(newBuilder(3), 0), 1).slots).toEqual([0, 1, null]);
  });
  it('on Check, sends wrong tiles back, marks their slots and counts the mistakes', () => {
    let s = newBuilder(3);
    for (const id of [1, 0, 2]) s = place(s, id); // a c b
    s = check(s, target, textOf);
    expect(s.solved).toBe(false);
    expect(s.slots).toEqual([1, null, null]);
    expect(s.marks).toEqual(['ok', 'bad', 'bad']);
    expect(s.mistakes).toHaveLength(2);
    s = place(place(s, 2), 0);
    s = check(s, target, textOf);
    expect(s.solved).toBe(true);
  });
  it('"Show me" fills in the answer', () => {
    const s = reveal(place(newBuilder(3), 3), target, tiles);
    expect(s.solved && s.revealed).toBe(true);
    expect(s.slots.map((id) => textOf(id!))).toEqual(target);
    expect(s.mistakes).toHaveLength(3);
  });
});
