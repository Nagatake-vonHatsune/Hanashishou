// Applies a level signal to the stored level state (SPEC 6.2). Used by the scene player and the Vocabulary Trainer.

import { recordSignal, type LevelUpdate, type Signal } from '../level';
import { getProfile, update } from '../store';

export function applySignal(s: Omit<Signal, 'band' | 'at'>): { signal: Signal } & LevelUpdate {
  const level = getProfile().level;
  const signal: Signal = { ...s, band: level.band, at: Date.now() };
  const result = recordSignal(level, signal);
  update('level', () => result.state);
  return { signal, ...result };
}
