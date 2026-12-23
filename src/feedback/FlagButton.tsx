// The ⚑ button on every screen: one tap captures the screen as it is, then opens the feedback sheet.
// A screen that knows more about where the learner is (Play: the scene and its lines) registers a source with
// useFlagSource; otherwise the report names the route.

import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n';
import { FeedbackSheet, feedbackContext, takeSnapshot, type Snapshot } from './FeedbackSheet';
import type { FeedbackContext, FeedbackLine } from '.';

export interface FlagSource {
  context: Partial<FeedbackContext>;
  lines?: FeedbackLine[];
}

let source: (() => FlagSource) | null = null;

/** Let the ⚑ button know where the learner is on this screen. The function is read when the flag is pressed. */
export function useFlagSource(get: () => FlagSource): void {
  const ref = useRef(get);
  ref.current = get;
  useEffect(() => {
    const read = () => ref.current();
    source = read;
    return () => {
      if (source === read) source = null;
    };
  }, []);
}

export function FlagButton({ screen }: { screen: string }) {
  const [open, setOpen] = useState<{ snap: Snapshot; src: FlagSource | null } | null>(null);
  const press = () => setOpen({ snap: takeSnapshot(), src: source?.() ?? null });
  return (
    <>
      <button type="button" class="flag-fab" data-flag-skip aria-label={t('fb.flag.aria')} title={t('fb.flag.aria')} onClick={press} data-testid="flag-button">
        <span aria-hidden="true">⚑</span>
      </button>
      {open && (
        <div data-flag-skip>
          <FeedbackSheet
            context={feedbackContext({ screen, ...open.src?.context })}
            lines={open.src?.lines}
            snapshot={open.snap}
            onClose={() => setOpen(null)}
          />
        </div>
      )}
    </>
  );
}
