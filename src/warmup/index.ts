// Warm-up game: a short, friendly gap-fill round that starts one band below the student's level and climbs
// gently. Two right in a row moves up a band (never more than one above their level); two misses in a row
// moves down. The aim is confidence and a feel for the game, not a test, so nothing here changes the level
// unless the student chooses to keep the level the warm-up reached.

import type { Band } from '../content/types';

export const WARMUP_QUESTIONS = 6;

export interface WarmupState {
  band: Band;
  floor: Band;
  ceiling: Band;
  rightRun: number;
  wrongRun: number;
  asked: number;
  right: number;
  highest: Band;
  bands: Band[]; // band of each question asked
}

export function newWarmup(level: Band): WarmupState {
  const band = Math.max(1, level - 1) as Band;
  return { band, floor: 1, ceiling: Math.min(4, level + 1) as Band, rightRun: 0, wrongRun: 0, asked: 0, right: 0, highest: band, bands: [] };
}

export function warmupAnswer(s: WarmupState, correct: boolean): WarmupState {
  const n = { ...s, asked: s.asked + 1, right: s.right + (correct ? 1 : 0), bands: [...s.bands, s.band] };
  if (correct) {
    n.rightRun = s.rightRun + 1;
    n.wrongRun = 0;
    if (n.rightRun >= 2 && n.band < n.ceiling) {
      n.band = (n.band + 1) as Band;
      n.rightRun = 0;
    }
  } else {
    n.wrongRun = s.wrongRun + 1;
    n.rightRun = 0;
    if (n.wrongRun >= 2 && n.band > n.floor) {
      n.band = (n.band - 1) as Band;
      n.wrongRun = 0;
    }
  }
  n.highest = Math.max(n.highest, n.band) as Band;
  return n;
}

export const warmupDone = (s: WarmupState) => s.asked >= WARMUP_QUESTIONS;

/** The band the student was comfortable at: the band of their last right answer, or where they started. */
export function comfortableBand(s: WarmupState, rightAt: Band[]): Band {
  return rightAt.length ? rightAt[rightAt.length - 1] : (Math.max(1, s.bands[0] ?? 1) as Band);
}
