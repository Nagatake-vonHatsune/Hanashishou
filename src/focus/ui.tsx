// Small shared pieces of the Focus screens.

import { href, useProfile } from '../app/hooks';
import { pickRound, type RoundMode } from './logic';
import { unitRecord } from './record';
import { cl, t } from '../i18n';
import type { FocusBand, FocusPack, FocusPackMeta } from './types';

export const ICON_FOCUS = '🎯';

/** "Developing · ≈ B1": the internal band label first; CEFR is a guide only (SPEC 6.1). */
export const bandLabel = (b: number) => `${cl(`band.${b}`)} · ${t(`focus.cefr.${b}`)}`;

export function BandChips({ bands }: { bands: FocusBand[] }) {
  return (
    <span class="focus-bands" aria-label={t('focus.bands')}>
      {bands.map((b) => (
        <span key={b} class={`focus-band b${b}`}>{bandLabel(b)}</span>
      ))}
    </span>
  );
}

/** Phone or class view. Class view: big text and a wide layout for a laptop or TV; the talk timer starts off. */
export function useFocusView() {
  const profile = useProfile();
  const view = profile.settings.focusView ?? 'personal';
  return { view, cls: `screen focus${view === 'class' ? ' focus-class' : ''}` };
}

export function FocusHeader({ title, back }: { title: string; back: string }) {
  return (
    <header class="screen-head">
      <a class="icon-btn" href={back} aria-label={t('common.back')}>←</a>
      <h1>{title}</h1>
    </header>
  );
}

/** Shown when an answer moved the learner up a band. A move down is never shown (SPEC 6.2). */
export function LevelUp({ band }: { band?: number }) {
  if (!band) return null;
  return <div class="card level-up" data-testid="focus-level-up">🦁 {t('level.up', { band: cl(`band.${band}`) })}</div>;
}

/** Next email or talk card in the same mode (Mixed picks near the learner's level). */
export function nextUnitHref(meta: FocusPackMeta, data: FocusPack, currentId: string, mode: RoundMode | undefined, band: number) {
  const units = (data.kind === 'email' ? data.emails : data.kind === 'talk' ? data.cards : []).filter((u) => u.id !== currentId);
  const pool = mode && mode !== 'mix' ? units.filter((u) => u.band === mode) : units;
  const next = pickRound(pool, band as never, mode ?? 'mix', (u) => unitRecord(meta.id, u.id), 1)[0];
  return next ? href.focus(meta.id, { unit: next.id, mode: mode === undefined ? undefined : String(mode) }) : href.focus(meta.id);
}
