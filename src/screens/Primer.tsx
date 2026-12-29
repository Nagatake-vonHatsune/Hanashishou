// First steps (SPEC 8.4): short chapters for the lowest-level English and Japanese learners, a gentle way into the
// scenarios. Japanese learners also get the kana and first kanji (src/screens/Kana.tsx); Malay learners are sent to
// Kata-Kata, which is the beginner course for Malay. A chapter goes phrases → patterns → dialogue → practice → your turn → where next. Phone or
// class view (the Focus switch and keys); practice only, so no level signal and nothing for Redo my mistakes.

import { classFocus } from '../classlog/items';
import { useClassActivity } from '../classlog/screens';
import { plain } from '../i18n/text';
import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadPrimerChapter, loadPrimerIndex } from '../content/loader';
import { t, tTarget } from '../i18n';
import { currentTarget } from '../store';
import { say, sayAll, stopAll } from '../app/say';
import { tx, txIn } from '../focus/logic';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import { Furi, RubyContext } from '../nodes/Furigana';
import { FocusHeader, toggleSupport, useFocusView, useWakeLock, ViewToggle } from '../focus/ui';
import { useFocusKeyListener, useFocusKeys } from '../focus/keys';
import { GrammarTask } from '../focus/GrammarItem';
import { SAY_RATINGS, type Text3 } from '../focus/types';
import { KATAKATA_STAGES, katakataChapterUrl } from '../primer/katakata';
import { chaptersDone, primerRecords, recordChapter, suggestedChapter } from '../primer/logic';
import { hasPrimer, PRIMER_STEPS, type SupportText, type PrimerChapterOut, type PrimerIndex, type PrimerNextOut, type PrimerStep } from '../primer/types';
import { KanaShelves } from './Kana';

export function Primer({ chapter }: { chapter?: string }) {
  const [index, setIndex] = useState<PrimerIndex | null>(null);
  const [data, setData] = useState<PrimerChapterOut | null>(null);
  const [error, setError] = useState(false);
  const target = currentTarget();
  const chapters = hasPrimer(target);
  const { view, cls } = useFocusView();
  useFocusKeyListener(view === 'class', toggleSupport);
  useWakeLock(view === 'class');
  useEffect(() => {
    if (!chapters) return;
    void loadPrimerIndex().then(setIndex).catch(() => setError(true));
    if (chapter) void loadPrimerChapter(chapter).then(setData).catch(() => setData(null));
  }, [target, chapter]);
  // Speech from a chapter stops when the learner leaves it.
  useEffect(() => () => stopAll(), [chapter]);
  if (!chapters) return <KatakataFirst cls={cls} />;
  if (error) return <div class="screen center"><p>{t('error.load')}</p></div>;
  if (!index) return <div class="screen center">{t('common.loading')}</div>;
  const meta = chapter ? index.chapters.find((c) => c.id === chapter) : undefined;
  if (!meta) return <PrimerHome index={index} />;
  if (!data || data.id !== meta.id) return <div class="screen center">{t('common.loading')}</div>;
  const sorted = [...index.chapters].sort((a, b) => a.order - b.order);
  const nextMeta = sorted[sorted.findIndex((c) => c.id === meta.id) + 1];
  return <ChapterRun ch={data} number={sorted.findIndex((c) => c.id === meta.id) + 1} nextId={nextMeta?.id} />;
}

/** Malay: the beginner course is Kata-Kata, so First steps lists its chapters and links to them. */
function KatakataFirst({ cls }: { cls: string }) {
  const ui = useProfile().settings.uiLang;
  return (
    <div class={cls} data-testid="primer-katakata">
      <FocusHeader title={`🌱 ${tTarget('primer.title')}`} back={href.home()} />
      <p class="muted">{tTarget('primer.intro')}</p>
      {KATAKATA_STAGES.map((st) => (
        <section key={st.id}>
          <h2>{t(`primer.katakata.${st.id}`)}</h2>
          <p class="muted small">{t(`primer.katakata.${st.id}.then`)}</p>
          <ol class="primer-list">
            {st.chapters.map((c) => (
              <li key={c.chapter}>
                <a class="card primer-chapter" href={katakataChapterUrl(c.chapter)} rel="noopener" data-testid="primer-katakata-chapter">
                  <span class="primer-text">
                    <span class="card-kicker">{t('primer.chapter', { n: c.chapter })}</span>
                    <strong lang="ms">{c.title.ms}</strong>
                    {ui !== 'ms' && <span class="muted small">{txIn(c.title, ui)}</span>}
                  </span>
                  <span class="primer-badge" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <a class="btn wide" href={href.katakata()}>{t('primer.katakata.words')}</a>
      <p class="muted small">{t('primer.katakata.note')}</p>
    </div>
  );
}

/** Readings over kanji for a chapter: on unless furigana is switched off (these are beginners, whatever their band). */
const useRuby = (ch: PrimerChapterOut) => (useProfile().settings.furigana === 'off' ? undefined : ch.ruby);

function PrimerHome({ index }: { index: PrimerIndex }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  const ui = profile.settings.uiLang;
  const records = primerRecords();
  const chapters = [...index.chapters].sort((a, b) => a.order - b.order);
  const suggested = suggestedChapter(chapters, records);
  return (
    <div class={cls} data-testid="primer-home">
      <FocusHeader title={`🌱 ${tTarget('primer.title')}`} back={href.home()} />
      <p class="muted">{tTarget('primer.intro')}</p>
      <ViewToggle />
      {currentTarget() === 'ja' && <KanaShelves />}
      {currentTarget() === 'ja' && <h2>🗣️ {t('primer.chapters')}</h2>}
      <p class="muted small" data-testid="primer-progress">{t('primer.progress', { n: chaptersDone(chapters, records), total: chapters.length })}</p>
      <ol class="primer-list">
        {chapters.map((c, n) => {
          const r = records[c.id];
          return (
            <li key={c.id}>
              <a class={`card primer-chapter${suggested?.id === c.id ? ' next' : ''}`} href={href.primer(c.id)} data-testid="primer-chapter">
                <span class="primer-icon" aria-hidden="true">{c.icon}</span>
                <span class="primer-text">
                  <span class="card-kicker">{t('primer.chapter', { n: n + 1 })}</span>
                  <strong>{txIn(c.title, ui)}</strong>
                  <span class="muted small">{txIn(c.summary, ui)}</span>
                </span>
                {r ? (
                  <span class="primer-badge done" data-testid="primer-done">✓ {r.best}/{r.total}</span>
                ) : suggested?.id === c.id ? (
                  <span class="primer-badge">{t('primer.startHere')}</span>
                ) : null}
              </a>
            </li>
          );
        })}
      </ol>
      <p class="muted small">{tTarget('primer.after')}</p>
    </div>
  );
}

/** A phrase or line with its meaning in the support language underneath (hidden in class view with H). */
function Glossed({ text, romaji, gloss, strong = false }: { text: string; romaji?: string; gloss: Text3 | SupportText; strong?: boolean }) {
  const profile = useProfile();
  const support = profile.settings.supportLang;
  const line = support === 'en' ? gloss.en ?? '' : txIn(gloss as Text3, support);
  return (
    <div class="bilingual">
      <p class="en" lang={currentTarget()}>{strong ? <strong><Furi text={text} /></strong> : <Furi text={text} />}</p>
      {romaji && <p class="primer-romaji muted small">{romaji}</p>}
      {line && <p class="support" lang={support === 'en' ? 'en' : support}>{line}</p>}
    </div>
  );
}

function Speak({ text }: { text: string }) {
  return (
    <span class="row primer-speak">
      <button type="button" class="icon-btn" aria-label={`${t('speech.replay')}: ${text}`} title={t('speech.replay')} onClick={() => say(text)}>🔊</button>
      <button type="button" class="icon-btn" aria-label={`${t('speech.slow')}: ${text}`} title={t('speech.slow')} onClick={() => say(text, true)}>🐢</button>
    </span>
  );
}

function ChapterRun({ ch, number, nextId }: { ch: PrimerChapterOut; number: number; nextId?: string }) {
  const profile = useProfile();
  const { cls, record } = useFocusView();
  const ui = profile.settings.uiLang;
  const [step, setStep] = useState(0);
  const [task, setTask] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [saved, setSaved] = useState(false);
  const current: PrimerStep = PRIMER_STEPS[step];
  const practising = current === 'practice' && task < ch.practice.length;
  const go = (n: number) => {
    stopAll();
    setStep(Math.max(0, Math.min(PRIMER_STEPS.length - 1, n)));
    window.scrollTo(0, 0);
  };
  const right = scores.filter((s) => s >= 1).length;
  const done = (score: number, said?: string | null) => {
    window.scrollTo(0, 0);
    if (task >= scores.length) classFocus({ pack: `primer:${ch.id}`, item: ch.practice[task], score, said });
    if (task < scores.length) return setTask(task + 1); // a task stepped back to is not scored twice
    const next = [...scores, score];
    setScores(next);
    setTask(task + 1);
    if (next.length === ch.practice.length && !saved) {
      recordChapter(ch.id, next.filter((s) => s >= 1).length, ch.practice.length, { record });
      setSaved(true);
    }
  };
  // Class view keys: → next step, ← back. During practice the task's own keys take over (→ reveals, then moves on).
  useFocusKeys({
    ...(practising ? { back: () => task > 0 && setTask(task - 1) } : { next: () => go(step + 1), back: () => go(step - 1) }),
  });
  const title = `${ch.icon} ${txIn(ch.title, ui)}`;
  useClassActivity({ kind: 'words', ref: `primer:${currentTarget()}:${ch.id}`, title: ch.title }, [
    ...ch.phrases.map((p) => ({ id: `primer:${p.text}`, type: 'word' as const, text: plain(p.text), meaning: p.gloss })),
    ...ch.patterns.map((p) => ({ id: `primer:${p.frame}`, type: 'pattern' as const, text: plain(p.frame), meaning: p.note })),
  ]);
  const ruby = useRuby(ch);
  return (
    <RubyContext.Provider value={ruby}>
    <div class={cls} data-testid="primer-run">
      <FocusHeader title={title} back={href.primer()} />
      <p class="card-kicker">{t('primer.chapter', { n: number })}</p>
      <div class="primer-goal">🎯 <BilingualText value={tx(ch.goal, profile.settings.supportLang)} /></div>
      <nav class="chips primer-steps" aria-label={t('primer.steps')}>
        {PRIMER_STEPS.map((s, n) => (
          <button key={s} type="button" class={`chip${n === step ? ' on' : ''}`} aria-current={n === step ? 'step' : undefined} onClick={() => go(n)} data-testid={`primer-step-${s}`}>
            {n + 1}. {t(`primer.step.${s}`)}
          </button>
        ))}
      </nav>
      <section class="primer-body" aria-labelledby="primer-step-title">
        <h2 id="primer-step-title">{t(`primer.step.${current}`)}</h2>
        {/* Reading steps: their own line is what to do. Practice and Your turn have the task's line below. */}
        {current === 'phrases' || current === 'patterns' || current === 'dialogue'
          ? <ActionLine kind="read" text={t(`primer.step.${current}.how`)} />
          : <p class="muted small">{t(`primer.step.${current}.how`)}</p>}
        {current === 'phrases' && <Phrases ch={ch} />}
        {current === 'patterns' && <Patterns ch={ch} />}
        {current === 'dialogue' && <Dialogue ch={ch} />}
        {current === 'practice' &&
          (practising ? (
            <>
              <p class="muted small" aria-live="polite">{t('games.progress', { n: task + 1, total: ch.practice.length })}</p>
              <progress class="focus-progress" max={ch.practice.length} value={task} />
              <article class="card focus-item" data-testid={`primer-task-${ch.practice[task].type}`}>
                {ch.practice[task].cue && <div class="primer-cue">💬 <BilingualText value={tx(ch.practice[task].cue, profile.settings.supportLang)} /></div>}
                <GrammarTask key={ch.practice[task].id} item={ch.practice[task]} onDone={done} review={task < scores.length} />
              </article>
            </>
          ) : (
            <div class="card game-score" data-testid="primer-score">
              <p class="big">{t('focus.score', { right, total: ch.practice.length })}</p>
              <p class="muted small">{t('primer.score.note')}</p>
              <div class="row">
                <button type="button" class="btn" onClick={() => { setTask(0); setScores([]); setSaved(false); }} data-testid="primer-again">🔁 {t('focus.again')}</button>
              </div>
            </div>
          ))}
        {current === 'talk' && <Talk ch={ch} />}
        {current === 'next' && <Next ch={ch} nextId={nextId} right={scores.length === ch.practice.length ? right : undefined} />}
      </section>
      {!practising && (
        <div class="row primer-nav">
          {step > 0 && <button type="button" class="btn" onClick={() => go(step - 1)} data-testid="primer-back">← {t('primer.prev')}</button>}
          {step < PRIMER_STEPS.length - 1 && (
            <button type="button" class="btn primary" onClick={() => go(step + 1)} data-testid="primer-next">{t(`primer.step.${PRIMER_STEPS[step + 1]}`)} →</button>
          )}
        </div>
      )}
    </div>
    </RubyContext.Provider>
  );
}

function Phrases({ ch }: { ch: PrimerChapterOut }) {
  const profile = useProfile();
  return (
    <ul class="primer-phrases" data-testid="primer-phrases">
      {ch.phrases.map((p) => (
        <li key={p.text} class="card">
          <div class="primer-phrase">
            <Glossed text={p.text} romaji={p.romaji} gloss={p.gloss} strong />
            <Speak text={p.text} />
          </div>
          {p.note && <BilingualText value={tx(p.note, profile.settings.supportLang)} class="small primer-note" />}
        </li>
      ))}
    </ul>
  );
}

/** A frame with its gap drawn as a line. */
function Frame({ frame }: { frame: string }) {
  const [a, b] = frame.split('___');
  return <p class="focus-prompt" lang={currentTarget()}><Furi text={a} /><span class="focus-gap">____</span><Furi text={b} /></p>;
}

function Patterns({ ch }: { ch: PrimerChapterOut }) {
  const profile = useProfile();
  return (
    <div class="primer-patterns">
      {ch.patterns.map((p) => (
        <div key={p.frame} class="card" data-testid="primer-pattern">
          <Frame frame={p.frame} />
          <ul class="primer-examples">
            {p.examples.map((e) => (
              <li key={e}><span lang={currentTarget()}><Furi text={e} /></span> <Speak text={e} /></li>
            ))}
          </ul>
          <div class="focus-rule">
            <span class="card-kicker">📐 {t('focus.rule')}</span>
            <BilingualText value={tx(p.note, profile.settings.supportLang)} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Dialogue({ ch }: { ch: PrimerChapterOut }) {
  const profile = useProfile();
  const [line, setLine] = useState<number | null>(null);
  const [noVoice, setNoVoice] = useState(false);
  const playAll = () => {
    const ok = sayAll(ch.dialogue.lines.map((l) => l.text), setLine, () => setLine(null));
    setNoVoice(!ok);
  };
  useFocusKeys({ play: playAll });
  return (
    <div class="card primer-dialogue" data-testid="primer-dialogue">
      <BilingualText value={tx(ch.dialogue.title, profile.settings.supportLang)} class="primer-scene" />
      <div class="row">
        <button type="button" class="btn primary" onClick={playAll} data-testid="primer-play-all">▶ {t('primer.dialogue.play')}</button>
      </div>
      {noVoice && <p class="muted small" role="status">{t('focus.listen.noVoice')}</p>}
      <ol class="primer-lines">
        {ch.dialogue.lines.map((l, i) => (
          <li key={i} class={line === i ? 'speaking' : ''}>
            <span class="primer-speaker" lang={currentTarget()}><Furi text={l.speaker} /></span>
            <div class="primer-phrase">
              <Glossed text={l.text} romaji={l.romaji} gloss={l.gloss} />
              <Speak text={l.text} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Talk({ ch }: { ch: PrimerChapterOut }) {
  const profile = useProfile();
  const [rating, setRating] = useState<number | null>(null);
  return (
    <div class="card primer-talk" data-testid="primer-talk">
      <ActionLine kind="say" />
      <BilingualText value={tx(ch.talk.task, profile.settings.supportLang)} />
      <p class="card-kicker">{t('primer.talk.phrases')}</p>
      <ul class="chips primer-useful">
        {ch.talk.phrases.map((p) => <li key={p} class="chip" lang={currentTarget()}><Furi text={p} /></li>)}
      </ul>
      {rating === null ? (
        <div class="quiz-options">
          {SAY_RATINGS.map((r) => (
            <button key={r.key} type="button" class="quiz-option" onClick={() => setRating(r.score)} data-testid="primer-talk-rate">
              {t(`focus.say.${r.key}`)}
            </button>
          ))}
        </div>
      ) : (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict">{t(rating >= 1 ? 'focus.say.done.clear' : 'focus.say.done.more')}</span>
          <p class="card-kicker">{t('primer.talk.models')}</p>
          <ul class="primer-examples" data-testid="primer-models">
            {ch.talk.models.map((m) => <li key={m}><span lang={currentTarget()}><Furi text={m} /></span> <Speak text={m} /></li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

const nextHref = (n: PrimerNextOut) =>
  n.kind === 'episode' ? href.play(n.pack, n.episode) : `${href.focus(n.pack, { mode: '2' })}${n.topic ? `&topic=${encodeURIComponent(n.topic)}` : ''}`;

function Next({ ch, nextId, right }: { ch: PrimerChapterOut; nextId?: string; right?: number }) {
  const profile = useProfile();
  const ui = profile.settings.uiLang;
  return (
    <div class="primer-next" data-testid="primer-next-step">
      <div class="card">
        <p class="big">🎉 {t('primer.done')}</p>
        {right !== undefined && <p class="muted">{t('focus.score', { right, total: ch.practice.length })}</p>}
        <BilingualText value={tx(ch.goal, profile.settings.supportLang)} class="small" />
      </div>
      <h3>{t('primer.next.try')}</h3>
      <div class="tiles">
        {ch.next.map((n) => (
          <a key={`${n.kind}/${n.pack}/${n.kind === 'episode' ? n.episode : n.topic ?? ''}`} class="btn tile" href={nextHref(n)} data-testid={`primer-next-${n.kind}`}>
            {n.icon} {txIn(n.title, ui)}
            <span class="sub">{n.kind === 'episode' ? t('primer.next.episode') : n.topicTitle ? t('primer.next.topic', { topic: txIn(n.topicTitle, ui) }) : t('primer.next.pack')}</span>
          </a>
        ))}
      </div>
      <div class="row">
        {nextId && <a class="btn primary" href={href.primer(nextId)} data-testid="primer-next-chapter">{t('primer.nextChapter')} →</a>}
        <a class="btn ghost" href={href.primer()}>{t('primer.all')}</a>
      </div>
    </div>
  );
}
