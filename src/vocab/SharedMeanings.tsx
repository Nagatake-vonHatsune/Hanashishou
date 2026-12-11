// The shared-meanings lines under a word's own meaning (see shared.ts).
import { Fragment } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';
import { currentTarget } from '../store';
import { loadShared, sharedLoaded, sharedRows } from './shared';

export function SharedMeanings({ word, supportLang, own = [] }: { word: string; supportLang: string; own?: string[] }) {
  const [x, setX] = useState(sharedLoaded());
  useEffect(() => {
    if (!x) void loadShared().then(setX);
  }, []);
  const rows = sharedRows(x, currentTarget(), word, supportLang, own);
  if (!rows.length) return null;
  return (
    <div class="shared" data-testid="shared-meanings">
      <span class="shared-label muted small">{t('vocab.shared')}</span>
      <ul class="shared-list">
        {rows.map((r, i) => (
          <li key={i}>
            <span lang={r.glossLang}>{r.gloss}</span>
            {r.words.length > 0 && (
              <span class="shared-words muted">
                {r.words.map((w, k) => (
                  <Fragment key={k}>
                    {k > 0 && ' · '}
                    <span class="shared-tag" aria-hidden="true">{w.lang.toUpperCase()}</span> <span lang={w.lang}>{w.text}</span>
                  </Fragment>
                ))}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
