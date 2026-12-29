// Exam practice (試験対策): reading and listening for every learnt language. Original items only (content/exam/<lang>).
// For English the parts follow the TOEIC Listening & Reading test (1 to 7); Malay and Japanese are general practice in the
// same formats, without part numbers. Practice mode gives feedback after each answer; timed mode keeps the test's pace,
// plays each recording once and gives feedback at the end. Listening is read by the device's voice (none: the words show).
// Results stay on the device. Nothing here is an official score, and the screen says so.

import { inEvery, useClassActivity } from '../classlog/screens';
import { tIn } from '../i18n';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { currentVoice, sayTurns, stopAll } from '../app/say';
import { useVoices } from '../speech/useVoices';
import { loadExamBank } from '../content/loader';
import { t } from '../i18n';
import { HomeLink, NextCard, passOn, useNext } from '../next/NextCard';
import { currentTarget, type ExamRun } from '../store';
import { tx, txIn } from '../focus/logic';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import { clock, guideFor, LETTERS, percent, pickSession, questionsOf, shuffleSessionOptions, scoreSession, splitBlanks, timeLimit, type ExamScore } from '../exam/logic';
import { examRuns, examSeen, recordExamAnswers, savedMock, saveRun } from '../exam/record';
import { MIXED_SIZE_LIST, MIXED_SIZES, mixedKind, parseMixedKind } from '../exam/mixed';
import { mockReady, mockSets } from '../exam/mock';
import { MixedTest } from './MixedTest';
import { MockTest } from './MockTest';
import { EXAM_PARTS, isListening, LISTENING_KINDS, optionCount, pictureSrc, PICTURE_SIZE, READING_KINDS, spokenOptions, type ExamBank, type ExamDoc, type ExamKind, type ExamMode, type ExamPicture, type ExamQuestion, type ExamSet } from '../exam/types';

const parseKind = (k?: string): ExamKind | undefined => (k === 'mini' || k === 'listen' ? k : EXAM_PARTS.find((p) => String(p) === k));
/** A string that names the English test, or its general version for a language whose practice follows no test. */
export const examText = (key: string, vars?: Record<string, string | number>, target: string = currentTarget()) => t(target === 'en' ? key : `${key}.general`, { language: t(`lang.name.${target}`), ...vars });
/** "Part 5: Sentences" for English, "Sentences" for the others. */
export const kindName = (kind: ExamKind | 'mixed' | 'mock', target: string = currentTarget()) => (typeof kind === 'number' ? examText(`exam.kind.${kind}`, undefined, target) : t(`exam.kind.${kind}`));
const parseMode = (m?: string): ExamMode => (m === 'timed' ? 'timed' : 'practice');

export function Head({ title, back }: { title: string; back: string }) {
  return (
    <header class="screen-head">
      <a class="icon-btn" href={back} aria-label={t('common.back')}>←</a>
      <h1>{title}</h1>
    </header>
  );
}

export function Exam({ kind, mode }: { kind?: string; mode?: string }) {
  const [bank, setBank] = useState<ExamBank | null>(null);
  const [error, setError] = useState(false);
  const [run, setRun] = useState(0);
  const target = currentTarget();
  useEffect(() => {
    setBank(null);
    void loadExamBank(target).then(setBank).catch(() => setError(true));
  }, [target]);
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!bank) return <div class="screen center">{t('common.loading')}</div>;
  if (kind === 'mock' && mockReady(bank)) return <MockTest key={target} bank={bank} />;
  const mixed = parseMixedKind(kind);
  if (mixed) return <MixedTest key={`${mixed}/${run}`} bank={bank} size={mixed} onAgain={() => setRun((n) => n + 1)} />;
  const k = parseKind(kind);
  if (k === undefined) return <ExamHome bank={bank} />;
  return <ExamRunScreen key={`${k}/${mode}/${run}`} bank={bank} kind={k} mode={parseMode(mode)} onAgain={() => setRun((n) => n + 1)} />;
}

function ExamHome({ bank }: { bank: ExamBank }) {
  const [mode, setMode] = useState<ExamMode>('practice');
  const runs = examRuns(currentTarget()).slice(0, 5);
  const count = (k: ExamKind) => bank.sets.filter((s) => s.part === k).reduce((n, s) => n + s.questions.length, 0);
  const tile = (k: ExamKind) => (
    <a key={k} class="btn tile" href={href.exam(k, mode)} data-testid={`exam-kind-${k}`}>
      {kindName(k)}
      <span class="sub">{typeof k === 'number' ? t('exam.kind.sub', { n: count(k) }) : examText(`exam.kind.${k}.sub`)}</span>
    </a>
  );
  return (
    <div class="screen" data-testid="exam-home">
      <Head title={`📝 ${t('exam.title')}`} back={href.home()} />
      <p class="muted">{examText('exam.intro')}</p>
      <div class="chips" role="group" aria-label={t('exam.mode')}>
        {(['practice', 'timed'] as ExamMode[]).map((m) => (
          <button key={m} type="button" class={`chip${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => setMode(m)} data-testid={`exam-mode-${m}`}>
            {t(`exam.mode.${m}`)}
          </button>
        ))}
      </div>
      <p class="muted small">{t(`exam.mode.${mode}.hint`)}</p>
      <section class="home-sec" aria-labelledby="exam-reading">
        <h2 id="exam-reading">📖 {t('exam.sec.reading')}</h2>
        <div class="tiles">{READING_KINDS.map(tile)}</div>
      </section>
      <section class="home-sec" aria-labelledby="exam-listening">
        <h2 id="exam-listening">👂 {t('exam.sec.listening')}</h2>
        <p class="muted small">{t('exam.listening.intro')}</p>
        <div class="tiles">{LISTENING_KINDS.map(tile)}</div>
      </section>
      <section class="card" aria-labelledby="exam-mixed" data-testid="exam-mixed">
        <h2 id="exam-mixed" class="card-kicker">{t('exam.mixed.heading')}</h2>
        <p class="muted small">{t('exam.mixed.intro')}</p>
        <div class="tiles">
          {MIXED_SIZE_LIST.map((size) => (
            <a key={size} class="btn tile" href={href.exam(mixedKind(size))} data-testid={`exam-mixed-${size}`}>
              {t('exam.mixed.size', { n: MIXED_SIZES[size].questions })}
              <span class="sub">{t('exam.mixed.minutes', { min: MIXED_SIZES[size].seconds / 60 })}</span>
            </a>
          ))}
        </div>
      </section>
      {mockReady(bank) && <MockCard bank={bank} />}
      {runs.length > 0 && (
        <section class="card" aria-labelledby="exam-history">
          <h2 id="exam-history" class="card-kicker">{t('exam.history')}</h2>
          <ul class="exam-history">
            {runs.map((r) => (
              <li key={r.at}>
                {r.kind === 'mixed' ? t('exam.mixed.history', { n: r.size ?? r.total }) : r.kind === 'mock' ? kindName('mock') : `${kindName(r.kind)} · ${t(`exam.mode.${r.mode}`)}`} · {r.right}/{r.total} ({percent(r)}%) · <span class="muted">{new Date(r.at).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p class="muted small" data-testid="exam-disclaimer">{examText('exam.disclaimer')}</p>
    </div>
  );
}

/** The way into the full mock: a new one, the one under way, or the last result. */
function MockCard({ bank }: { bank: ExamBank }) {
  const m = savedMock(currentTarget());
  const total = m ? questionsOf(mockSets(bank, m)).length : 0;
  return (
    <section class="card" aria-labelledby="exam-mock" data-testid="exam-mock">
      <h2 id="exam-mock" class="card-kicker">{kindName('mock')}</h2>
      <p class="muted small">{t('exam.mock.card')}</p>
      <a class="btn tile" href={href.exam('mock')} data-testid="exam-mock-open">
        {t(m && !m.finishedAt ? 'exam.mock.continue' : m ? 'exam.mock.last' : 'exam.mock.open')}
        <span class="sub">{m && !m.finishedAt ? t('exam.mixed.answered', { n: Object.keys(m.answers).length, total }) : t('exam.mock.size')}</span>
      </a>
    </section>
  );
}

function ExamRunScreen({ bank, kind, mode, onAgain }: { bank: ExamBank; kind: ExamKind; mode: ExamMode; onAgain: () => void }) {
  const sets = useMemo(() => shuffleSessionOptions(pickSession(bank, kind, examSeen())), [bank, kind]);
  const limit = timeLimit(sets);
  useClassActivity({ kind: 'exam', ref: `exam:${kind}`, title: inEvery((l) => `${tIn(l, 'exam.title')} · ${tIn(l, `exam.kind.${kind}`)}`) });
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [started] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<{ score: ExamScore; seconds: number } | null>(null);
  const played = useRef(new Set<string>()).current; // timed listening: the sets already heard (each plays once, even after Back)
  useEffect(() => stopAll, []);
  const elapsed = (now - started) / 1000;
  const left = limit - elapsed;

  const finish = () => {
    if (result) return;
    const score = scoreSession(sets, answers);
    const seconds = Math.round((Date.now() - started) / 1000);
    const target = currentTarget();
    stopAll();
    const run: ExamRun = { at: Date.now(), kind, target, mode, right: score.right, total: score.total, seconds, byPart: score.byPart };
    saveRun(run, sets.map((s) => s.id));
    recordExamAnswers(sets, answers, target);
    setResult({ score, seconds });
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (result) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [result]);
  useEffect(() => {
    if (mode === 'timed' && !result && left <= 0) finish();
  }, [left]);

  if (!sets.length) return <div class="screen center"><p>{t('exam.empty')}</p></div>;
  if (result) return <ExamResults sets={sets} answers={answers} score={result.score} seconds={result.seconds} kind={kind} mode={mode} onAgain={onAgain} />;

  const set = sets[idx];
  const firstNumber = questionsOf(sets.slice(0, idx)).length + 1;
  const total = questionsOf(sets).length;
  const setDone = set.questions.every((q) => answers[q.id] !== undefined);
  const last = idx === sets.length - 1;
  const pick = (q: ExamQuestion, i: number) => {
    if (mode === 'practice' && answers[q.id] !== undefined) return;
    setAnswers((a) => ({ ...a, [q.id]: i }));
  };
  const move = (to: number) => {
    stopAll();
    setIdx(to);
    window.scrollTo(0, 0);
  };
  return (
    <div class="screen" data-testid="exam-run" data-mode={mode}>
      <Head title={`📝 ${kindName(kind)}`} back={href.exam()} />
      <div class="exam-bar">
        <span class="muted small">{t('exam.progress', { from: firstNumber, to: firstNumber + set.questions.length - 1, total })}</span>
        {mode === 'timed' ? (
          <span class={`exam-timer${left < 60 ? ' low' : ''}`} role="timer" aria-label={t('exam.timeLeft')} data-testid="exam-timer">⏱ {clock(left)}</span>
        ) : (
          <span class="muted small">⏱ {clock(elapsed)}</span>
        )}
      </div>
      <SetView key={set.id} set={set} first={firstNumber} answers={answers} mode={mode} onPick={pick} played={played} />
      <div class="row exam-nav">
        {mode === 'timed' && idx > 0 && <button type="button" class="btn ghost" onClick={() => move(idx - 1)} data-testid="exam-back">{t('exam.prev')}</button>}
        {!last && (
          <button type="button" class="btn primary" disabled={mode === 'practice' && !setDone} onClick={() => move(idx + 1)} data-testid="exam-next">{t('exam.next')}</button>
        )}
        {last && (
          <button type="button" class="btn primary" disabled={mode === 'practice' && !setDone} onClick={finish} data-testid="exam-finish">{t('exam.finish')}</button>
        )}
      </div>
      {mode === 'practice' && !setDone && <p class="muted small">{t('exam.answerAll')}</p>}
    </div>
  );
}

function DocView({ doc, set, first, answers, reveal }: { doc: ExamDoc; set: ExamSet; first: number; answers: Record<string, number>; reveal: boolean }) {
  const paragraphs = doc.body.split(/\n\s*\n/);
  const blank = (n: number) => {
    const q = set.questions[n - 1];
    const shown = q && reveal && answers[q.id] !== undefined;
    return (
      <mark key={`b${n}`} class={`exam-blank${shown ? ' filled' : ''}`}>
        {shown ? q.options[q.answer] : `(${first + n - 1})`}
      </mark>
    );
  };
  return (
    <article class={`card exam-doc exam-doc-${doc.kind}`} lang={currentTarget()}>
      <span class="card-kicker">{t(`exam.doc.${doc.kind}`)}</span>
      {doc.title && <h2 class="exam-doc-title">{doc.title}</h2>}
      {doc.head && doc.head.length > 0 && (
        <div class="exam-doc-head">
          {doc.head.map((h, i) => <div key={i}>{h}</div>)}
        </div>
      )}
      {paragraphs.map((p, i) => (
        <p key={i}>{splitBlanks(p).map((x, j) => (typeof x === 'string' ? <span key={j}>{x}</span> : blank(x.blank)))}</p>
      ))}
    </article>
  );
}

/** A Part 1 picture. Its alt text names the place and roughly what is there, without giving the answer away. */
export function ExamPhoto({ picture }: { picture: ExamPicture }) {
  const { settings } = useProfile();
  return <img class="exam-photo" src={pictureSrc(picture)} {...PICTURE_SIZE} alt={picture.alt[settings.uiLang] || picture.alt.en} decoding="async" data-testid="exam-photo" />;
}

/** The spoken lines of a set, each with its speaker's number (0 for the first): Part 2's answers come after the question, and
 *  Part 1 is its four sentences in one voice. */
const spokenLines = (set: ExamSet) => {
  const names = [...new Set((set.script ?? []).map((l) => l.who ?? ''))];
  const lines = (set.script ?? []).map((l) => ({ text: l.text, who: names.indexOf(l.who ?? '') }));
  // Part 2: the answers come from the other person, each after its letter. The full stop makes the voice pause.
  return spokenOptions(set.part) ? [...lines, ...set.questions[0].options.map((o, i) => ({ text: `${LETTERS[i]}. ${o}`, who: set.part === 1 ? 0 : 1 }))] : lines;
};

/** The written version of what was heard. */
export function Transcript({ set }: { set: ExamSet }) {
  return (
    <div class="exam-script" lang={currentTarget()} data-testid="exam-script">
      {set.part === 1 && set.questions[0].options.map((o, i) => <p key={`o${i}`}><strong>({LETTERS[i]})</strong> <span>{o}</span></p>)}
      {(set.script ?? []).map((l, i) => (
        <p key={i}>
          {l.who && <strong>{l.who}: </strong>}
          <span>{l.text}</span>
        </p>
      ))}
    </div>
  );
}

/** Plays a listening set. Practice: as often as wanted, slowly too, with the words a tap away. Timed: once, no words. With no
 *  voice for the language (or listening switched off) the words show instead, so the questions can still be answered. */
function ListenCard({ set, mode, done, played, onPlay, onPlayed }: { set: ExamSet; mode: ExamMode; done: boolean; played?: Set<string>; onPlay?: (setId: string) => void; onPlayed?: (setId: string) => void }) {
  useVoices();
  const { settings } = useProfile();
  const [plays, setPlays] = useState(played?.has(set.id) ? 1 : 0);
  const [words, setWords] = useState(false);
  const voice = currentVoice();
  const once = mode === 'timed';
  const play = (slow = false) => {
    if (once && plays) return;
    if (sayTurns(spokenLines(set), { slow, onEnd: () => onPlayed?.(set.id) })) {
      played?.add(set.id);
      onPlay?.(set.id);
      setPlays((n) => n + 1);
    }
  };
  // Part 1's words are its four answers, which the buttons show once it is answered or when there is no voice.
  const written = set.part === 1 ? !!voice && words && !done : !voice || words || (done && !once);
  return (
    <section class="card exam-listen" data-testid="exam-listen">
      {set.scene && <p class="muted">{txIn(set.scene, settings.uiLang)}</p>}
      {voice ? (
        <div class="row">
          <button type="button" class="btn primary" disabled={once && plays > 0} onClick={() => play()} data-testid="exam-play">
            ▶ {t(plays && !once ? 'exam.listen.again' : 'exam.listen.play')}
          </button>
          {!once && <button type="button" class="btn" onClick={() => play(true)} data-testid="exam-play-slow">🐢 {t('exam.listen.slow')}</button>}
          {!once && !written && <button type="button" class="btn ghost" onClick={() => setWords(true)} data-testid="exam-words">{t('exam.listen.words')}</button>}
        </div>
      ) : (
        <p class="muted small" data-testid="exam-no-voice">{t('exam.listen.noVoice', { language: t(`lang.name.${currentTarget()}`) })}</p>
      )}
      {once && voice && <p class="muted small">{t(plays ? 'exam.listen.played' : 'exam.listen.once')}</p>}
      {written && <Transcript set={set} />}
    </section>
  );
}

export function SetView({ set, first, answers, mode, onPick, played, onPlay, onPlayed }: { set: ExamSet; first: number; answers: Record<string, number>; mode: ExamMode; onPick: (q: ExamQuestion, i: number) => void; played?: Set<string>; onPlay?: (setId: string) => void; onPlayed?: (setId: string) => void }) {
  const { settings } = useProfile();
  useVoices();
  const target = currentTarget();
  const listening = isListening(set.part);
  // The answers of Parts 1 and 2 are only heard: the buttons carry letters until the question is answered (or there is no voice to hear).
  const heardOnly = (shown: boolean) => spokenOptions(set.part) && !shown && !!currentVoice();
  return (
    <div class="exam-set" data-testid="exam-set" data-part={set.part}>
      <ActionLine kind={listening ? 'listen' : 'exam'} text={listening ? t(set.part === 1 ? 'exam.listen.do1' : set.part === 2 ? 'exam.listen.do2' : 'exam.listen.do') : set.docs?.length ? undefined : t('exam.mixed.choose')} />
      {set.picture && <ExamPhoto picture={set.picture} />}
      {listening && <ListenCard set={set} mode={mode} done={set.questions.every((q) => answers[q.id] !== undefined)} played={played} onPlay={onPlay} onPlayed={onPlayed} />}
      {(set.docs ?? []).map((d, i) => <DocView key={i} doc={d} set={set} first={first} answers={answers} reveal={mode === 'practice'} />)}
      {set.questions.map((q, qi) => {
        const n = first + qi;
        const chosen = answers[q.id];
        const answered = chosen !== undefined;
        const shown = mode === 'practice' && answered;
        return (
          <section key={q.id} class="exam-q" aria-labelledby={`q-${q.id}`} data-testid="exam-question">
            <p class="exam-q-prompt" id={`q-${q.id}`} lang={q.prompt ? target : undefined}>
              <strong>{n}.</strong> <span>{questionText(set, q, n)}</span>
            </p>
            <div class={`quiz-options${heardOnly(shown) ? ' exam-letters' : ''}`} lang={target}>
              {q.options.map((o, i) => (
                <button
                  key={i}
                  type="button"
                  class={`quiz-option${shown ? (i === q.answer ? ' right' : i === chosen ? ' wrong' : '') : chosen === i ? ' chosen' : ''}`}
                  aria-pressed={chosen === i}
                  disabled={shown}
                  onClick={() => onPick(q, i)}
                  data-testid="exam-option"
                  data-right={i === q.answer ? '' : undefined}
                >
                  {heardOnly(shown) ? <span>({LETTERS[i]})</span> : <><span class="focus-key" aria-hidden="true">({LETTERS[i]})</span> <span>{o}</span></>}
                </button>
              ))}
            </div>
            {shown && (
              <div class={`quiz-feedback ${chosen === q.answer ? 'good' : 'miss'}`} aria-live="polite" data-testid="exam-feedback">
                <span class="verdict">{chosen === q.answer ? `✓ ${t('exam.right')}` : `✗ ${t('exam.wrong', { letter: LETTERS[q.answer] })}`}</span>
                <BilingualText value={tx(q.why, settings.supportLang)} />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** What a question asks, in words: the questions of Parts 1, 2 and 6 have no text of their own. */
export const questionText = (set: ExamSet, q: ExamQuestion, n: number) =>
  set.part === 6 ? t('exam.blank', { n }) : set.part === 1 ? t('exam.listen.ask1', { last: LETTERS[optionCount(1) - 1] }) : set.part === 2 ? t('exam.listen.ask2', { last: LETTERS[optionCount(2) - 1] }) : (q.prompt ?? '').replace('___', '_______');

/** One miss in a review: what was heard or seen, the question, the learner's answer, the right one and why. */
export function Miss({ n, set, q, answers }: { n: number; set: ExamSet; q: ExamQuestion; answers: Record<string, number> }) {
  const { settings } = useProfile();
  return (
    <div class="exam-miss" data-testid="exam-miss">
      {set.picture ? <ExamPhoto picture={set.picture} /> : isListening(set.part) && <Transcript set={set} />}
      <p lang={q.prompt ? currentTarget() : undefined}><strong>{n}.</strong> <span>{questionText(set, q, n)}</span></p>
      <p class="small">
        {answers[q.id] === undefined ? t('exam.noAnswer') : t('exam.yours', { letter: LETTERS[answers[q.id]], text: q.options[answers[q.id]] })}
        {' · '}
        <strong>{t('exam.answer', { letter: LETTERS[q.answer], text: q.options[q.answer] })}</strong>
      </p>
      <BilingualText value={tx(q.why, settings.supportLang)} />
    </div>
  );
}

function ExamResults({ sets, answers, score, seconds, kind, mode, onAgain }: { sets: ExamSet[]; answers: Record<string, number>; score: ExamScore; seconds: number; kind: ExamKind; mode: ExamMode; onAgain: () => void }) {
  const pct = percent(score);
  const misses: { n: number; set: ExamSet; q: ExamQuestion }[] = [];
  let n = 0;
  for (const set of sets) for (const q of set.questions) {
    n++;
    if (answers[q.id] !== q.answer) misses.push({ n, set, q });
  }
  const guide = guideFor(pct);
  const onward = useNext({ kind: 'exam', id: `exam:${kind}` });
  const good = passOn(score.right, score.total);
  return (
    <div class="screen" data-testid="exam-results">
      <Head title={`📝 ${kindName(kind)}`} back={href.exam()} />
      <section class="card">
        <p class="exam-score" data-testid="exam-score">{t('exam.score', { right: score.right, total: score.total, pct })}</p>
        <p><strong>{guide === 'building' ? examText('exam.guide.building') : t(`exam.guide.${guide}`)}</strong></p>
        <p class="muted small">{t('exam.time', { time: clock(seconds) })}{score.unanswered ? ` · ${t('exam.unanswered', { n: score.unanswered })}` : ''}</p>
        {Object.keys(score.byPart).length > 1 && (
          <ul class="exam-parts">
            {EXAM_PARTS.filter((p) => score.byPart[p]).map((p) => (
              <li key={p}>{kindName(p)}: {score.byPart[p]!.right}/{score.byPart[p]!.total}</li>
            ))}
          </ul>
        )}
        <p class="muted small">{examText('exam.notScore')}</p>
      </section>
      {misses.length > 0 && (
        <section class="card" aria-labelledby="exam-review">
          <h2 id="exam-review" class="card-kicker">{t('exam.review')}</h2>
          {misses.map((m) => <Miss key={m.q.id} {...m} answers={answers} />)}
        </section>
      )}
      <NextCard next={onward} quiet={!good} />
      <div class="row">
        <a class="btn ghost" href={href.exam()} data-testid="exam-home-link">{t('exam.home')}</a>
        <button type="button" class={`btn${onward && good ? '' : ' primary'}`} onClick={onAgain} data-testid="exam-again">{t('exam.again')}</button>
        <HomeLink />
      </div>
      <p class="muted small">{examText('exam.disclaimer')} {mode === 'timed' ? '' : t('exam.tryTimed')}</p>
    </div>
  );
}
