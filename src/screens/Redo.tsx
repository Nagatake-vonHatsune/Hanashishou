// Redo my mistakes, one record at a time (src/mistakes). Each view finds the record's concept (src/concepts), picks a
// DIFFERENT question of that concept with pickFresh (one the learner has not missed, seen longest ago, options in a
// new order) and asks it. The missed question comes back only when its concept has no other (flagged "repeat").
// A clean answer clears the concept (in this round at once); a miss adds the new question to the record's `missed`.

import { classFocus } from '../classlog/items';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { bi, t } from '../i18n';
import { currentVoice, say } from '../app/say';
import { minigames } from '../minigames/registry';
import type { MinigameResult } from '../minigames/types';
import type { PackData } from '../content/types';
import { clearMistake, missAgain, missedOf, rightOnConcept } from '../mistakes';
import { currentTarget, type Mistake } from '../store';
import { loadExamBank, loadFocusIndex, loadFocusLesson, loadFocusPack } from '../content/loader';
import { GrammarItemView } from '../focus/GrammarItem';
import { LessonItemView } from '../focus/LessonItem';
import { allItems } from '../focus/lesson';
import { recordScored, unitRecord } from '../focus/record';
import { useFocusKeyListener } from '../focus/keys';
import { pickForm } from '../focus/forms';
import { isClean, tx, txIn } from '../focus/logic';
import { newSalt, shuffledIdx } from '../focus/shuffle';
import { BriefList } from '../focus/EmailRun';
import { Meaning } from '../focus/ui';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import { errorKey, type Email, type EmailGap, type EmailPack, type FocusPack, type GrammarPack, type Lesson, type LessonItem } from '../focus/types';
import { emailGapConcept, emailGapId, examConcept, gameTypeOfConcept, grammarConcept, lessonConcept, pickFresh, sceneGameConcept, type Fresh } from '../concepts';
import { shuffleSessionOptions, singleQuestionSet } from '../exam/logic';
import type { ExamBank, ExamQuestion, ExamSet } from '../exam/types';
import { kindName, SetView } from './Exam';

type Done = (clean: boolean) => void;
type Of<K extends Mistake['kind']> = Extract<Mistake, { kind: K }>;

/** What happens to the record after one redo answer. `qid` is the question asked, as the record's `missed` ids. */
function settle(m: Mistake, concept: string, qid: string, clean: boolean, repeat: boolean) {
  if (clean) rightOnConcept(m.target, concept, qid, { redo: true, repeat });
  else missAgain(m.id, concept, qid);
}

/** "Same point, a new question" (or, with no other question yet, "the same question in a new order"), and the point. */
function FreshNote({ repeat, label }: { repeat: boolean; label?: string }) {
  return (
    <p class="muted small redo-note" data-testid="redo-note" data-repeat={repeat ? '1' : undefined}>
      {repeat ? `↻ ${t('redo.repeat')}` : `✨ ${t('redo.fresh')}`}
      {label ? ` · ${label}` : ''}
    </p>
  );
}

function Gone({ m, onDone }: { m: Mistake; onDone: Done }) {
  return (
    <div class="card">
      <p>{t('focus.redo.gone')}</p>
      <button type="button" class="btn" data-testid="redo-next" onClick={() => (clearMistake(m.id), onDone(false))}>{t('games.next')}</button>
    </div>
  );
}

const Loading = () => <p class="muted">{t('common.loading')}</p>;

// ---------- Focus: grammar items, lesson items and email gaps ----------

export function FocusRedo({ m, onDone }: { m: Of<'focus'>; onDone: Done }) {
  if (m.lesson) return <LessonRedo m={m} onDone={onDone} />;
  return <PackRedo m={m} onDone={onDone} />;
}

/** A lesson item: another item with the same slip from any lesson of the learnt language, the same format first. */
function LessonRedo({ m, onDone }: { m: Of<'focus'>; onDone: Done }) {
  useFocusKeyListener(false, () => undefined);
  const target = m.target ?? 'en';
  const [lessons, setLessons] = useState<Lesson[] | null | undefined>(undefined);
  useEffect(() => {
    void (async () => {
      const own = await loadFocusLesson(m.focusPack, target).catch(() => null);
      const ids = ((await loadFocusIndex(target).catch(() => null))?.lessons ?? []).map((l) => l.id).filter((id) => id !== m.focusPack);
      const others = (await Promise.all(ids.map((id) => loadFocusLesson(id, target).catch(() => null)))).filter((l): l is Lesson => !!l);
      setLessons(own ? [own, ...others] : others.length ? others : null);
    })();
  }, [m.id]);
  const pick = useMemo(() => {
    if (!lessons) return undefined;
    const all = lessons.flatMap((l) => allItems(l).map(({ item }) => ({ lesson: l, item })));
    const missedItem = all.find((x) => x.lesson.id === m.focusPack && x.item.id === m.unitId)?.item;
    const concept = m.concept ?? (missedItem ? lessonConcept(target, missedItem) : undefined);
    if (!concept) return undefined;
    const pool = all.filter((x) => lessonConcept(target, x.item) === concept);
    const fresh = pickFresh(pool, (x) => `${x.lesson.id}/${x.item.id}`, missedOf(m), {
      prefer: (x) => !missedItem || x.item.kind === missedItem.kind,
      seen: (x) => unitRecord(x.lesson.id, x.item.id)?.last ?? 0,
    });
    return fresh && { ...fresh, concept };
  }, [lessons]);
  if (lessons === undefined) return <Loading />;
  if (!pick) return <Gone m={m} onDone={onDone} />;
  const { lesson, item } = pick.item as { lesson: Lesson; item: LessonItem };
  const slip = pick.concept.split(':')[2];
  return (
    <div data-testid="lesson-redo">
      <FreshNote repeat={pick.repeat} label={slip === 'register' ? t('lesson.blunt') : t(errorKey(slip, target))} />
      <LessonItemView
        key={item.id}
        item={item}
        onDone={(score, said) => {
          classFocus({ pack: lesson.id, item, score, said });
          recordScored(lesson.id, item.id, item.band, score, { signal: false, lesson: true, mistakes: false });
          settle(m, pick.concept, `${lesson.id}/${item.id}`, isClean(score), pick.repeat);
          onDone(isClean(score));
        }}
      />
    </div>
  );
}

function PackRedo({ m, onDone }: { m: Of<'focus'>; onDone: Done }) {
  useFocusKeyListener(false, () => undefined); // keys 1 to 4 and Enter, as in Focus; Redo my mistakes is the learner's own practice (recorded as usual)
  const [pack, setPack] = useState<FocusPack | null | undefined>(undefined);
  useEffect(() => void loadFocusPack(m.focusPack, m.target ?? 'en').then(setPack).catch(() => setPack(null)), [m.id]);
  if (pack === undefined) return <Loading />;
  if (pack?.kind === 'grammar') return <GrammarRedo m={m} pack={pack} onDone={onDone} />;
  if (pack?.kind === 'email') return <EmailRedo m={m} pack={pack} onDone={onDone} />;
  return <Gone m={m} onDone={onDone} />;
}

/** A grammar item: another item of the same pack and topic. */
function GrammarRedo({ m, pack, onDone }: { m: Of<'focus'>; pack: GrammarPack; onDone: Done }) {
  const ui = useProfile().settings.uiLang;
  const pick = useMemo(() => {
    const missedItem = pack.items.find((x) => x.id === m.unitId);
    const concept = m.concept ?? (missedItem ? grammarConcept(pack.id, missedItem) : undefined);
    if (!concept) return undefined;
    const pool = pack.items.filter((x) => grammarConcept(pack.id, x) === concept);
    const fresh = pickFresh(pool, (x) => `${pack.id}/${x.id}`, missedOf(m), { seen: (x) => unitRecord(pack.id, x.id)?.last ?? 0 });
    // A question met before is asked another way where it can be.
    return fresh && { ...fresh, concept, form: pickForm(fresh.item, !!unitRecord(pack.id, fresh.item.id), { voice: !!currentVoice() }) };
  }, [pack]);
  if (!pick) return <Gone m={m} onDone={onDone} />;
  const item = pick.item;
  return (
    <>
      <FreshNote repeat={pick.repeat} label={txIn(pack.topics[item.topic], ui)} />
      <GrammarItemView
        key={item.id}
        item={item}
        pack={pack}
        form={pick.form}
        onDone={(score, said) => {
          classFocus({ pack: pack.id, item, score, said });
          recordScored(pack.id, item.id, item.band, score, { signal: false, mistakes: false });
          settle(m, pick.concept, `${pack.id}/${item.id}`, isClean(score), pick.repeat);
          onDone(isClean(score));
        }}
      />
    </>
  );
}

/** An email gap: a gap of the same part (opening, request, softener...) from another email. A record saved before
 *  concepts names a whole email: it still opens that email in Focus, as before. */
function EmailRedo({ m, pack, onDone }: { m: Of<'focus'>; pack: EmailPack; onDone: Done }) {
  const ui = useProfile().settings.uiLang;
  const target = m.target ?? 'en';
  const pick = useMemo((): (Fresh<{ email: Email; gap: EmailGap }> & { concept: string }) | undefined => {
    const [emailId, gapId] = m.unitId.split('/');
    const missedGap = gapId ? pack.emails.find((e) => e.id === emailId)?.gaps.find((g) => g.id === gapId) : undefined;
    const concept = m.concept ?? (missedGap ? emailGapConcept(target, missedGap) : undefined);
    if (!concept) return undefined;
    const pool = pack.emails.flatMap((email) => email.gaps.filter((g) => emailGapConcept(target, g) === concept).map((gap) => ({ email, gap })));
    const missed = missedOf(m);
    const missedEmails = new Set(missed.map((id) => id.split('/')[1]));
    const fresh = pickFresh(pool, (x) => `${pack.id}/${emailGapId(x.email.id, x.gap.id)}`, missed, { prefer: (x) => !missedEmails.has(x.email.id) });
    return fresh && { ...fresh, concept };
  }, [pack]);
  if (!m.unitId.includes('/') && !m.concept) {
    const email = pack.emails.find((x) => x.id === m.unitId);
    if (!email) return <Gone m={m} onDone={onDone} />;
    return (
      <div class="card">
        <p>✉️ {txIn(email.topic, ui)}</p>
        <div class="row">
          <a class="btn primary" href={href.focus(m.focusPack, { unit: m.unitId })}>{t('focus.redo.open')}</a>
          <button type="button" class="btn" data-testid="redo-next" onClick={() => onDone(false)}>{t('games.next')}</button>
        </div>
      </div>
    );
  }
  if (!pick) return <Gone m={m} onDone={onDone} />;
  const { email, gap } = pick.item;
  return (
    <>
      <FreshNote repeat={pick.repeat} label={t(`focus.part.${gap.part}`)} />
      <EmailGapQuestion
        key={`${email.id}/${gap.id}`}
        email={email}
        gap={gap}
        onDone={(clean) => {
          settle(m, pick.concept, `${pack.id}/${emailGapId(email.id, gap.id)}`, clean, pick.repeat);
          onDone(clean);
        }}
      />
    </>
  );
}

/** One gap of an email asked on its own: the brief, the email with its other gaps filled in, and the gap's options in a
 *  new order. Right register first time is clean; a wrong pick shows why and stays spent, as in Finish the email. */
export function EmailGapQuestion({ email, gap, onDone }: { email: Email; gap: EmailGap; onDone: Done }) {
  const sl = useProfile().settings.supportLang;
  const target = currentTarget();
  const [salt] = useState(newSalt);
  const order = useMemo(() => shuffledIdx(gap.options.length, `${email.id}-${gap.id}#${salt}`), [salt]);
  const [tries, setTries] = useState<number[]>([]);
  const right = gap.options.findIndex((o) => o.register === 'right');
  const solved = tries.includes(right);
  const pick = (i: number) => {
    if (solved || tries.includes(i)) return;
    setTries([...tries, i]);
  };
  const finish = () => solved && onDone(tries[0] === right);
  useFocusKeyListener(false, () => undefined);
  const fillOf = (g: EmailGap) => g.options.find((o) => o.register === 'right')?.text ?? '';
  const last = tries.length ? gap.options[tries[tries.length - 1]] : undefined;
  return (
    <div class="card focus-item" data-testid="email-gap-redo">
      <ActionLine kind="email" />
      <details class="focus-brief">
        <summary class="card-kicker">📋 {t('focus.email.brief')}</summary>
        <BriefList email={email} sl={sl} />
      </details>
      <p class="focus-mail-subject"><span class="muted small">{t('focus.email.subject')}</span> {email.subject}</p>
      <div class="focus-mail-body" lang={target}>
        {email.body.split('\n').map((line, n) => (
          <p key={n}>
            {line.split(/(\{\{\w+\}\})/).map((part, k) => {
              const mm = /^\{\{(\w+)\}\}$/.exec(part);
              if (!mm) return <span key={k}>{part}</span>;
              const g = email.gaps.find((x) => x.id === mm[1]);
              if (!g) return null;
              if (g.id !== gap.id) return <span key={k}>{fillOf(g)}</span>;
              return solved ? <mark key={k} class="focus-filled">{gap.options[right].text}</mark> : <span key={k} class="focus-slot active">{t(`focus.part.${gap.part}`)}</span>;
            })}
          </p>
        ))}
      </div>
      <div class="quiz-options" lang={target}>
        {order.map((i, n) => {
          const o = gap.options[i];
          const spent = tries.includes(i) && o.register !== 'right';
          return (
            <button key={i} type="button" class={`quiz-option${spent ? ' wrong' : solved && i === right ? ' right' : ''}`} disabled={spent || solved} onClick={() => pick(i)} data-testid="email-option" data-right={o.register === 'right' ? '1' : undefined}>
              <span class="focus-key" aria-hidden="true">{n + 1}</span> {o.text}
              {(spent || (solved && i === right)) && <span class={`focus-register${i === right ? ' good' : ''}`}> · {t(`focus.register.${o.register}`)}</span>}
            </button>
          );
        })}
      </div>
      {last && (
        <div class={`quiz-feedback ${last.register === 'right' ? 'good' : 'miss'}`} aria-live="polite">
          <span class="verdict">{t(`focus.register.${last.register}`)}</span>
          <Meaning value={last.meaning} />
          <BilingualText value={tx(last.why, sl)} />
        </div>
      )}
      {solved && (
        <button type="button" class="btn primary" data-testid="redo-next" onClick={finish}>{t('games.next')}</button>
      )}
    </div>
  );
}

// ---------- scenes ----------

/** A recall check is the only question of its concept (one fact from that conversation): asked again, options in a new order. */
export function RecallRedo({ m, onDone }: { m: Of<'recall'>; onDone: Done }) {
  const profile = useProfile();
  const order = useMemo(() => shuffledIdx(m.options.length, `${m.id}#${newSalt()}`).map((i) => ({ text: m.options[i], i })), [m.id]);
  const [picked, setPicked] = useState<number | null>(null);
  const why = bi(`note.${m.label}.why`, profile.settings.supportLang, m.packId);
  return (
    <div class="card recall-redo" data-testid="recall-redo">
      <ActionLine kind="pick" />
      <p class="quiz-prompt" lang={m.target}>{m.prompt}</p>
      <div class="quiz-options" lang={m.target}>
        {order.map((o) => (
          <button
            key={o.i}
            type="button"
            class={`quiz-option${picked !== null && o.i === m.answer ? ' right' : ''}${picked === o.i && o.i !== m.answer ? ' wrong' : ''}`}
            disabled={picked !== null}
            data-testid="recall-redo-option"
            onClick={() => setPicked(o.i)}
          >
            {o.text}
          </button>
        ))}
      </div>
      {picked !== null && (
        <>
          <p>{picked === m.answer ? `✓ ${t('recall.right')}` : `✗ ${t('recall.wrong')}`}</p>
          <p class="muted small">{why.en}{why.support ? ` · ${why.support}` : ''}</p>
          <button type="button" class="btn primary" data-testid="redo-next" onClick={() => onDone(picked === m.answer)}>{t('games.next')}</button>
        </>
      )}
    </div>
  );
}

/** A minigame from a scene: another game of the same type (sentence builder, phrase fit...) from any pack. */
export function GameRedo({ m, packs, onDone }: { m: Of<'game'>; packs: PackData[]; onDone: Done }) {
  const profile = useProfile();
  const pick = useMemo(() => {
    const own = packs.find((p) => p.id === m.packId)?.minigames[m.gameId];
    const concept = m.concept ?? (own ? sceneGameConcept(m.target, own) : undefined);
    const type = concept && gameTypeOfConcept(concept);
    if (!concept || !type) return undefined;
    const pool = packs.flatMap((p) => Object.entries(p.minigames).filter(([, d]) => d.type === type).map(([id, data]) => ({ pack: p, id, data })));
    const fresh = pickFresh(pool, (x) => `${x.pack.id}/${x.id}`, missedOf(m), { prefer: (x) => x.pack.id === m.packId });
    return fresh && { ...fresh, concept };
  }, [packs]);
  if (!pick) return <Gone m={m} onDone={onDone} />;
  const { pack, id, data } = pick.item;
  const Game = minigames[data.type].component;
  return (
    <>
      <FreshNote repeat={pick.repeat} />
      <Game
        key={`${pack.id}/${id}`}
        data={data}
        hint={bi(`game.${id}.hint`, profile.settings.supportLang, pack.id)}
        onDone={(r: MinigameResult) => {
          const clean = r.mistakes.length === 0;
          settle(m, pick.concept, `${pack.id}/${id}`, clean, pick.repeat);
          onDone(clean);
        }}
        say={(text: string, slow?: boolean) => say(text, slow)}
        pack={pack}
        supportLang={profile.settings.supportLang}
      />
    </>
  );
}

// ---------- exam practice ----------

/** An exam question: another question that tests the same skill (the same part first), on its own. */
export function ExamRedo({ m, onDone }: { m: Of<'exam'>; onDone: Done }) {
  const target = m.target ?? 'en';
  const [bank, setBank] = useState<ExamBank | null | undefined>(undefined);
  useEffect(() => void loadExamBank(target).then(setBank).catch(() => setBank(null)), [m.id]);
  const pick = useMemo(() => {
    if (!bank) return undefined;
    const all = bank.sets.flatMap((set) => set.questions.map((q) => ({ set, q })));
    const missedQ = all.find((x) => x.q.id === m.questionId);
    const concept = m.concept ?? (missedQ ? examConcept(missedQ.q, target) : undefined);
    if (!concept) return undefined;
    const pool = all.filter((x) => examConcept(x.q, target) === concept);
    const fresh = pickFresh(pool, (x) => x.q.id, missedOf(m), { prefer: (x) => !missedQ || x.set.part === missedQ.set.part });
    if (!fresh) return undefined;
    const one = singleQuestionSet(fresh.item.set, fresh.item.q.id);
    return one && { ...fresh, concept, set: shuffleSessionOptions([one])[0] };
  }, [bank]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  if (bank === undefined) return <Loading />;
  if (!pick) return <Gone m={m} onDone={onDone} />;
  const set: ExamSet = pick.set;
  const q: ExamQuestion = set.questions[0];
  const chosen = answers[q.id];
  return (
    <div data-testid="exam-redo">
      <FreshNote repeat={pick.repeat} label={kindName(set.part, target)} />
      <SetView set={set} first={1} answers={answers} mode="practice" onPick={(qq, i) => chosen === undefined && setAnswers({ [qq.id]: i })} />
      {chosen !== undefined && (
        <button
          type="button"
          class="btn primary"
          data-testid="redo-next"
          onClick={() => {
            const clean = chosen === q.answer;
            settle(m, pick.concept, q.id, clean, pick.repeat);
            onDone(clean);
          }}
        >
          {t('games.next')}
        </button>
      )}
    </div>
  );
}
