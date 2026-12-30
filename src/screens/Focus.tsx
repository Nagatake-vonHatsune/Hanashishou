// Focus (集中練習): targeted packs outside the scene mode, for class (laptop or TV) and for home (phone).
// Grammar rounds, finish the email, free talk, lessons. Each learnt language has its own packs; everything stays on the device.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadFocusIndex, loadFocusLesson, loadFocusPack } from '../content/loader';
import { cl, t, tTarget } from '../i18n';
import { KATAKATA_SILAP, katakataSilapUrl } from '../primer/katakata';
import { currentTarget } from '../store';
import { pickRound, txIn, type RoundMode } from '../focus/logic';
import { unitRecord } from '../focus/record';
import { FOCUS_BANDS, LESSON_GROUPS, PACK_GROUPS, type FocusBand, type FocusIndex, type FocusPack, type FocusPackMeta, type GrammarPack, type Lesson, type LessonMeta, type Text3, type TopicHomeMeta } from '../focus/types';
import { LessonRun } from '../focus/LessonRun';
import { GrammarRound } from '../focus/GrammarRound';
import { EmailRun } from '../focus/EmailRun';
import { TalkRun } from '../focus/TalkRun';
import { BandChips, bandLabel, FocusHeader, ICON_FOCUS, toggleSupport, useFocusView, useWakeLock, ViewToggle } from '../focus/ui';
import { useFocusKeyListener } from '../focus/keys';
import { TopicHomeCard, TopicHomeRoute } from './TopicHome';

export function Focus({ pack, unit, section, mode, topic }: { pack?: string; unit?: string; section?: string; mode?: string; topic?: string }) {
  const [index, setIndex] = useState<FocusIndex | null>(null);
  const [data, setData] = useState<FocusPack | null>(null);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState(false);
  // #/focus/lesson/<id> is a lesson ("lesson" is never a pack id).
  const isLesson = pack === 'lesson';
  // #/focus/topic/<home>[/<section>] is a topic home ("topic" is never a pack id either).
  const isTopic = pack === 'topic';
  // Each learnt language has its own Focus (content/focus for English, content/focus/targets/<lang> for the others).
  const target = currentTarget();
  useEffect(() => {
    void loadFocusIndex().then(setIndex).catch(() => setError(true));
    if (isLesson && unit) void loadFocusLesson(unit).then(setLesson).catch(() => setError(true));
    else if (pack && !isLesson && !isTopic) void loadFocusPack(pack).then(setData).catch(() => setError(true));
  }, [pack, unit, target]);
  const { view } = useFocusView();
  // Class view: presenter-clicker keys (H hides the support text here; the screens add the rest) and a screen that stays awake.
  useFocusKeyListener(view === 'class', toggleSupport);
  useWakeLock(view === 'class');
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (isLesson) {
    const lm = index?.lessons?.find((l) => l.id === unit);
    if (index && !lm) return <FocusHome index={index} />;
    if (!lesson || !lm || lesson.id !== unit) return <div class="screen center">{t('common.loading')}</div>;
    return <LessonRun key={lesson.id} lesson={lesson} meta={lm} />;
  }
  const parsed: RoundMode | undefined = mode === 'mix' ? 'mix' : FOCUS_BANDS.includes(Number(mode) as FocusBand) ? (Number(mode) as FocusBand) : undefined;
  if (isTopic && index) {
    const hm = index.homes?.find((h) => h.id === unit);
    return hm ? <TopicHomeRoute index={index} meta={hm} section={section} mode={parsed} /> : <FocusHome index={index} />;
  }
  if (!index || (pack && !data)) return <div class="screen center">{t('common.loading')}</div>;
  const meta = index.packs.find((p) => p.id === pack);
  if (!pack || !data || !meta) return <FocusHome index={index} />;
  if (data.kind === 'grammar' && parsed) return <GrammarRound pack={data} meta={meta} mode={parsed} topic={topic} />;
  if (data.kind === 'email' && unit) {
    const e = data.emails.find((x) => x.id === unit);
    if (e) return <EmailRun pack={data} meta={meta} email={e} selfCheck={index.selfCheck} mode={parsed} />;
  }
  if (data.kind === 'talk' && unit) {
    const c = data.cards.find((x) => x.id === unit);
    if (c) return <TalkRun pack={data} meta={meta} card={c} mode={parsed} />;
  }
  return <PackScreen meta={meta} data={data} lessons={(index.lessons ?? []).filter((l) => l.pack === meta.id)} home={index.homes?.find((h) => h.packs.includes(meta.id))} />;
}

function FocusHome({ index }: { index: FocusIndex }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  // A pack that a topic home brings together is found there, not one by one here (its own address still works).
  const homes = index.homes ?? [];
  const packs = index.packs.filter((p) => !homes.some((h) => h.packs.includes(p.id)));
  return (
    <div class={cls} data-testid="focus-home">
      <FocusHeader title={`${ICON_FOCUS} ${t('focus.title')}`} back={href.home()} />
      <p class="muted">{t('focus.intro')}</p>
      <ViewToggle />
      <p class="muted small">{t(profile.settings.focusView === 'class' ? 'focus.view.class.hint' : 'focus.view.personal.hint')}</p>
      {!index.packs.length && !index.lessons?.length && <p class="card muted" data-testid="focus-none">{t('focus.none')}</p>}
      {!!homes.length && (
        <section class="focus-lessons" data-testid="topic-homes">
          <h2 class="card-kicker">🗂️ {t('topicHome.title')}</h2>
          <p class="muted small">{t('topicHome.intro')}</p>
          <div class="focus-packs">{homes.map((h) => <TopicHomeCard key={h.id} h={h} />)}</div>
        </section>
      )}
      {!!index.lessons?.length && (
        <section class="focus-lessons" data-testid="focus-lessons">
          <h2 class="card-kicker">📚 {t('lesson.title')}</h2>
          <p class="muted small">{t('lesson.intro')}</p>
          <div class="focus-packs">
            {index.lessons.filter((l) => !l.group).map((l) => <LessonCard key={l.id} l={l} />)}
          </div>
          {LESSON_GROUPS.map((g) => {
            const ls = index.lessons!.filter((l) => l.group === g);
            if (!ls.length) return null;
            return (
              <div key={g} class="focus-lesson-group" data-testid={`lesson-group-${g}`}>
                <h3 class="card-kicker">{t(`lesson.group.${g}`)}</h3>
                <div class="focus-packs">
                  {ls.map((l) => <LessonCard key={l.id} l={l} />)}
                </div>
              </div>
            );
          })}
        </section>
      )}
      <div class="focus-packs">
        {packs.filter((p) => !p.group).map((p) => <PackCard key={p.id} p={p} />)}
      </div>
      {PACK_GROUPS.map((g) => {
        const ps = packs.filter((p) => p.group === g);
        if (!ps.length) return null;
        return (
          <section key={g} class="focus-pack-group" data-testid={`pack-group-${g}`}>
            <h2 class="card-kicker">{tTarget(`focus.group.${g}`)}</h2>
            <p class="muted small">{tTarget(`focus.group.${g}.intro`)}</p>
            <div class="focus-packs">
              {ps.map((p) => <PackCard key={p.id} p={p} />)}
            </div>
            {g === 'trouble' && currentTarget() === 'ms' && <KatakataSilap />}
          </section>
        );
      })}
      <p class="footnote muted">{t('focus.privacy')}</p>
    </div>
  );
}

/** Malay's beginner trouble spots are in Kata-Kata (Jangan Silap!, A1 to A2): links to its packs, one line each. */
function KatakataSilap() {
  const ui = useProfile().settings.uiLang;
  return (
    <div class="card" data-testid="focus-silap">
      <h3>{t('focus.silap.title')}</h3>
      <p class="muted small">{t('focus.silap.intro')}</p>
      <ul class="focus-silap">
        {KATAKATA_SILAP.map((s) => (
          <li key={s.id}>
            <a href={katakataSilapUrl(s.id)} rel="noopener"><span lang="ms">{s.title}</span></a> <span class="muted small">{txIn(s.about, ui)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A practice pack on Focus home: kind, title, summary, levels and how many units are done. */
function PackCard({ p }: { p: FocusPackMeta }) {
  const profile = useProfile();
  const ui = profile.settings.uiLang;
  return (
    <a class="card focus-pack" href={href.focus(p.id)} data-testid="focus-pack">
      <span class="focus-pack-icon" aria-hidden="true">{p.icon}</span>
      <span class="focus-pack-body">
        <span class="card-kicker">{t(`focus.kind.${p.kind}`)}</span>
        <strong>{txIn(p.title, ui)}</strong>
        <span class="muted small">{txIn(p.summary, ui)}</span>
        <BandChips bands={p.bands} />
        {p.practice && <span class="muted small">{t('focus.practiceOnly')}</span>}
        <span class="muted small">{t(`focus.count.${p.kind}`, { n: p.count })} · {t('focus.done', { n: doneCount(p, profile.focus?.units) })}</span>
      </span>
    </a>
  );
}

/** A lesson on Focus home and on its pack's screen: what it covers and the five timed parts. */
function LessonCard({ l }: { l: LessonMeta }) {
  const profile = useProfile();
  const ui = profile.settings.uiLang;
  const tried = Object.keys(profile.focus?.units ?? {}).filter((k) => k.startsWith(`${l.id}/`)).length;
  return (
    <a class="card focus-pack focus-lesson" href={href.lesson(l.id)} data-testid="focus-lesson">
      <span class="focus-pack-icon" aria-hidden="true">{l.icon}</span>
      <span class="focus-pack-body">
        <span class="card-kicker">{t('lesson.kind', { n: l.minutes })}</span>
        <strong>{txIn(l.title, ui)}</strong>
        <span class="muted small">{txIn(l.summary, ui)}</span>
        <BandChips bands={l.bands} />
        <span class="lesson-strip" aria-label={t('lesson.parts')}>
          {l.stages.map((s) => <span key={s.id}>{t(`lesson.stage.${s.id}`)} {t('lesson.minutes', { n: s.minutes })}</span>)}
        </span>
        <span class="muted small">{t('lesson.count', { n: l.items })}{tried ? ` · ${t('focus.done', { n: tried })}` : ''}</span>
      </span>
    </a>
  );
}

/** Units tried at least once (keys are "<pack>/<unit>"). */
const doneCount = (p: FocusPackMeta, units: Record<string, unknown> = {}) => Object.keys(units).filter((k) => k.startsWith(`${p.id}/`)).length;

function ModeButtons({ meta }: { meta: FocusPackMeta }) {
  const profile = useProfile();
  const band = profile.level.band;
  return (
    <div class="focus-modes">
      <a class="btn primary wide" href={href.focus(meta.id, { mode: 'mix' })} data-testid="focus-mix">
        🎲 {t('focus.mix')}
        <span class="sub">{t('focus.mix.sub', { band: cl(`band.${band}`), above: band < 4 ? cl(`band.${band + 1}`) : cl(`band.${band}`) })}</span>
      </a>
      <div class="row">
        {meta.bands.map((b) => (
          <a key={b} class="btn" href={href.focus(meta.id, { mode: String(b) })} data-testid={`focus-band-${b}`}>
            {bandLabel(b)} <span class="muted small">({meta.perBand[b]})</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function PackScreen({ meta, data, lessons, home }: { meta: FocusPackMeta; data: FocusPack; lessons: LessonMeta[]; home?: TopicHomeMeta }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  const ui = profile.settings.uiLang;
  return (
    <div class={cls} data-testid="focus-pack-screen">
      <FocusHeader title={`${meta.icon} ${txIn(meta.title, ui)}`} back={href.focus()} />
      <p class="muted">{txIn(meta.summary, ui)}</p>
      <BandChips bands={meta.bands} />
      {home && <p><a href={href.topicHome(home.id)} data-testid="pack-topic-home">{home.icon} {t('topicHome.partOf', { title: txIn(home.title, ui) })}</a></p>}
      {data.kind === 'grammar' ? <GrammarIntro pack={data} meta={meta} lessons={lessons} /> : <UnitList meta={meta} data={data} />}
    </div>
  );
}

function GrammarIntro({ pack, meta, lessons }: { pack: GrammarPack; meta: FocusPackMeta; lessons: LessonMeta[] }) {
  const profile = useProfile();
  const ui = profile.settings.uiLang;
  return (
    <>
      {lessons.map((l) => (
        <a key={l.id} class="btn primary wide" href={href.lesson(l.id)} data-testid="focus-lesson-start">
          📚 {t('lesson.start')}
          <span class="sub">{txIn(l.title, ui)} · {t('lesson.minutes', { n: l.minutes })} · {t('lesson.count', { n: l.items })}</span>
        </a>
      ))}
      <ModeButtons meta={meta} />
      <section class="card">
        <h2 class="card-kicker">{t('focus.topics')}</h2>
        <ul class="focus-topics">
          {Object.entries(pack.topics).map(([k, v]) => (
            <li key={k}>
              {txIn(v, ui)} <span class="muted small">({pack.items.filter((i) => i.topic === k).length})</span>
            </li>
          ))}
        </ul>
        <p class="muted small">{t('focus.grammar.types')}</p>
      </section>
    </>
  );
}

/** Emails and talk cards: pick one, or let Mixed pick near the learner's level. */
function UnitList({ meta, data }: { meta: FocusPackMeta; data: FocusPack }) {
  const profile = useProfile();
  const ui = profile.settings.uiLang;
  const [filter, setFilter] = useState<FocusBand | 'all'>('all');
  const units: { id: string; band: FocusBand; topic: Text3 }[] = data.kind === 'email' ? data.emails : data.kind === 'talk' ? data.cards : [];
  const pick = useMemo(() => pickRound(units, profile.level.band, 'mix', (u) => unitRecord(meta.id, u.id), 1)[0], [units]);
  return (
    <>
      {pick && (
        <a class="btn primary wide" href={href.focus(meta.id, { unit: pick.id, mode: 'mix' })} data-testid="focus-mix">
          🎲 {t('focus.pickForMe')}
          <span class="sub">{txIn(pick.topic, ui)} · {bandLabel(pick.band)}</span>
        </a>
      )}
      <div class="chips" role="group" aria-label={t('focus.bands')}>
        <button type="button" class={`chip${filter === 'all' ? ' on' : ''}`} onClick={() => setFilter('all')}>{t('focus.allBands')}</button>
        {meta.bands.map((b) => (
          <button key={b} type="button" class={`chip${filter === b ? ' on' : ''}`} onClick={() => setFilter(b)} data-testid={`focus-filter-${b}`}>{bandLabel(b)}</button>
        ))}
      </div>
      <ul class="focus-units">
        {units.filter((u) => filter === 'all' || u.band === filter).map((u) => {
          const r = unitRecord(meta.id, u.id);
          return (
            <li key={u.id}>
              <a class="card focus-unit" href={href.focus(meta.id, { unit: u.id, mode: filter === 'all' ? undefined : String(filter) })} data-testid="focus-unit">
                <strong>{r ? '✓ ' : ''}{txIn(u.topic, ui)}</strong>
                <span class={`focus-band b${u.band}`}>{bandLabel(u.band)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
