// Focus results into the existing modules: level signals (SPEC 6.2) and Redo my mistakes. The learner never sees a
// demotion: only a move up is reported back, as in scenes.

import { applySignal } from '../app/signals';
import { SPEAK_VALUES, type SpeakRating } from '../level';
import { clearFocus, missFocus } from '../mistakes';
import { currentTarget, getProfile, update } from '../store';
import { feedsLevel, isClean, isStretch } from './logic';
import type { Band } from '../content/types';
import type { FocusBand } from './types';

export const unitKey = (pack: string, unit: string) => `${pack}/${unit}`;

export interface Recorded {
  levelUp?: Band; // the new band, when this answer moved the learner up
}

function saveUnit(pack: string, unit: string, score: number) {
  update('focus', (f) => {
    const cur = f?.units?.[unitKey(pack, unit)] ?? { tries: 0, right: 0, last: 0, lastRight: false };
    const clean = isClean(score);
    return {
      units: { ...(f?.units ?? {}), [unitKey(pack, unit)]: { tries: cur.tries + 1, right: cur.right + (clean ? 1 : 0), last: Date.now(), lastRight: clean } },
      drafts: f?.drafts ?? {},
    };
  });
}

function signal(kind: 'minigame' | 'speak', band: FocusBand, value: number): Recorded {
  const learner = getProfile().level.band;
  if (!feedsLevel(learner, band)) return {};
  const { change, state } = applySignal({ kind, value, stretch: isStretch(learner, band, value) || undefined });
  return change === 'up' ? { levelUp: state.band } : {};
}

/** A grammar item or an email (gap choices): minigame accuracy, and a mistake unless it went perfectly. */
export function recordScored(pack: string, unit: string, band: FocusBand, score: number, opts: { mistakes?: boolean; signal?: boolean } = {}): Recorded {
  saveUnit(pack, unit, score);
  const target = currentTarget();
  if (opts.mistakes !== false) {
    if (isClean(score)) clearFocus(target, pack, unit);
    else missFocus({ target, focusPack: pack, unitId: unit });
  }
  // Redo my mistakes does not feed the level (as in scenes): it is practice of something already scored.
  return opts.signal === false ? {} : signal('minigame', band, score);
}

/** A free-talk card: the learner's own speak-aloud rating. */
export function recordTalk(pack: string, unit: string, band: FocusBand, rating: SpeakRating): Recorded {
  const value = SPEAK_VALUES[rating];
  saveUnit(pack, unit, value);
  return signal('speak', band, value);
}

export const unitRecord = (pack: string, unit: string) => getProfile().focus?.units?.[unitKey(pack, unit)];

/** The learner's own email draft. Kept on this device only. */
export const draftFor = (emailId: string) => getProfile().focus?.drafts?.[emailId] ?? '';
export const saveDraft = (emailId: string, text: string) =>
  update('focus', (f) => ({ units: f?.units ?? {}, drafts: { ...(f?.drafts ?? {}), [emailId]: text } }));
