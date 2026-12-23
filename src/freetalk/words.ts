// Small text helpers for the free talk screen.
import type { TargetLang } from '../content/types';
import { hasKey } from './match';
import type { Levels, Say } from './types';

/** Two or three key words to show for an idea: the ones its own lines use, longest first, none inside another. */
export function keyWords(s: Pick<Say, 'keys' | 'say'>, max = 3, lang: TargetLang = 'en'): string[] {
  const lines = Object.values(s.say as Levels).map((l) => l ?? '');
  const used = s.keys.filter((k) => lines.some((l) => hasKey(l, k, lang)));
  const out: string[] = [];
  for (const k of [...(used.length ? used : s.keys)].sort((a, b) => b.length - a.length)) if (!out.some((o) => o.includes(k)) && out.length < max) out.push(k);
  return s.keys.filter((k) => out.includes(k));
}

/** What the voice reads: actions in *asterisks* are not spoken. */
export const spoken = (text: string) => text.replace(/\*[^*]*\*/g, ' ').replace(/\s+/g, ' ').trim();

/** A line split into speech and actions, in order. */
export const parts = (text: string): { text: string; action: boolean }[] =>
  text.split(/(\*[^*]+\*)/).map((p) => p.trim()).filter(Boolean).map((p) => (p.startsWith('*') && p.endsWith('*') ? { text: p.slice(1, -1), action: true } : { text: p, action: false }));
