// The quick class (Sam, 29 Dec 2026). #/quick: how long, how fast, which level, and one button. #/quick/plan: the class it made, where any
// part can be drawn again or changed to another kind. #/quick/now: the part in hand with its clock, a teacher tip and its steps, as in a
// class lesson. #/quick/cards/<step>: the cards the class draws itself (words, replies to say better, speaking tasks), where the teacher
// listens and marks. #/quick/done: what was covered. The planner is src/quickclass/plan.ts, what it draws on src/quickclass/pool.ts, what
// is kept (this tab, and the last picks) src/quickclass/store.ts. Class view is on while the class runs; a chip on every other screen
// brings the teacher back (App.tsx).
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { go, href, useProfile } from '../app/hooks';
import { withReadings } from '../app/readings';
import { say, stopAll } from '../app/say';
import { classAnswer, classAutoStart, classCover } from '../classlog';
import { content3, ui3, useClass, useClassActivity } from '../classlog/screens';
import { BANDS, type Band } from '../content/types';
import { useFocusKeyListener, useFocusKeys } from '../focus/keys';
import { txIn } from '../focus/logic';
import { toggleSupport, useWakeLock } from '../focus/ui';
import { bi, cl, t } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import {
  CORE_KINDS, minutesAfter, PART_ICON, planQuick, QUICK_FOCUS, QUICK_MINUTES, QUICK_PACES, QUICK_TOPICS, remember, stepHref, swapPart,
  type PartKind, type QuickCard, type QuickOptions, type QuickPlan, type QuickStep, type TaskId,
} from '../quickclass/plan';
import { loadQuickContent, quickLearner, type QuickContent } from '../quickclass/pool';
import { freshQuick, goPart, lastOptions, loadQuick, quickHistory, saveHistory, saveOptions, saveQuick, type QuickNow } from '../quickclass/store';
import { currentTarget, getProfile, update } from '../store';
import { useVoices } from '../speech/useVoices';
import { examText } from './Exam';

const TASK_ICON: Record<TaskId, string> = { hello: '👋', words: '📇', better: '🪜', explain: '🤔', chain: '🔗', truths: '🤥', minute: '⏱️', retell: '📖', change: '🎭', today: '✅', wrap: '🎒' };
/** Cards that hold an answer to show; the others hold help. */
const HAS_ANSWER: TaskId[] = ['words', 'better', 'today'];

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const cut = (id: string): [string, string] => [id.slice(0, id.indexOf('/')), id.slice(id.indexOf('/') + 1)];
const episodeName = (id: string): string => cl(`episode.${cut(id)[1]}.title`, cut(id)[0]);

/** The name of a step, on its button and in the plan. */
export function quickLabel(step: QuickStep, names: QuickContent['names'], uiLang: string): string {
  const named = (key: string, fallback: string) => (names[key] ? `${names[key].icon} ${txIn(names[key].title, uiLang)}` : fallback);
  switch (step.kind) {
    case 'cards':
      return `${TASK_ICON[step.task]} ${t(`quick.talk.${step.task}`)}`;
    case 'episode':
      return `▶ ${episodeName(`${step.packId}/${step.episodeId}`)}`;
    case 'roleplay':
      return `🎭 ${t('roleplay.title')}: ${episodeName(`${step.packId}/${step.episodeId}`)}`;
    case 'grammar':
      return named(`grammar:${step.pack}`, step.pack);
    case 'talk':
      return named(`talk:${step.id}`, step.id);
    case 'email':
      return `${named(`email:${step.id}`, step.id)} · ${t('focus.kind.email')}`;
    case 'arena':
      return `${named(`arena:${step.place}/${step.partner}`, step.partner)} · ${t('arena.title')}`;
    case 'primer':
      return named(`primer:${step.id}`, step.id);
    case 'exam':
      return `📝 ${examText(`exam.kind.${step.part}`)}`;
    case 'game':
      return `🎮 ${step.game === 'mistakes' ? t('games.mistakes') : step.game === 'sentence_builder' || step.game === 'phrase_fit' ? t(`game.${step.game}`) : t(`vocab.mode.${step.game}`)}`;
  }
}

function Head({ title, back, children }: { title: string; back: string; children?: ComponentChildren }) {
  return (
    <header class="screen-head">
      <a class="icon-btn" href={back} aria-label={t('common.back')}>←</a>
      <h1>{title}</h1>
      {children}
    </header>
  );
}

const summaryOf = (plan: QuickPlan): string =>
  [t('lesson.minutes', { n: plan.options.minutes }), t(`quick.pace.${plan.options.pace}`), cl(`band.${plan.options.level}`), ...(plan.options.topic === 'any' ? [] : [t(`quick.topic.${plan.options.topic}`)])].join(' · ');

export function QuickClass({ view, step }: { view?: string; step?: number }) {
  const target = currentTarget();
  const [content, setContent] = useState<QuickContent | null>(null);
  const [error, setError] = useState(false);
  const [now, setNow] = useState<QuickNow | null>(loadQuick);
  useEffect(() => {
    void loadQuickContent(target).then(setContent).catch(() => setError(true));
    return () => stopAll();
  }, [target]);
  const save = (x: QuickNow | null) => {
    saveQuick(x);
    setNow(x);
  };
  const running = !!now && now.part >= 0;
  // A link into a class that is not there (another tab, another language) shows the start page.
  const wrong = (view === 'plan' && !now) || (['now', 'cards', 'done'].includes(view ?? '') && !running) || (!!view && !['plan', 'now', 'cards', 'done'].includes(view));
  useEffect(() => {
    if (wrong) location.replace(href.quick());
  }, [wrong]);
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!content || wrong) return <div class="screen center">{t('common.loading')}</div>;
  if (now && view === 'plan') return <Plan now={now} save={save} content={content} />;
  if (now && running && view === 'now') return <Run now={now} save={save} content={content} />;
  if (now && running && view === 'cards') return <Cards key={`${now.part}/${step}`} now={now} save={save} content={content} step={step ?? 0} />;
  if (now && running && view === 'done') return <Done now={now} save={save} content={content} />;
  return <Setup now={now} save={save} content={content} />;
}

interface Props {
  now: QuickNow;
  save: (x: QuickNow | null) => void;
  content: QuickContent;
}
const learnerNow = (content: QuickContent) => quickLearner(getProfile(), content.pool.target, content.partOf);

// ---------------------------------------------------------------- how long, how fast, which level

function Choice<K extends string | number>({ name, label, items, on, text, set }: { name: string; label: string; items: readonly K[]; on: K; text: (k: K) => string; set: (k: K) => void }) {
  return (
    <div class="quick-choice" data-choice={name}>
      <span class="card-kicker" id={`quick-${name}`}>{label}</span>
      <div class="chips" role="group" aria-labelledby={`quick-${name}`}>
        {items.map((k) => (
          <button key={k} type="button" class={`chip${k === on ? ' on' : ''}`} aria-pressed={k === on} data-value={k} onClick={() => set(k)}>{text(k)}</button>
        ))}
      </div>
    </div>
  );
}

function Setup({ now, save, content }: Omit<Props, 'now'> & { now: QuickNow | null }) {
  const profile = useProfile();
  // Listening parts need a voice, and the list of voices can arrive late.
  useVoices();
  const [o, setO] = useState<QuickOptions>(() => ({ minutes: 60, pace: 'steady', focus: 'balanced', topic: 'any', ...lastOptions(), level: profile.level.band }));
  const [nothing, setNothing] = useState(false);
  const set = (patch: Partial<QuickOptions>) => setO((x) => ({ ...x, ...patch }));
  const make = () => {
    const plan = planQuick(o, content.pool, learnerNow(content), quickHistory());
    if (!plan) return setNothing(true);
    saveOptions(o);
    save(freshQuick(plan));
    go(href.quick('plan'));
  };
  return (
    <div class="screen quick" data-testid="quick-setup">
      <Head title={`⚡ ${t('quick.title')}`} back={href.home()} />
      <p>{t('quick.lead')}</p>
      {now && now.part >= 0 && (
        <a class="btn wide" href={href.quick('now')} data-testid="quick-continue">▶ {t('quick.continue', { n: now.part + 1, total: now.plan.parts.length })}</a>
      )}
      <section class="card quick-form">
        <Choice name="minutes" label={t('quick.minutes')} items={QUICK_MINUTES} on={o.minutes as (typeof QUICK_MINUTES)[number]} text={(n) => t('lesson.minutes', { n })} set={(minutes) => set({ minutes })} />
        <Choice name="pace" label={t('quick.pace')} items={QUICK_PACES} on={o.pace} text={(k) => t(`quick.pace.${k}`)} set={(pace) => set({ pace })} />
        <p class="muted small">{t(`quick.paceAbout.${o.pace}`)}</p>
        <Choice name="level" label={t('quick.level')} items={BANDS} on={o.level} text={(b: Band) => cl(`band.${b}`)} set={(level) => set({ level })} />
        <Choice name="topic" label={t('quick.topic')} items={QUICK_TOPICS} on={o.topic} text={(k) => t(`quick.topic.${k}`)} set={(topic) => set({ topic })} />
        <Choice name="focus" label={t('quick.focus')} items={QUICK_FOCUS} on={o.focus} text={(k) => t(`quick.focus.${k}`)} set={(focus) => set({ focus })} />
      </section>
      <button type="button" class="btn primary wide" onClick={make} data-testid="quick-make">⚡ {t('quick.make')}</button>
      {nothing && <p role="status">{t('quick.nothing')}</p>}
      <p class="muted small">{t('quick.freshNote')}</p>
    </div>
  );
}

// ---------------------------------------------------------------- the class it made

/** «Another one» and, for a part in the middle, the kinds it can be changed to. */
function Swap({ now, save, content, i }: Props & { i: number }) {
  const [none, setNone] = useState(false);
  const part = now.plan.parts[i];
  if (part.kind === 'break') return null;
  const swap = (kind: PartKind) => {
    // While the class runs, its own entry is the newest in the history: it does not count against itself.
    const running = now.part >= 0;
    const past = running ? quickHistory().slice(1) : quickHistory();
    const plan = swapPart(now.plan, i, content.pool, kind, learnerNow(content), past);
    setNone(!plan);
    if (!plan) return;
    if (running) saveHistory(remember(plan, past));
    save({ ...now, plan, marks: Object.fromEntries(Object.entries(now.marks).filter(([k]) => !k.startsWith(`${i}:`))) });
  };
  return (
    <div class="row quick-swap" data-part={i}>
      <button type="button" class="btn small" aria-label={`${t('quick.another')}: ${t(`quick.part.${part.kind}`)}`} onClick={() => swap(part.kind)} data-testid="quick-another">🔀 {t('quick.another')}</button>
      {CORE_KINDS.includes(part.kind) && (
        <select aria-label={t('quick.changeKind', { n: i + 1 })} value={part.kind} onChange={(e) => swap((e.target as HTMLSelectElement).value as PartKind)} data-testid="quick-kind">
          {CORE_KINDS.map((k) => <option key={k} value={k}>{PART_ICON[k]} {t(`quick.part.${k}`)}</option>)}
        </select>
      )}
      {none && <span class="muted small" role="status">{t('quick.noOther')}</span>}
    </div>
  );
}

function Plan({ now, save, content }: Props) {
  const uiLang = useProfile().settings.uiLang;
  const { plan } = now;
  const running = now.part >= 0;
  const start = () => {
    if (!running) {
      const wasPersonal = getProfile().settings.focusView !== 'class';
      if (wasPersonal) update('settings', (s) => ({ ...s, focusView: 'class' }));
      classAutoStart(); // with a student in use, the class goes into their record
      saveHistory(remember(plan, quickHistory()));
      save({ ...goPart(now, 0, Date.now()), ...(wasPersonal ? { wasPersonal: true as const } : {}) });
    }
    go(href.quick('now'));
  };
  const other = () => {
    const next = planQuick(plan.options, content.pool, learnerNow(content), remember(plan, quickHistory()));
    if (!next) return;
    save(freshQuick(next));
    window.scrollTo(0, 0);
  };
  return (
    <div class="screen quick" data-testid="quick-plan">
      <Head title={`⚡ ${t('quick.title')}`} back={running ? href.quick('now') : href.quick()} />
      <p data-testid="quick-summary">{summaryOf(plan)}</p>
      <button type="button" class="btn primary wide" onClick={start} data-testid="quick-start">▶ {t(running ? 'quick.back' : 'quick.start')}</button>
      <p class="muted small">{t('quick.planNote')}</p>
      <ol class="quick-parts">
        {plan.parts.map((p, i) => (
          <li key={i} class="card quick-part" data-testid="quick-part" data-kind={p.kind}>
            <div class="quick-part-head">
              <h2>{PART_ICON[p.kind]} {t(`quick.part.${p.kind}`)}</h2>
              <span class="muted">{t('lesson.minutes', { n: p.minutes })}</span>
            </div>
            {p.steps.length > 0 && <ul>{p.steps.map((s, k) => <li key={k}>{quickLabel(s, content.names, uiLang)}</li>)}</ul>}
            <Swap now={now} save={save} content={content} i={i} />
          </li>
        ))}
      </ol>
      {!running && <button type="button" class="btn wide" onClick={other} data-testid="quick-other">🎲 {t('quick.makeOther')}</button>}
      {!running && <p class="muted small">{t('quick.classNote')}</p>}
    </div>
  );
}

// ---------------------------------------------------------------- the class

/** «✓ 3 / 4» once cards are marked, «4 cards» before. */
function cardCount(now: QuickNow, i: number, step: QuickStep): string {
  if (step.kind !== 'cards') return '';
  const n = Object.keys(now.marks).filter((k) => k.startsWith(`${now.part}:${i}:`)).length;
  return n ? ` · ✓ ${n} / ${step.cards.length}` : step.cards.length > 1 ? ` · ${t('quick.cardsN', { n: step.cards.length })}` : '';
}

function Run({ now, save, content }: Props) {
  const uiLang = useProfile().settings.uiLang;
  const { plan } = now;
  const [time, setTime] = useState(Date.now());
  useWakeLock(true);
  useEffect(() => {
    const id = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const part = plan.parts[now.part];
  const last = now.part === plan.parts.length - 1;
  const goTo = (i: number) => {
    const x = goPart(now, i, Date.now());
    if (x === now) return;
    setTime(Date.now());
    save(x);
    window.scrollTo(0, 0);
  };
  const end = () => {
    save({ ...now, done: now.done.includes(now.part) ? now.done : [...now.done, now.part] });
    go(href.quick('done'));
  };
  // Before the paint, as in ClassLesson: a key pressed the moment a part shows goes to that part.
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') return void (e.preventDefault(), goTo(now.part + 1));
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') return void (e.preventDefault(), goTo(now.part - 1));
      const n = Number(e.key);
      if (n >= 1 && n <= 4 && part.steps[n - 1]) {
        e.preventDefault();
        go(stepHref(part.steps[n - 1], n - 1));
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [now]);
  const used = time - now.since;
  return (
    <div class="screen class-lesson focus-class quick" data-testid="quick-run" data-kind={part.kind} data-part={now.part}>
      <Head title={`⚡ ${t('quick.title')} · ${summaryOf(plan)}`} back={href.quick()} />
      <nav class="lesson-timeline" aria-label={t('lesson.parts')} data-testid="quick-timeline">
        <ol>
          {plan.parts.map((p, n) => (
            <li key={n} class={n === now.part ? 'on' : now.done.includes(n) ? 'past' : ''}>
              <button type="button" class="lesson-stage-btn" aria-current={n === now.part ? 'step' : undefined} onClick={() => goTo(n)}>
                <span class="lesson-stage-name">{now.done.includes(n) && n !== now.part ? '✓ ' : ''}{t(`quick.part.${p.kind}`)}</span>
                <span class="lesson-stage-min">{t('lesson.minutes', { n: p.minutes })}</span>
              </button>
            </li>
          ))}
        </ol>
        <p class={`lesson-clock${used > part.minutes * 60_000 ? ' over' : ''}`} role="timer" data-testid="quick-clock">⏱️ {mmss(used)} / {part.minutes}:00</p>
        <p class="muted small quick-whole">{t('quick.whole', { a: mmss(time - now.started), b: plan.options.minutes })} · {t('quick.still', { n: minutesAfter(plan, now.part) })}</p>
      </nav>
      <section class="card class-stage" data-testid="quick-stage">
        <p class="card-kicker">{t('classlesson.part', { n: now.part + 1, total: plan.parts.length })} · {t('lesson.minutes', { n: part.minutes })}</p>
        <h2>{PART_ICON[part.kind]} {t(`quick.part.${part.kind}`)}</h2>
        <div class="lesson-teacher">
          <span class="card-kicker">🧑‍🏫 {t('lesson.teacher')}</span>
          <p>{t(`quick.tip.${part.kind}`)}</p>
        </div>
        <div class="class-steps">
          {part.steps.map((step, n) => (
            <a key={n} class="btn wide class-step" href={stepHref(step, n)} data-testid="quick-step" data-kind={step.kind} data-task={step.kind === 'cards' ? step.task : undefined}>
              <span class="class-step-num" aria-hidden="true">{n + 1}</span> {quickLabel(step, content.names, uiLang)}{cardCount(now, n, step)}
            </a>
          ))}
        </div>
        <Swap key={now.part} now={now} save={save} content={content} i={now.part} />
      </section>
      <footer class="class-nav">
        <button type="button" class="btn" disabled={now.part === 0} onClick={() => goTo(now.part - 1)} data-testid="quick-prev">‹ {t('classlesson.prev')}</button>
        {last ? (
          <button type="button" class="btn primary" onClick={end} data-testid="quick-finish">✓ {t('quick.finish')}</button>
        ) : (
          <button type="button" class="btn primary" onClick={() => goTo(now.part + 1)} data-testid="quick-next">{t('classlesson.next')} ›</button>
        )}
      </footer>
      <p class="muted small">{t('quick.keys')}</p>
      <div class="row">
        <a class="btn small" href={href.quick('plan')} data-testid="quick-see-plan">📋 {t('quick.seePlan')}</a>
        {!last && <button type="button" class="btn small" onClick={end} data-testid="quick-end">{t('quick.endEarly')}</button>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the cards

const Say = ({ text }: { text: string }) => (
  <button type="button" class="icon-btn quick-say" aria-label={`${t('speak.hear')}: ${text}`} onClick={() => say(text)}>🔊</button>
);

/** One word: its meaning, and when open the word with an example (or the other way round for «Explain the word»). */
function WordCard({ id, content, open, wordFirst }: { id: string; content: QuickContent; open: boolean; wordFirst: boolean }) {
  const { targetLang, supportLang, focusHideSupport } = useProfile().settings;
  const [packId, word] = cut(id);
  const card = content.packs[packId]?.vocab[word];
  const meaning = bi(`vocab.${word}.meaning`, supportLang, packId);
  const example = card && (card.examples[String(card.band)] ?? Object.values(card.examples)[0]);
  const showWord = wordFirst || open;
  const showMeaning = !wordFirst || open;
  return (
    <div class="quick-word">
      {showWord && <p class="quick-big" lang={targetLang} data-testid="quick-answer">{withReadings(word)} <Say text={word} /></p>}
      {showMeaning && <BilingualText value={focusHideSupport ? { ...meaning, support: undefined } : meaning} class={showWord ? '' : 'quick-front'} />}
      {open && example && <p class="quick-example" lang={targetLang}>{withReadings(example)} <Say text={example} /></p>}
    </div>
  );
}

function LadderCard({ card, content, open }: { card: QuickCard; content: QuickContent; open: boolean }) {
  const lang = useProfile().settings.targetLang;
  const [packId, key] = cut(card.ladder!);
  const ladder = content.packs[packId]?.ladders[key];
  const from = card.from ?? 1;
  if (!ladder) return null;
  const low = ladder[String(from) as '1'];
  const up = ladder[String(from + 1) as '2'];
  return (
    <div class="quick-ladder">
      <p class="quick-big" lang={lang}>{withReadings(low.text)} <Say text={low.text} /></p>
      {open && (
        <div data-testid="quick-answer">
          <p class="card-kicker">🪜 {cl(`band.${from + 1}`)}</p>
          <p class="quick-big quick-up" lang={lang}>{withReadings(up.text)} <Say text={up.text} /></p>
          <p class="muted small">{t('quick.changed')}: {up.features.map((f) => cl(`feature.${f}`)).join(' · ')}</p>
        </div>
      )}
    </div>
  );
}

function CardBody({ task, card, content, open }: { task: TaskId; card: QuickCard; content: QuickContent; open: boolean }) {
  const { targetLang, supportLang } = useProfile().settings;
  if (card.ladder) return <LadderCard card={card} content={content} open={open} />;
  if (card.words?.length === 1) return <WordCard id={card.words[0]} content={content} open={open} wordFirst={task === 'explain'} />;
  if (card.words)
    return (
      <ul class="quick-words">
        {card.words.map((id) => (
          <li key={id}>
            <strong lang={targetLang}>{withReadings(cut(id)[1])}</strong>
            {open && <BilingualText value={bi(`vocab.${cut(id)[1]}.meaning`, supportLang, cut(id)[0])} class="small" />}
          </li>
        ))}
      </ul>
    );
  if (card.episode) {
    const [packId, ep] = cut(card.episode);
    const scenes = (content.scenes[card.episode] ?? []).map((s) => cl(`scene.${s}.title`, packId));
    return (
      <div>
        <p class="quick-big">{episodeName(card.episode)}</p>
        {open && <p>{cl(`episode.${ep}.blurb`, packId)}</p>}
        {open && scenes.length > 0 && <ol class="quick-scenes" aria-label={t('quick.scenes')}>{scenes.map((s) => <li key={s}>{s}</li>)}</ol>}
      </div>
    );
  }
  return <p class="quick-plain" aria-hidden="true">{TASK_ICON[task]}</p>;
}

/** A card in the class record: gone through, or with the teacher's mark. A mark on several words says nothing of one of them. */
function classCard(card: QuickCard, content: QuickContent, ok?: boolean): void {
  const items = (card.words ?? []).map((id) => ({ id: `vocab:${cut(id)[1]}`, type: 'word' as const, text: cut(id)[1], meaning: content3(`vocab.${cut(id)[1]}.meaning`, cut(id)[0]) }));
  const line = card.ladder ? cardText(card, content) : '';
  if (ok === undefined) {
    items.forEach(classCover);
    if (line) classCover({ id: `ladder:${card.ladder}`, type: 'pattern', text: line });
  } else if (items.length === 1) classAnswer({ id: items[0].id, ok, text: items[0].text, meaning: items[0].meaning });
  else if (line) classAnswer({ id: `ladder:${card.ladder}`, ok, text: line });
}

function Cards({ now, save, content, step: stepIndex }: Props & { step: number }) {
  const step = now.plan.parts[now.part].steps[stepIndex];
  const cards = step?.kind === 'cards' ? step.cards : [];
  const task: TaskId = step?.kind === 'cards' ? step.task : 'wrap';
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  // One person sees the word of «Explain the word»; the class sees it once it has been guessed.
  const [seen, setSeen] = useState(false);
  const wrong = !cards.length;
  useEffect(() => {
    if (wrong) location.replace(href.quick('now'));
  }, [wrong]);
  const show = (i: number) => {
    stopAll();
    setAt(i);
    setOpen(false);
    setSeen(false);
    window.scrollTo(0, 0);
  };
  const next = () => (at + 1 < cards.length ? show(at + 1) : go(href.quick('now')));
  const key = `${now.part}:${stepIndex}:${at}`;
  const mark = (ok: boolean) => {
    if (now.marks[key] === undefined) classCard(card, content, ok);
    save({ ...now, marks: { ...now.marks, [key]: ok } });
    next();
  };
  const card = cards[at] ?? {};
  useClassActivity(wrong ? null : { kind: 'talk', ref: `quick:${task}`, title: ui3(`quick.talk.${task}`) });
  const on = !!useClass();
  useEffect(() => void (on && !wrong && classCard(card, content)), [on, key]);
  const answer = HAS_ANSWER.includes(task);
  const plain = !card.words && !card.ladder && !card.episode;
  const secret = task === 'explain' && !seen;
  const reveal = () => (secret ? setSeen(true) : !plain && setOpen(true));
  const spoken = card.ladder ? '' : card.words?.length === 1 && (open || (task === 'explain' && seen)) ? cut(card.words[0])[1] : '';
  useWakeLock(true);
  useFocusKeyListener(true, toggleSupport);
  useFocusKeys({
    next: () => (secret || (answer && !open) ? reveal() : next()),
    back: () => (at > 0 ? show(at - 1) : go(href.quick('now'))),
    choose: (n) => n < 2 && mark(n === 0),
    reveal,
    play: () => void (spoken && say(spoken)),
  });
  if (wrong) return null;
  return (
    <div class="screen focus-class quick" data-testid="quick-cards" data-task={task} data-card={at}>
      <Head title={`${TASK_ICON[task]} ${t(`quick.talk.${task}`)}`} back={href.quick('now')}>
        {cards.length > 1 && <span class="muted quick-of" data-testid="quick-of">{at + 1} / {cards.length}</span>}
      </Head>
      <p data-testid="quick-how">{t(`quick.how.${task}`)}</p>
      <section class="card quick-card" aria-live="polite">
        {secret ? (
          <button type="button" class="btn wide" onClick={() => setSeen(true)} data-testid="quick-secret">👁 {t('quick.showWord')}</button>
        ) : (
          <CardBody task={task} card={card} content={content} open={open} />
        )}
        {!plain && !secret && !(answer && open) && (
          <button type="button" class={`btn${answer ? ' primary wide' : ' small'}`} onClick={() => setOpen(!open)} data-testid="quick-show">
            {answer ? `👁 ${t('quick.showAnswer')}` : open ? `🙈 ${t('quick.hideHelp')}` : `💡 ${t('quick.showHelp')}`}
          </button>
        )}
      </section>
      <p class="muted small">🧑‍🏫 {t('quick.listen')}</p>
      <div class="row" role="group" aria-label={t('quick.mark')}>
        <button type="button" class={`btn${now.marks[key] === true ? ' primary' : ''}`} aria-pressed={now.marks[key] === true} onClick={() => mark(true)} data-testid="quick-good">👍 {t('quick.good')}</button>
        <button type="button" class={`btn${now.marks[key] === false ? ' primary' : ''}`} aria-pressed={now.marks[key] === false} onClick={() => mark(false)} data-testid="quick-again">🔁 {t('quick.onceMore')}</button>
      </div>
      <button type="button" class="btn wide" onClick={next} data-testid="quick-next-card">{at + 1 < cards.length ? `${t('quick.nextCard')} ›` : t('quick.back')}</button>
    </div>
  );
}

// ---------------------------------------------------------------- the end

/** What a card was about, for the list of what to go over again. */
function cardText(card: QuickCard, content: QuickContent): string {
  if (card.words) return card.words.map((id) => cut(id)[1]).join(' · ');
  if (card.ladder) {
    const [packId, key] = cut(card.ladder);
    return content.packs[packId]?.ladders[key]?.[String((card.from ?? 1) + 1) as '2']?.text ?? '';
  }
  return card.episode ? episodeName(card.episode) : '';
}

function Done({ now, save, content }: Props) {
  const { uiLang } = useProfile().settings;
  const { plan } = now;
  const again = useMemo(
    () =>
      Object.entries(now.marks).filter(([, ok]) => !ok).flatMap(([k]) => {
        const [p, s, c] = k.split(':').map(Number);
        const step = plan.parts[p]?.steps[s];
        const card = step?.kind === 'cards' ? step.cards[c] : undefined;
        return step?.kind === 'cards' && card ? [{ task: step.task, text: cardText(card, content) }] : [];
      }),
    [now],
  );
  const close = (then: string) => {
    if (now.wasPersonal) update('settings', (s) => ({ ...s, focusView: 'personal' }));
    save(null);
    go(then);
  };
  return (
    <div class="screen quick" data-testid="quick-done">
      <Head title={`⚡ ${t('quick.title')}`} back={href.quick('now')} />
      <h2 class="center">🎉 {t('quick.done')}</h2>
      <p class="center">{summaryOf(plan)}</p>
      <section class="card">
        <h3>{t('quick.covered')}</h3>
        <ul class="quick-covered" data-testid="quick-covered">
          {plan.parts.map((p, i) =>
            now.done.includes(i) && p.steps.length ? (
              <li key={i}>
                <strong>{PART_ICON[p.kind]} {t(`quick.part.${p.kind}`)}</strong>
                <span class="muted small">{p.steps.map((s) => quickLabel(s, content.names, uiLang)).join(' · ')}</span>
              </li>
            ) : null,
          )}
        </ul>
      </section>
      {again.length > 0 && (
        <section class="card" data-testid="quick-go-over">
          <h3>🔁 {t('quick.goOver')}</h3>
          <ul class="quick-covered">
            {again.map((x, i) => (
              <li key={i}><strong>{t(`quick.talk.${x.task}`)}</strong>{x.text && <span lang={plan.target}>{withReadings(x.text)}</span>}</li>
            ))}
          </ul>
        </section>
      )}
      <button type="button" class="btn primary wide" onClick={() => close(href.home())} data-testid="quick-close">{t('quick.close')}</button>
      <button type="button" class="btn wide" onClick={() => close(href.quick())} data-testid="quick-new">⚡ {t('quick.new')}</button>
    </div>
  );
}
