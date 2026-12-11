// Keyboard and presenter-clicker keys for Focus (SPEC 8.2). The key map is pure so it can be tested on its own.
//
//   → / Space / PageDown   next (reveals first, then moves on, so a two-button clicker is enough)
//   ← / PageUp             back
//   1 to 4                 choose
//   R                      reveal the answer
//   P                      play the audio
//   H                      hide or show the support-language text
//   Enter                  go on once an item is finished (as before; never reveals)
//
// Everything except 1 to 4 and Enter is for Class view only: on a phone, Space and the arrow keys keep their normal
// jobs. Speech is only ever started from inside the key handler (a user gesture), so the iOS rule still holds.

import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';

export type KeyAction =
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'choose'; n: number } // 0-based: key 1 is n = 0
  | { type: 'reveal' }
  | { type: 'play' }
  | { type: 'support' }
  | { type: 'enter' };

export type KeyHandlers = Partial<{
  next: () => void;
  back: () => void;
  choose: (n: number) => void;
  reveal: () => void;
  play: () => void;
  enter: () => void;
}>;

/** The action for a key, or null. Letters ignore case. Class-only keys return null outside Class view. */
export function keyAction(key: string, opts: { classView: boolean }): KeyAction | null {
  if (/^[1-4]$/.test(key)) return { type: 'choose', n: Number(key) - 1 };
  if (key === 'Enter') return { type: 'enter' };
  if (!opts.classView) return null;
  switch (key) {
    case 'ArrowRight':
    case 'PageDown':
    case ' ':
    case 'Spacebar':
      return { type: 'next' };
    case 'ArrowLeft':
    case 'PageUp':
      return { type: 'back' };
    case 'r':
    case 'R':
      return { type: 'reveal' };
    case 'p':
    case 'P':
      return { type: 'play' };
    case 'h':
    case 'H':
      return { type: 'support' };
    default:
      return null;
  }
}

// ---------- the listener (one per Focus screen) and the screens' handlers ----------

type Ref = { current: KeyHandlers };
const registered: Ref[] = [];

/** Register handlers; returns the function that removes them. The most recent registration that has the handler wins. */
export function registerKeys(ref: Ref): () => void {
  registered.push(ref);
  return () => {
    const i = registered.indexOf(ref);
    if (i >= 0) registered.splice(i, 1);
  };
}

/** A screen or item says what the keys do for it. */
export function useFocusKeys(handlers: KeyHandlers) {
  const ref = useRef<KeyHandlers>(handlers);
  ref.current = handlers;
  // Registered before the screen is painted: a key pressed the moment it shows (a clicker, a fast teacher) reaches it.
  useLayoutEffect(() => registerKeys(ref), []);
}

const isTextEntry = (el: EventTarget | null) => {
  if (!(el instanceof HTMLElement)) return false;
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement || el.isContentEditable) return true;
  return el instanceof HTMLInputElement && !['checkbox', 'radio', 'button'].includes(el.type);
};

/** Send an action to the handlers. Exported so the e2e and tests can reach the same path as a key press. */
export function dispatch(action: KeyAction, onSupport: () => void): boolean {
  if (action.type === 'support') {
    onSupport();
    return true;
  }
  for (let i = registered.length - 1; i >= 0; i--) {
    const h = registered[i].current;
    if (action.type === 'choose' && h.choose) return (h.choose(action.n), true);
    if (action.type !== 'choose' && h[action.type]) return (h[action.type]!(), true);
  }
  return false;
}

/** One window listener for the whole Focus screen. `onSupport` toggles the support-language text (H). */
export function useFocusKeyListener(classView: boolean, onSupport: () => void) {
  const support = useRef(onSupport);
  support.current = onSupport;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTextEntry(e.target)) return; // typing an email: keys are letters, not commands
      const action = keyAction(e.key, { classView });
      if (!action) return;
      const el = e.target as HTMLElement | null;
      const onControl = el instanceof HTMLButtonElement || el instanceof HTMLAnchorElement || el instanceof HTMLInputElement || el instanceof HTMLElement && el.tagName === 'SUMMARY';
      // Enter and Space on a focused control keep their normal job there (a checkbox keeps Space too).
      if (action.type === 'enter' && onControl) return;
      if (e.key === ' ' && el instanceof HTMLInputElement) return;
      if (!dispatch(action, () => support.current())) return;
      e.preventDefault();
      // A control left focused by a click would also react to the key-up of Space: let go of it.
      if (onControl && el) el.blur();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [classView]);
}
