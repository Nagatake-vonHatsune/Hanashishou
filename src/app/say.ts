// Speak text in the language being learnt, with the student's chosen voice and speed.
// Must be called from a tap handler (iOS). Returns false when no usable voice exists (text-only fallback).

import { speak, speakAll, speakTurns, stopSpeaking, chooseVoice, SAMPLE_TEXTS } from '../speech';
import { canListen, getProfile, currentTarget } from '../store';

export function voiceSetting(target = currentTarget()): string | undefined {
  const s = getProfile().settings;
  return s.voices?.[target] ?? (target === 'en' ? s.voiceURI : undefined);
}

export function say(text: string, slow = false): boolean {
  if (!canListen()) return false;
  const target = currentTarget();
  return speak(text, { lang: target, voiceURI: voiceSetting(target), rate: getProfile().settings.rate, slow });
}

export const sayCheck = () => say(SAMPLE_TEXTS[currentTarget()] ?? SAMPLE_TEXTS.en);

export const currentVoice = () => (canListen() ? chooseVoice(voiceSetting(), undefined, currentTarget()) : undefined);

/** Listen mode: read several lines aloud one after another (from a tap). */
export function sayAll(texts: string[], onLine: (i: number) => void, onEnd: () => void): boolean {
  if (!canListen()) return false;
  const target = currentTarget();
  return speakAll(texts, { lang: target, voiceURI: voiceSetting(target), rate: getProfile().settings.rate, onLine, onEnd });
}

/** Read a conversation aloud, each speaker in their own voice (from a tap). */
export function sayTurns(lines: { text: string; who?: number }[], opts: { slow?: boolean; onEnd?: () => void } = {}): boolean {
  if (!canListen()) return false;
  const target = currentTarget();
  return speakTurns(lines, { lang: target, voiceURI: voiceSetting(target), rate: getProfile().settings.rate, ...opts });
}

export const stopAll = () => stopSpeaking();
