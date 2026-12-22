// Small shared pieces of the Focus screens.

import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { update } from '../store';
import { pickRound, type RoundMode } from './logic';
import { recordsFor, unitRecord } from './record';
import { cl, t } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import { tx } from './logic';
import type { FocusBand, FocusPack, FocusPackMeta, Text3 } from './types';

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

/** An option's meaning: the key word or phrase, what it means here, and why it works or does not fit. Shown for
 *  every option once the answer is in (lessons, grammar packs, emails), whatever the learner picked. */
export function Meaning({ value }: { value?: Text3 }) {
  const profile = useProfile();
  if (!value?.en) return null;
  return (
    <div class="lesson-meaning" data-testid="option-meaning">
      <BilingualText value={tx(value, profile.settings.supportLang)} class="small" />
    </div>
  );
}

/** Phone or class view. Class view: big text and a wide layout for a laptop or TV; the talk timer starts off, and
 *  nothing is recorded for the device's learner unless the Record switch is on (`record`). */
export function useFocusView() {
  const profile = useProfile();
  const s = profile.settings;
  const view = s.focusView ?? 'personal';
  const isClass = view === 'class';
  const hideSupport = isClass && s.focusHideSupport === true;
  return {
    view,
    record: recordsFor(s),
    hideSupport,
    cls: `screen focus${isClass ? ' focus-class' : ''}${hideSupport ? ' focus-nosupport' : ''}`,
  };
}

/** Phone or class view (Focus home, the English primer). */
export function ViewToggle() {
  const { view } = useFocusView();
  const set = (v: 'personal' | 'class') => update('settings', (s) => ({ ...s, focusView: v }));
  return (
    <div class="chips" role="group" aria-label={t('focus.view')}>
      <button type="button" class={`chip${view === 'personal' ? ' on' : ''}`} aria-pressed={view === 'personal'} onClick={() => set('personal')} data-testid="focus-view-personal">📱 {t('focus.view.personal')}</button>
      <button type="button" class={`chip${view === 'class' ? ' on' : ''}`} aria-pressed={view === 'class'} onClick={() => set('class')} data-testid="focus-view-class">📺 {t('focus.view.class')}</button>
    </div>
  );
}

export const toggleSupport = () => update('settings', (s) => ({ ...s, focusHideSupport: !s.focusHideSupport }));

export function FocusHeader({ title, back }: { title: string; back: string }) {
  const { view } = useFocusView();
  return (
    <>
      <header class="screen-head">
        <a class="icon-btn" href={back} aria-label={t('common.back')}>←</a>
        <h1>{title}</h1>
      </header>
      {view === 'class' && <ClassBar />}
    </>
  );
}

// ---------- class view: the bar, the screen wake lock, fullscreen ----------

type FsDoc = Document & { webkitFullscreenEnabled?: boolean; webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

/** Fullscreen is offered only where the API exists (not on iPhone Safari). */
export const canFullscreen = () => typeof document !== 'undefined' && (document.fullscreenEnabled === true || (document as FsDoc).webkitFullscreenEnabled === true);
const fullscreenOn = () => !!(document.fullscreenElement ?? (document as FsDoc).webkitFullscreenElement);

async function toggleFullscreen() {
  try {
    if (fullscreenOn()) await (document.exitFullscreen?.() ?? (document as FsDoc).webkitExitFullscreen?.());
    else await ((document.documentElement as FsEl).requestFullscreen?.() ?? (document.documentElement as FsEl).webkitRequestFullscreen?.());
  } catch {
    /* refused: nothing to tell the class */
  }
}

/** iPhone Safari (not yet opened from the Home Screen): the class-view menu suggests adding Hanashishou there. */
export const suggestHomeScreen = () =>
  typeof navigator !== 'undefined' &&
  /iPhone/.test(navigator.userAgent) &&
  (navigator as Navigator & { standalone?: boolean }).standalone !== true &&
  !(typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches);

/** Keep the screen awake in class view (Screen Wake Lock API). Asked again whenever the page is visible again, and
 *  released when class view closes. Where the API is missing or refuses, nothing happens and nothing is shown. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    const request = async () => {
      if (document.visibilityState !== 'visible' || (lock && !lock.released)) return;
      try {
        lock = await navigator.wakeLock.request('screen');
      } catch {
        lock = null; // refused (low battery, not allowed): fail silently
      }
    };
    const onVisible = () => void request();
    document.addEventListener('visibilitychange', onVisible);
    void request();
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => undefined);
    };
  }, [active]);
}

const KEY_ROWS: [string[], string][] = [
  [['→', 'Space', 'PgDn'], 'focus.class.key.next'],
  [['←', 'PgUp'], 'focus.class.key.back'],
  [['1', '2', '3', '4'], 'focus.class.key.choose'],
  [['R'], 'focus.class.key.reveal'],
  [['P'], 'focus.class.key.play'],
  [['H'], 'focus.class.key.support'],
];

/** Class view tools: the Record switch, hide support text, and a menu (keys, fullscreen, Home Screen tip). */
export function ClassBar() {
  const profile = useProfile();
  const s = profile.settings;
  const on = s.focusRecord === true;
  const hidden = s.focusHideSupport === true;
  const [fs, setFs] = useState(false);
  useEffect(() => {
    const sync = () => setFs(fullscreenOn());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);
  return (
    <div class="class-bar" data-testid="class-bar">
      <label class={`class-switch${on ? ' on' : ''}`} title={t(on ? 'focus.class.record.help.on' : 'focus.class.record.help.off')}>
        <input
          type="checkbox"
          role="switch"
          checked={on}
          aria-checked={on}
          data-testid="class-record"
          onChange={(e) => {
            const v = (e.target as HTMLInputElement).checked;
            update('settings', (x) => ({ ...x, focusRecord: v }));
          }}
        />
        <span>{t('focus.class.record')}</span>
        <strong class="class-state" data-testid="class-record-state">{t(on ? 'focus.class.record.on' : 'focus.class.record.off')}</strong>
      </label>
      <button type="button" class={`chip${hidden ? ' on' : ''}`} aria-pressed={hidden} onClick={toggleSupport} data-testid="class-support">
        {hidden ? t('focus.class.support.show') : t('focus.class.support.hide')} <kbd>H</kbd>
      </button>
      <details class="class-menu" data-testid="class-menu">
        <summary aria-label={t('focus.class.menu')} title={t('focus.class.menu')}>⋯</summary>
        <div class="class-menu-body card">
          <p class="muted small">{t(on ? 'focus.class.record.help.on' : 'focus.class.record.help.off')}</p>
          <h2 class="card-kicker">⌨️ {t('focus.class.keys')}</h2>
          <ul class="class-keys">
            {KEY_ROWS.map(([keys, label]) => (
              <li key={label}>
                <span>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</span> {t(label)}
              </li>
            ))}
          </ul>
          {canFullscreen() && (
            <button type="button" class="btn small" onClick={() => void toggleFullscreen()} data-testid="class-fullscreen">
              ⛶ {t(fs ? 'focus.class.fullscreen.exit' : 'focus.class.fullscreen')}
            </button>
          )}
          {suggestHomeScreen() && <p class="muted small" data-testid="class-a2hs">📲 {t('focus.class.a2hs')}</p>}
        </div>
      </details>
      <p class="class-rotate" role="note" data-testid="class-rotate">📱↻ {t('focus.class.rotate')}</p>
    </div>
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
