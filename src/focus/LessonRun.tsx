// Lesson mode: one lesson of about 25 to 30 minutes in five timed parts (warm-up, model and input, controlled
// practice, freer speaking, wrap-up with an exit check). Self-paced on a phone or PC, or teacher-led in class view,
// where the teacher moves through it with a presenter clicker: Next reveals first and then moves on, Back goes back.
// Recording follows the Focus rule: phone view records; class view records nothing unless the Record switch is on.
// An item that did not go perfectly (a wrong or blunt pick) goes to Redo my mistakes. Reloading mid-lesson resumes at
// the start of the part the learner was in (see lessonPos in record.ts).

import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { t } from '../i18n';
import { say, stopAll } from '../app/say';
import { currentTarget, update } from '../store';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import type { SpeakRating } from '../level';
import { DEFAULT_TIMER, TALK_TIMERS, tx, txIn } from './logic';
import { allItems, applyPlan, exitCheck, flatten, isItem, notRight, planAgain, stageStarts, type LessonPlan } from './lesson';
import { lessonConcept } from '../concepts';
import { clearLessonPos, lessonPos, recordScored, recordTalk, saveLessonPos, unitRecord } from './record';
import { classFocus } from '../classlog/items';
import { useClassActivity } from '../classlog/screens';
import { useFocusKeys } from './keys';
import { BandChips, FocusHeader, LevelUp, useFocusView } from './ui';
import { HomeLink, NextCard, passOn, useNext } from '../next/NextCard';
import { cefr, ErrorChip, LessonItemView, Say } from './LessonItem';
import { errorKey, FOCUS_BANDS, type Lesson, type LessonMeta, type ModelStep, type TalkStep } from './types';

const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** "I've **finished** it." → the plain text, for speech. */
const plain = (s: string) => s.replace(/\*\*/g, '');

/** Text with **target forms** highlighted. */
function Marked({ text }: { text: string }) {
  return <>{text.split(/\*\*/).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
}

/** The five parts with their planned minutes; the current part shows a clock (time spent in it). Tapping a part jumps. */
function Timeline({ lesson, stage, starts, elapsed, onJump }: { lesson: Lesson; stage: number; starts: number[]; elapsed: number; onJump: (i: number) => void }) {
  const planned = lesson.stages[stage]?.minutes ?? 0;
  return (
    <nav class="lesson-timeline" aria-label={t('lesson.parts')} data-testid="lesson-timeline">
      <ol>
        {lesson.stages.map((s, n) => (
          <li key={s.id} class={n === stage ? 'on' : n < stage ? 'past' : ''}>
            <button type="button" onClick={() => onJump(starts[n])} aria-current={n === stage ? 'step' : undefined} data-testid={`lesson-stage-${s.id}`}>
              <span class="lesson-stage-name">{n < stage ? '✓ ' : ''}{t(`lesson.stage.${s.id}`)}</span>
              <span class="lesson-stage-min" data-testid="lesson-stage-min">{t('lesson.minutes', { n: s.minutes })}</span>
            </button>
          </li>
        ))}
      </ol>
      {stage < lesson.stages.length && (
        <p class={`lesson-clock${elapsed > planned * 60 ? ' over' : ''}`} role="timer" data-testid="lesson-clock">
          ⏱ {fmtClock(elapsed)} / {fmtClock(planned * 60)}
        </p>
      )}
    </nav>
  );
}

function Intro({ lesson, stage, first, onStart }: { lesson: Lesson; stage: number; first: boolean; onStart: () => void }) {
  const profile = useProfile();
  const { view } = useFocusView();
  const sl = profile.settings.supportLang;
  const st = lesson.stages[stage];
  const items = st.steps.filter(isItem).length;
  return (
    <section class="card lesson-intro" data-testid="lesson-intro" data-stage={st.id}>
      <p class="card-kicker">{t('lesson.part', { n: stage + 1, total: lesson.stages.length })} · {t('lesson.minutes', { n: st.minutes })}</p>
      <h2>{t(`lesson.stage.${st.id}`)}</h2>
      {first && (
        <div class="lesson-goal">
          <span class="card-kicker">🎯 {t('lesson.goal')}</span>
          <BilingualText value={tx(lesson.goal, sl)} />
        </div>
      )}
      <BilingualText value={tx(st.intro, sl)} />
      {st.id === 'wrapup' && <p class="muted small">{t('lesson.exit.intro', { n: exitCheck(lesson).length })}</p>}
      {items > 0 && st.id !== 'wrapup' && <p class="muted small">{t('lesson.intro.items', { n: items })}</p>}
      {view === 'class' && st.teacher && (
        <div class="lesson-teacher" data-testid="lesson-teacher">
          <span class="card-kicker">🧑‍🏫 {t('lesson.teacher')}</span>
          <BilingualText value={tx(st.teacher, sl)} />
        </div>
      )}
      <button type="button" class="btn primary" onClick={onStart} data-testid="lesson-start">{first ? `▶ ${t('lesson.begin')}` : t('focus.next')}</button>
    </section>
  );
}

function Model({ step, onNext }: { step: ModelStep; onNext: () => void }) {
  const profile = useProfile();
  const sl = profile.settings.supportLang;
  return (
    <section class="card lesson-model" data-testid="lesson-model">
      <h2 class="card-kicker">{step.lines?.length ? '💬' : '📌'} {txIn(step.title, profile.settings.uiLang)}</h2>
      {!!step.lines?.length && (
        <ul class="lesson-dialogue" lang={currentTarget()}>
          {step.lines.map((l, i) => (
            <li key={i}>
              <span class="lesson-speaker">{l.speaker}</span>
              <span class="lesson-line-text"><Marked text={l.text} /></span>
              <Say text={plain(l.text)} />
            </li>
          ))}
        </ul>
      )}
      <ul class="lesson-points">
        {step.points.map((p, i) => <li key={i}><BilingualText value={tx(p, sl)} /></li>)}
      </ul>
      <button type="button" class="btn primary" onClick={onNext} data-testid="lesson-next">{t('focus.next')}</button>
    </section>
  );
}

type TalkPhase = 'prepare' | 'speaking' | 'rate' | 'models';

function Talk({ step, review, onRate, onDone }: { step: TalkStep; review?: boolean; onRate: (r: SpeakRating) => void; onDone: () => void }) {
  const profile = useProfile();
  const { view } = useFocusView();
  const sl = profile.settings.supportLang;
  const seconds = (profile.settings.focusTimer ?? DEFAULT_TIMER)[view];
  const setSeconds = (s: number) => update('settings', (x) => ({ ...x, focusTimer: { ...(x.focusTimer ?? DEFAULT_TIMER), [view]: s } }));
  const [phase, setPhase] = useState<TalkPhase>(review ? 'models' : 'prepare');
  const [left, setLeft] = useState(0);
  const [played, setPlayed] = useState(-1);
  // Countdown while speaking. No sound at the end: speech only ever starts from a tap (iOS).
  useEffect(() => {
    if (phase !== 'speaking' || !seconds) return;
    setLeft(seconds);
    const started = Date.now();
    const id = window.setInterval(() => {
      const r = Math.max(0, seconds - Math.floor((Date.now() - started) / 1000));
      setLeft(r);
      if (!r) window.clearInterval(id);
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, seconds]);
  const rate = (r: SpeakRating) => { onRate(r); setPhase('models'); };
  const models = FOCUS_BANDS.map((b) => step.models[b]);
  useFocusKeys({
    choose: (n) => phase === 'rate' && (['smooth', 'hesitated', 'skipped'] as const)[n] && rate((['smooth', 'hesitated', 'skipped'] as const)[n]),
    next: () => (phase === 'prepare' ? setPhase('speaking') : phase === 'speaking' ? setPhase('rate') : phase === 'rate' ? setPhase('models') : onDone()),
    enter: () => phase === 'models' && onDone(),
    reveal: () => setPhase('models'),
    play: () => {
      if (phase !== 'models') return void say(step.questions.join(' '));
      const n = (played + 1) % models.length;
      setPlayed(n);
      void say(models[n]);
    },
  });
  return (
    <section class="card lesson-talk" data-testid="lesson-talk" data-phase={phase}>
      <div class="focus-item-head">
        <span class={`focus-band b${step.band}`}>{cefr(step.band)}</span>
        <span class="card-kicker">🗣️ {t('lesson.talk')}</span>
      </div>
      {phase === 'prepare' && <ActionLine kind="start" />}
      <BilingualText value={tx(step.task, sl)} />
      <ol class="focus-questions" lang={currentTarget()}>{step.questions.map((q) => <li key={q}>{q}</li>)}</ol>
      {(phase === 'prepare' || phase === 'speaking') && (
        <div>
          <span class="card-kicker">💬 {t('focus.talk.phrases')}</span>
          <ul class="focus-phrases" lang={currentTarget()}>
            {step.phrases.map((p) => <li key={p}><button type="button" class="link-btn" onClick={() => say(p)} aria-label={`${t('speak.hear')}: ${p}`}>🔊</button> {p}</li>)}
          </ul>
        </div>
      )}
      {phase === 'prepare' && (
        <>
          <div class="chips" role="group" aria-label={t('focus.talk.timer')}>
            {TALK_TIMERS.map((s) => (
              <button key={s} type="button" class={`chip${seconds === s ? ' on' : ''}`} aria-pressed={seconds === s} onClick={() => setSeconds(s)}>
                {s ? t('focus.talk.seconds', { n: s }) : t('focus.talk.timerOff')}
              </button>
            ))}
          </div>
          <button type="button" class="btn primary wide" onClick={() => setPhase('speaking')} data-testid="lesson-talk-start">🎙️ {t('focus.talk.start')}</button>
        </>
      )}
      {phase === 'speaking' && (
        <div class="focus-speaking" aria-live="polite">
          <p class={`focus-timer${seconds && left === 0 ? ' up' : ''}`} role="timer">{seconds ? (left === 0 ? t('focus.talk.timeUp') : fmtClock(left)) : '🎙️'}</p>
          <p>{t('focus.talk.speakNow')}</p>
          <button type="button" class="btn primary wide" onClick={() => setPhase('rate')} data-testid="lesson-talk-done">✓ {t('focus.talk.done')}</button>
        </div>
      )}
      {phase === 'rate' && (
        <div data-testid="lesson-talk-rate">
          <ActionLine kind="rate" />
          <div class="row rate" role="group" aria-label={t('speak.howDidItGo')}>
            <button type="button" class="btn" onClick={() => rate('smooth')} data-testid="lesson-talk-smooth"><span class="focus-key">1</span> 😀 {t('speak.smooth')}</button>
            <button type="button" class="btn" onClick={() => rate('hesitated')}><span class="focus-key">2</span> 😅 {t('speak.hesitated')}</button>
            <button type="button" class="btn" onClick={() => rate('skipped')}><span class="focus-key">3</span> ⏭ {t('speak.skipped')}</button>
          </div>
        </div>
      )}
      {phase === 'models' && (
        <div data-testid="lesson-talk-models">
          <span class="card-kicker">📝 {t('focus.models')}</span>
          {FOCUS_BANDS.map((b, n) => (
            <div key={b} class={`focus-model${played === n ? ' playing' : ''}`}>
              <span class={`focus-band b${b}`}>{cefr(b)}</span>
              <p lang={currentTarget()}>{step.models[b]}</p>
              <Say text={step.models[b]} />
            </div>
          ))}
          <button type="button" class="btn primary" onClick={onDone} data-testid="lesson-next">{t('focus.next')}</button>
        </div>
      )}
    </section>
  );
}

export function LessonRun({ lesson: authored, meta }: { lesson: Lesson; meta: LessonMeta }) {
  const profile = useProfile();
  const { cls, record, view } = useFocusView();
  const ui = profile.settings.uiLang;
  const [run, setRun] = useState(0);
  // A reload resumes at the start of the part the learner was in, with the earlier parts' scores kept.
  const [resumed] = useState(() => lessonPos(authored.id, { record }));
  // The first run follows the lesson plan. A lesson done before (self-paced) asks other questions: see planAgain.
  const last = (id: string) => unitRecord(authored.id, id)?.last ?? 0;
  const newPlan = () => (view === 'personal' ? planAgain(authored, last) : undefined);
  const [plan, setPlan] = useState<LessonPlan | undefined>(() => (resumed ? resumed.plan : exitCheck(authored).some((it) => last(it.id)) ? newPlan() : undefined));
  const lesson = useMemo(() => applyPlan(authored, plan), [authored, plan]);
  const flat = useMemo(() => flatten(lesson), [lesson]);
  const starts = useMemo(() => stageStarts(flat), [flat]);
  const [i, setI] = useState(() => (resumed ? (starts[Math.min(resumed.stage, starts.length - 1)] ?? 0) : 0));
  const [scores, setScores] = useState<Record<string, number>>(() => resumed?.scores ?? {});
  // Items already recorded in this run (kept across a reload, so redoing the current part does not record twice).
  const [recorded, setRecorded] = useState<string[]>(() => resumed?.recorded ?? []);
  const [levelUp, setLevelUp] = useState<number | undefined>();
  // When each part was first opened, for its clock. Ticks once a second; nothing is spoken or sounded.
  const [opened, setOpened] = useState<Record<number, number>>({ 0: Date.now() });
  const [now, setNow] = useState(Date.now());
  const done = i >= flat.length;
  const cur = done ? undefined : flat[i];
  const stage = cur?.stage ?? lesson.stages.length;
  // Save where we are: the current part, the scores of the parts before it, and what has been recorded.
  useEffect(() => {
    if (done) return clearLessonPos(lesson.id, { record });
    const before = new Set(lesson.stages.slice(0, stage).flatMap((st) => st.steps.map((x) => x.id)));
    saveLessonPos(lesson.id, { stage, scores: Object.fromEntries(Object.entries(scores).filter(([id]) => before.has(id))), recorded, ...(plan ? { plan } : {}) }, { record });
  }, [stage, done, scores, recorded, plan]);
  useEffect(() => {
    if (cur && opened[cur.stage] === undefined) setOpened({ ...opened, [cur.stage]: Date.now() });
  }, [cur?.stage]);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => () => stopAll(), []);

  const go = (n: number) => { setI(Math.max(0, Math.min(flat.length, n))); window.scrollTo(0, 0); };
  const next = () => go(i + 1);
  /** An item or talk step finished. Recorded once (going back shows it answered and does not record again). */
  const finish = (id: string, band: number, score: number, said?: string | null) => {
    if (scores[id] === undefined) {
      // Lesson items feed the level as minigame accuracy, and one that did not go perfectly (a wrong or a blunt pick)
      // goes to Redo my mistakes. After a reload, an item recorded before it is scored again but not recorded twice.
      if (!recorded.includes(id)) {
        const item = allItems(authored).find((x) => x.item.id === id)?.item;
        const r = recordScored(lesson.id, id, band as never, score, { record, lesson: true, ...(item ? { concept: lessonConcept(currentTarget(), item) } : {}) });
        if (item) classFocus({ pack: lesson.id, item: allItems(lesson).find((x) => x.item.id === id)?.item ?? item, score, said, record, concept: lessonConcept(currentTarget(), item), lesson: true });
        if (r.levelUp) setLevelUp(r.levelUp);
        setRecorded([...recorded, id]);
      }
      setScores({ ...scores, [id]: score });
    }
    next();
  };
  const again = () => { setRun(run + 1); setPlan(newPlan()); setScores({}); setRecorded([]); setLevelUp(undefined); setOpened({ 0: Date.now() }); go(0); };

  const step = cur?.step;
  const parentNext = step && (step.kind === 'intro' || step.kind === 'model');
  useFocusKeys({
    back: () => i > 0 && go(i - 1),
    // Intro and model cards have no answer to reveal: Next moves on. Items and talk steps handle Next themselves.
    ...(parentNext ? { next, enter: next } : {}),
    ...(step?.kind === 'model' ? { play: () => step.lines?.length && void say(step.lines.map((l) => plain(l.text)).join(' ')) } : {}),
  });

  const title = `${lesson.icon} ${txIn(lesson.title, ui)}`;
  useClassActivity({ kind: 'grammar', ref: `lesson:${lesson.id}`, title: lesson.title }, [{ id: `lesson:${lesson.id}`, type: 'point', text: txIn(lesson.title, 'en'), meaning: lesson.goal }]);
  const back = lesson.pack ? href.focus(lesson.pack) : href.focus();
  const elapsed = cur ? Math.max(0, (now - (opened[cur.stage] ?? now)) / 1000) : 0;
  const items = lesson.stages.flatMap((s) => s.steps.filter(isItem));
  const exit = exitCheck(lesson);

  return (
    <div class={`${cls} lesson`} data-testid="lesson" data-view={view}>
      <FocusHeader title={title} back={back} />
      <Timeline lesson={lesson} stage={stage} starts={starts} elapsed={elapsed} onJump={go} />
      {levelUp && <LevelUp band={levelUp} />}
      {done ? (
        <Summary lesson={lesson} meta={meta} scores={scores} items={items} exit={exit} onAgain={again} />
      ) : step!.kind === 'intro' ? (
        <Intro key={`${run}-${i}`} lesson={lesson} stage={stage} first={stage === 0} onStart={next} />
      ) : step!.kind === 'model' ? (
        <Model key={`${run}-${i}`} step={step as ModelStep} onNext={next} />
      ) : step!.kind === 'talk' ? (
        <Talk
          key={`${run}-${i}`}
          step={step as TalkStep}
          review={scores[step!.id] !== undefined}
          onRate={(r) => {
            const s = step as TalkStep;
            if (scores[s.id] !== undefined) return;
            if (!recorded.includes(s.id)) {
              const res = recordTalk(lesson.id, s.id, s.band, r, { record });
              if (res.levelUp) setLevelUp(res.levelUp);
              setRecorded([...recorded, s.id]);
            }
            setScores({ ...scores, [s.id]: -1 }); // a talk step: done, not part of the item score
          }}
          onDone={() => {
            if (scores[step!.id] === undefined) setScores({ ...scores, [step!.id]: -1 });
            next();
          }}
        />
      ) : (
        isItem(step as never) && (
          <LessonItemView key={`${run}-${i}`} item={step as never} review={scores[step!.id] !== undefined} onDone={(s, said) => finish(step!.id, (step as { band: number }).band, s, said)} />
        )
      )}
      {!done && (
        <p class="muted small lesson-pos" aria-live="polite">
          {t('lesson.step', { n: i + 1, total: flat.length })}
          {view === 'class' && !record ? ` · ${t('lesson.notRecorded')}` : ''}
        </p>
      )}
    </div>
  );
}

function Summary({ lesson, meta, scores, items, exit, onAgain }: { lesson: Lesson; meta: LessonMeta; scores: Record<string, number>; items: { id: string; options: { verdict: string; error?: string }[] }[]; exit: { id: string }[]; onAgain: () => void }) {
  const right = items.filter((it) => (scores[it.id] ?? 0) >= 1).length;
  const exitRight = exit.filter((it) => (scores[it.id] ?? 0) >= 1).length;
  const tried = items.filter((it) => scores[it.id] !== undefined).length;
  // The error types in items that did not go perfectly: what to watch next time.
  // A blunt option shows as "Too blunt" (amber), not as an error type.
  const watch = [...new Set(items.filter((it) => scores[it.id] !== undefined && scores[it.id] < 1).flatMap((it) => it.options.filter(notRight).map((o) => (o.verdict === 'blunt' ? 'blunt' : o.error!))))].filter(Boolean);
  const { view } = useFocusView();
  const onward = useNext({ kind: 'lesson', id: `lesson:${lesson.id}`, pack: lesson.pack }, view === 'class');
  // How the exit questions went (the whole lesson where it has none).
  const good = exit.length ? passOn(exitRight, exit.length) : passOn(right, items.length);
  return (
    <section class="card game-score lesson-summary" data-testid="lesson-summary">
      <p class="big">🦁 {t('lesson.done')}</p>
      <p data-testid="lesson-exit-score"><strong>{t('lesson.exit.score', { n: exitRight, total: exit.length })}</strong></p>
      <p class="muted">{t('lesson.items.score', { n: right, total: items.length, tried })}</p>
      <BandChips bands={meta.bands} />
      {watch.length > 0 && (
        <div>
          <span class="card-kicker">{t('lesson.watch')}</span>
          <ul class="lesson-watch">
            {watch.map((e) => <li key={e}><ErrorChip error={e} /> <span class="small">{t(e === 'blunt' ? 'lesson.blunt.why' : `${errorKey(e, currentTarget())}.why`)}</span></li>)}
          </ul>
        </div>
      )}
      <NextCard next={onward} quiet={!good} />
      <div class="row">
        <button type="button" class={`btn${onward && good ? '' : ' primary'}`} onClick={onAgain} data-testid="lesson-again">🔁 {t('lesson.again')}</button>
        {lesson.pack && <a class="btn" href={href.focus(lesson.pack)}>{t('lesson.toPack')}</a>}
        <a class="btn ghost" href={href.focus()}>{t('focus.allPacks')}</a>
        <HomeLink />
      </div>
    </section>
  );
}
