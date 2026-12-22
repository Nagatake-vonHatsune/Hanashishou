// Level Check (placement): a short adaptive test that estimates a CEFR level, shows the matching IELTS or JLPT
// range where an official table exists, and suggests a starting band. Rules live in src/levelcheck.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadCheckBank } from '../content/loader';
import { t, cl } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { say } from '../app/say';
import { initialLevel } from '../level';
import { canListen, currentTarget, getProfile, update, type LevelCheckRecord } from '../store';
import {
  answer, CHECK_LENGTHS, currentSkill, isFinished, LENGTHS, levelName, newCheck, nextItem, orderCorrect, orderTiles, outcome, progressOf, recentIds, shuffleOptions, skipSkill,
  START_LEVEL, stopSkill, warmupStart, type CheckLength, type CheckState, type LevelIndex,
} from '../levelcheck';
import { CEFR_LEVELS, CHECK_SKILLS, type Band, type CheckItem, type WarmupWord } from '../content/types';
import { ActionLine } from '../nudge/ActionLine';
import { FeedbackSheet, feedbackContext } from '../feedback/FeedbackSheet';

export function LevelCheck({ resultId }: { resultId?: string }) {
  const profile = useProfile();
  const record = resultId ? profile.levelChecks.find((r) => r.id === resultId) : undefined;
  if (resultId) {
    return record ? (
      <CheckResult record={record} />
    ) : (
      <div class="screen center">
        <p>{t('results.missing')}</p>
        <a class="btn" href={href.home()}>{t('common.home')}</a>
      </div>
    );
  }
  return <CheckRun />;
}

function CheckRun() {
  const [items, setItems] = useState<CheckItem[] | null>(null);
  const [state, setState] = useState<CheckState | null>(null);
  const [item, setItem] = useState<CheckItem | null>(null);
  const [feedback, setFeedback] = useState(false);
  const [pending, setPending] = useState<boolean | null>(null); // answered right/wrong; waiting for "knew it / guessed"
  const [warmup, setWarmup] = useState<WarmupWord[]>([]);
  const [length, setLength] = useState<CheckLength>('standard');
  const [phase, setPhase] = useState<'intro' | 'warmup'>('intro');
  const [startNote, setStartNote] = useState<{ start: number; fakes: number } | null>(null);
  const target = currentTarget();
  useEffect(() => {
    void loadCheckBank(target).then((b) => {
      setItems(b.items);
      setWarmup(b.warmup ?? []);
    });
  }, [target]);
  const begin = (start: number, fakes = 0) => {
    setStartNote({ start, fakes });
    advance(newCheck({ length, start }));
  };

  const shuffled = useMemo(() => (item ? shuffleOptions(item) : null), [item]);
  const tiles = useMemo(() => (item?.kind === 'order' ? orderTiles(item) : []), [item]);

  // Questions from the last check in this language wait until the fresh ones run out.
  const [recent] = useState(() => recentIds(getProfile().levelChecks ?? [], target));
  const advance = (s: CheckState) => {
    let next = s;
    let it = nextItem(next, items!, Math.random, recent);
    while (!it && !isFinished(next)) {
      next = skipSkill(next);
      it = nextItem(next, items!, Math.random, recent);
    }
    if (isFinished(next)) {
      const o = outcome(next);
      const rec: LevelCheckRecord = { id: `lc-${Date.now().toString(36)}`, at: Date.now(), target, ...o, length: next.length, start: next.start, ids: next.answers.map((a) => a.id) };
      update('levelChecks', (list) => [...(list ?? []), rec].slice(-50));
      location.hash = href.check({ resultId: rec.id });
      return;
    }
    setState(next);
    setItem(it);
    setPending(null);
  };

  if (!items) return <div class="screen center">{t('common.loading')}</div>;

  if ((!state || !item || !shuffled) && phase === 'warmup') {
    return <Warmup words={warmup} lang={target} onDone={(known) => { const w = warmupStart(warmup, known); begin(w.start, w.fakes); }} />;
  }

  if (!state || !item || !shuffled) {
    return (
      <div class="screen level-check">
        <header class="screen-head">
          <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
          <h1>📏 {t('lc.title')}</h1>
        </header>
        <Mascot line={t('lc.mascot.intro')} />
        <p>{t('lc.intro')}</p>
        <ol class="lc-parts">
          {LENGTHS[length].skills.map((k) => (
            <li key={k}>
              <strong>{t(`lc.skill.${k}`)}</strong>
              <span class="muted small"> · {t(`lc.skill.${k}.hint`)}</span>
            </li>
          ))}
        </ol>
        <p class="muted small">{t('lc.intro.unsure')}</p>
        <div class="option-row" data-option="lc-length">
          <div class="option-label">{t('lc.length')}</div>
          <div class="segmented">
            {CHECK_LENGTHS.map((l) => (
              <button key={l} type="button" class={`btn small${length === l ? ' primary' : ''}`} aria-pressed={length === l} data-testid={`lc-length-${l}`} onClick={() => setLength(l)}>
                {t(`lc.length.${l}`)}
              </button>
            ))}
          </div>
          <p class="muted small">{t(`lc.length.${length}.hint`)}</p>
        </div>
        <button type="button" class="btn primary wide" data-testid="lc-start" onClick={() => (warmup.length ? setPhase('warmup') : begin(START_LEVEL))}>
          ▶ {t('lc.start')}
        </button>
        {warmup.length > 0 && (
          <button type="button" class="link-btn small muted" data-testid="lc-skip-warmup" onClick={() => begin(START_LEVEL)}>{t('lc.warmup.skip')}</button>
        )}
      </div>
    );
  }

  const skill = currentSkill(state)!;
  const part = state.skill + 1;
  const pct = Math.round(progressOf(state) * 100);
  const done = state.answers.filter((a) => a.skill === skill).length;
  // Picking an answer asks how sure the student is; "Not sure" counts as wrong straight away.
  const choose = (i: number | null) => (i === null ? advance(answer(state, item, false, false)) : setPending(i === shuffled.answer));
  const rate = (sure: boolean) => advance(answer(state, item, !!pending, sure));

  return (
    <div class="screen level-check">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <div>
          <h1>{t(`lc.skill.${skill}`)}</h1>
          <div class="muted small">{t('lc.partOf', { n: part, total: state.skills.length })} · {t('lc.question', { n: done + 1 })} · {CEFR_LEVELS[state.progress[skill].level]}</div>
        </div>
      </header>
      <div class="lc-overall" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={t('lc.progress')} data-testid="lc-progress">
        <span class="bar-track"><span class="bar-fill" style={{ width: `${pct}%` }} /></span>
        <span class="muted small">{t('lc.progress.pct', { n: pct })}</span>
      </div>
      <div class="lc-progress" aria-hidden="true">
        {state.skills.map((k, i) => <span key={k} class={i + 1 < part ? 'done' : i + 1 === part ? 'now' : ''} />)}
      </div>
      {startNote && state.answers.length === 0 && (
        <p class="card lc-start-note" data-testid="lc-start-note">
          🦁 {t('lc.warmup.startAt', { level: CEFR_LEVELS[startNote.start] })}
          {startNote.fakes > 0 && <span class="muted small"> {t('lc.warmup.fakes', { n: startNote.fakes })}</span>}
        </p>
      )}
      {item.kind === 'order' ? <ActionLine kind="build" button="lc.order.done" /> : <ActionLine kind="pick" text={t(`lc.skill.${skill}.hint`)} />}
      <div class="lc-question" lang={target} data-testid="lc-question" data-level={item.level}>
        {item.passage && <div class="lc-passage">{item.passage}</div>}
        {item.who && <div class="lc-who">{item.who}</div>}
        <p class={`lc-prompt${skill === 'situations' ? ' said' : ''}`}>
          {item.prompt}
          {skill === 'situations' && canListen() && (
            <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(item.prompt)}>🔊</button>
          )}
        </p>
      </div>
      {pending !== null ? (
        <div class="lc-sure card" data-testid="lc-sure">
          <p><strong>{t('lc.sure.q')}</strong></p>
          <p class="muted small">{t('lc.sure.why')}</p>
          <div class="row">
            <button type="button" class="btn primary" data-testid="lc-knew" onClick={() => rate(true)}>✅ {t('lc.sure.knew')}</button>
            <button type="button" class="btn" data-testid="lc-guessed" onClick={() => rate(false)}>🎲 {t('lc.sure.guessed')}</button>
          </div>
        </div>
      ) : item.kind === 'order' ? (
        <OrderQuestion key={item.id} tiles={tiles} lang={target} onDone={(placed) => setPending(orderCorrect(item, placed))} onUnsure={() => choose(null)} />
      ) : (
        <div class="lc-options" lang={target}>
          {shuffled.options.map((o, i) => (
            <button key={`${item.id}-${i}`} type="button" class="btn wide lc-option" data-testid="lc-option" onClick={() => choose(i)}>
              {o}
            </button>
          ))}
          <button type="button" class="btn ghost wide" data-testid="lc-unsure" onClick={() => choose(null)}>🤔 {t('lc.unsure')}</button>
        </div>
      )}
      {pending === null && (
        <button type="button" class="link-btn small" data-testid="lc-too-hard" onClick={() => advance(stopSkill(state))}>
          🛑 {state.skill + 1 < state.skills.length ? t('lc.tooHard') : t('lc.tooHard.last')}
        </button>
      )}
      <button type="button" class="link-btn small muted" onClick={() => setFeedback(true)}>💬 {t('fb.question')}</button>
      {feedback && (
        <FeedbackSheet
          context={feedbackContext({ screen: 'levelcheck' })}
          lines={[{ kind: 'question', itemId: item.id, text: [item.passage, item.prompt].filter(Boolean).join(' / ') }]}
          onClose={() => setFeedback(false)}
        />
      )}
    </div>
  );
}

/** Warm-up: tap the verbs and phrases you know. A few are made up, to keep everyone honest. */
function Warmup({ words, lang, onDone }: { words: WarmupWord[]; lang: string; onDone: (known: Set<string>) => void }) {
  const [known, setKnown] = useState<Set<string>>(new Set());
  // a stable mixed order, so levels are not in a row
  const order = useMemo(() => [...words].sort((a, b) => hash(a.text) - hash(b.text)), [words]);
  const toggle = (w: string) => {
    const next = new Set(known);
    if (next.has(w)) next.delete(w);
    else next.add(w);
    setKnown(next);
  };
  return (
    <div class="screen level-check" data-testid="lc-warmup">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>👋 {t('lc.warmup.title')}</h1>
      </header>
      <p>{t('lc.warmup.intro')}</p>
      <p class="muted small">{t('lc.warmup.honest')}</p>
      {(['verb', 'phrase'] as const).map((kind) => (
        <section key={kind}>
          <h2 class="small">{t(`lc.warmup.${kind}s`)}</h2>
          <div class="chips lc-words" lang={lang}>
            {order.filter((w) => w.kind === kind).map((w) => (
              <button key={w.text} type="button" class={`chip${known.has(w.text) ? ' on' : ''}`} aria-pressed={known.has(w.text)} data-testid="lc-word" onClick={() => toggle(w.text)}>
                {known.has(w.text) ? '✓ ' : ''}{w.text}
              </button>
            ))}
          </div>
        </section>
      ))}
      <button type="button" class="btn primary wide" data-testid="lc-warmup-done" onClick={() => onDone(known)}>
        ▶ {known.size ? t('lc.warmup.done', { n: known.size }) : t('lc.warmup.none')}
      </button>
    </div>
  );
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 1000003, 7);

/** Word-order question: tap the tiles in order; tap a placed tile to take it back. */
function OrderQuestion({ tiles, lang, onDone, onUnsure }: { tiles: string[]; lang: string; onDone: (placed: string[]) => void; onUnsure: () => void }) {
  const [placed, setPlaced] = useState<number[]>([]);
  const all = placed.length === tiles.length;
  return (
    <div class="lc-order" lang={lang} data-testid="lc-order">
      <div class="sb-answer">
        {placed.length ? placed.map((i) => (
          <button key={i} type="button" class="tile placed" onClick={() => setPlaced(placed.filter((x) => x !== i))}>{tiles[i]}</button>
        )) : <span class="muted small">{t('lc.order.hint')}</span>}
      </div>
      <div class="sb-tiles">
        {tiles.map((w, i) => (
          <button key={i} type="button" class={`tile${placed.includes(i) ? ' used' : ''}`} disabled={placed.includes(i)} data-testid="lc-tile" onClick={() => setPlaced([...placed, i])}>{w}</button>
        ))}
      </div>
      <div class="lc-options">
        <button type="button" class="btn primary wide" disabled={!all} data-testid="lc-order-done" onClick={() => onDone(placed.map((i) => tiles[i]))}>{t('lc.order.done')}</button>
        <button type="button" class="btn ghost wide" data-testid="lc-unsure" onClick={onUnsure}>🤔 {t('lc.unsure')}</button>
      </div>
    </div>
  );
}

const levelLabel = (l: LevelIndex) => levelName(l) ?? t('lc.result.pre');

function CheckResult({ record }: { record: LevelCheckRecord }) {
  const profile = useProfile();
  const [applied, setApplied] = useState(false);
  const target = record.target;
  const sameTarget = target === currentTarget();
  const current = profile.level.band;
  const played = profile.history.some((r) => (r.target ?? 'en') === target);
  const name = levelName(record.overall);
  const apply = (b: Band) => {
    update('settings', (s) => ({ ...s, startBand: b }));
    update('level', () => initialLevel(b));
    setApplied(true);
  };

  return (
    <div class="screen results level-check">
      <article class="eval-card" data-testid="lc-result">
        <header class="eval-head">
          <Mascot size="small" />
          <div>
            <div class="card-kicker">{t('results.kicker')}</div>
            <h1>{t('lc.result.title')}</h1>
          </div>
        </header>
        <p class="muted small">{t('lc.mascot.done')}</p>

        <section class="levels">
          <div class="level-box big">
            <div class="label">{t('lc.result.overall')}</div>
            <div class="value" data-testid="lc-overall">{levelLabel(record.overall)}</div>
          </div>
        </section>
        <p>{t(`lc.cefr.${name ?? 'pre'}`)}</p>

        <section>
          <h2>{t('lc.result.skills')}</h2>
          <ul class="lc-skills">
            {CHECK_SKILLS.map((k) => (
              <li key={k}>
                <span class="lc-skill-name">{t(`lc.skill.${k}`)}</span>
                {record.skills[k] === undefined ? (
                  <span class="muted small">{t('lc.notInQuick')}</span>
                ) : (
                  <span class="lc-scale" aria-label={levelLabel(record.skills[k]!)}>
                    {CEFR_LEVELS.map((l, i) => <span key={l} class={i <= record.skills[k]! ? 'on' : ''}>{l}</span>)}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p class="muted small">{t('lc.score', { right: record.correct, n: record.asked })}{record.guessed ? ` · ${t('lc.guessed', { n: record.guessed })}` : ''}</p>
        </section>

        <section class="lc-equiv">
          {target === 'en' && (
            <>
              <div class="level-box"><div class="label">{t('lc.result.equiv.ielts')}</div><div class="value" data-testid="lc-ielts">{t(`lc.ielts.${name ?? 'pre'}`)}</div></div>
              <p class="muted small">{t('lc.equiv.note.en')}</p>
            </>
          )}
          {target === 'ja' && (
            <>
              <div class="level-box"><div class="label">{t('lc.result.equiv.jlpt')}</div><div class="value" data-testid="lc-jlpt">{t(`lc.jlpt.${name ?? 'pre'}`)}</div></div>
              <p class="muted small">{t('lc.equiv.note.ja')}</p>
            </>
          )}
          {target === 'ms' && <p class="muted small">{t('lc.equiv.note.ms')}</p>}
        </section>

        {sameTarget && (
          <section class="lc-suggest">
            <div class="levels">
              <div class="level-box">
                <div class="label">{t('lc.result.scenes')}</div>
                <div class="value">{played ? cl(`band.${current}`) : '–'}</div>
                {!played && <div class="muted small">{t('lc.result.scenes.none')}</div>}
              </div>
              <div class="level-box">
                <div class="label">{t('lc.result.suggest')}</div>
                <div class="value" data-testid="lc-band">{cl(`band.${record.band}`)}</div>
                <div class="muted small">CEFR {t(`band.equiv.cefr.${record.band}`)}</div>
              </div>
            </div>
            {applied ? (
              <p class="framing" data-testid="lc-applied">🦁 {t('lc.applied', { band: cl(`band.${record.band}`) })}</p>
            ) : current === record.band ? (
              <p class="framing">✓ {t('lc.same')}</p>
            ) : (
              <button type="button" class="btn primary wide" data-testid="lc-apply" onClick={() => apply(record.band)}>
                {t('lc.apply', { band: cl(`band.${record.band}`) })}
              </button>
            )}
          </section>
        )}
        <p class="honest">ℹ️ {t('lc.honest', { n: record.asked })}</p>
      </article>
      <div class="row actions">
        <a class="btn" href={href.check()}>{t('lc.retake')}</a>
        <a class="btn" href={href.home()}>{t('common.home')}</a>
      </div>
    </div>
  );
}

/** One-line summary for Home and My Level. */
export function lastCheckLabel(rec: LevelCheckRecord): string {
  return t('lc.home.sub.last', { level: levelLabel(rec.overall), date: new Date(rec.at).toLocaleDateString() });
}
