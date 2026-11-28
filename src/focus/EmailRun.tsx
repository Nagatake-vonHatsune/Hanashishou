// Finish the email: read the brief, fill each gap with the option in the right register (too casual / right /
// too stiff, each with a note), write one part yourself, compare with model answers at bands 2, 3 and 4, and tick
// the self-check list. The typed text is saved on this device only and never sent anywhere.

import { useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { t } from '../i18n';
import { say } from '../app/say';
import { BilingualText } from '../nodes/BilingualText';
import { tx, txIn, type RoundMode } from './logic';
import { draftFor, recordScored, saveDraft } from './record';
import { bandLabel, FocusHeader, LevelUp, nextUnitHref, useFocusView } from './ui';
import { FOCUS_BANDS, type Email, type EmailPack, type FocusPackMeta, type Text3 } from './types';

type Step = 'brief' | 'gaps' | 'write' | 'models';

function order(id: string, n: number) {
  let s = [...id].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 2147483647, 11) || 1;
  const a = [...Array(n).keys()];
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function EmailRun({ pack, meta, email, selfCheck, mode }: { pack: EmailPack; meta: FocusPackMeta; email: Email; selfCheck: Text3[]; mode?: RoundMode }) {
  const profile = useProfile();
  const { cls } = useFocusView();
  const sl = profile.settings.supportLang;
  const ui = profile.settings.uiLang;
  const [step, setStep] = useState<Step>('brief');
  // Gaps in the order they appear in the body.
  const gapOrder = useMemo(() => [...email.body.matchAll(/\{\{(\w+)\}\}/g)].map((m) => email.gaps.find((g) => g.id === m[1])!), [email.id]);
  const [filled, setFilled] = useState<Record<string, number>>({}); // gap id → chosen option (the right one)
  const [tries, setTries] = useState<Record<string, number[]>>({});
  const [levelUp, setLevelUp] = useState<number | undefined>();
  const active = gapOrder.find((g) => filled[g.id] === undefined);
  const [draft, setDraft] = useState(() => draftFor(email.id));
  const [ticks, setTicks] = useState<boolean[]>(() => selfCheck.map(() => false));

  const pick = (gapId: string, i: number) => {
    const gap = email.gaps.find((g) => g.id === gapId)!;
    const tried = [...(tries[gapId] ?? []), i];
    setTries({ ...tries, [gapId]: tried });
    if (gap.options[i].register !== 'right') return;
    const nextFilled = { ...filled, [gapId]: i };
    setFilled(nextFilled);
    if (gapOrder.every((g) => nextFilled[g.id] !== undefined)) {
      // Right register first time, per gap: minigame accuracy for the level, and a redo if any slipped.
      const all = { ...tries, [gapId]: tried };
      const score = gapOrder.filter((g) => g.options[all[g.id][0]].register === 'right').length / gapOrder.length;
      const r = recordScored(pack.id, email.id, email.band, score);
      if (r.levelUp) setLevelUp(r.levelUp);
    }
  };

  const bodyText = (withGaps: boolean) =>
    email.body.replace(/\{\{(\w+)\}\}/g, (_, id: string) => {
      const g = email.gaps.find((x) => x.id === id)!;
      return filled[id] !== undefined ? g.options[filled[id]].text : withGaps ? '____' : '';
    });

  const back = href.focus(pack.id);
  return (
    <div class={cls} data-testid="focus-email">
      <FocusHeader title={`${meta.icon} ${txIn(email.topic, ui)}`} back={back} />
      <span class={`focus-band b${email.band}`}>{bandLabel(email.band)}</span>
      <section class="card focus-brief" data-testid="email-brief">
        <h2 class="card-kicker">📋 {t('focus.email.brief')}</h2>
        <dl>
          <dt>{t('focus.email.who')}</dt><dd><BilingualText value={tx(email.brief.who, sl)} /></dd>
          <dt>{t('focus.email.why')}</dt><dd><BilingualText value={tx(email.brief.why, sl)} /></dd>
          <dt>{t('focus.email.relationship')}</dt><dd><BilingualText value={tx(email.brief.relationship, sl)} /></dd>
        </dl>
        {step === 'brief' && <button type="button" class="btn primary" onClick={() => setStep('gaps')} data-testid="email-start">✉️ {t('focus.email.start')}</button>}
      </section>

      {step !== 'brief' && (
        <section class="card focus-mail" aria-label={t('focus.email.title')}>
          <p class="focus-mail-subject"><span class="muted small">{t('focus.email.subject')}</span> {email.subject}</p>
          <div class="focus-mail-body" lang="en">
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
          <div class="quiz-options" lang="en">
            {order(`${email.id}-${active.id}`, active.options.length).map((i) => {
              const o = active.options[i];
              const tried = (tries[active.id] ?? []).includes(i);
              return (
                <button key={i} type="button" class={`quiz-option${tried ? ' wrong' : ''}`} disabled={tried} onClick={() => pick(active.id, i)} data-testid="email-option" data-right={o.register === 'right' ? '1' : undefined}>
                  {o.text}
                  {tried && <span class="focus-register"> · {t(`focus.register.${o.register}`)}</span>}
                </button>
              );
            })}
          </div>
          {(tries[active.id] ?? []).length > 0 && (() => {
            const last = active.options[tries[active.id].at(-1)!];
            return (
              <div class="quiz-feedback miss" aria-live="polite">
                <span class="verdict">{t(`focus.register.${last.register}`)}</span>
                <BilingualText value={tx(last.why, sl)} />
              </div>
            );
          })()}
        </section>
      )}

      {step === 'gaps' && Object.keys(filled).length > 0 && (
        <section class="card focus-notes">
          <h2 class="card-kicker">🦁 {t('focus.email.notes')}</h2>
          {gapOrder.filter((g) => filled[g.id] !== undefined).map((g) => {
            const o = g.options[filled[g.id]];
            const first = (tries[g.id] ?? [])[0] === filled[g.id];
            return (
              <div key={g.id} class="focus-note">
                <strong>{first ? '✓' : '↻'} {t(`focus.part.${g.part}`)}: “{o.text}”</strong>
                <BilingualText value={tx(o.why, sl)} />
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

      {(step === 'write' || step === 'models') && (
        <section class="card" data-testid="email-own">
          <h2 class="card-kicker">✍️ {t('focus.email.writeOwn')} · {t(`focus.part.${email.write.part}`)}</h2>
          <BilingualText value={tx(email.write.task, sl)} />
          <textarea
            class="focus-draft"
            lang="en"
            rows={4}
            value={draft}
            spellcheck
            aria-label={t('focus.email.yourText')}
            data-testid="email-draft"
            onInput={(e) => {
              const v = (e.target as HTMLTextAreaElement).value;
              setDraft(v);
              saveDraft(email.id, v);
            }}
          />
          <p class="muted small">🔒 {t('focus.email.private')}</p>
          {step === 'write' && <button type="button" class="btn primary" onClick={() => setStep('models')} data-testid="email-models">👀 {t('focus.models.show')}</button>}
        </section>
      )}

      {step === 'models' && (
        <>
          <section class="card" data-testid="email-model-answers">
            <h2 class="card-kicker">📝 {t('focus.models')}</h2>
            {FOCUS_BANDS.map((b) => (
              <div key={b} class="focus-model">
                <span class={`focus-band b${b}`}>{bandLabel(b)}</span>
                <p lang="en">{email.write.models[b]}</p>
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
            </div>
          </section>
        </>
      )}
    </div>
  );
}
