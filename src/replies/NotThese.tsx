// Why the other replies were not the way to go: the wrong one in the bottom bar after it was tried, and the full list
// under the Level Ladder once the student has answered.

import { useContext, useEffect, useRef } from 'preact/hooks';
import { t } from '../i18n';
import { PlayContext } from '../nodes/context';
import { Furi } from '../nodes/Furigana';
import type { Trap } from '../content/types';
import { trapWhy, type NotThis } from './traps';

/** The wrong reply after the student picked it: crossed out, with the reason. The other replies stay open. */
export function TrapTried({ trap }: { trap: Trap }) {
  const { supportLang, pack } = useContext(PlayContext);
  const ref = useRef<HTMLDivElement>(null);
  // The button that was tapped is gone: keep keyboard and screen-reader users in place.
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <div class="trap-tried" role="status" tabIndex={-1} ref={ref} data-testid="trap-tried">
      <p class="trap-text" lang={pack.target}>✗ <Furi text={trap.text} /></p>
      <p><strong>{t(`trap.kind.${trap.kind}`)}.</strong> <span lang={trap.why[supportLang] ? supportLang : 'en'}>{trapWhy(trap, supportLang)}</span></p>
      <p class="small muted">{t('trap.again')}</p>
    </div>
  );
}

/** Every option that did not work at this moment, each with its reason. */
export function NotThese({ not, who }: { not: NotThis[]; who?: string }) {
  const { supportLang, pack, characters } = useContext(PlayContext);
  const name = (who && characters[who]?.name) || t('reply.them');
  return (
    <div class="not-these" data-testid="not-these">
      <div class="band-tag">✗ {t('trap.others')}</div>
      <ul>
        {not.map((n) => (
          <li key={n.text}>
            <div class="trap-text" lang={pack.target}><Furi text={n.text} />{n.tried && <span class="muted small"> · {t('trap.you')}</span>}</div>
            <div class="small">
              {n.trap ? <><strong>{t(`trap.kind.${n.trap.kind}`)}.</strong> {trapWhy(n.trap, supportLang)}</> : t(`trap.other.${n.reason}`, { who: name })}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
