// Free talk: a prompt card (topic, three guiding questions, a framework, useful phrases, buy-time phrases), an
// optional speaking timer, a self-rating (feeds the level as a speak-aloud rating), then model answers at bands
// 2, 3 and 4 read aloud. The app does not listen: the learner speaks and rates themselves (SPEC 3.5).

import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { bi, cs, t } from '../i18n';
import { say, stopAll } from '../app/say';
import { loadBuyTime } from '../content/loader';
import { currentTarget, update } from '../store';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import type { SpeakRating } from '../level';
import type { BuyTimePhrase } from '../content/types';
import { DEFAULT_TIMER, TALK_TIMERS, txIn, type RoundMode } from './logic';
import { recordTalk } from './record';
import { classCover } from '../classlog';
import { useClassActivity } from '../classlog/screens';
import { useFocusKeys } from './keys';
import { bandLabel, FocusHeader, LevelUp, nextUnitHref, useFocusView } from './ui';
import { HomeLink } from '../next/NextCard';
import { FOCUS_BANDS, type FocusPackMeta, type TalkCard, type TalkPack } from './types';

type Step = 'prepare' | 'speaking' | 'rate' | 'models';

function useTimer() {
  const profile = useProfile();
  const { view } = useFocusView();
  const stored = profile.settings.focusTimer ?? DEFAULT_TIMER;
  const seconds = stored[view];
  const set = (s: number) => update('settings', (x) => ({ ...x, focusTimer: { ...(x.focusTimer ?? DEFAULT_TIMER), [view]: s } }));
  return { seconds, set };
}

export function TalkRun({ pack, meta, card, mode }: { pack: TalkPack; meta: FocusPackMeta; card: TalkCard; mode?: RoundMode }) {
  const profile = useProfile();
  const { cls, record } = useFocusView();
  const sl = profile.settings.supportLang;
  const ui = profile.settings.uiLang;
  const timer = useTimer();
  useClassActivity({ kind: 'talk', ref: `focus:${pack.id}/${card.id}`, title: card.topic });
  const [step, setStep] = useState<Step>('prepare');
  const [left, setLeft] = useState(0);
  const [rated, setRated] = useState<SpeakRating | null>(null);
  const [levelUp, setLevelUp] = useState<number | undefined>();
  const [buyTime, setBuyTime] = useState<BuyTimePhrase[]>([]);
  useEffect(() => {
    void loadBuyTime().then((b) => {
      const good = b.phrases.filter((p) => p.good);
      setBuyTime([...good].sort(() => Math.random() - 0.5).slice(0, 3));
    });
    return () => stopAll();
  }, [card.id]);

  // Countdown while speaking (no sound when it ends: speech can only start from a tap on iOS).
  useEffect(() => {
    if (step !== 'speaking' || !timer.seconds) return;
    setLeft(timer.seconds);
    const started = Date.now();
    const id = window.setInterval(() => {
      const remain = Math.max(0, timer.seconds - Math.floor((Date.now() - started) / 1000));
      setLeft(remain);
      if (!remain) window.clearInterval(id);
    }, 250);
    return () => window.clearInterval(id);
  }, [step, timer.seconds]);

  const rate = (r: SpeakRating) => {
    // Only the first attempt at a card counts towards the level; tries after the models are practice.
    if (!rated) {
      // Class view saves no attempt for the device's learner unless the Record switch is on.
      const res = recordTalk(pack.id, card.id, card.band, r, { record });
      classCover({ id: `talk:${card.id}`, type: 'text', text: txIn(card.topic, 'en'), meaning: card.topic });
      if (res.levelUp) setLevelUp(res.levelUp);
    }
    setRated(r);
    setStep('models');
  };
  const fwName = useMemo(() => cs(`framework.${card.framework}.name`), [card.framework]);

  // Class view keys: Next starts, stops, then shows the models; 1 to 3 rate the talk; P reads the questions, then the
  // models one band at a time. Speech starts inside the key handler (a user gesture), never on a timer.
  const [played, setPlayed] = useState(-1);
  const models = FOCUS_BANDS.map((b) => card.models[b]);
  const nextHref = nextUnitHref(meta, pack, card.id, mode, profile.level.band);
  useFocusKeys({
    choose: (n) => {
      if (step === 'rate') {
        const r = (['smooth', 'hesitated', 'skipped'] as const)[n];
        if (r) rate(r);
      }
    },
    next: () => {
      if (step === 'prepare') setStep('speaking');
      else if (step === 'speaking') setStep('rate');
      else if (step === 'rate') setStep('models'); // no rating given: nothing is recorded
      else location.hash = nextHref;
    },
    reveal: () => setStep('models'),
    back: () => {
      if (step === 'models') setStep(rated ? 'prepare' : 'rate');
      else if (step === 'rate') setStep('speaking');
      else if (step === 'speaking') setStep('prepare');
      else location.hash = href.focus(pack.id);
    },
    play: () => {
      if (step === 'models') {
        const n = (played + 1) % models.length;
        setPlayed(n);
        say(models[n]);
      } else say(card.questions.join(' '));
    },
  });

  return (
    <div class={cls} data-testid="focus-talk">
      <FocusHeader title={`${meta.icon} ${txIn(card.topic, ui)}`} back={href.focus(pack.id)} />
      <span class={`focus-band b${card.band}`}>{bandLabel(card.band)}</span>

      <section class="card" data-testid="talk-card">
        {step === 'prepare' && <ActionLine kind="start" />}
        <h2 class="card-kicker">❓ {t('focus.talk.questions')}</h2>
        <ol class="focus-questions" lang={currentTarget()}>
          {card.questions.map((q) => <li key={q}>{q}</li>)}
        </ol>
      </section>

      {(step === 'prepare' || step === 'speaking') && (
        <div class="focus-talk-help">
          <section class="card">
            <h2 class="card-kicker">🧩 {t('focus.talk.framework')}: {fwName}</h2>
            <BilingualText value={bi(`framework.${card.framework}.summary`, sl)} />
            <p class="example muted small">“{cs(`framework.${card.framework}.example`)}”</p>
          </section>
          <section class="card">
            <h2 class="card-kicker">💬 {t('focus.talk.phrases')}</h2>
            <ul class="focus-phrases" lang={currentTarget()}>
              {card.phrases.map((p) => (
                <li key={p}>
                  <button type="button" class="link-btn" onClick={() => say(p)} aria-label={`${t('speak.hear')}: ${p}`}>🔊</button> {p}
                </li>
              ))}
            </ul>
          </section>
          {buyTime.length > 0 && (
            <section class="card">
              <h2 class="card-kicker">⏳ {t('focus.talk.buyTime')}</h2>
              <ul class="focus-phrases" lang={currentTarget()}>
                {buyTime.map((p) => <li key={p.text}>{p.text}</li>)}
              </ul>
            </section>
          )}
        </div>
      )}

      {step === 'prepare' && (
        <section class="card">
          <h2 class="card-kicker">⏱️ {t('focus.talk.timer')}</h2>
          <div class="chips" role="group" aria-label={t('focus.talk.timer')}>
            {TALK_TIMERS.map((s) => (
              <button key={s} type="button" class={`chip${timer.seconds === s ? ' on' : ''}`} aria-pressed={timer.seconds === s} onClick={() => timer.set(s)} data-testid={`talk-timer-${s}`}>
                {s ? t('focus.talk.seconds', { n: s }) : t('focus.talk.timerOff')}
              </button>
            ))}
          </div>
          <button type="button" class="btn primary wide" onClick={() => setStep('speaking')} data-testid="talk-start">🎙️ {t('focus.talk.start')}</button>
        </section>
      )}

      {step === 'speaking' && (
        <section class="card focus-speaking" aria-live="polite" data-testid="talk-speaking">
          {timer.seconds ? (
            <p class={`focus-timer${left === 0 ? ' up' : ''}`} role="timer">{left === 0 ? t('focus.talk.timeUp') : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</p>
          ) : (
            <p class="focus-timer">🎙️</p>
          )}
          <p>{t('focus.talk.speakNow')}</p>
          <button type="button" class="btn primary wide" onClick={() => setStep('rate')} data-testid="talk-done">✓ {t('focus.talk.done')}</button>
        </section>
      )}

      {step === 'rate' && (
        <section class="card" data-testid="talk-rate">
          <ActionLine kind="rate" />
          <div class="row rate" role="group" aria-label={t('speak.howDidItGo')}>
            <button type="button" class="btn" onClick={() => rate('smooth')} data-testid="talk-rate-smooth">😀 {t('speak.smooth')}</button>
            <button type="button" class="btn" onClick={() => rate('hesitated')}>😅 {t('speak.hesitated')}</button>
            <button type="button" class="btn" onClick={() => rate('skipped')}>⏭ {t('speak.skipped')}</button>
          </div>
          <p class="muted small">{t('focus.talk.honest')}</p>
        </section>
      )}

      {step === 'models' && (
        <section class="card" data-testid="talk-models">
          <LevelUp band={levelUp} />
          <h2 class="card-kicker">📝 {t('focus.models')}</h2>
          <p class="muted small">{t('focus.talk.modelsHint')}</p>
          {FOCUS_BANDS.map((b) => (
            <div key={b} class={`focus-model${played === FOCUS_BANDS.indexOf(b) ? ' playing' : ''}`}>
              <span class={`focus-band b${b}`}>{bandLabel(b)}</span>
              <p lang={currentTarget()}>{card.models[b]}</p>
              <span class="row">
                <button type="button" class="icon-btn" aria-label={t('speech.replay')} title={t('speech.replay')} onClick={() => say(card.models[b])} data-testid="talk-model-say">🔊</button>
                <button type="button" class="icon-btn" aria-label={t('speech.slow')} title={t('speech.slow')} onClick={() => say(card.models[b], true)}>🐢</button>
              </span>
            </div>
          ))}
          <div class="row">
            <button type="button" class="btn" onClick={() => setStep('speaking')} data-testid="talk-again">🔁 {t('focus.talk.again')}</button>
            <a class="btn primary" href={nextUnitHref(meta, pack, card.id, mode, profile.level.band)} data-testid="focus-next-unit">{t('focus.talk.next')}</a>
            <HomeLink />
          </div>
          <p class="muted small">{t('focus.talk.tryAgainNote')}</p>
        </section>
      )}
    </div>
  );
}
