// One grammar item: choose the right form, fix the mistake, build the sentence (the Sentence Builder minigame), or, in
// the sounds pack, hear and pick a word or say a sentence aloud (the device voice; nothing is recorded).
// An item met before may be asked another way: does this sentence work here, or a dictation (forms.ts).
// No fail state: a wrong pick shows why and the learner tries again. The score counts the first try only.

import { currentTarget } from '../store';
import { useMemo, useState } from 'preact/hooks';
import { t } from '../i18n';
import { say } from '../app/say';
import { useProfile } from '../app/hooks';
import { BilingualText } from '../nodes/BilingualText';
import { Furi } from '../nodes/Furigana';
import { minigames } from '../minigames/registry';
import { ActionLine, type ActionKind } from '../nudge/ActionLine';
import type { MinigameResult } from '../minigames/types';
import type { PackData, SentenceBuilderData } from '../content/types';
import { dictateDistractors, rightSentence, sentenceWith, wrongChoices, type ItemForm } from './forms';
import { fixDisplay, itemScore, parseFix, tx, txIn } from './logic';
import { plain } from '../i18n/text';
import { SAY_RATINGS, type GrammarItem, type GrammarPack, type Option, type TaskItem, type TaskOf } from './types';
import { useFocusKeys } from './keys';
import { useRunOrder } from './shuffle';
import { bandLabel, Meaning } from './ui';


function SpeakButtons({ text }: { text: string }) {
  return (
    <span class="row">
      <button type="button" class="icon-btn" aria-label={t('speech.replay')} title={t('speech.replay')} onClick={() => say(text)}>🔊</button>
      <button type="button" class="icon-btn" aria-label={t('speech.slow')} title={t('speech.slow')} onClick={() => say(text, true)}>🐢</button>
    </span>
  );
}

function Rule({ item }: { item: TaskItem }) {
  const profile = useProfile();
  return (
    <div class="focus-rule" data-testid="focus-rule">
      <span class="card-kicker">📐 {t('focus.rule')}</span>
      <BilingualText value={tx(item.rule, profile.settings.supportLang)} />
    </div>
  );
}

/** Every option with its meaning and one-line explanation, the right one first (whatever the learner picked). */
function AllWhys({ options, label }: { options: Option[]; label: (o: Option) => string }) {
  const profile = useProfile();
  return (
    <ul class="focus-whys">
      {options.map((o, i) => (
        <li key={i} class={i === 0 ? 'right' : 'wrong'}>
          <strong>{i === 0 ? '✓' : '✗'} <Furi text={label(o)} /></strong>
          <Meaning value={o.meaning} />
          <BilingualText value={tx(o.why, profile.settings.supportLang)} />
        </li>
      ))}
    </ul>
  );
}

export interface ItemProps<I> {
  item: I;
  pack?: GrammarPack;
  /** `said`: the first answer given, for the class record (src/classlog); null: the answer was shown without one; left out: not in words. */
  onDone: (score: number, said?: string | null) => void;
  /** Stepping back to an item already done: shown with the answer, scored by nobody. */
  review?: boolean;
}

/** The wording shown above the answer: right first time, got it after a retry, or revealed by the teacher. */
const verdictKey = (firstTry: boolean, revealed: boolean) => (revealed ? 'focus.revealed' : firstTry ? 'focus.right' : 'focus.gotIt');

function Choose({ item, onDone, review }: ItemProps<TaskOf<'choose'>>) {
  const profile = useProfile();
  const order = useRunOrder(item.options.length, item.id);
  const [tried, setTried] = useState<number[]>([]);
  // R (or Next before an answer) shows the answer: it scores 0, as a wrong first pick would.
  const [revealed, setRevealed] = useState(!!review);
  const solved = tried.includes(0) || revealed;
  const full = item.prompt.replace('___', item.options[0].text);
  const pick = (i: number) => {
    if (solved || tried.includes(i)) return;
    setTried([...tried, i]);
  };
  const last = tried[tried.length - 1];
  const finish = () => solved && onDone(itemScore(item, { firstTry: tried[0] === 0 && !revealed }), tried.length ? plain(item.options[tried[0]].text) : null);
  const [before, after] = item.prompt.split('___');
  useFocusKeys({
    choose: (n) => order[n] !== undefined && pick(order[n]),
    enter: finish,
    reveal: () => !solved && setRevealed(true),
    next: () => (solved ? finish() : setRevealed(true)),
    // Before the answer the gap is a pause; the answer is never read out early.
    play: () => void say(solved ? full : `${before.trim()} … ${after.trim()}`),
  });
  return (
    <>
      <p class="focus-prompt" lang={currentTarget()}>
        <Furi text={before} />
        <span class={`focus-gap${solved ? ' filled' : ''}`}>{solved ? <Furi text={item.options[0].text} /> : '____'}</span>
        <Furi text={after} />
      </p>
      <div class="quiz-options" lang={currentTarget()}>
        {order.map((i, n) => (
          <button
            key={i}
            type="button"
            class={`quiz-option${tried.includes(i) ? (i === 0 ? ' right' : ' wrong') : solved && i === 0 ? ' right' : ''}`}
            disabled={solved || tried.includes(i)}
            onClick={() => pick(i)}
            data-testid="focus-option"
            data-right={i === 0 ? '1' : undefined}
          >
            <span class="focus-key" aria-hidden="true">{n + 1}</span> <Furi text={item.options[i].text} />
          </button>
        ))}
      </div>
      {last !== undefined && !solved && (
        <div class="quiz-feedback miss" aria-live="polite">
          <span class="verdict">✗ {t('focus.notQuite')}</span>
          <BilingualText value={tx(item.options[last].why, profile.settings.supportLang)} />
          <span class="muted small">{t('focus.tryAgain')}</span>
        </div>
      )}
      {solved && (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict">{revealed ? '👁' : '✓'} {t(verdictKey(tried[0] === 0, revealed))}</span>
          <p class="focus-full" lang={currentTarget()}><Furi text={full} /> <SpeakButtons text={full} /></p>
          <AllWhys options={item.options} label={(o) => o.text} />
          <Rule item={item} />
          <button type="button" class="btn primary" onClick={finish} data-testid="focus-next">{t('focus.next')}</button>
        </div>
      )}
    </>
  );
}

function Fix({ item, onDone, review }: ItemProps<TaskOf<'fix'>>) {
  const profile = useProfile();
  const parts = useMemo(() => parseFix(item.sentence), [item.sentence]);
  const order = useRunOrder(item.options.length, item.id);
  const [taps, setTaps] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(!!review);
  const found = taps.includes(parts.wrong) || revealed;
  const [tried, setTried] = useState<number[]>([]);
  const solved = tried.includes(0) || revealed;
  const label = (o: Option) => (o.text === '' ? t('focus.fix.delete', { word: parts.tokens[parts.wrong] }) : o.text);
  const tap = (i: number) => !found && !taps.includes(i) && setTaps([...taps, i]);
  const pick = (i: number) => found && !solved && !tried.includes(i) && setTried([...tried, i]);
  const finish = () => solved && onDone(itemScore(item, { foundFirst: taps[0] === parts.wrong, fixedFirst: tried[0] === 0 && !revealed }), tried.length ? plain(label(item.options[tried[0]])) : taps.length ? plain(parts.tokens[taps[0]]) : null);
  useFocusKeys({
    choose: (n) => (found ? order[n] !== undefined && pick(order[n]) : undefined),
    enter: finish,
    reveal: () => !solved && setRevealed(true),
    next: () => (solved ? finish() : setRevealed(true)),
    play: () => void say(plain(solved ? item.corrected : fixDisplay(item.sentence))),
  });
  const lastTap = taps[taps.length - 1];
  const lastPick = tried[tried.length - 1];
  return (
    <>
      {found ? <ActionLine kind="correct" text={t('focus.fix.choose')} /> : <ActionLine kind="find" text={t('focus.fix.tap')} />}
      <p class="focus-tokens" lang={currentTarget()} aria-label={plain(fixDisplay(item.sentence))}>
        {parts.tokens.map((tok, i) => (
          <button
            key={i}
            type="button"
            class={`focus-token${taps.includes(i) || (revealed && i === parts.wrong) ? (i === parts.wrong ? ' found' : ' miss') : ''}${solved && i === parts.wrong ? ' fixed' : ''}`}
            disabled={found}
            onClick={() => tap(i)}
            data-testid="focus-token"
            data-right={i === parts.wrong ? '1' : undefined}
          >
            <Furi text={solved && i === parts.wrong ? (item.options[0].text || '∅') : tok} />
          </button>
        ))}
      </p>
      {!found && lastTap !== undefined && <p class="quiz-feedback miss" aria-live="polite"><span class="verdict">✗ {t('focus.fix.notThat')}</span></p>}
      {found && (
        <div class="quiz-options" lang={currentTarget()}>
          {order.map((i, n) => (
            <button
              key={i}
              type="button"
              class={`quiz-option${tried.includes(i) ? (i === 0 ? ' right' : ' wrong') : solved && i === 0 ? ' right' : ''}`}
              disabled={solved || tried.includes(i)}
              onClick={() => pick(i)}
              data-testid="focus-option"
              data-right={i === 0 ? '1' : undefined}
            >
              <span class="focus-key" aria-hidden="true">{n + 1}</span> <Furi text={label(item.options[i])} />
            </button>
          ))}
        </div>
      )}
      {found && lastPick !== undefined && !solved && (
        <div class="quiz-feedback miss" aria-live="polite">
          <span class="verdict">✗ {t('focus.notQuite')}</span>
          <BilingualText value={tx(item.options[lastPick].why, profile.settings.supportLang)} />
        </div>
      )}
      {solved && (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict">{revealed ? '👁' : '✓'} {t(verdictKey(taps[0] === parts.wrong && tried[0] === 0, revealed))}</span>
          <p class="focus-full" lang={currentTarget()}><Furi text={plain(item.corrected)} /> <SpeakButtons text={plain(item.corrected)} /></p>
          <AllWhys options={item.options} label={label} />
          <Rule item={item} />
          <button type="button" class="btn primary" onClick={finish} data-testid="focus-next">{t('focus.next')}</button>
        </div>
      )}
    </>
  );
}

const NO_PACK = { id: 'focus', vocab: {}, minigames: {} } as unknown as PackData;

function Build({ item, onDone, review }: ItemProps<TaskOf<'build'>>) {
  const profile = useProfile();
  // null: still building. R (or Next) gives up on it: the answer shows and the item scores 0.
  const [score, setScore] = useState<number | null>(review ? 0 : null);
  const [revealed, setRevealed] = useState(!!review);
  const Game = minigames.sentence_builder.component;
  const data: SentenceBuilderData = { type: 'sentence_builder', direction: 'front', target: item.target, distractors: item.distractors };
  const hint = item.hint ? tx(item.hint, profile.settings.supportLang) : undefined;
  const reveal = () => {
    if (score !== null) return; // already built: nothing to reveal
    setRevealed(true);
    setScore(0);
  };
  useFocusKeys({
    enter: () => score !== null && onDone(score, revealed ? null : undefined),
    reveal,
    next: () => (score !== null ? onDone(score, revealed ? null : undefined) : reveal()),
    play: () => void (score !== null && say(plain(item.target))),
  });
  return score === null ? (
    <Game data={data} hint={hint} onDone={(r: MinigameResult) => setScore(r.score)} say={(s: string, slow?: boolean) => say(s, slow)} pack={NO_PACK} supportLang={profile.settings.supportLang} />
  ) : (
    <div class="quiz-feedback good">
      {revealed && <span class="verdict">👁 {t('focus.revealed')}</span>}
      <p class="focus-full" lang={currentTarget()}><Furi text={plain(item.target)} /> <SpeakButtons text={plain(item.target)} /></p>
      <Rule item={item} />
      <button type="button" class="btn primary" onClick={() => onDone(score, revealed ? null : undefined)} data-testid="focus-next">{t('focus.next')}</button>
    </div>
  );
}

/** How often a judge question shows the right sentence. */
const JUDGE_RIGHT = 0.4;

/** Does this sentence work here? The item's sentence, right or with one of its own wrong answers in it. When it doesn't
 *  work, the learner then picks what does: half the score for each, as in Fix. */
function Judge({ item, onDone, review }: ItemProps<TaskOf<'choose'> | TaskOf<'fix'>>) {
  const profile = useProfile();
  const order = useRunOrder(item.options.length, item.id);
  // Which sentence is shown: 0 is the right one; -1 is a Fix item's own mistake.
  const [shown] = useState(() => {
    const wrong = wrongChoices(item);
    return Math.random() < JUDGE_RIGHT ? 0 : wrong[Math.floor(Math.random() * wrong.length)];
  });
  const works = shown === 0;
  const [said, setSaid] = useState<boolean | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(!!review);
  const solved = revealed || (said !== null && (works || tried.includes(0)));
  const choosing = said !== null && !solved;
  const full = plain(sentenceWith(item, 0));
  const label = (o: Option) => (o.text === '' ? t('focus.fix.delete', { word: parseFix((item as { sentence: string }).sentence).tokens[parseFix((item as { sentence: string }).sentence).wrong] }) : o.text);
  const answer = (yes: boolean) => said === null && !revealed && setSaid(yes);
  const pick = (i: number) => choosing && !tried.includes(i) && i !== shown && setTried([...tried, i]);
  const good = said === works;
  const score = revealed ? 0 : works ? (good ? 1 : 0) : (good ? 0.5 : 0) + (tried[0] === 0 ? 0.5 : 0);
  // For the class record, the first wrong answer in the item's own words: the one picked, or the one taken for right. A right
  // sentence turned down leaves no words of its own (undefined).
  const inWords = (k: number) => (k < 0 ? plain(sentenceWith(item, k)) : plain(label(item.options[k])));
  const answered = said === null ? null : works ? (good ? inWords(0) : undefined) : inWords(tried.length && tried[0] !== 0 ? tried[0] : good ? 0 : shown);
  const finish = () => solved && onDone(score, answered);
  useFocusKeys({
    choose: (n) => (choosing ? order[n] !== undefined && pick(order[n]) : n < 2 && answer(n === 0)),
    enter: finish,
    reveal: () => !solved && setRevealed(true),
    next: () => (solved ? finish() : setRevealed(true)),
    play: () => void (solved && say(full)),
  });
  const lastPick = tried[tried.length - 1];
  return (
    <>
      {choosing ? <ActionLine kind="correct" text={t('focus.judge.choose')} /> : <ActionLine kind="pick" text={t('focus.judge.how')} />}
      <p class={`focus-prompt focus-judge${solved && !works ? ' lesson-wrong-text' : ''}`} lang={currentTarget()} data-testid="focus-judge" data-works={works ? '1' : '0'}><Furi text={plain(sentenceWith(item, shown))} /></p>
      {said === null && !solved && (
        <div class="quiz-options">
          {[true, false].map((yes, n) => (
            <button key={n} type="button" class="quiz-option" onClick={() => answer(yes)} data-testid="focus-judge-answer" data-right={yes === works ? '1' : undefined}>
              <span class="focus-key" aria-hidden="true">{n + 1}</span> {yes ? '✓' : '✗'} {t(yes ? 'focus.judge.yes' : 'focus.judge.no')}
            </button>
          ))}
        </div>
      )}
      {choosing && (
        <>
          <p class={`quiz-feedback ${good ? 'good' : 'miss'}`} aria-live="polite"><span class="verdict">{good ? `✓ ${t('focus.judge.rightNo')}` : `✗ ${t('focus.judge.missNo')}`}</span></p>
          <div class="quiz-options" lang={currentTarget()}>
            {order.map((i, n) => (
              <button key={i} type="button" class={`quiz-option${tried.includes(i) || i === shown ? ' wrong' : ''}`} disabled={tried.includes(i) || i === shown} onClick={() => pick(i)} data-testid="focus-option" data-right={i === 0 ? '1' : undefined}>
                <span class="focus-key" aria-hidden="true">{n + 1}</span> <Furi text={label(item.options[i])} />
              </button>
            ))}
          </div>
          {lastPick !== undefined && (
            <div class="quiz-feedback miss" aria-live="polite">
              <span class="verdict">✗ {t('focus.notQuite')}</span>
              <BilingualText value={tx(item.options[lastPick].why, profile.settings.supportLang)} />
            </div>
          )}
        </>
      )}
      {solved && (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict">{revealed ? '👁' : works && !good ? '✗' : '✓'} {revealed ? t('focus.revealed') : works ? t(good ? 'focus.judge.rightYes' : 'focus.judge.missYes') : t(verdictKey(score === 1, false))}</span>
          <p class="focus-full" lang={currentTarget()}><Furi text={full} /> <SpeakButtons text={full} /></p>
          <AllWhys options={item.options} label={label} />
          <Rule item={item} />
          <button type="button" class="btn primary" onClick={finish} data-testid="focus-next">{t('focus.next')}</button>
        </div>
      )}
    </>
  );
}

/** Listen and build: the voice says the item's right sentence, and the learner builds it from tiles. With no voice after
 *  all, the item goes back to its own way of asking. */
function Dictate({ item, onDone, review, onNoVoice }: ItemProps<TaskItem> & { onNoVoice: () => void }) {
  const profile = useProfile();
  const target = rightSentence(item) ?? '';
  const [score, setScore] = useState<number | null>(review ? 0 : null);
  const [revealed, setRevealed] = useState(!!review);
  const [heard, setHeard] = useState(false);
  const distractors = useMemo(() => dictateDistractors(item), [item]);
  const Game = minigames.sentence_builder.component;
  const data: SentenceBuilderData = { type: 'sentence_builder', target, distractors, dictation: true };
  const play = (slow = false) => (say(plain(target), slow) ? setHeard(true) : onNoVoice());
  const reveal = () => {
    if (score !== null) return;
    setRevealed(true);
    setScore(0);
  };
  useFocusKeys({
    enter: () => score !== null && onDone(score, revealed ? null : undefined),
    reveal,
    next: () => (score !== null ? onDone(score, revealed ? null : undefined) : reveal()),
    play: () => play(),
  });
  return score === null ? (
    <>
      <ActionLine kind="build" text={t('focus.dictate.how', { btn: t('focus.listen.play') })} />
      <div class="row">
        <button type="button" class="btn primary" onClick={() => play()} data-testid="focus-listen">🔊 {heard ? t('focus.listen.again') : t('focus.listen.play')}</button>
        <button type="button" class="btn" onClick={() => play(true)} aria-label={t('speech.slow')}>🐢 {t('speech.slow')}</button>
      </div>
      <Game data={data} onDone={(r: MinigameResult) => setScore(r.score)} say={(s: string, slow?: boolean) => say(s, slow)} pack={NO_PACK} supportLang={profile.settings.supportLang} />
    </>
  ) : (
    <div class="quiz-feedback good">
      {revealed && <span class="verdict">👁 {t('focus.revealed')}</span>}
      <p class="focus-full" lang={currentTarget()}><Furi text={plain(target)} /> <SpeakButtons text={plain(target)} /></p>
      <Rule item={item} />
      <button type="button" class="btn primary" onClick={() => onDone(score, revealed ? null : undefined)} data-testid="focus-next">{t('focus.next')}</button>
    </div>
  );
}

/** Hear and pick: the voice says one option (drawn afresh each showing, never shown before the answer). */
function Listen({ item, onDone, review }: ItemProps<TaskOf<'listen'>>) {
  const profile = useProfile();
  const order = useRunOrder(item.options.length, item.id);
  const [target] = useState(() => Math.floor(Math.random() * item.options.length));
  const [tried, setTried] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(!!review);
  const [heard, setHeard] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const solved = tried.includes(target) || revealed;
  const spoken = (i: number) => (item.frame ? item.frame.replace('___', item.options[i].text) : item.options[i].text);
  const play = (slow = false) => {
    const ok = say(spoken(target), slow);
    setNoVoice(!ok);
    if (ok) setHeard(true);
  };
  const pick = (i: number) => {
    if (solved || tried.includes(i)) return;
    setTried([...tried, i]);
  };
  const last = tried[tried.length - 1];
  const finish = () => solved && onDone(itemScore(item, { firstTry: tried[0] === target && !revealed }), tried.length ? plain(item.options[tried[0]].text) : null);
  useFocusKeys({
    choose: (n) => order[n] !== undefined && pick(order[n]),
    enter: finish,
    reveal: () => !solved && setRevealed(true),
    next: () => (solved ? finish() : setRevealed(true)),
    play: () => play(),
  });
  // The tips: the word heard first, then the others.
  const tips = [target, ...item.options.map((_, i) => i).filter((i) => i !== target)];
  return (
    <>
      <p class="muted small">{t('focus.listen.how')}</p>
      <div class="row">
        <button type="button" class="btn primary" onClick={() => play()} data-testid="focus-listen">🔊 {heard ? t('focus.listen.again') : t('focus.listen.play')}</button>
        <button type="button" class="btn" onClick={() => play(true)} aria-label={t('speech.slow')}>🐢 {t('speech.slow')}</button>
      </div>
      {noVoice && !solved && (
        <p class="card muted small" role="status" data-testid="focus-novoice">
          {t('focus.listen.noVoice')}{' '}
          <button type="button" class="btn ghost" onClick={() => setRevealed(true)}>{t('focus.listen.show')}</button>
        </p>
      )}
      {item.frame && (
        <p class="focus-prompt" lang={currentTarget()}>
          {item.frame.split('___')[0]}
          <span class={`focus-gap${solved ? ' filled' : ''}`}>{solved ? <Furi text={item.options[target].text} /> : '____'}</span>
          {item.frame.split('___')[1]}
        </p>
      )}
      <div class="quiz-options" lang={currentTarget()}>
        {order.map((i, n) => (
          <button
            key={i}
            type="button"
            class={`quiz-option${tried.includes(i) ? (i === target ? ' right' : ' wrong') : solved && i === target ? ' right' : ''}`}
            disabled={solved || tried.includes(i)}
            onClick={() => pick(i)}
            data-testid="focus-option"
            data-right={i === target ? '1' : undefined}
          >
            <span class="focus-key" aria-hidden="true">{n + 1}</span> <Furi text={item.options[i].text} />
          </button>
        ))}
      </div>
      {last !== undefined && !solved && (
        <div class="quiz-feedback miss" aria-live="polite">
          <span class="verdict">✗ {t('focus.listen.notThat', { word: item.options[last].text })}</span>
          <span class="muted small">{t('focus.listen.tryAgain')}</span>
        </div>
      )}
      {solved && (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict">{revealed ? '👁' : '✓'} {t(verdictKey(tried[0] === target, revealed))}</span>
          <p class="focus-full" lang={currentTarget()}>{t('focus.listen.itWas', { word: item.options[target].text })}</p>
          <ul class="focus-whys">
            {tips.map((i) => (
              <li key={i} class={i === target ? 'right' : 'wrong'}>
                <strong lang={currentTarget()}><Furi text={item.options[i].text} /></strong> <SpeakButtons text={spoken(i)} />
                <Meaning value={item.options[i].meaning} />
                <BilingualText value={tx(item.options[i].why, profile.settings.supportLang)} />
              </li>
            ))}
          </ul>
          <Rule item={item} />
          <button type="button" class="btn primary" onClick={finish} data-testid="focus-next">{t('focus.next')}</button>
        </div>
      )}
    </>
  );
}

const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;

/** The sentence with its focus words marked. */
function Marked({ text, focus }: { text: string; focus: string[] }) {
  const esc = focus.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Japanese has no word boundaries to match on.
  const parts = text.split(new RegExp(JAPANESE.test(text) ? `(${esc.join('|')})` : `\\b(${esc.join('|')})\\b`, 'i'));
  let at = 0;
  return (
    <>
      {parts.map((p, i) => {
        const start = at;
        at += p.length;
        const node = <Furi text={p} full={text} start={start} />;
        return i % 2 ? <mark key={i} class="focus-sound">{node}</mark> : node;
      })}
    </>
  );
}

/** Say it: hear the model, say it aloud (nothing is recorded), then a self-rating. */
function Say({ item, onDone, review }: ItemProps<TaskOf<'say'>>) {
  const [rating, setRating] = useState<number | null>(review ? 0 : null);
  const [noVoice, setNoVoice] = useState(false);
  const play = (slow = false) => setNoVoice(!say(item.text, slow));
  const rate = (n: number) => rating === null && SAY_RATINGS[n] && setRating(SAY_RATINGS[n].score);
  const finish = () => rating !== null && onDone(itemScore(item, { rating }));
  useFocusKeys({
    choose: (n) => rate(n),
    enter: finish,
    reveal: () => rating === null && setRating(0),
    next: () => (rating !== null ? finish() : setRating(0)),
    play: () => play(),
  });
  return (
    <>
      <p class="focus-prompt" lang={currentTarget()} data-testid="focus-say-text"><Marked text={item.text} focus={item.focus} /></p>
      <div class="row">
        <button type="button" class="btn" onClick={() => play()} data-testid="focus-listen">🔊 {t('focus.listen.play')}</button>
        <button type="button" class="btn" onClick={() => play(true)} aria-label={t('speech.slow')}>🐢 {t('speech.slow')}</button>
      </div>
      {noVoice && <p class="card muted small" role="status">{t('focus.listen.noVoice')}</p>}
      <Rule item={item} />
      <p class="muted small">{t('focus.say.how')}</p>
      {rating === null ? (
        <div class="quiz-options">
          {SAY_RATINGS.map((r, n) => (
            <button key={r.key} type="button" class="quiz-option" onClick={() => rate(n)} data-testid="focus-say-rate">
              <span class="focus-key" aria-hidden="true">{n + 1}</span> {t(`focus.say.${r.key}`)}
            </button>
          ))}
        </div>
      ) : (
        <div class="quiz-feedback good" aria-live="polite">
          <span class="verdict">{t(rating >= 1 ? 'focus.say.done.clear' : 'focus.say.done.more')}</span>
          <button type="button" class="btn primary" onClick={finish} data-testid="focus-next">{t('focus.next')}</button>
        </div>
      )}
    </>
  );
}

/** The line at the top of each task. Fix has two steps and Build is the Sentence Builder game: both write their own. */
const ACTION: Partial<Record<TaskItem['type'], ActionKind>> = { choose: 'gap', listen: 'listen', say: 'say' };

/** The task alone (action line and item), without the pack's labels: the grammar item card below and the English primer. */
export function GrammarTask({ item, onDone, review }: ItemProps<TaskItem>) {
  return (
    <>
      {ACTION[item.type] && <ActionLine kind={ACTION[item.type]!} />}
      {item.type === 'choose' && <Choose item={item} onDone={onDone} review={review} />}
      {item.type === 'fix' && <Fix item={item} onDone={onDone} review={review} />}
      {item.type === 'build' && <Build item={item} onDone={onDone} review={review} />}
      {item.type === 'listen' && <Listen item={item} onDone={onDone} review={review} />}
      {item.type === 'say' && <Say item={item} onDone={onDone} review={review} />}
    </>
  );
}

/** The item card: band, topic and work context, then the task, asked its own way or (an item met before) another. */
export function GrammarItemView({ item, pack, onDone, review, form = 'own' }: ItemProps<GrammarItem> & { pack: GrammarPack; form?: ItemForm }) {
  const [noVoice, setNoVoice] = useState(false);
  const ask = form === 'dictate' && noVoice ? 'own' : form;
  const profile = useProfile();
  const ui = profile.settings.uiLang;
  return (
    <article class="card focus-item" data-testid={`focus-item-${item.type}`} data-form={ask}>
      <div class="focus-item-head">
        <span class={`focus-band b${item.band}`}>{bandLabel(item.band)}</span>
        <span class="muted small">{txIn(pack.topics[item.topic], ui)}</span>
      </div>
      <p class="focus-context">🏢 {item.context}</p>
      {ask === 'judge' && (item.type === 'choose' || item.type === 'fix') ? (
        <Judge item={item} onDone={onDone} review={review} />
      ) : ask === 'dictate' ? (
        <Dictate item={item} onDone={onDone} review={review} onNoVoice={() => setNoVoice(true)} />
      ) : (
        <GrammarTask item={item} onDone={onDone} review={review} />
      )}
    </article>
  );
}
