// Shared state for the tile games (Sentence Builder, Phrase Fit): students place tiles freely, can take any tile
// back, and press Check when every slot is filled. Wrong slots return their tile to the pool and are marked, so
// the student can try again; after two checks "Show me" fills in the answer. Mistakes count wrong placements.

import { useState } from 'preact/hooks';
import type { Mistake } from '../types';

export const CHECKS_BEFORE_REVEAL = 2;
export type Mark = 'ok' | 'bad' | null;

export interface BuilderState {
  slots: (number | null)[]; // tile id in each slot
  marks: Mark[]; // result of the last check, per slot
  checks: number;
  mistakes: Mistake[];
  solved: boolean;
  revealed: boolean;
}

export const newBuilder = (n: number): BuilderState => ({ slots: Array(n).fill(null), marks: Array(n).fill(null), checks: 0, mistakes: [], solved: false, revealed: false });

/** Put a tile in the next free slot (from the front, or from the back when building backwards). */
export function place(s: BuilderState, tileId: number, back = false): BuilderState {
  if (s.solved || s.slots.includes(tileId)) return s;
  const order = s.slots.map((_, i) => i);
  if (back) order.reverse();
  const free = order.find((i) => s.slots[i] === null);
  if (free === undefined) return s;
  const slots = [...s.slots];
  slots[free] = tileId;
  const marks = [...s.marks];
  marks[free] = null;
  return { ...s, slots, marks };
}

/** Take a tile back out of a slot. */
export function remove(s: BuilderState, slot: number): BuilderState {
  if (s.solved || s.slots[slot] === null) return s;
  const slots = [...s.slots];
  slots[slot] = null;
  const marks = [...s.marks];
  marks[slot] = null;
  return { ...s, slots, marks };
}

/** Check every slot against the answer. Wrong tiles go back to the pool, and their slots are marked. */
export function check(s: BuilderState, target: string[], textOf: (id: number) => string): BuilderState {
  if (s.solved || s.slots.some((x) => x === null)) return s;
  const marks: Mark[] = s.slots.map((id, i) => (textOf(id!) === target[i] ? 'ok' : 'bad'));
  const wrong = marks.map((m, i) => (m === 'bad' ? i : -1)).filter((i) => i >= 0);
  const mistakes = [...s.mistakes, ...wrong.map((i) => ({ expected: target[i], got: textOf(s.slots[i]!) }))];
  const slots = s.slots.map((id, i) => (marks[i] === 'bad' ? null : id));
  return { ...s, slots, marks, mistakes, checks: s.checks + 1, solved: wrong.length === 0 };
}

/** "Show me": fill in the answer (unfilled or wrong slots count as mistakes). */
export function reveal(s: BuilderState, target: string[], tiles: { id: number; text: string }[]): BuilderState {
  const used = new Set<number>();
  const slots = target.map((text) => {
    const tile = tiles.find((t) => t.text === text && !used.has(t.id))!;
    used.add(tile.id);
    return tile.id;
  });
  const missed = target.filter((text, i) => s.slots[i] === null || tiles.find((t) => t.id === s.slots[i])?.text !== text);
  return { ...s, slots, marks: slots.map(() => 'ok'), mistakes: [...s.mistakes, ...missed.map((m) => ({ expected: m, got: '' }))], solved: true, revealed: true };
}

export function useBuilder(n: number) {
  return useState<BuilderState>(() => newBuilder(n));
}
