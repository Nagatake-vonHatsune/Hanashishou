// A grammar round: ten items by band or mixed. Each answer feeds the level (as minigame accuracy) and
// Redo my mistakes; the end card lists the rules worth a second look.

import { useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { t } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import { pickRound, tx, txIn, type RoundMode } from './logic';
import { recordScored, unitRecord } from './record';
import { GrammarItemView } from './GrammarItem';
import { bandLabel, FocusHeader, LevelUp, useFocusView } from './ui';
import type { FocusPackMeta, GrammarItem, GrammarPack } from './types';

export function GrammarRound({ pack, meta, mode }: { pack: GrammarPack; meta: FocusPackMeta; mode: RoundMode }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  const [round, setRound] = useState(0);
  // The learner's band when the round started: a level-up mid-round does not reshuffle the items.
  const [band] = useState(profile.level.band);
  const items = useMemo(() => pickRound(pack.items, band, mode, (u) => unitRecord(pack.id, u.id)), [round]);
  const [i, setI] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [levelUp, setLevelUp] = useState<number | undefined>();
  const ui = profile.settings.uiLang;
  const title = `${meta.icon} ${txIn(meta.title, ui)}`;
  const modeLabel = mode === 'mix' ? t('focus.mix') : bandLabel(mode);

  const done = (score: number) => {
    const item = items[i];
    const r = recordScored(pack.id, item.id, item.band, score);
    if (r.levelUp) setLevelUp(r.levelUp);
    setScores([...scores, score]);
    setI(i + 1);
    window.scrollTo(0, 0);
  };

  if (!items.length) return <div class={cls}><FocusHeader title={title} back={href.focus(pack.id)} /><p class="card muted">{t('focus.empty')}</p></div>;
  if (i >= items.length) {
    const right = scores.filter((s) => s >= 1).length;
    const review = items.filter((_, n) => scores[n] < 1);
    return (
      <div class={cls}>
        <FocusHeader title={title} back={href.focus(pack.id)} />
        <div class="card game-score" data-testid="focus-score">
          <p class="big">{t('focus.score', { right, total: items.length })}</p>
          <p class="muted small">{t('focus.score.note')}</p>
          <LevelUp band={levelUp} />
          {review.length > 0 && <RuleReview items={review} pack={pack} />}
          <div class="row">
            <button type="button" class="btn primary" data-testid="focus-again" onClick={() => { setRound(round + 1); setI(0); setScores([]); setLevelUp(undefined); }}>🔁 {t('focus.again')}</button>
            <a class="btn" href={href.focus(pack.id)}>{t('focus.otherMode')}</a>
            <a class="btn ghost" href={href.focus()}>{t('focus.allPacks')}</a>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div class={cls}>
      <FocusHeader title={title} back={href.focus(pack.id)} />
      <p class="muted small" aria-live="polite">{modeLabel} · {t('games.progress', { n: i + 1, total: items.length })}</p>
      <progress class="focus-progress" max={items.length} value={i} />
      {levelUp && <LevelUp band={levelUp} />}
      <GrammarItemView key={`${round}-${items[i].id}`} item={items[i]} pack={pack} onDone={done} />
    </div>
  );
}

function RuleReview({ items, pack }: { items: GrammarItem[]; pack: GrammarPack }) {
  const profile = useProfile();
  return (
    <details class="focus-review" open>
      <summary>{t('focus.review', { n: items.length })}</summary>
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            <span class="muted small">{txIn(pack.topics[it.topic], profile.settings.uiLang)}</span>
            <BilingualText value={tx(it.rule, profile.settings.supportLang)} />
          </li>
        ))}
      </ul>
      <p class="muted small">{t('focus.review.redo')}</p>
    </details>
  );
}
