// Level system: signals in, band out (SPEC 6.2). Pure functions so the rules can be tuned and tested in isolation.

import type { Band } from '../content/types';

export type SignalKind = 'choice' | 'speak' | 'minigame' | 'recall' | 'prediction' | 'notepad' | 'vocab';

export interface Signal {
  kind: SignalKind;
  value: number; // 0..1, how well it went
  band: Band; // the student's band when it happened
  lvl?: Band; // level of the sentence chosen (choices only)
  stretch?: boolean; // a stretch moment handled (counts double)
  at: number;
}

export interface LevelState {
  band: Band;
  recent: { value: number; weight: number }[];
  sinceChange: number;
}

export const RULES = {
  window: 20, // signals kept in the rolling score
  minSignals: 8, // signals needed after a change before the band can move again
  up: 0.75, // rolling score at or above this moves the band up
  down: 0.35, // at or below this moves it down (silently)
  weights: { choice: 1, minigame: 1, recall: 1, speak: 0.5, prediction: 0.5, notepad: 0.5, vocab: 0.5 } as Record<SignalKind, number>,
};

export const clampBand = (n: number): Band => Math.min(4, Math.max(1, Math.round(n))) as Band;

export const initialLevel = (band: Band): LevelState => ({ band, recent: [], sinceChange: 0 });

/** How well a choice went, from the level of the sentence picked relative to the student's band. */
export function choiceValue(lvl: Band, band: Band): number {
  const diff = lvl - band;
  if (diff >= 1) return 1;
  if (diff === 0) return 0.7;
  if (diff === -1) return 0.35;
  return 0;
}

export const SPEAK_VALUES = { smooth: 1, hesitated: 0.5, skipped: 0 } as const;
export type SpeakRating = keyof typeof SPEAK_VALUES;

export function signalWeight(s: Signal): number {
  return RULES.weights[s.kind] * (s.stretch ? 2 : 1);
}

export function rollingScore(state: LevelState): number {
  const total = state.recent.reduce((n, r) => n + r.weight, 0);
  return total ? state.recent.reduce((n, r) => n + r.value * r.weight, 0) / total : 0;
}

export interface LevelUpdate {
  state: LevelState;
  change: 'up' | 'down' | null; // 'down' is never shown to the student
}

export function recordSignal(state: LevelState, s: Signal): LevelUpdate {
  const recent = [...state.recent, { value: s.value, weight: signalWeight(s) }].slice(-RULES.window);
  let next: LevelState = { band: state.band, recent, sinceChange: state.sinceChange + 1 };
  if (next.sinceChange < RULES.minSignals) return { state: next, change: null };
  const score = rollingScore(next);
  if (score >= RULES.up && next.band < 4) {
    next = { band: (next.band + 1) as Band, recent: [], sinceChange: 0 };
    return { state: next, change: 'up' };
  }
  if (score <= RULES.down && next.band > 1) {
    next = { band: (next.band - 1) as Band, recent: [], sinceChange: 0 };
    return { state: next, change: 'down' };
  }
  return { state: next, change: null };
}
