// Level Ladder card (SPEC 6.3): the same intent at all four bands, with what makes each step higher.

import { useContext } from 'preact/hooks';
import { t, cl } from '../i18n';
import { BANDS, type Band } from '../content/types';
import { PlayContext } from './context';
import { assistShows } from '../app/options';
import { NotThese } from '../replies/NotThese';
import type { NotThis } from '../replies/traps';

export function LadderCard({ k, lvl, not }: { k: string; lvl: Band; not?: NotThis[] }) {
  const { pack, assist } = useContext(PlayContext);
  const ladder = pack.ladders[k];
  if (!ladder) return null;
  return (
    <details class="card ladder" open={assistShows(assist).laddersOpen}>
      <summary>
        🪜 {t('ladder.title')} <span class="muted">{t('ladder.subtitle')}</span>
      </summary>
      <ol class="ladder-steps">
        {BANDS.map((b) => {
          const st = ladder[String(b) as '1'];
          return (
            <li key={b} class={b === lvl ? 'mine' : ''}>
              <div class="band-tag">{b} · {cl(`band.${b}`)}{b === lvl ? ` · ${t('ladder.yours')}` : ''}</div>
              <div class="ladder-text">{st.text}</div>
              {b > 1 && <div class="features">↑ {st.features.map((f) => cl(`feature.${f}`)).join(' · ')}</div>}
            </li>
          );
        })}
      </ol>
      {not && <NotThese not={not} />}
    </details>
  );
}
