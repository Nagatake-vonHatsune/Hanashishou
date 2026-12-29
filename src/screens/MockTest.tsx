// The full mock test (#/exam/mock; src/exam/mock.ts, SPEC 8.3): 200 questions, listening then reading, each with its own
// clock. It can be paused, or left and finished another day: every answer is saved on the device as it is given. No answers
// until the end; then results by part and by idea, weakest first, and a review of every miss. Never a test-score number.

import { ui3, useClassActivity } from '../classlog/screens';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { stopAll } from '../app/say';
import { t } from '../i18n';
import { HomeLink, NextCard, passOn, useNext } from '../next/NextCard';
import { currentTarget } from '../store';
import { clock, guideFor, percent } from '../exam/logic';
import { mockSeconds, mockSets, MOCK_SECONDS, newMock, scoreMock, sectionSets, type MockSection, type MockState } from '../exam/mock';
import { dropMock, examSeen, finishMock, savedMock, saveMock } from '../exam/record';
import { EXAM_PARTS, type ExamBank, type ExamQuestion, type ExamSet } from '../exam/types';
import { conceptLabel } from './MixedTest';
import { examText, Head, kindName, Miss, SetView } from './Exam';

/** The clock is written to the device this often; answers and moves are saved at once. */
const SAVE_EVERY = 10;
const answeredIn = (sets: ExamSet[], answers: Record<string, number>) => sets.flatMap((s) => s.questions).filter((q) => answers[q.id] !== undefined).length;
const countOf = (sets: ExamSet[]) => sets.reduce((n, s) => n + s.questions.length, 0);
const title = () => `📝 ${kindName('mock')}`;
const sectionName = (s: MockSection) => t(s === 'listen' ? 'exam.sec.listening' : 'exam.sec.reading');

export function MockTest({ bank }: { bank: ExamBank }) {
  const target = currentTarget();
  const [state, setState] = useState<MockState | undefined>(() => savedMock(target));
  const [running, setRunning] = useState(false);
  const sets = useMemo(() => (state ? mockSets(bank, state) : []), [bank, state?.seed]);
  const commit = (next: MockState) => {
    setState(next);
    saveMock(target, next);
  };
  const start = () => {
    commit(newMock(bank, examSeen(), Date.now()));
    setRunning(true);
    window.scrollTo(0, 0);
  };
  const finish = (s: MockState) => {
    setState(finishMock(target, s, mockSets(bank, s)));
    setRunning(false);
    window.scrollTo(0, 0);
  };
  if (!state) return <MockIntro onStart={start} />;
  if (state.finishedAt) return <MockResults state={state} sets={sets} onAgain={start} />;
  if (running) return <MockRun state={state} sets={sets} onChange={commit} onPause={(s) => (commit(s), setRunning(false))} onFinish={finish} />;
  return (
    <MockPaused
      state={state}
      sets={sets}
      onResume={() => setRunning(true)}
      onEnd={() => finish(state)}
      onDrop={() => {
        dropMock(target, state, sets);
        setState(undefined);
      }}
    />
  );
}

function MockIntro({ onStart }: { onStart: () => void }) {
  return (
    <div class="screen" data-testid="mock-intro">
      <Head title={title()} back={href.exam()} />
      <section class="card">
        <p>{examText('exam.mock.intro')}</p>
        <ul class="mock-rules">
          {['listen', 'read', 'pause', 'end'].map((k) => <li key={k}>{t(`exam.mock.rule.${k}`)}</li>)}
        </ul>
        <button type="button" class="btn primary" onClick={onStart} data-testid="mock-start">{t('exam.mock.start')}</button>
      </section>
      <p class="muted small">{examText('exam.notScore')} {examText('exam.disclaimer')}</p>
    </div>
  );
}

function MockPaused({ state, sets, onResume, onEnd, onDrop }: { state: MockState; sets: ExamSet[]; onResume: () => void; onEnd: () => void; onDrop: () => void }) {
  const [ask, setAsk] = useState<'end' | 'drop' | null>(null);
  const total = countOf(sets);
  const done = answeredIn(sets, state.answers);
  return (
    <div class="screen" data-testid="mock-paused">
      <Head title={title()} back={href.exam()} />
      <section class="card">
        <h2 class="card-kicker">⏸ {t('exam.mock.paused')}</h2>
        <p data-testid="mock-left">{t('exam.mixed.answered', { n: done, total })}</p>
        <ul class="exam-parts">
          {(['listen', 'read'] as MockSection[]).map((s) => <li key={s}>{sectionName(s)}: {t('exam.mock.left', { time: clock(state.section === 'read' && s === 'listen' ? 0 : state.left[s]) })}</li>)}
        </ul>
        <button type="button" class="btn primary" onClick={onResume} data-testid="mock-resume">{t('exam.mock.resume')}</button>
        <p class="muted small">{t('exam.mock.rule.pause')}</p>
      </section>
      {ask ? (
        <section class="card" role="alertdialog" aria-labelledby="mock-ask" data-testid="mock-ask">
          <p id="mock-ask">{ask === 'end' ? t('exam.mock.end.sure', { n: total - done }) : t('exam.mock.drop.sure')}</p>
          <div class="row">
            <button type="button" class="btn" onClick={ask === 'end' ? onEnd : onDrop} data-testid="mock-sure">{t(ask === 'end' ? 'exam.mock.end.yes' : 'exam.mock.drop.yes')}</button>
            <button type="button" class="btn ghost" onClick={() => setAsk(null)} data-testid="mock-keep">{t('common.cancel')}</button>
          </div>
        </section>
      ) : (
        <div class="row">
          <button type="button" class="btn ghost" onClick={() => setAsk('end')} data-testid="mock-end">{t('exam.mock.end')}</button>
          <button type="button" class="btn ghost" onClick={() => setAsk('drop')} data-testid="mock-drop">{t('exam.mock.drop')}</button>
        </div>
      )}
    </div>
  );
}

function MockRun({ state, sets, onChange, onPause, onFinish }: { state: MockState; sets: ExamSet[]; onChange: (s: MockState) => void; onPause: (s: MockState) => void; onFinish: (s: MockState) => void }) {
  const section = state.section;
  const mine = useMemo(() => sectionSets(sets, section), [sets, section]);
  useClassActivity({ kind: 'exam', ref: 'exam:mock', title: ui3('exam.kind.mock') });
  const [left, setLeft] = useState(state.left[section]);
  const now = useRef({ state, left }); // what the clock and the page's own events read
  now.current.state = state;
  const sounding = useRef<string | null>(null); // the recording being read aloud: a pause in the middle gives it back
  const played = useMemo(() => new Set(state.played), [state.played]);

  /** The state with the clock as it stands. */
  const at = (more: Partial<MockState> = {}): MockState => {
    const s = now.current.state;
    if (s.rest) return { ...s, ...more }; // the clock is stopped in the break
    return { ...s, left: { ...s.left, [s.section]: Math.max(0, now.current.left) }, ...more };
  };
  const pause = () => {
    const cut = sounding.current;
    sounding.current = null;
    stopAll();
    const s = at(cut ? { played: now.current.state.played.filter((id) => id !== cut) } : {});
    now.current.state = s;
    onPause(s);
  };
  const rest = () => {
    sounding.current = null;
    stopAll();
    const s = at({ section: 'read', idx: 0, rest: true });
    now.current = { state: s, left: s.left.read };
    setLeft(s.left.read); // so the reading part never opens on the listening clock
    onChange(s);
    window.scrollTo(0, 0);
  };
  const end = () => {
    stopAll();
    onFinish(at());
  };

  useEffect(() => {
    if (state.rest) return;
    now.current.left = state.left[section];
    setLeft(state.left[section]);
    let last = Date.now();
    let unsaved = 0;
    const id = setInterval(() => {
      const t1 = Date.now();
      const dt = Math.min(5, (t1 - last) / 1000); // a phone that slept in between does not lose the minutes
      last = t1;
      now.current.left -= dt;
      unsaved += dt;
      setLeft(now.current.left);
      if (now.current.left <= 0) {
        clearInterval(id);
        if (section === 'listen') rest();
        else end();
      } else if (unsaved >= SAVE_EVERY) {
        unsaved = 0;
        onChange(at());
      }
    }, 1000);
    // Leaving the app or the page pauses the test, so nothing is lost and the clock stops.
    const hide = () => document.visibilityState === 'hidden' && pause();
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [section, state.rest]);
  useEffect(
    () => () => {
      stopAll();
      if (!now.current.state.finishedAt) leave.current();
    },
    [],
  );
  // Going to another screen: save the clock where it stands (the test then opens as paused).
  const leave = useRef<() => void>(() => undefined);
  leave.current = () => onLeave(at(), sounding.current);

  if (state.rest) {
    const reading = sectionSets(sets, 'read');
    return (
      <div class="screen" data-testid="mock-rest">
        <Head title={title()} back={href.exam()} />
        <section class="card">
          {state.left.listen <= 0 && <p><strong>{t('exam.mock.rest.timeUp')}</strong></p>}
          <h2 class="card-kicker">{t('exam.mock.rest.title')}</h2>
          <p>{t('exam.mock.rest.text', { n: countOf(reading), min: MOCK_SECONDS.read / 60 })}</p>
          <button type="button" class="btn primary" onClick={() => onChange({ ...state, rest: false })} data-testid="mock-read">{t('exam.mock.startReading')}</button>
        </section>
      </div>
    );
  }

  const idx = Math.min(state.idx, mine.length - 1);
  const set = mine[idx];
  const before = section === 'read' ? countOf(sectionSets(sets, 'listen')) : 0;
  const starts = mine.map((_, i) => before + countOf(mine.slice(0, i)) + 1);
  const total = countOf(sets);
  const to = starts[idx] + set.questions.length - 1;
  const last = idx === mine.length - 1;
  const blanks = countOf(mine) - answeredIn(mine, state.answers);
  const pick = (q: ExamQuestion, i: number) => onChange(at({ answers: { ...state.answers, [q.id]: i } }));
  const move = (n: number) => {
    sounding.current = null;
    stopAll();
    onChange(at({ idx: n }));
    window.scrollTo(0, 0);
  };
  return (
    <div class="screen" data-testid="mock-run" data-section={section}>
      <Head title={title()} back={href.exam()} />
      <div class="exam-bar">
        <span class="muted small">
          {sectionName(section)} · {set.questions.length === 1 ? t('exam.mixed.progress', { n: to, total }) : t('exam.progress', { from: starts[idx], to, total })}
        </span>
        <span class="row mock-clock">
          <span class={`exam-timer${left < 60 ? ' low' : ''}`} role="timer" aria-label={t('exam.timeLeft')} data-testid="exam-timer">⏱ {clock(left)}</span>
          <button type="button" class="btn ghost small" onClick={pause} data-testid="mock-pause">⏸ {t('exam.mock.pause')}</button>
        </span>
      </div>
      <SetView
        key={set.id}
        set={set}
        first={starts[idx]}
        answers={state.answers}
        mode="timed"
        onPick={pick}
        played={played}
        onPlay={(id) => {
          sounding.current = id;
          onChange(at({ played: [...now.current.state.played.filter((x) => x !== id), id] }));
        }}
        onPlayed={(id) => {
          if (sounding.current === id) sounding.current = null;
        }}
      />
      <div class="row exam-nav">
        {idx > 0 && <button type="button" class="btn ghost" onClick={() => move(idx - 1)} data-testid="exam-back">{t('exam.prev')}</button>}
        {!last && <button type="button" class="btn primary" onClick={() => move(idx + 1)} data-testid="exam-next">{t('exam.next')}</button>}
        {last && section === 'listen' && <button type="button" class="btn primary" onClick={rest} data-testid="mock-listen-done">{t('exam.mock.toReading')}</button>}
        {last && section === 'read' && <button type="button" class="btn primary" onClick={end} data-testid="exam-finish">{t('exam.finish')}</button>}
      </div>
      {last && blanks > 0 && <p class="muted small" data-testid="mock-blanks">{t('exam.mock.blankWarn', { n: blanks })}</p>}
      <details class="card mock-map" data-testid="mock-map">
        <summary>{t('exam.mock.map')} · {t('exam.mixed.answered', { n: countOf(mine) - blanks, total: countOf(mine) })}</summary>
        <div class="chips">
          {mine.map((s, i) => {
            const open = s.questions.some((q) => state.answers[q.id] === undefined);
            const label = s.questions.length === 1 ? `${starts[i]}` : `${starts[i]}–${starts[i] + s.questions.length - 1}`;
            return (
              <button key={s.id} type="button" class={`chip${i === idx ? ' on' : ''}${open ? '' : ' done'}`} aria-current={i === idx ? 'true' : undefined} aria-label={`${label}${open ? '' : `, ${t('exam.mock.map.done')}`}`} onClick={() => move(i)}>
                {open ? '' : '✓ '}{label}
              </button>
            );
          })}
        </div>
      </details>
    </div>
  );
}

/** Saving on the way out of the screen: the component is already gone, so this writes to the profile only. */
function onLeave(s: MockState, cut: string | null) {
  const target = currentTarget();
  const saved = savedMock(target);
  // Only the test that is still open there: not one just finished, dropped or already replaced.
  if (!saved || saved.finishedAt || saved.seed !== s.seed) return;
  saveMock(target, cut ? { ...s, played: s.played.filter((id) => id !== cut) } : s);
}

function MockResults({ state, sets, onAgain }: { state: MockState; sets: ExamSet[]; onAgain: () => void }) {
  const { settings } = useProfile();
  const score = useMemo(() => scoreMock(sets, state.answers, currentTarget()), [sets, state.answers]);
  const pct = percent(score);
  const guide = guideFor(pct);
  let n = 0;
  const misses = sets.flatMap((set) => set.questions.map((q) => ({ n: ++n, set, q }))).filter(({ q }) => state.answers[q.id] !== q.answer);
  const onward = useNext({ kind: 'exam', id: 'exam:mock' });
  const good = passOn(score.right, score.total);
  return (
    <div class="screen" data-testid="exam-results">
      <Head title={title()} back={href.exam()} />
      <section class="card">
        <p class="exam-score" data-testid="exam-score">{t('exam.score', { right: score.right, total: score.total, pct })}</p>
        <p><strong>{guide === 'building' ? examText('exam.guide.building') : t(`exam.guide.${guide}`)}</strong></p>
        <p class="muted small">{t('exam.time', { time: clock(mockSeconds(state)) })}{score.unanswered ? ` · ${t('exam.unanswered', { n: score.unanswered })}` : ''}</p>
        <p data-testid="mock-not-score"><strong>{examText('exam.notScore')}</strong></p>
      </section>
      <section class="card" aria-labelledby="mock-by-part" data-testid="mock-by-part">
        <h2 id="mock-by-part" class="card-kicker">{t('exam.mock.byPart')}</h2>
        <ul class="exam-parts">
          {(['listen', 'read'] as MockSection[]).map((s) => <li key={s}><strong>{sectionName(s)}: {score.sections[s].right}/{score.sections[s].total}</strong></li>)}
          {EXAM_PARTS.filter((p) => score.byPart[p]).map((p) => <li key={p}>{kindName(p)}: {score.byPart[p]!.right}/{score.byPart[p]!.total}</li>)}
        </ul>
      </section>
      <section class="card" aria-labelledby="mock-by-idea" data-testid="mixed-by-idea">
        <h2 id="mock-by-idea" class="card-kicker">{t('exam.mixed.byIdea')}</h2>
        <p class="muted small">{t('exam.mixed.byIdea.hint')}</p>
        <ul class="mixed-ideas">
          {score.byConcept.map((c) => (
            <li key={c.concept} class={`mixed-idea ${c.right === c.total ? 'good' : c.right === 0 ? 'miss' : 'part'}`} data-testid="mixed-idea" data-concept={c.concept}>
              <span class="mixed-idea-score">{c.right}/{c.total}</span>
              <span>{conceptLabel(c.concept, [], settings.uiLang).name}</span>
            </li>
          ))}
        </ul>
        {misses.length > 0 && (
          <p class="small"><a href={href.games('mistakes')} data-testid="mixed-redo-link">🔁 {t('games.mistakes')}</a> · <span class="muted">{t('exam.mixed.redoHint')}</span></p>
        )}
      </section>
      {misses.length > 0 && (
        <section class="card" aria-labelledby="exam-review">
          <h2 id="exam-review" class="card-kicker">{t('exam.review')}</h2>
          {EXAM_PARTS.map((p) => ({ p, list: misses.filter((m) => m.set.part === p) })).filter((x) => x.list.length > 0).map(({ p, list }) => (
            <MissGroup key={p} label={`${kindName(p)} (${list.length})`} list={list} answers={state.answers} />
          ))}
        </section>
      )}
      <p class="muted small">{t('exam.mock.variety')}</p>
      <NextCard next={onward} quiet={!good} />
      <div class="row">
        <a class="btn ghost" href={href.exam()} data-testid="exam-home-link">{t('exam.home')}</a>
        <button type="button" class={`btn${onward && good ? '' : ' primary'}`} onClick={onAgain} data-testid="exam-again">{t('exam.mock.again')}</button>
        <HomeLink />
      </div>
      <p class="muted small">{examText('exam.disclaimer')}</p>
    </div>
  );
}

/** The misses of one part, folded: a mock can have many, and each picture or text is drawn only when its part is opened. */
function MissGroup({ label, list, answers }: { label: string; list: { n: number; set: ExamSet; q: ExamQuestion }[]; answers: Record<string, number> }) {
  const [open, setOpen] = useState(false);
  return (
    <details class="mock-misses" data-testid="mock-misses" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>{label}</summary>
      {open && list.map((m) => <Miss key={m.q.id} {...m} answers={answers} />)}
    </details>
  );
}
