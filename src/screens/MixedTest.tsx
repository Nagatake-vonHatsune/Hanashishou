// Mixed test (Exam practice, 試験対策): a timed, exam-style set drawn across concepts from the learnt language's Focus grammar
// packs and its reading bank (src/exam/mixed.ts), then results by idea (concept), weakest first, and a
// review of every miss. No feedback during the test; time up ends it. Never a test-score number (SPEC 8.3).

import { ui3, useClassActivity } from '../classlog/screens';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadFocusIndex, loadFocusPack } from '../content/loader';
import { t } from '../i18n';
import { HomeLink, NextCard, passOn, useNext } from '../next/NextCard';
import { currentTarget, type ExamRun } from '../store';
import { tx, txIn, parseFix } from '../focus/logic';
import { recordsFor } from '../focus/record';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import { conceptOf, dueMistakesFor, legacyQuestionId } from '../mistakes';
import { clock, guideFor, LETTERS, percent } from '../exam/logic';
import { buildMixedTest, focusWhy, MIXED_SIZES, mixedPool, pendingConcepts, scoreMixed, type MixedQuestion, type MixedScore, type MixedSize, type MixedSource } from '../exam/mixed';
import { mixedLast, saveMixedTest } from '../exam/record';
import type { ExamBank } from '../exam/types';
import type { GrammarPack } from '../focus/types';
import { skillOfConcept } from '../concepts';
import { examText, questionText, SetView } from './Exam';

/** The grammar packs the mixed test draws on (not practice-only packs such as the sounds pack). */
export async function loadMixedPacks(target: string = currentTarget()): Promise<GrammarPack[]> {
  const index = await loadFocusIndex(target);
  const ids = index.packs.filter((p) => p.kind === 'grammar' && !p.practice).map((p) => p.id);
  return Promise.all(ids.map((id) => loadFocusPack<GrammarPack>(id, target)));
}

/** A concept's name in the interface language, and the group it belongs to (a Focus pack's title, or Exam practice). */
export function conceptLabel(concept: string, packs: GrammarPack[], ui: string): { name: string; group: string } {
  if (concept.startsWith('exam:')) return { name: t(`exam.skill.${skillOfConcept(concept)}`), group: t('exam.title') };
  const [packId, topic] = concept.split(':');
  const pack = packs.find((p) => p.id === packId);
  return { name: txIn(pack?.topics[topic], ui) || concept, group: txIn(pack?.title, ui) };
}

function Head({ title }: { title: string }) {
  return (
    <header class="screen-head">
      <a class="icon-btn" href={href.exam()} aria-label={t('common.back')}>←</a>
      <h1>{title}</h1>
    </header>
  );
}

export function MixedTest({ bank, size, onAgain }: { bank: ExamBank; size: MixedSize; onAgain: () => void }) {
  const [packs, setPacks] = useState<GrammarPack[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    void loadMixedPacks().then(setPacks).catch(() => setError(true));
  }, []);
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!packs) return <div class="screen center">{t('common.loading')}</div>;
  return <MixedRun bank={bank} packs={packs} size={size} onAgain={onAgain} />;
}

function MixedRun({ bank, packs, size, onAgain }: { bank: ExamBank; packs: GrammarPack[]; size: MixedSize; onAgain: () => void }) {
  const { settings } = useProfile();
  const record = recordsFor(settings);
  const questions = useMemo(() => {
    const target = currentTarget();
    const pool = mixedPool(packs, bank, target);
    const byId = new Map(pool.map((s) => [s.id, s]));
    const pending = pendingConcepts(dueMistakesFor(target), (m) => conceptOf(m) ?? byId.get(legacyQuestionId(m))?.concept);
    return buildMixedTest(pool, MIXED_SIZES[size].questions, { pending, last: mixedLast() });
  }, [packs, bank, size]);
  const limit = MIXED_SIZES[size].seconds;
  useClassActivity({ kind: 'exam', ref: 'exam:mixed', title: ui3('exam.kind.mixed') });
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [started] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<{ score: MixedScore; seconds: number; timeUp: boolean } | null>(null);
  const left = limit - (now - started) / 1000;

  const finish = (timeUp = false) => {
    if (result) return;
    const score = scoreMixed(questions, answers);
    const seconds = Math.min(limit, Math.round((Date.now() - started) / 1000));
    const byConcept = Object.fromEntries(score.byConcept.map((c) => [c.concept, { right: c.right, total: c.total }]));
    const run: ExamRun = { at: Date.now(), kind: 'mixed', target: currentTarget(), size, mode: 'timed', right: score.right, total: score.total, seconds, byPart: {}, byConcept };
    saveMixedTest(questions, answers, run, { record, target: currentTarget() });
    setResult({ score, seconds, timeUp });
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (result) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [result]);
  useEffect(() => {
    if (!result && left <= 0) finish(true);
  }, [left]);

  if (!questions.length) return <div class="screen center"><p>{t('exam.empty')}</p></div>;
  const title = `📝 ${t('exam.kind.mixed')}`;
  if (result) return <MixedResults title={title} questions={questions} answers={answers} packs={packs} limit={limit} onAgain={onAgain} record={record} {...result} />;

  const q = questions[idx];
  const n = idx + 1;
  const answered = questions.filter((x) => answers[x.id] !== undefined).length;
  const last = idx === questions.length - 1;
  const pick = (i: number) => setAnswers((a) => ({ ...a, [q.id]: i }));
  const move = (to: number) => {
    setIdx(to);
    window.scrollTo(0, 0);
  };
  return (
    <div class="screen" data-testid="mixed-run" data-size={size}>
      <Head title={title} />
      <div class="exam-bar">
        <span class="muted small">
          {t('exam.mixed.progress', { n, total: questions.length })} · {t('exam.mixed.answered', { n: answered, total: questions.length })}
        </span>
        <span class={`exam-timer${left < 60 ? ' low' : ''}`} role="timer" aria-label={t('exam.timeLeft')} data-testid="exam-timer">⏱ {clock(left)}</span>
      </div>
      {!record && <p class="muted small" data-testid="mixed-class-note">{t('exam.mixed.classNote')}</p>}
      {q.set ? (
        <SetView set={q.set} first={n} answers={answers} mode="timed" onPick={(_, i) => pick(i)} />
      ) : (
        <FocusQuestion q={q} n={n} chosen={answers[q.id]} onPick={pick} />
      )}
      <div class="row exam-nav">
        {idx > 0 && <button type="button" class="btn ghost" onClick={() => move(idx - 1)} data-testid="exam-back">{t('exam.prev')}</button>}
        {!last && <button type="button" class="btn primary" onClick={() => move(idx + 1)} data-testid="exam-next">{t('exam.next')}</button>}
        {last && <button type="button" class="btn primary" onClick={() => finish()} data-testid="exam-finish">{t('exam.finish')}</button>}
      </div>
      {last && answered < questions.length && <p class="muted small">{t('exam.mixed.blankWarn', { n: questions.length - answered })}</p>}
    </div>
  );
}

/** A fix item's option text: "" deletes the underlined word. */
const optionLabel = (q: MixedQuestion, text: string) => {
  if (text !== '' || q.source.src !== 'focus' || q.source.item.type !== 'fix') return text;
  const parts = parseFix(q.source.item.sentence);
  return t('focus.fix.delete', { word: parts.tokens[parts.wrong] ?? '' });
};

/** The sentence of a Focus item as the test shows it: the gap as a line, or the wrong part underlined. */
function FocusSentence({ source }: { source: Extract<MixedSource, { src: 'focus' }> }) {
  const item = source.item;
  if (item.type === 'choose') return <>{item.prompt.replace('___', '_______')}</>;
  const m = /^(.*?)\[([^\]]+)\](.*)$/.exec(item.sentence);
  if (!m) return <>{item.sentence}</>;
  return (
    <>
      {m[1]}
      <u class="mixed-wrong">{m[2]}</u>
      {m[3]}
    </>
  );
}

function FocusQuestion({ q, n, chosen, onPick }: { q: MixedQuestion; n: number; chosen?: number; onPick: (i: number) => void }) {
  const source = q.source as Extract<MixedSource, { src: 'focus' }>;
  return (
    <section class="exam-q" aria-labelledby={`q-${q.id}`} data-testid="exam-question">
      <ActionLine kind="pick" text={t(source.item.type === 'fix' ? 'exam.mixed.fix' : 'exam.mixed.choose')} />
      <p class="exam-q-prompt" id={`q-${q.id}`} lang={currentTarget()}>
        <strong>{n}.</strong> <FocusSentence source={source} />
      </p>
      <div class="quiz-options" lang={currentTarget()}>
        {q.options.map((o, i) => (
          <button
            key={i}
            type="button"
            class={`quiz-option${chosen === i ? ' chosen' : ''}`}
            aria-pressed={chosen === i}
            onClick={() => onPick(i)}
            data-testid="exam-option"
            data-right={i === q.answer ? '' : undefined}
          >
            <span class="focus-key" aria-hidden="true">({LETTERS[i]})</span> {optionLabel(q, o)}
          </button>
        ))}
      </div>
    </section>
  );
}

function MixedResults(props: {
  title: string;
  questions: MixedQuestion[];
  answers: Record<string, number>;
  packs: GrammarPack[];
  score: MixedScore;
  seconds: number;
  limit: number;
  timeUp: boolean;
  record: boolean;
  onAgain: () => void;
}) {
  const { title, questions, answers, packs, score, seconds, limit, timeUp, record, onAgain } = props;
  const { settings } = useProfile();
  const ui = settings.uiLang;
  const pct = percent(score);
  const misses = questions.map((q, i) => ({ q, n: i + 1 })).filter(({ q }) => answers[q.id] !== q.answer);
  const onward = useNext({ kind: 'exam', id: 'exam:mixed' });
  const good = passOn(score.right, score.total);
  return (
    <div class="screen" data-testid="exam-results">
      <Head title={title} />
      <section class="card">
        {timeUp && <p data-testid="mixed-time-up"><strong>{t('exam.mixed.timeUp')}</strong></p>}
        <p class="exam-score" data-testid="exam-score">{t('exam.score', { right: score.right, total: score.total, pct })}</p>
        <p><strong>{guideFor(pct) === 'building' ? examText('exam.guide.building') : t(`exam.guide.${guideFor(pct)}`)}</strong></p>
        <p class="muted small">
          {t('exam.mixed.time', { time: clock(seconds), limit: clock(limit) })}
          {score.unanswered ? ` · ${t('exam.unanswered', { n: score.unanswered })}` : ''}
        </p>
        <p class="muted small">{examText('exam.notScore')}</p>
      </section>
      <section class="card" aria-labelledby="mixed-by-idea" data-testid="mixed-by-idea">
        <h2 id="mixed-by-idea" class="card-kicker">{t('exam.mixed.byIdea')}</h2>
        <p class="muted small">{t('exam.mixed.byIdea.hint')}</p>
        <ul class="mixed-ideas">
          {score.byConcept.map((c) => {
            const label = conceptLabel(c.concept, packs, ui);
            const tone = c.right === c.total ? 'good' : c.right === 0 ? 'miss' : 'part';
            return (
              <li key={c.concept} class={`mixed-idea ${tone}`} data-testid="mixed-idea" data-concept={c.concept}>
                <span class="mixed-idea-score">{c.right}/{c.total}</span>
                <span>
                  {label.name} <span class="muted small">· {label.group}</span>
                </span>
              </li>
            );
          })}
        </ul>
        {record && misses.length > 0 && (
          <p class="small">
            <a href={href.games('mistakes')} data-testid="mixed-redo-link">🔁 {t('games.mistakes')}</a> · <span class="muted">{t('exam.mixed.redoHint')}</span>
          </p>
        )}
      </section>
      {misses.length > 0 && (
        <section class="card" aria-labelledby="exam-review">
          <h2 id="exam-review" class="card-kicker">{t('exam.review')}</h2>
          {misses.map(({ q, n }) => {
            const a = answers[q.id];
            const s = q.source;
            const label = conceptLabel(q.concept, packs, ui);
            return (
              <div key={q.id} class="exam-miss" data-testid="exam-miss">
                <p class="muted small">{label.name}</p>
                <p lang={currentTarget()}>
                  <strong>{n}.</strong>{' '}
                  {s.src === 'focus' ? <FocusSentence source={s} /> : <span>{questionText(s.set, s.q, n)}</span>}
                </p>
                <p class="small">
                  {a === undefined ? t('exam.noAnswer') : t('exam.yours', { letter: LETTERS[a], text: optionLabel(q, q.options[a]) })}
                  {' · '}
                  <strong>{t('exam.answer', { letter: LETTERS[q.answer], text: optionLabel(q, q.options[q.answer]) })}</strong>
                </p>
                {s.src === 'focus' ? (
                  <>
                    {a !== undefined && <BilingualText value={tx(focusWhy(q, a), settings.supportLang)} />}
                    <BilingualText value={tx(focusWhy(q, q.answer), settings.supportLang)} />
                  </>
                ) : (
                  <BilingualText value={tx(s.q.why, settings.supportLang)} />
                )}
              </div>
            );
          })}
        </section>
      )}
      <NextCard next={onward} quiet={!good} />
      <div class="row">
        <a class="btn ghost" href={href.exam()} data-testid="exam-home-link">{t('exam.home')}</a>
        <button type="button" class={`btn${onward && good ? '' : ' primary'}`} onClick={onAgain} data-testid="exam-again">{t('exam.mixed.again')}</button>
        <HomeLink />
      </div>
      <p class="muted small">{examText('exam.disclaimer')}</p>
    </div>
  );
}
