// A grammar round: ten items by band or mixed. Each answer feeds the level (as minigame accuracy) and
// Redo my mistakes; the end card lists the rules worth a second look.

import { useMemo, useState } from 'preact/hooks';
import { currentVoice } from '../app/say';
import { pickForm } from './forms';
import { href, useProfile } from '../app/hooks';
import { t } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import { pickRound, pickSpread, tx, txIn, type RoundMode } from './logic';
import { recordScored, unitRecord } from './record';
import { grammarConcept } from '../concepts';
import { classFocus } from '../classlog/items';
import { useClassActivity } from '../classlog/screens';
import { GrammarItemView } from './GrammarItem';
import { useFocusKeys } from './keys';
import { bandLabel, FocusHeader, LevelUp, useFocusView } from './ui';
import { HomeLink, NextCard, passOn, useNext } from '../next/NextCard';
import type { FocusPackMeta, GrammarItem, GrammarPack, Text3 } from './types';

/** A round of a topic home (src/focus/home.ts): questions from several packs. `pack` is then the home's main pack; each answer is
 *  saved under the pack its question belongs to. */
export interface HomeRun {
  title: Text3; // the home
  part: Text3; // the section, or the all-in-one run
  sectionId: string;
  back: string;
  groups: GrammarItem[][]; // drawn from in turn
  own: Map<string, GrammarPack>;
  size: number;
  next?: { href: string; title: Text3 };
}

export function GrammarRound({ pack, meta, mode, topic, run }: { pack: GrammarPack; meta: FocusPackMeta; mode: RoundMode; topic?: string; run?: HomeRun }) {
  const profile = useProfile();
  const { cls, record, view } = useFocusView();
  const [round, setRound] = useState(0);
  // The learner's band when the round started: a level-up mid-round does not reshuffle the items.
  const [band] = useState(profile.level.band);
  // &topic= from a link narrows the round to one topic; an unknown topic is ignored (and said so below).
  const topicKnown = !!topic && Object.prototype.hasOwnProperty.call(pack.topics, topic);
  const own = (it: GrammarItem) => run?.own.get(it.id) ?? pack;
  const back = run?.back ?? href.focus(pack.id);
  const pool = useMemo(() => (topicKnown ? pack.items.filter((i) => i.topic === topic) : pack.items), [pack, topic]);
  // An item met before (on this device, or in an earlier round on this screen) may be asked another way: see forms.ts.
  const [met] = useState(() => new Set<string>());
  const { items, forms } = useMemo(() => {
    const seen = (u: GrammarItem) => unitRecord(own(u).id, u.id);
    const items = run ? pickSpread(run.groups, band, mode, seen, run.size) : pickRound(pool, band, mode, seen);
    const forms = items.map((it) => pickForm(it, met.has(it.id) || !!seen(it), { voice: !own(it).practice && !!currentVoice() }));
    items.forEach((it) => met.add(it.id));
    return { items, forms };
  }, [round]);
  const [i, setI] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [levelUp, setLevelUp] = useState<number | undefined>();
  const ui = profile.settings.uiLang;
  const title = `${meta.icon} ${txIn(run?.title ?? meta.title, ui)}`;
  useClassActivity({ kind: 'grammar', ref: `focus:${pack.id}`, title: run?.title ?? meta.title }, run ? [{ id: `focus:${pack.id}:${run.sectionId}`, type: 'point', text: txIn(run.part, 'en'), meaning: run.part }] : topicKnown ? [{ id: `focus:${pack.id}:${topic}`, type: 'point', text: txIn(pack.topics[topic!], 'en'), meaning: pack.topics[topic!] }] : []);
  const modeLabel = mode === 'mix' ? t('focus.mix') : bandLabel(mode);
  const topicNote = run ? (
    <p class="muted small" data-testid="focus-topic">{txIn(run.part, ui)}</p>
  ) : topic ? (
    topicKnown ? (
      <p class="muted small" data-testid="focus-topic">{t('link.topic.label', { topic: txIn(pack.topics[topic], profile.settings.uiLang) })}</p>
    ) : (
      <p class="card muted small" role="status" data-testid="focus-topic-note">{t('link.topic.unknown', { topic })}</p>
    )
  ) : null;

  const done = (score: number, said?: string | null) => {
    window.scrollTo(0, 0);
    // An item stepped back to (← in class view) is shown again with its answer and is not recorded twice.
    if (i < scores.length) return setI(i + 1);
    const item = items[i];
    const from = own(item);
    const concept = grammarConcept(from.id, item);
    // Class view records nothing for the device's learner unless the Record switch is on.
    const r = recordScored(from.id, item.id, item.band, score, { record, concept, ...(from.practice ? { signal: false } : {}) });
    classFocus({ pack: from.id, item, score, said, record, concept });
    if (r.levelUp) setLevelUp(r.levelUp);
    setScores([...scores, score]);
    setI(i + 1);
  };
  const again = () => { setRound(round + 1); setI(0); setScores([]); setLevelUp(undefined); };
  // ← goes back one item (shown with its answer). On the score card, Next plays another round.
  useFocusKeys({
    back: () => { if (i > 0) { setI(i - 1); window.scrollTo(0, 0); } },
    ...(items.length && i >= items.length ? { next: again, enter: again } : {}),
  });

  const over = items.length > 0 && i >= items.length;
  const onward = useNext(over ? { kind: 'grammar', id: `grammar:${pack.id}`, pack: pack.id } : null, view === 'class');
  if (!items.length) return <div class={cls}><FocusHeader title={title} back={back} />{topicNote}<p class="card muted">{t('focus.empty')}</p></div>;
  if (i >= items.length) {
    const right = scores.filter((s) => s >= 1).length;
    const review = items.filter((_, n) => scores[n] < 1);
    const good = passOn(right, items.length);
    return (
      <div class={cls}>
        <FocusHeader title={title} back={back} />
        <div class="card game-score" data-testid="focus-score">
          <p class="big">{t('focus.score', { right, total: items.length })}</p>
          <p class="muted small">{t('focus.score.note')}</p>
          <LevelUp band={levelUp} />
          {review.length > 0 && <RuleReview items={review} packOf={own} />}
          <NextCard next={onward} quiet={!good} />
          <div class="row">
            <button type="button" class={`btn${onward && good ? '' : ' primary'}`} data-testid="focus-again" onClick={again}>🔁 {t('focus.again')}</button>
            {run?.next && <a class="btn" href={run.next.href} data-testid="topic-next">{t('topicHome.next', { title: txIn(run.next.title, ui) })}</a>}
            <a class="btn" href={back}>{t('focus.otherMode')}</a>
            <a class="btn ghost" href={href.focus()}>{t('focus.allPacks')}</a>
            <HomeLink />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div class={cls}>
      <FocusHeader title={title} back={back} />
      {topicNote}
      {pack.practice && <p class="muted small" data-testid="focus-practice-note">{t('focus.practiceOnly')}</p>}
      <p class="muted small" aria-live="polite">{modeLabel} · {t('games.progress', { n: i + 1, total: items.length })}</p>
      <progress class="focus-progress" max={items.length} value={i} />
      {levelUp && <LevelUp band={levelUp} />}
      <GrammarItemView key={`${round}-${items[i].id}`} item={items[i]} pack={own(items[i])} onDone={done} review={i < scores.length} form={forms[i]} />
    </div>
  );
}

function RuleReview({ items, packOf }: { items: GrammarItem[]; packOf: (it: GrammarItem) => GrammarPack }) {
  const profile = useProfile();
  return (
    <details class="focus-review" open>
      <summary>{t('focus.review', { n: items.length })}</summary>
      <ul>
        {items.map((it) => (
          <li key={it.id}>
            <span class="muted small">{txIn(packOf(it).topics[it.topic], profile.settings.uiLang)}</span>
            <BilingualText value={tx(it.rule, profile.settings.supportLang)} />
          </li>
        ))}
      </ul>
      <p class="muted small">{t('focus.review.redo')}</p>
    </details>
  );
}
