// Lesson mode items, one component per format: (a) choice, (b) spot the error, (c) near-miss pair, (d) find the slip.
// Every option carries a verdict: correct ones show their level (≈ B1, B2, C1), wrong ones (red) their error type and a
// short note, blunt ones (amber: good English, too direct for the situation) a note and the softer version. Once the
// answer is in, every option shows its meaning (the key word, what it means here, why it fits or not), whatever the
// learner picked. Wrong and blunt sentences are never read aloud. No fail state: a wrong pick explains and goes on.
// Keys (class view and keyboards): 1 to 4 choose, Next reveals first and then moves on, R reveals, P plays.

import { currentTarget } from '../store';
import { useMemo, useState } from 'preact/hooks';
import { t } from '../i18n';
import { say } from '../app/say';
import { useProfile } from '../app/hooks';
import { BilingualText } from '../nodes/BilingualText';
import { tx } from './logic';
import { choiceScore, notRight, SPOT_VALUES, type SpotRating } from './lesson';
import { useFocusKeys } from './keys';
import { Meaning } from './ui';
import { errorKey, type FocusBand, type LessonItem, type LessonOption } from './types';

/** A stable shuffle per item, so options do not jump on re-render (the same idea as GrammarItem). */
export function shuffledIdx(n: number, seed: string) {
  let s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 1;
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const cefr = (b: number) => t(`focus.cefr.${b}`);

export function Say({ text }: { text: string }) {
  return (
    <span class="row lesson-say">
      <button type="button" class="icon-btn" aria-label={t('speech.replay')} title={t('speech.replay')} onClick={() => say(text)}>🔊</button>
      <button type="button" class="icon-btn" aria-label={t('speech.slow')} title={t('speech.slow')} onClick={() => say(text, true)}>🐢</button>
    </span>
  );
}

/** The slip format is about the learners' first language: Japanese speakers (English and Malay learners), Malay
 *  speakers (Japanese learners). */
const slipKey = (key: string) => (currentTarget() === 'ja' ? `${key}.ja` : key);

export function ErrorChip({ error }: { error?: string }) {
  if (error === 'blunt') return <BluntChip />;
  if (!error) return null;
  const key = errorKey(error, currentTarget());
  return <span class="lesson-error" data-testid="lesson-error-type" data-error={error} title={t(`${key}.why`)}>⚠ {t(key)}</span>;
}

/** Good English, but too direct for this situation (amber, not red). */
export function BluntChip() {
  return <span class="lesson-blunt" data-testid="lesson-blunt" title={t('lesson.blunt.why')}>◐ {t('lesson.blunt')}</span>;
}

/** The class for an option's verdict: right (green), wrong (red) or blunt (amber). */
export const verdictClass = (o: { verdict?: string }) => (o.verdict === 'correct' ? 'right' : o.verdict === 'blunt' ? 'blunt' : 'wrong');
const MARK = { right: '✓', wrong: '✗', blunt: '◐' } as const;
const textClass = { right: '', wrong: 'lesson-wrong-text', blunt: 'lesson-blunt-text' } as const;

/** One option after the answer: ✓ with its level, ✗ with the error type, or ◐ too blunt; then its meaning, the
 *  note and the fix (for a blunt option, the softer version). */
function Verdict({ o, mine, hideFix }: { o: LessonOption; mine?: 'ok' | 'miss'; hideFix?: boolean }) {
  const profile = useProfile();
  const sl = profile.settings.supportLang;
  const ok = o.verdict === 'correct';
  const v = verdictClass(o);
  return (
    <li class={`lesson-verdict ${v}${mine ? ` judged-${mine}` : ''}`} data-testid="lesson-verdict" data-verdict={o.verdict}>
      <div class="lesson-verdict-head">
        <strong lang={currentTarget()} class={textClass[v]}>{MARK[v]} {o.text}</strong>
        {ok ? <span class={`focus-band b${o.band}`} data-testid="lesson-level">{cefr(o.band as number)}</span> : v === 'blunt' ? <BluntChip /> : <ErrorChip error={o.error} />}
        {ok && <Say text={o.text} />}
        {mine && <span class="lesson-mine muted small">{t(mine === 'ok' ? 'lesson.mine.ok' : 'lesson.mine.miss')}</span>}
      </div>
      <Meaning value={o.meaning} />
      {ok && o.why && <BilingualText value={tx(o.why, sl)} />}
      {!ok && o.note && <BilingualText value={tx(o.note, sl)} />}
      {!ok && o.fix && !hideFix && (
        <p class="lesson-fix" lang={currentTarget()}><strong>→ {v === 'blunt' ? `${t('lesson.blunt.softer')} ` : ''}{o.fix}</strong> <Say text={o.fix} /></p>
      )}
    </li>
  );
}

const byBand = (opts: LessonOption[]) => opts.filter((o) => o.verdict === 'correct').sort((a, b) => (a.band ?? 0) - (b.band ?? 0));

/** Plays the next correct sentence each time (P): the answers, lowest level first. Never a wrong one. */
function usePlayer(texts: string[]) {
  const [n, setN] = useState(-1);
  return () => {
    if (!texts.length) return;
    const next = (n + 1) % texts.length;
    setN(next);
    void say(texts[next]);
  };
}

export interface LessonItemProps {
  item: LessonItem;
  onDone: (score: number) => void;
  /** Stepping back to an item already done: shown answered, scored by nobody. */
  review?: boolean;
}

function Rule({ item }: { item: LessonItem }) {
  const profile = useProfile();
  if (!item.rule) return null;
  return (
    <div class="focus-rule">
      <span class="card-kicker">📐 {t('focus.rule')}</span>
      <BilingualText value={tx(item.rule, profile.settings.supportLang)} />
    </div>
  );
}

function NextBtn({ onClick }: { onClick: () => void }) {
  return <button type="button" class="btn primary" onClick={onClick} data-testid="lesson-next">{t('focus.next')}</button>;
}

// ---------- (a) choice: tap every sentence that works ----------

function Choice({ item, onDone, review }: LessonItemProps) {
  const order = useMemo(() => shuffledIdx(item.options.length, item.id), [item.id]);
  const [sel, setSel] = useState<number[]>([]);
  const [checked, setChecked] = useState(!!review);
  const [revealed, setRevealed] = useState(!!review);
  const toggle = (i: number) => !checked && setSel(sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i]);
  const score = revealed ? 0 : choiceScore(item, sel);
  const finish = () => checked && onDone(score);
  const reveal = () => { if (!checked) { setRevealed(true); setChecked(true); } };
  const play = usePlayer(byBand(item.options).map((o) => o.text));
  useFocusKeys({
    choose: (n) => order[n] !== undefined && toggle(order[n]),
    enter: () => (checked ? finish() : sel.length && setChecked(true)),
    reveal,
    // Next checks what is selected (or reveals, if nothing is), then moves on.
    next: () => (checked ? finish() : sel.length ? setChecked(true) : reveal()),
    play: () => (checked ? play() : item.prompt && void say(item.prompt)),
  });
  const right = item.options.filter((o, i) => (o.verdict === 'correct') === sel.includes(i)).length;
  return (
    <>
      {item.prompt && <p class="lesson-prompt" lang={currentTarget()}>{item.prompt}</p>}
      <p class="muted small">{t('lesson.choice.how')}</p>
      <div class="quiz-options" lang={currentTarget()} role="group">
        {order.map((i, n) => {
          const o = item.options[i];
          const on = sel.includes(i);
          const cls = checked ? ` ${verdictClass(o)}` : on ? ' picked' : '';
          return (
            <button key={i} type="button" class={`quiz-option lesson-option${cls}`} aria-pressed={on} disabled={checked} onClick={() => toggle(i)} data-testid="lesson-option" data-verdict={o.verdict}>
              <span class="focus-key" aria-hidden="true">{n + 1}</span> {checked ? `${MARK[verdictClass(o)]} ` : on ? '☑ ' : '☐ '}{o.text}
            </button>
          );
        })}
      </div>
      {!checked && (
        <button type="button" class="btn primary" disabled={!sel.length} onClick={() => setChecked(true)} data-testid="lesson-check">{t('lesson.check')}</button>
      )}
      {checked && (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict" data-testid="lesson-result">{revealed ? `👁 ${t('focus.revealed')}` : right === item.options.length ? `✓ ${t('lesson.allRight')}` : t('lesson.judged', { n: right, total: item.options.length })}</span>
          <ul class="lesson-verdicts">
            {order.map((i) => <Verdict key={i} o={item.options[i]} mine={revealed ? undefined : (item.options[i].verdict === 'correct') === sel.includes(i) ? 'ok' : 'miss'} />)}
          </ul>
          <Rule item={item} />
          <NextBtn onClick={finish} />
        </div>
      )}
    </>
  );
}

// ---------- (c) near-miss pair: pick the right one, then see why ----------

function Pair({ item, onDone, review }: LessonItemProps) {
  const order = useMemo(() => shuffledIdx(item.options.length, item.id), [item.id]);
  const [pick, setPick] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(!!review);
  const done = pick !== null || revealed;
  const good = pick !== null && item.options[pick].verdict === 'correct' && !revealed;
  const blunt = pick !== null && item.options[pick].verdict === 'blunt' && !revealed;
  const finish = () => done && onDone(good ? 1 : 0);
  const play = usePlayer(byBand(item.options).map((o) => o.text));
  useFocusKeys({
    choose: (n) => !done && order[n] !== undefined && setPick(order[n]),
    enter: finish,
    reveal: () => !done && setRevealed(true),
    next: () => (done ? finish() : setRevealed(true)),
    play: () => done && play(),
  });
  return (
    <>
      <p class="lesson-prompt">{item.prompt ? <span lang={currentTarget()}>{item.prompt}</span> : t('lesson.pair.how')}</p>
      <div class="quiz-options lesson-pair" lang={currentTarget()}>
        {order.map((i, n) => {
          const o = item.options[i];
          const cls = done ? ` ${verdictClass(o)}` : '';
          return (
            <button key={i} type="button" class={`quiz-option lesson-option${cls}${pick === i ? ' picked' : ''}`} disabled={done} onClick={() => setPick(i)} data-testid="lesson-option" data-verdict={o.verdict}>
              <span class="focus-key" aria-hidden="true">{n + 1}</span> {o.text}
            </button>
          );
        })}
      </div>
      {done && (
        <div class={`quiz-feedback ${good || revealed ? 'good' : blunt ? 'blunt' : 'miss'}`} aria-live="polite">
          <span class="verdict" data-testid="lesson-result">{revealed ? `👁 ${t('focus.revealed')}` : good ? `✓ ${t('focus.right')}` : blunt ? `◐ ${t('lesson.pair.blunt')}` : `✗ ${t('lesson.pair.miss')}`}</span>
          <ul class="lesson-verdicts">
            {byBand(item.options).concat(item.options.filter(notRight)).map((o) => <Verdict key={o.text} o={o} />)}
          </ul>
          <Rule item={item} />
          <NextBtn onClick={finish} />
        </div>
      )}
    </>
  );
}

// ---------- (b) spot the error: say the fixed sentence aloud, then see the model answer ----------

const SPOT_RATINGS: SpotRating[] = ['right', 'nearly', 'notYet'];

function Spot({ item, onDone, review }: LessonItemProps) {
  const wrong = item.options.find(notRight);
  const blunt = wrong?.verdict === 'blunt';
  const models = byBand(item.options);
  const [shown, setShown] = useState(!!review);
  const play = usePlayer(models.map((o) => o.text));
  const rate = (r: SpotRating) => shown && onDone(SPOT_VALUES[r]);
  useFocusKeys({
    choose: (n) => (shown && SPOT_RATINGS[n] ? rate(SPOT_RATINGS[n]) : undefined),
    reveal: () => setShown(true),
    // In class, Next shows the answer, then moves on without a rating (a revealed answer scores 0).
    next: () => (shown ? onDone(0) : setShown(true)),
    enter: () => (shown ? undefined : setShown(true)),
    play: () => shown && play(),
  });
  return (
    <>
      {item.prompt && <p class="muted" lang={currentTarget()}>{item.prompt}</p>}
      <p class={`lesson-spot-sentence${blunt ? ' blunt' : ''}`} lang={currentTarget()} data-testid="lesson-spot-sentence">{wrong?.text}</p>
      <p class="lesson-say-aloud">🗣️ {t(blunt ? 'lesson.spot.howBlunt' : 'lesson.spot.how')}</p>
      {!shown ? (
        <button type="button" class="btn primary" onClick={() => setShown(true)} data-testid="lesson-show">👁 {t('lesson.spot.show')}</button>
      ) : (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="card-kicker">{t('lesson.spot.model')}</span>
          <ul class="lesson-verdicts">
            {models.map((o) => <Verdict key={o.text} o={o} />)}
            {wrong && <Verdict o={wrong} />}
          </ul>
          <Rule item={item} />
          {review ? (
            <NextBtn onClick={() => onDone(0)} />
          ) : (
            <>
              <p>{t('lesson.spot.rate')}</p>
              <div class="row rate" role="group" aria-label={t('lesson.spot.rate')}>
                {SPOT_RATINGS.map((r, n) => (
                  <button key={r} type="button" class="btn" onClick={() => rate(r)} data-testid={`lesson-rate-${r}`}>
                    <span class="focus-key" aria-hidden="true">{n + 1}</span> {t(`lesson.spot.${r}`)}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

// ---------- (d) find the slip: one line of the message has a typical Japanese-speaker mistake ----------

function Slip({ item, onDone, review }: LessonItemProps) {
  const profile = useProfile();
  const l1 = item.kind === 'slip' ? item.l1 : undefined;
  const wrongAt = item.options.findIndex(notRight);
  const blunt = item.options[wrongAt]?.verdict === 'blunt';
  const [taps, setTaps] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(!!review);
  const found = taps.includes(wrongAt) || revealed;
  const tap = (i: number) => !found && !taps.includes(i) && setTaps([...taps, i]);
  const finish = () => found && onDone(!revealed && taps[0] === wrongAt ? 1 : 0);
  const fixed = item.options.map((o) => (notRight(o) ? (o.fix ?? '') : o.text)).join(' ');
  useFocusKeys({
    choose: (n) => n < item.options.length && tap(n),
    enter: finish,
    reveal: () => !found && setRevealed(true),
    next: () => (found ? finish() : setRevealed(true)),
    play: () => found && void say(fixed),
  });
  const lastTap = taps[taps.length - 1];
  return (
    <>
      <p class="muted small">{t(slipKey('lesson.slip.how'))}</p>
      <ol class="lesson-lines" lang={currentTarget()}>
        {item.options.map((o, i) => {
          const isWrong = i === wrongAt;
          const cls = found && isWrong ? ` found${blunt ? ' blunt' : ''}` : taps.includes(i) ? ' fine' : '';
          return (
            <li key={i}>
              <button type="button" class={`lesson-line${cls}`} disabled={found || taps.includes(i)} onClick={() => tap(i)} data-testid="lesson-line" data-verdict={o.verdict}>
                <span class="focus-key" aria-hidden="true">{i + 1}</span> <span class={found && isWrong ? textClass[verdictClass(o)] : ''}>{o.text}</span>
                {found && isWrong && <span class="lesson-fix-inline"> → <strong>{o.fix}</strong></span>}
              </button>
            </li>
          );
        })}
      </ol>
      {!found && lastTap !== undefined && <p class="quiz-feedback miss" aria-live="polite"><span class="verdict">✗ {t('lesson.slip.fine')}</span></p>}
      {found && (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict" data-testid="lesson-result">{revealed ? `👁 ${t('focus.revealed')}` : taps[0] === wrongAt ? `✓ ${t('focus.right')}` : `✓ ${t('focus.gotIt')}`}</span>
          {/* The slip first, then every other line with its meaning (format d shows them all, as the others do). */}
          <ul class="lesson-verdicts">
            <Verdict o={item.options[wrongAt]} hideFix />
            {item.options.map((o, i) => (i === wrongAt ? null : <Verdict key={i} o={o} />))}
          </ul>
          {l1 && (
            <div class="lesson-l1" data-testid="lesson-l1">
              <span class="card-kicker">{currentTarget() === 'ja' ? '🇲🇾' : '🇯🇵'} {t(slipKey('lesson.slip.l1'))}</span>
              <BilingualText value={tx(l1, profile.settings.supportLang)} />
            </div>
          )}
          <p class="lesson-fixed" lang={currentTarget()}>{fixed} <Say text={fixed} /></p>
          <Rule item={item} />
          <NextBtn onClick={finish} />
        </div>
      )}
    </>
  );
}

const VIEWS = { choice: Choice, pair: Pair, spot: Spot, slip: Slip } as const;

/** The item card: level, format and situation, then the task. */
export function LessonItemView({ item, onDone, review }: LessonItemProps) {
  const View = VIEWS[item.kind];
  return (
    <article class="card focus-item lesson-item" data-testid={`lesson-item-${item.kind}`} data-item={item.id}>
      <div class="focus-item-head">
        <span class={`focus-band b${item.band}`}>{cefr(item.band as FocusBand)}</span>
        <span class="card-kicker">{t(`lesson.format.${item.kind}`)}</span>
      </div>
      {item.context && <p class="focus-context">🏢 {item.context}</p>}
      <View item={item} onDone={onDone} review={review} />
    </article>
  );
}
