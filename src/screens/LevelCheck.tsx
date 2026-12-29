// Level Check: the start screen (what for, how long, with or without sound) and the questions. Three purposes: find my level,
// check my progress, checkpoint. The result is LevelCheckResult.tsx; the rules are src/levelcheck; the plan docs/LEVEL-CHECK.md.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadCheckBank } from '../content/loader';
import { t } from '../i18n';
import { tIn } from '../i18n';
import { classAnswer, classResult } from '../classlog';
import { inEvery, ui3, useClassActivity } from '../classlog/screens';
import { Mascot } from '../mascot/Mascot';
import { currentVoice, say, sayTurns, stopAll } from '../app/say';
import { useVoices } from '../speech/useVoices';
import { isFallbackVoice } from '../speech';
import { canListen, currentTarget, getProfile, update } from '../store';
import {
  answer, CHECK_LENGTHS, currentSkill, dropSkill, isFinished, levelName, newCheck, newCheckpoint, nextItem, orderCorrect, orderTiles, progressOf, recentIds, resumeCheck, saveCheck,
  shuffleOptions, skillsFor, START_LEVEL, stopSkill, warmupStart, type CheckLength, type CheckPurpose, type CheckState,
} from '../levelcheck';
import { gaps, levelRecords, recordOf } from '../levelcheck/diagnose';
import { levelLabel } from '../levelcheck/label';
import { CEFR_LEVELS, type CheckItem, type WarmupWord } from '../content/types';
import { ActionLine } from '../nudge/ActionLine';
import { FeedbackSheet, feedbackContext } from '../feedback/FeedbackSheet';
import { CheckResult } from './LevelCheckResult';

const PURPOSES: CheckPurpose[] = ['place', 'review', 'checkpoint'];
/** A listening question can be heard twice, as in most language exams. */
const MAX_PLAYS = 2;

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
  const target = currentTarget();
  const [items, setItems] = useState<CheckItem[] | null>(null);
  const [warmup, setWarmup] = useState<WarmupWord[]>([]);
  const [state, setState] = useState<CheckState | null>(null);
  const [item, setItem] = useState<CheckItem | null>(null);
  const [feedback, setFeedback] = useState(false);
  const [pending, setPending] = useState<boolean | null>(null); // answered right/wrong; waiting for "knew it / guessed"
  const [phase, setPhase] = useState<'intro' | 'warmup'>('intro');
  const [startNote, setStartNote] = useState<{ start: number; fakes: number } | null>(null);
  useEffect(() => {
    void loadCheckBank(target).then((b) => {
      setItems(b.items);
      setWarmup(b.warmup ?? []);
    });
  }, [target]);
  useEffect(() => stopAll, []);
  useClassActivity(state ? { kind: 'check', ref: `level:${target}`, title: ui3('lc.title') } : null);

  // What the start screen has chosen.
  useVoices();
  const [last] = useState(() => levelRecords(getProfile().levelChecks, target).pop());
  const [saved] = useState(() => getProfile().checkRun);
  const [purpose, setPurpose] = useState<CheckPurpose>('place');
  const [length, setLength] = useState<CheckLength>('standard');
  const [aim, setAim] = useState<number>(Math.max(0, last?.overall ?? START_LEVEL));
  const [sound, setSound] = useState(true);
  const voice = !!currentVoice();
  const canHear = sound && voice;

  const shuffled = useMemo(() => (item ? shuffleOptions(item) : null), [item]);
  const tiles = useMemo(() => (item?.kind === 'order' ? orderTiles(item) : []), [item]);

  // Questions from the last two checks in this language wait until the fresh ones run out; a review asks last time's gaps first.
  const [recent] = useState(() => recentIds(getProfile().levelChecks ?? [], target));
  const [again] = useState(() => new Set(gaps(last?.ideas)));
  const advance = (s: CheckState) => {
    const none = new Set<string>();
    const pick = (x: CheckState) => nextItem(x, items!, Math.random, recent, x.purpose === 'review' ? again : none);
    let next = s;
    let it = pick(next);
    while (!it && !isFinished(next)) {
      next = stopSkill(next);
      it = pick(next);
    }
    stopAll();
    setPending(null);
    if (isFinished(next)) {
      update('checkRun', () => null);
      // Every part given up before one answer: there is nothing to report.
      if (!next.answers.length) {
        setState(null);
        setItem(null);
        setPhase('intro');
        return;
      }
      const rec = recordOf(next, target, next.skills.includes('listening'));
      update('levelChecks', (list) => [...(list ?? []), rec].slice(-50));
      classResult({ right: rec.correct, total: rec.asked, label: rec.verdict ? inEvery((l) => `${levelName(rec.aim ?? rec.overall) ?? 'A1'}: ${tIn(l, `lc.verdict.${rec.verdict}`)}`) : `≈ ${levelName(rec.overall) ?? '< A1'}` });
      location.hash = href.check({ resultId: rec.id });
      return;
    }
    update('checkRun', () => (next.answers.length ? saveCheck(next, target) : null));
    setState(next);
    setItem(it);
  };
  const place = (start: number, fakes = 0) => {
    setStartNote({ start, fakes });
    advance(newCheck({ length, start, canHear }));
  };
  const begin = () => {
    setStartNote(null);
    if (purpose === 'checkpoint') advance(newCheckpoint(aim, length, items!, { canHear, recent }));
    else if (purpose === 'review' && last) advance(newCheck({ purpose, length, canHear, starts: last.skills, start: Math.max(0, last.overall) }));
    else if (warmup.length) setPhase('warmup');
    else place(START_LEVEL);
  };

  if (!items) return <div class="screen center">{t('common.loading')}</div>;

  if ((!state || !item || !shuffled) && phase === 'warmup') {
    return <Warmup words={warmup} lang={target} onDone={(known) => { const w = warmupStart(warmup, known); place(w.start, w.fakes); }} />;
  }

  if (!state || !item || !shuffled) {
    const language = t(`lang.name.${target}`);
    const unfinished = resumeCheck(saved, items, target);
    const parts = skillsFor(length, canHear, purpose);
    return (
      <div class="screen level-check">
        <header class="screen-head">
          <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
          <h1>📏 {t('lc.title')}</h1>
        </header>
        <Mascot line={t('lc.mascot.intro')} />
        {unfinished && (
          <section class="card lc-resume">
            <button type="button" class="btn primary wide" data-testid="lc-resume" onClick={() => advance(unfinished)}>▶ {t('lc.resume')}</button>
            <p class="muted small">{t('lc.resume.sub', { purpose: t(`lc.purpose.${unfinished.purpose}`), n: unfinished.answers.length })}. {t('lc.resume.new')}</p>
          </section>
        )}
        <div class="option-rows">
          <div class="option-row" data-option="lc-purpose">
            <div class="option-label">{t('lc.purpose')}</div>
            <div class="segmented lc-purposes">
              {PURPOSES.map((p) => (
                <button key={p} type="button" class={`btn small${purpose === p ? ' primary' : ''}`} aria-pressed={purpose === p} disabled={p === 'review' && !last} data-testid={`lc-purpose-${p}`} onClick={() => setPurpose(p)}>
                  {t(`lc.purpose.${p}`)}
                </button>
              ))}
            </div>
            <p class="muted small" data-testid="lc-purpose-hint">
              {purpose === 'review' && last ? t('lc.purpose.review.hint', { level: levelLabel(last.overall), date: new Date(last.at).toLocaleDateString() }) : t(`lc.purpose.${purpose}.hint`)}
              {!last && purpose === 'place' && ` ${t('lc.purpose.review.none')}`}
            </p>
          </div>
          {purpose === 'checkpoint' && (
            <div class="option-row" data-option="lc-aim">
              <div class="option-label">{t('lc.aim')}</div>
              <div class="segmented lc-levels">
                {CEFR_LEVELS.map((l, i) => (
                  <button key={l} type="button" class={`btn small${aim === i ? ' primary' : ''}`} aria-pressed={aim === i} data-testid={`lc-aim-${l}`} onClick={() => setAim(i)}>{l}</button>
                ))}
              </div>
              <p class="muted small">{t(`lc.cefr.${CEFR_LEVELS[aim]}`)}</p>
            </div>
          )}
          <div class="option-row" data-option="lc-length">
            <div class="option-label">{t('lc.length')}</div>
            <div class="segmented">
              {CHECK_LENGTHS.map((l) => (
                <button key={l} type="button" class={`btn small${length === l ? ' primary' : ''}`} aria-pressed={length === l} data-testid={`lc-length-${l}`} onClick={() => setLength(l)}>
                  {t(`lc.length.${l}`)}
                </button>
              ))}
            </div>
            <p class="muted small" data-testid="lc-length-hint">{t(purpose === 'checkpoint' ? `lc.cp.hint.${length}` : `lc.length.${length}.hint`)}</p>
          </div>
          <div class="option-row" data-option="lc-hear">
            <div class="option-label">{t('lc.hear')}</div>
            {voice ? (
              <>
                <div class="segmented">
                  <button type="button" class={`btn small${sound ? ' primary' : ''}`} aria-pressed={sound} data-testid="lc-hear-on" onClick={() => setSound(true)}>🔊 {t('lc.hear.on')}</button>
                  <button type="button" class={`btn small${sound ? '' : ' primary'}`} aria-pressed={!sound} data-testid="lc-hear-off" onClick={() => setSound(false)}>🔇 {t('lc.hear.off')}</button>
                </div>
                <p class="muted small">{t(sound ? 'lc.hear.on.hint' : 'lc.hear.off.hint')}</p>
              </>
            ) : (
              <p class="muted small" data-testid="lc-no-voice">{t('lc.hear.none', { language })}</p>
            )}
          </div>
        </div>
        <ol class="lc-parts">
          {parts.map((k) => (
            <li key={k}>
              <strong>{t(`lc.skill.${k}`)}</strong>
              <span class="muted small"> · {t(`lc.skill.${k}.hint`)}</span>
            </li>
          ))}
        </ol>
        <p>{t(purpose === 'checkpoint' ? 'lc.intro.checkpoint' : 'lc.intro')}</p>
        {purpose === 'checkpoint' ? <p class="muted small">{t('lc.cp.rule')}</p> : <p class="muted small">{t('lc.intro.unsure')}</p>}
        <button type="button" class="btn primary wide" data-testid="lc-start" onClick={begin}>▶ {t('lc.start')}</button>
        {purpose === 'place' && warmup.length > 0 && (
          <button type="button" class="link-btn small muted" data-testid="lc-skip-warmup" onClick={() => place(START_LEVEL)}>{t('lc.warmup.skip')}</button>
        )}
      </div>
    );
  }

  const skill = currentSkill(state)!;
  const checkpoint = state.purpose === 'checkpoint';
  const part = state.skill + 1;
  const pct = Math.round(progressOf(state) * 100);
  const done = state.answers.filter((a) => a.skill === skill).length;
  // Picking an answer asks how sure the student is (not in a checkpoint); "Not sure" counts as wrong straight away.
  // For a class record: the question with its answer, and what was picked (null: «Not sure»).
  const note = (right: boolean, said: string | null) => {
    const best = item.kind === 'order' ? item.order![0] : item.options[0];
    const text = item.prompt.includes('___') ? item.prompt.replace('___', best) : item.prompt || best;
    classAnswer({ id: `level:${item.id}`, ok: right, text, answer: said, ...(text === best ? {} : { right: best }) });
  };
  const mark = (right: boolean) => (checkpoint ? advance(answer(state, item, right)) : setPending(right));
  const choose = (i: number | null) => {
    note(i === shuffled.answer, i === null ? null : shuffled.options[i]);
    return i === null ? advance(answer(state, item, false, false)) : mark(i === shuffled.answer);
  };
  const rate = (sure: boolean) => advance(answer(state, item, !!pending, sure));
  const form = item.form && item.form !== 'gap' ? item.form : undefined;

  return (
    <div class="screen level-check">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <div>
          <h1>{t(`lc.skill.${skill}`)}</h1>
          <div class="muted small">
            {checkpoint && `${t('lc.cp.title', { level: item.level })} · `}
            {t('lc.partOf', { n: part, total: state.skills.length })} · {t('lc.question', { n: done + 1 })}{!checkpoint && ` · ${item.level}`}
          </div>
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
      {item.kind === 'order' ? (
        <ActionLine kind="build" button="lc.order.done" />
      ) : (
        <ActionLine kind={skill === 'listening' ? 'listen' : 'pick'} text={form ? t(`lc.form.${form}`) : t(`lc.skill.${skill}.hint`)} />
      )}
      <div class="lc-question" lang={target} data-testid="lc-question" data-level={item.level} data-item={item.id}>
        {item.passage && <div class="lc-passage">{item.passage}</div>}
        {item.script && <Listen key={item.id} script={item.script} onDrop={() => advance(dropSkill(state))} />}
        {item.who && <div class="lc-who">{item.who}</div>}
        {item.prompt && (
          <p class={`lc-prompt${skill === 'situations' ? ' said' : ''}${form === 'usage' ? ' word' : ''}`}>
            {item.prompt}
            {skill === 'situations' && canListen() && (
              <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(item.prompt)}>🔊</button>
            )}
          </p>
        )}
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
        <OrderQuestion key={item.id} tiles={tiles} lang={target} onDone={(placed) => { const ok = orderCorrect(item, placed); note(ok, placed.join(' ')); mark(ok); }} onUnsure={() => choose(null)} />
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
          lines={[{ kind: 'question', itemId: item.id, text: [item.passage, item.script?.map((l) => l.text).join(' '), item.prompt || item.options.join(' | ')].filter(Boolean).join(' / ') }]}
          onClose={() => setFeedback(false)}
        />
      )}
    </div>
  );
}

/** A listening question: the device's voice reads it, twice at most, and the words are never shown (reading them is not
 *  listening). When the voice is gone, an online one with no signal for example, the part can be left out. */
function Listen({ script, onDrop }: { script: NonNullable<CheckItem['script']>; onDrop: () => void }) {
  useVoices();
  const [plays, setPlays] = useState(0);
  const voice = currentVoice();
  const names = [...new Set(script.map((l) => l.who ?? ''))];
  const play = () => {
    if (plays < MAX_PLAYS && sayTurns(script.map((l) => ({ text: l.text, who: names.indexOf(l.who ?? '') })))) setPlays(plays + 1);
  };
  const ui = getProfile().settings.uiLang;
  if (!voice) {
    return (
      <div class="lc-listen" lang={ui}>
        <p class="muted small">{t('lc.hear.none', { language: t(`lang.name.${currentTarget()}`) })}</p>
        <button type="button" class="btn small" data-testid="lc-hear-drop" onClick={onDrop}>{t('lc.hear.drop')}</button>
      </div>
    );
  }
  return (
    <div class="lc-listen" lang={ui}>
      <button type="button" class="btn primary" disabled={plays >= MAX_PLAYS} data-testid="lc-play" onClick={play}>▶ {t(plays ? 'lc.listen.again' : 'lc.listen.play')}</button>
      <p class="muted small">{t(plays >= MAX_PLAYS ? 'lc.listen.used' : 'lc.listen.twice')}</p>
      {isFallbackVoice(voice, currentTarget()) && <p class="muted small">{t('voice.fallbackId')}</p>}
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
