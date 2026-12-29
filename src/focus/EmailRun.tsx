// Finish the email: read the brief, fill each gap with the option in the right register (too casual / right /
// too stiff, each with a note), write one part yourself, compare with model answers at bands 2, 3 and 4, and tick
// the self-check list. The typed text is saved on this device only and never sent anywhere.

import { currentTarget } from '../store';
import { useMemo, useRef, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { t } from '../i18n';
import { say } from '../app/say';
import { BilingualText } from '../nodes/BilingualText';
import { ActionLine } from '../nudge/ActionLine';
import { tx, txIn, type RoundMode } from './logic';
import { draftFor, recordGap, recordScored, saveDraft } from './record';
import { emailGapConcept, emailGapId } from '../concepts';
import { classGap } from '../classlog/items';
import { useClassActivity } from '../classlog/screens';
import { useFocusKeys } from './keys';
import { bandLabel, FocusHeader, LevelUp, Meaning, nextUnitHref, useFocusView } from './ui';
import { HomeLink } from '../next/NextCard';
import { newSalt, shuffledIdx } from './shuffle';
import { FOCUS_BANDS, type Email, type EmailPack, type FocusPackMeta, type Text3 } from './types';

type Step = 'brief' | 'gaps' | 'write' | 'models';


export function BriefList({ email, sl }: { email: Email; sl: string }) {
  return (
    <dl>
      <dt>{t('focus.email.who')}</dt><dd><BilingualText value={tx(email.brief.who, sl)} /></dd>
      <dt>{t('focus.email.why')}</dt><dd><BilingualText value={tx(email.brief.why, sl)} /></dd>
      <dt>{t('focus.email.relationship')}</dt><dd><BilingualText value={tx(email.brief.relationship, sl)} /></dd>
    </dl>
  );
}

export function EmailRun({ pack, meta, email, selfCheck, mode }: { pack: EmailPack; meta: FocusPackMeta; email: Email; selfCheck: Text3[]; mode?: RoundMode }) {
  const profile = useProfile();
  const { cls, record, view } = useFocusView();
  const isClass = view === 'class';
  const sl = profile.settings.supportLang;
  const ui = profile.settings.uiLang;
  const [step, setStep] = useState<Step>('brief');
  // Option order: fixed while this email is open, new the next time it is opened.
  const [salt] = useState(newSalt);
  const order = (id: string, n: number) => shuffledIdx(n, `${id}#${salt}`);
  // Gaps in the order they appear in the body.
  const gapOrder = useMemo(() => [...email.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => email.gaps.find((g) => g.id === m[1])!), [email.id]);
  const [filled, setFilled] = useState<Record<string, number>>({}); // gap id → chosen option (the right one)
  const [tries, setTries] = useState<Record<string, number[]>>({});
  const [levelUp, setLevelUp] = useState<number | undefined>();
  const active = gapOrder.find((g) => filled[g.id] === undefined);
  useClassActivity({ kind: 'practice', ref: `focus:${pack.id}/${email.id}`, title: email.topic }, [{ id: `email:${email.id}`, type: 'text', text: email.subject, meaning: email.topic }]);
  // Class view without Record: the learner's saved draft is neither shown on the screen nor changed.
  const [draft, setDraft] = useState(() => draftFor(email.id, { record }));
  const [ticks, setTicks] = useState<boolean[]>(() => selfCheck.map(() => false));

  const [revealed, setRevealed] = useState<Record<string, boolean>>({}); // gaps whose answer the teacher showed
  const [shown, setShown] = useState<string | null>(null); // the gap whose right option is highlighted (R, then Next)
  const recorded = useRef(false); // the email counts once, even if the class steps back and fills a gap again

  const fill = (gapId: string, i: number, reveal = false) => {
    const gap = email.gaps.find((g) => g.id === gapId)!;
    const tried = reveal ? (tries[gapId] ?? []) : [...(tries[gapId] ?? []), i];
    const nextTries = { ...tries, [gapId]: tried };
    const nextRevealed = reveal ? { ...revealed, [gapId]: true } : revealed;
    if (!reveal) setTries(nextTries);
    if (reveal) setRevealed(nextRevealed);
    if (gap.options[i].register !== 'right') return;
    const nextFilled = { ...filled, [gapId]: i };
    setFilled(nextFilled);
    setShown(null);
    if (gapOrder.every((g) => nextFilled[g.id] !== undefined) && !recorded.current) {
      recorded.current = true;
      // Right register first time, per gap (a revealed gap does not count): minigame accuracy for the level, and a
      // redo if any slipped. A class run saves nothing unless the Record switch is on.
      const clean = (g: (typeof gapOrder)[number]) => !nextRevealed[g.id] && g.options[nextTries[g.id]?.[0] ?? -1]?.register === 'right';
      const score = gapOrder.filter(clean).length / gapOrder.length;
      // Each gap is a question of its concept (email:<lang>:<part>): a slipped one goes to Redo my mistakes, where a gap
      // of the same part from another email is asked. A clean email also clears a record saved before concepts.
      const r = recordScored(pack.id, email.id, email.band, score, { record, mistakes: score >= 1 });
      for (const g of gapOrder) classGap(pack.id, email.id, g, nextTries[g.id]?.[0], { record, concept: emailGapConcept(currentTarget(), g) });
      for (const g of gapOrder) recordGap(pack.id, emailGapId(email.id, g.id), emailGapConcept(currentTarget(), g), clean(g), { record });
      if (r.levelUp) setLevelUp(r.levelUp);
    }
  };
  const pick = (gapId: string, i: number) => fill(gapId, i);
  const rightIndex = (g: (typeof email.gaps)[number]) => g.options.findIndex((o) => o.register === 'right');

  const bodyText = (withGaps: boolean) =>
    email.body.replace(/\{\{(\w+)\}\}/g, (_, id: string) => {
      const g = email.gaps.find((x) => x.id === id)!;
      return filled[id] !== undefined ? g.options[filled[id]].text : withGaps ? '____' : '';
    });

  const back = href.focus(pack.id);
  const models = FOCUS_BANDS.map((b) => email.write.models[b]);
  const [played, setPlayed] = useState(-1);
  const nextHref = nextUnitHref(meta, pack, email.id, mode, profile.level.band);
  // Class view keys. Next reveals first, then moves on: a gap's right option is highlighted, then filled.
  useFocusKeys({
    choose: (n) => {
      if (step === 'gaps' && active) {
        const i = order(`${email.id}-${active.id}`, active.options.length)[n];
        // As the buttons: a wrong option picked before is spent; the right one can always be picked.
        if (i !== undefined && (active.options[i].register === 'right' || !(tries[active.id] ?? []).includes(i))) pick(active.id, i);
      }
    },
    reveal: () => {
      if (step === 'gaps' && active) setShown(active.id);
      else if (step === 'write') setStep('models');
    },
    next: () => {
      if (step === 'brief') setStep('gaps');
      else if (step === 'gaps') {
        if (!active) setStep('write');
        else if (shown === active.id) fill(active.id, rightIndex(active), true);
        else setShown(active.id);
      } else if (step === 'write') setStep('models');
      else location.hash = nextHref;
    },
    back: () => {
      if (step === 'models') setStep('write');
      else if (step === 'write') setStep('gaps');
      else if (step === 'gaps') {
        const last = [...gapOrder].reverse().find((g) => filled[g.id] !== undefined);
        if (last) {
          setFilled(Object.fromEntries(Object.entries(filled).filter(([k]) => k !== last.id)));
          setShown(null);
        } else setStep('brief');
      } else location.hash = back;
    },
    play: () => {
      if (step === 'models') {
        const n = (played + 1) % models.length;
        setPlayed(n);
        say(models[n]);
      } else if (step !== 'brief') say(bodyText(false));
    },
  });
  return (
    <div class={cls} data-testid="focus-email">
      <FocusHeader title={`${meta.icon} ${txIn(email.topic, ui)}`} back={back} />
      <span class={`focus-band b${email.band}`}>{bandLabel(email.band)}</span>
      {/* Class view: once the class has started, the brief folds away so the email and its gap fit the screen. */}
      {isClass && step !== 'brief' ? (
        <details class="card focus-brief" data-testid="email-brief">
          <summary class="card-kicker">📋 {t('focus.email.brief')}</summary>
          <BriefList email={email} sl={sl} />
        </details>
      ) : (
        <section class="card focus-brief" data-testid="email-brief">
          <h2 class="card-kicker">📋 {t('focus.email.brief')}</h2>
          {step === 'brief' && <ActionLine kind="brief" />}
          <BriefList email={email} sl={sl} />
          {step === 'brief' && <button type="button" class="btn primary" onClick={() => setStep('gaps')} data-testid="email-start">✉️ {t('focus.email.start')}</button>}
        </section>
      )}

      <div class="focus-email-stage">
      {step !== 'brief' && (
        <section class="card focus-mail" aria-label={t('focus.email.title')}>
          <p class="focus-mail-subject"><span class="muted small">{t('focus.email.subject')}</span> {email.subject}</p>
          <div class="focus-mail-body" lang={currentTarget()}>
            {email.body.split('\n').map((line, n) => (
              <p key={n}>
                {line.split(/(\{\{\w+\}\})/).map((part, k) => {
                  const m = /^\{\{(\w+)\}\}$/.exec(part);
                  if (!m) return <span key={k}>{part}</span>;
                  const g = email.gaps.find((x) => x.id === m[1])!;
                  const n0 = gapOrder.indexOf(g) + 1;
                  if (filled[g.id] !== undefined) return <mark key={k} class="focus-filled">{g.options[filled[g.id]].text}</mark>;
                  return (
                    <span key={k} class={`focus-slot${active?.id === g.id ? ' active' : ''}`}>
                      {n0} · {t(`focus.part.${g.part}`)}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
        </section>
      )}

      {step === 'gaps' && active && (
        <section class="card" data-testid="email-gap">
          <p class="card-kicker">{t('focus.email.gap', { n: gapOrder.indexOf(active) + 1, total: gapOrder.length, part: t(`focus.part.${active.part}`) })}</p>
          <ActionLine kind="email" />
          <div class="quiz-options" lang={currentTarget()}>
            {order(`${email.id}-${active.id}`, active.options.length).map((i, n) => {
              const o = active.options[i];
              // After stepping back the right option may already have been picked once: it stays pickable.
              const tried = (tries[active.id] ?? []).includes(i) && o.register !== 'right';
              const showRight = shown === active.id && o.register === 'right';
              return (
                <button key={i} type="button" class={`quiz-option${tried ? ' wrong' : showRight ? ' right' : ''}`} disabled={tried} onClick={() => pick(active.id, i)} data-testid="email-option" data-right={o.register === 'right' ? '1' : undefined}>
                  <span class="focus-key" aria-hidden="true">{n + 1}</span> {o.text}
                  {tried && <span class="focus-register"> · {t(`focus.register.${o.register}`)}</span>}
                  {showRight && <span class="focus-register good"> · {t(`focus.register.${o.register}`)}</span>}
                </button>
              );
            })}
          </div>
          {shown === active.id ? (
            <div class="quiz-feedback good" aria-live="polite">
              <span class="verdict">👁 {t('focus.revealed')}</span>
              <BilingualText value={tx(active.options[rightIndex(active)].why, sl)} />
            </div>
          ) : (
            (tries[active.id] ?? []).length > 0 && (() => {
              const last = active.options[tries[active.id].at(-1)!];
              return (
                <div class="quiz-feedback miss" aria-live="polite">
                  <span class="verdict">{t(`focus.register.${last.register}`)}</span>
                  <BilingualText value={tx(last.why, sl)} />
                </div>
              );
            })()
          )}
        </section>
      )}

      {step === 'gaps' && Object.keys(filled).length > 0 && (
        <section class="card focus-notes">
          <h2 class="card-kicker">🦁 {t('focus.email.notes')}</h2>
          {gapOrder.filter((g) => filled[g.id] !== undefined).map((g) => {
            const o = g.options[filled[g.id]];
            const first = (tries[g.id] ?? [])[0] === filled[g.id] && !revealed[g.id];
            return (
              <div key={g.id} class="focus-note">
                <strong>{first ? '✓' : '↻'} {t(`focus.part.${g.part}`)}: “{o.text}”</strong>
                {/* Every option of the gap, the right one first: its register, its meaning and why. */}
                <ul class="focus-whys">
                  {[o, ...g.options.filter((x) => x !== o)].map((x) => (
                    <li key={x.text} class={x.register === 'right' ? 'right' : 'wrong'} data-testid="email-why">
                      <span class="small"><strong>{x.register === 'right' ? '✓' : '✗'} {t(`focus.register.${x.register}`)}</strong>{x === o ? '' : `: “${x.text}”`}</span>
                      <Meaning value={x.meaning} />
                      <BilingualText value={tx(x.why, sl)} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {!active && (
            <>
              <LevelUp band={levelUp} />
              <div class="row">
                <button type="button" class="btn ghost" onClick={() => say(bodyText(false))}>🔊 {t('focus.email.hear')}</button>
                <button type="button" class="btn primary" onClick={() => setStep('write')} data-testid="email-write">✍️ {t('focus.email.writeOwn')}</button>
              </div>
            </>
          )}
        </section>
      )}

      </div>

      {(step === 'write' || step === 'models') && (
        <section class="card" data-testid="email-own">
          <h2 class="card-kicker">✍️ {t('focus.email.writeOwn')} · {t(`focus.part.${email.write.part}`)}</h2>
          {step === 'write' && <ActionLine kind="write" />}
          <BilingualText value={tx(email.write.task, sl)} />
          <textarea
            class="focus-draft"
            lang={currentTarget()}
            rows={4}
            value={draft}
            spellcheck
            aria-label={t('focus.email.yourText')}
            data-testid="email-draft"
            onInput={(e) => {
              const v = (e.target as HTMLTextAreaElement).value;
              setDraft(v);
              saveDraft(email.id, v, { record });
            }}
          />
          <p class="muted small">🔒 {t(record ? 'focus.email.private' : 'focus.email.private.class')}</p>
          {step === 'write' && <button type="button" class="btn primary" onClick={() => setStep('models')} data-testid="email-models">👀 {t('focus.models.show')}</button>}
        </section>
      )}

      {step === 'models' && (
        <>
          <section class="card" data-testid="email-model-answers">
            <h2 class="card-kicker">📝 {t('focus.models')}</h2>
            {FOCUS_BANDS.map((b) => (
              <div key={b} class={`focus-model${played === FOCUS_BANDS.indexOf(b) ? ' playing' : ''}`}>
                <span class={`focus-band b${b}`}>{bandLabel(b)}</span>
                <p lang={currentTarget()}>{email.write.models[b]}</p>
                <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(email.write.models[b])}>🔊</button>
              </div>
            ))}
          </section>
          <section class="card" data-testid="email-selfcheck">
            <h2 class="card-kicker">☑️ {t('focus.selfCheck')}</h2>
            <p class="muted small">{t('focus.selfCheck.hint')}</p>
            <ul class="focus-checks">
              {selfCheck.map((c, n) => (
                <li key={n}>
                  <label>
                    <input type="checkbox" checked={ticks[n]} onChange={() => setTicks(ticks.map((x, k) => (k === n ? !x : x)))} data-testid="email-check" />
                    <BilingualText value={tx(c, sl)} />
                  </label>
                </li>
              ))}
            </ul>
            <p class="muted small" aria-live="polite">{t('focus.selfCheck.count', { n: ticks.filter(Boolean).length, total: selfCheck.length })}</p>
            <div class="row">
              <a class="btn primary" href={nextUnitHref(meta, pack, email.id, mode, profile.level.band)} data-testid="focus-next-unit">{t('focus.email.next')}</a>
              <a class="btn" href={back}>{t('focus.allEmails')}</a>
              <HomeLink />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
