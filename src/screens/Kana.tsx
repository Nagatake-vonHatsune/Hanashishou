// Kana and first kanji (Japanese learners; #/kana/<set>): a chart to hear, words that use it, then a practice round made
// from both (src/kana/logic.ts). Phone or class view with the Focus keys. Practice only: the best score is kept with the
// First steps chapters, nothing goes to the level or to Redo my mistakes. The list of sets is on First steps (Primer.tsx).

import { classAnswer } from '../classlog';
import { useClassActivity } from '../classlog/screens';
import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { say, stopAll } from '../app/say';
import { loadKana } from '../content/loader';
import { useFocusKeyListener, useFocusKeys } from '../focus/keys';
import { tx, txIn } from '../focus/logic';
import { FocusHeader, toggleSupport, useFocusView, useWakeLock } from '../focus/ui';
import { t } from '../i18n';
import { HomeLink, NextCard, useNext } from '../next/NextCard';
import { again, kanaKey, kanaRound, setsOf, suggestedSet, type Face, type KanaEntry, type KanaQuestion } from '../kana/logic';
import { KANA_SCRIPTS, type KanaBank, type KanaSet } from '../kana/types';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import { primerRecords, recordChapter } from '../primer/logic';
import { currentTarget } from '../store';

/** The sets on First steps: three shelves, with best scores and where to start. */
export function KanaShelves() {
  const profile = useProfile();
  const [bank, setBank] = useState<KanaBank | null>(null);
  useEffect(() => void loadKana().then(setBank).catch(() => undefined), []);
  if (!bank?.sets.length) return null;
  const records = primerRecords();
  const next = suggestedSet(bank, records);
  const done = bank.sets.filter((s) => records[kanaKey(s.id)]).length;
  return (
    <section class="kana-shelves" data-testid="kana-shelves" aria-labelledby="kana-title">
      <h2 id="kana-title">✍️ {t('kana.title')}</h2>
      <p class="muted small">{t('kana.intro')}</p>
      <p class="muted small">{t('kana.progress', { n: done, total: bank.sets.length })}</p>
      {KANA_SCRIPTS.map((script) => (
        <div key={script} class="kana-shelf">
          <h3>{t(`kana.script.${script}`)}</h3>
          <ul class="kana-sets">
            {setsOf(bank, script).map((s) => {
              const r = records[kanaKey(s.id)];
              return (
                <li key={s.id}>
                  <a class={`btn tile kana-set${next?.id === s.id ? ' next' : ''}`} href={href.kana(s.id)} data-testid="kana-set" data-id={s.id}>
                    <span class="kana-sample" lang="ja" aria-hidden="true">{s.chars.slice(0, 3).map((c) => c.c).join('')}</span>
                    {txIn(s.title, profile.settings.uiLang)}
                    <span class="sub">{r ? `✓ ${r.best}/${r.total}` : next?.id === s.id ? t('primer.startHere') : t('kana.count', { n: s.chars.length })}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

export function Kana({ set }: { set?: string }) {
  const [bank, setBank] = useState<KanaBank | null>(null);
  const [error, setError] = useState(false);
  const { view, cls } = useFocusView();
  useFocusKeyListener(view === 'class', toggleSupport);
  useWakeLock(view === 'class');
  useEffect(() => void loadKana().then(setBank).catch(() => setError(true)), []);
  useEffect(() => () => stopAll(), [set]);
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!bank) return <div class="screen center">{t('common.loading')}</div>;
  const s = bank.sets.find((x) => x.id === set);
  if (currentTarget() !== 'ja' || !s)
    return (
      <div class={cls} data-testid="kana-none">
        <FocusHeader title={`✍️ ${t('kana.title')}`} back={href.primer()} />
        <p class="card muted">{t('kana.japaneseOnly')}</p>
      </div>
    );
  return <KanaSetRun key={s.id} bank={bank} set={s} />;
}

/** A meaning in the support language (English for a learner whose support language is Japanese). */
const useGloss = () => {
  const support = useProfile().settings.supportLang;
  return (e: { en?: string; ms?: string }) => (support === 'ms' && e.ms) || e.en || '';
};

function KanaSetRun({ bank, set }: { bank: KanaBank; set: KanaSet }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  const gloss = useGloss();
  const [round, setRound] = useState<KanaQuestion[] | null>(null);
  const [romaji, setRomaji] = useState(true);
  const kanji = set.script === 'kanji';
  const sorted = bank.sets;
  const nextSet = sorted[sorted.findIndex((x) => x.id === set.id) + 1];
  const start = () => {
    stopAll();
    setRound(kanaRound(bank, set));
    window.scrollTo(0, 0);
  };
  useFocusKeys({ ...(round ? {} : { next: start }) });
  useClassActivity({ kind: 'words', ref: `kana:${set.id}`, title: set.title }, set.words.map((w) => ({ id: `kana:${w.t}`, type: 'word' as const, text: w.t, ...(w.en ? { meaning: { en: w.en, ...(w.ms ? { ms: w.ms } : {}) } } : {}) })));
  const title = txIn(set.title, profile.settings.uiLang);
  return (
    <div class={cls} data-testid="kana-run">
      <FocusHeader title={`✍️ ${title}`} back={href.primer()} />
      <p class="card-kicker">{t(`kana.script.${set.script}`)}</p>
      {round ? (
        <Round qs={round} set={set} next={nextSet} onChart={() => setRound(null)} onAgain={start} />
      ) : (
        <>
          {set.note && <div class="card"><BilingualText value={tx(set.note, profile.settings.supportLang)} class="small" /></div>}
          <h2>{t('kana.chart')}</h2>
          <p class="muted small">{t(kanji ? 'kana.chart.how.kanji' : 'kana.chart.how')}</p>
          <label class="check-row">
            <input type="checkbox" checked={romaji} onChange={(e) => setRomaji((e.target as HTMLInputElement).checked)} data-testid="kana-romaji" /> {t('kana.showSound')}
          </label>
          <ul class={`kana-chart${kanji ? ' kanji' : ''}`} data-testid="kana-chart">
            {set.chars.map((c) => {
              const sound = !/^\(/.test(c.r);
              const label = sound ? c.r : t(c.r === '(stop)' ? 'kana.stop' : 'kana.long');
              return (
                <li key={c.c}>
                  <button type="button" class="kana-cell" disabled={!sound} onClick={() => say(kanji ? c.r.split('・')[0] : c.c)}>
                    <span class="kana-char" lang="ja">{c.c}</span>{' '}
                    {romaji && <span class="kana-sound" lang={kanji ? 'ja' : undefined}>{label}</span>}{' '}
                    {kanji && <span class="kana-gloss">{gloss(c)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {set.look.length > 0 && (
            <p class="small"><strong>{t('kana.look')}</strong> <span lang="ja">{set.look.map((g) => [...g].join(' · ')).join('　')}</span></p>
          )}
          <h2>{t('kana.words')}</h2>
          <ul class="kana-words" data-testid="kana-words">
            {set.words.map((w) => (
              <li key={w.t}>
                <button type="button" class="icon-btn" aria-label={`${t('speech.replay')}: ${w.t}`} onClick={() => say(w.t)}>🔊</button>
                <span class="kana-word" lang="ja">{w.t}</span>
                {romaji && <span class="muted small" lang={kanji ? 'ja' : undefined}>{w.r}</span>}
                <span class="kana-word-gloss">{gloss(w)}</span>
              </li>
            ))}
          </ul>
          <button type="button" class="btn primary wide" onClick={start} data-testid="kana-start">▶ {t('kana.practise')}</button>
        </>
      )}
    </div>
  );
}

function Round({ qs, set, next, onChart, onAgain }: { qs: KanaQuestion[]; set: KanaSet; next?: KanaSet; onChart: () => void; onAgain: () => void }) {
  const profile = useProfile();
  const { record, view } = useFocusView();
  const [list, setList] = useState(qs);
  const [i, setI] = useState(0);
  const [missed, setMissed] = useState<KanaQuestion[]>([]);
  // Only the first pass over the whole round is a score; practising the missed ones is extra.
  const [first, setFirst] = useState(true);
  const gloss = useGloss();
  useEffect(() => {
    setList(qs);
    setI(0);
    setMissed([]);
    setFirst(true);
  }, [qs]);
  const right = list.length - missed.length;
  // The next set, once nothing was missed; after the last set, another exercise.
  const onward = useNext(i >= list.length && list.length > 0 && !next ? { kind: 'kana', id: kanaKey(set.id) } : null, view === 'class');
  const done = (ok: boolean) => {
    const m = ok ? missed : [...missed, list[i]];
    setMissed(m);
    setI(i + 1);
    window.scrollTo(0, 0);
    if (first && i + 1 === list.length) recordChapter(kanaKey(set.id), list.length - m.length, list.length, { record });
  };
  if (i < list.length)
    return (
      <>
        <p class="muted small" aria-live="polite">{t('games.progress', { n: i + 1, total: list.length })}</p>
        <progress class="focus-progress" max={list.length} value={i} />
        <Ask key={`${i}-${list[i].target.t}-${first}`} q={list[i]} onDone={done} />
      </>
    );
  return (
    <div class="card game-score" data-testid="kana-score">
      <p class="big">{t('focus.score', { right, total: list.length })}</p>
      <p class="muted small">{t('primer.score.note')}</p>
      {missed.length > 0 && (
        <>
          <p class="card-kicker">{t('kana.missed')}</p>
          <ul class="kana-words">
            {missed.map((q) => (
              <li key={q.target.t}>
                <button type="button" class="icon-btn" aria-label={`${t('speech.replay')}: ${q.target.t}`} onClick={() => say(q.target.t)}>🔊</button>
                <span class="kana-word" lang="ja">{q.target.t}</span> <span class="muted small">{q.target.r}</span> <span class="kana-word-gloss">{gloss(q.target)}</span>
              </li>
            ))}
          </ul>
          <button type="button" class="btn primary" onClick={() => { setList(again(missed)); setI(0); setMissed([]); setFirst(false); }} data-testid="kana-missed-again">🔁 {t('kana.missedAgain')}</button>
        </>
      )}
      <NextCard next={onward} quiet={missed.length > 0} />
      <div class="row">
        <button type="button" class="btn" onClick={onAgain}>🔁 {t('focus.again')}</button>
        <button type="button" class="btn ghost" onClick={onChart}>{t('kana.backToChart')}</button>
        {next && <a class={`btn${missed.length ? '' : ' primary'}`} href={href.kana(next.id)} data-testid="kana-next-set">{txIn(next.title, profile.settings.uiLang)} →</a>}
        <HomeLink />
      </div>
    </div>
  );
}

/** One question: what is asked (a character, a sound, a meaning, or a word heard), four options, then the answer in full. */
function Ask({ q, onDone }: { q: KanaQuestion; onDone: (ok: boolean) => void }) {
  const gloss = useGloss();
  const [tried, setTried] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const right = q.options.findIndex((o) => o.t === q.target.t);
  const solved = revealed || tried.includes(right);
  const face = (e: KanaEntry, f: Face) => (f === 't' ? e.t : f === 'r' ? e.r : gloss(e));
  // Without a voice the sound is shown in letters, so the question can still be answered.
  const play = (slow = false) => setNoVoice(!say(q.target.t, slow));
  const pick = (n: number) => !solved && q.options[n] && !tried.includes(n) && setTried([...tried, n]);
  const finish = () => {
    if (!solved) return;
    if (tried.length) classAnswer({ id: `kana:${q.target.t}`, ok: tried[0] === right, text: `${q.target.t} (${q.target.r})`, ...(q.target.en ? { meaning: { en: q.target.en, ...(q.target.ms ? { ms: q.target.ms } : {}) } } : {}), answer: face(q.options[tried[0]], q.show), right: face(q.target, q.show) });
    onDone(tried[0] === right && !revealed);
  };
  useFocusKeys({
    choose: pick,
    enter: finish,
    reveal: () => !solved && setRevealed(true),
    next: () => (solved ? finish() : setRevealed(true)),
    play: () => (q.ask === 'sound' || solved) && play(),
  });
  const jpAsk = q.ask === 't';
  return (
    <article class="card focus-item kana-ask" data-testid="kana-ask" data-ask={q.ask}>
      <ActionLine kind={q.ask === 'sound' ? 'listen' : 'pick'} text={t(`kana.ask.${q.ask}.${q.show}`)} />
      {q.ask === 'sound' ? (
        <div class="row">
          <button type="button" class="btn primary" onClick={() => play()} data-testid="kana-listen">🔊 {t('focus.listen.play')}</button>
          <button type="button" class="btn" onClick={() => play(true)} aria-label={t('speech.slow')}>🐢 {t('speech.slow')}</button>
          {noVoice && !solved && <span class="muted small" role="status">{t('kana.noVoice', { sound: q.target.r })}</span>}
        </div>
      ) : (
        <p class={`kana-prompt${jpAsk ? ' jp' : ''}`} lang={jpAsk ? 'ja' : undefined}>{face(q.target, q.ask)}</p>
      )}
      <div class="quiz-options kana-options" lang={q.show === 't' ? 'ja' : undefined}>
        {q.options.map((o, n) => (
          <button
            key={o.t}
            type="button"
            class={`quiz-option${tried.includes(n) ? (n === right ? ' right' : ' wrong') : solved && n === right ? ' right' : ''}`}
            disabled={solved || tried.includes(n)}
            onClick={() => pick(n)}
            data-testid="kana-option"
            data-right={n === right ? '1' : undefined}
          >
            <span class="focus-key" aria-hidden="true">{n + 1}</span> {face(o, q.show)}
          </button>
        ))}
      </div>
      {tried.length > 0 && !solved && (
        <div class="quiz-feedback miss" aria-live="polite">
          <span class="verdict">✗ {t('focus.notQuite')}</span>
          <Entry e={q.options[tried[tried.length - 1]]} />
        </div>
      )}
      {solved && (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict">{revealed ? '👁' : '✓'} {t(revealed ? 'focus.revealed' : tried[0] === right ? 'focus.right' : 'focus.gotIt')}</span>
          <Entry e={q.target} />
          <button type="button" class="btn primary" onClick={finish} data-testid="focus-next">{t('focus.next')}</button>
        </div>
      )}
    </article>
  );
}

/** A character or word in full: written, its sound, its meaning, and a button to hear it. */
function Entry({ e }: { e: KanaEntry }) {
  const gloss = useGloss();
  const g = gloss(e);
  return (
    <p class="kana-entry">
      <strong lang="ja">{e.t}</strong> <span lang={/[ぁ-ん]/.test(e.r) ? 'ja' : undefined}>{e.r}</span>{g ? ` = ${g}` : ''}{' '}
      <button type="button" class="icon-btn" aria-label={`${t('speech.replay')}: ${e.t}`} onClick={() => say(e.t)}>🔊</button>
    </p>
  );
}
