// Player-adjustable play options (SPEC 4.1, 6, 7, 11 and Sam's QoL requests). Each is a switch or a set of stages,
// available in Settings and from the ⚙ button during a scene, so students can change them before or mid-scene.

import type { Level4, Settings } from '../store';

/** Root font-size multipliers for the text size setting. */
export const TEXT_SCALE = [1, 1.12, 1.25, 1.4] as const;

/** Seconds to answer before the other person "waits" (conversation timer). 0 = off. */
export const TIMER_SECONDS = [0, 20, 12, 7] as const;

/**
 * Assistance stages:
 * 0 full help: translations, hints, tone labels and highlights shown.
 * 1 spoilers: translations and hints are tap-to-reveal; tone labels appear only after you choose.
 * 2 partial: translations hidden; hints tap-to-reveal; no tone labels before choosing; no highlights.
 * 3 none: no translations, hints, tone labels, highlights or "Why?" chips during the scene.
 */
export const assistShows = (level: Level4) => ({
  translation: level === 0 ? 'show' : level === 1 ? 'spoiler' : 'hide',
  hint: level === 0 ? 'show' : level <= 2 ? 'spoiler' : 'hide',
  toneBeforeChoice: level === 0,
  toneAfterChoice: level <= 2,
  highlights: level <= 1,
  explainers: level <= 2,
  laddersOpen: level <= 1,
}) as const;

export type OptionKey = 'audio' | 'targetLang' | 'timer' | 'assist' | 'notepad' | 'lineText' | 'autoRead' | 'textSize' | 'theme' | 'uiLang' | 'supportLang' | 'contrast' | 'furigana' | 'guidance' | 'nudge';

export const OPTION_VALUES: { [K in OptionKey]: Settings[K][] } = {
  audio: ['on', 'noSpeak', 'noListen', 'silent'],
  targetLang: ['en', 'ja', 'ms'],
  timer: [0, 1, 2, 3],
  assist: [0, 1, 2, 3],
  notepad: ['assist', 'recall', 'off'],
  lineText: ['show', 'tap'],
  autoRead: [true, false],
  textSize: [0, 1, 2, 3],
  theme: ['lion', 'flame', 'neon', 'teal'],
  uiLang: ['en', 'ja', 'ms'],
  supportLang: ['en', 'ja', 'ms'],
  contrast: ['normal', 'high'],
  furigana: ['auto', 'on', 'off'],
  guidance: ['full', 'standard', 'minimal'],
  nudge: [true, false],
};
