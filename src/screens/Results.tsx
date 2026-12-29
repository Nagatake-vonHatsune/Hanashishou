// Evaluator results (SPEC 6.4). Laid out as one self-contained card so it can be exported or shared later (Phase 3).

import { useEffect, useState } from 'preact/hooks';
import { loadIndex, loadRolePlays } from '../content/loader';
import type { EpisodeLink } from '../content/types';
import { href, useProfile } from '../app/hooks';
import { FeedbackSheet, feedbackContext } from '../feedback/FeedbackSheet';
import { bi, fill, t, cl } from '../i18n';
import { say } from '../app/say';
import { BilingualText } from '../nodes/BilingualText';
import { Mascot } from '../mascot/Mascot';
import type { LadderNeighbour } from '../evaluator';
import { currentTarget, update } from '../store';
import { NextCard, useNext } from '../next/NextCard';
import { TUTORIAL_PACK } from '../random/pick';

export function Results({ id }: { id: string }) {
  const profile = useProfile();
  const [feedback, setFeedback] = useState(false);
  const [links, setLinks] = useState<EpisodeLink[]>([]);
  const [rolePlay, setRolePlay] = useState(false);
  const resPack = profile.history.find((h) => h.id === id)?.packId;
  const resEp = profile.history.find((h) => h.id === id)?.episodeId;
  useEffect(() => {
    void loadIndex().then((idx) => {
      const ep = idx.packs.find((p) => p.id === resPack)?.chapters.flatMap((c) => c.episodes).find((e) => e.id === resEp);
      setLinks(ep?.links ?? []);
    });
    // Only for the language now being learnt: a role-play opens in that language.
    if (resPack && resEp) void loadRolePlays(resPack).then((r) => setRolePlay(!!r[resEp]));
  }, [resPack, resEp]);
  const result = profile.history.find((h) => h.id === id);
  // One related exercise to go on with. The tutorial leads to the level check, and an episode left half-way to its own Continue.
  const mine = !!result && (result.target ?? 'en') === currentTarget();
  const resumable = !!result?.endedEarly && !!profile.save && (profile.save.target ?? 'en') === currentTarget() && profile.save.packId === result.packId && profile.save.episodeId === result.episodeId;
  const onward = useNext(mine && result.packId !== TUTORIAL_PACK && !resumable ? { kind: result.endedEarly ? 'left' : 'episode', id: result.endedEarly ? undefined : `episode:${result.packId}/${result.episodeId}`, packId: result.packId, episodeId: result.episodeId } : null);
  if (!result) {
    return (
      <div class="screen center">
        <p>{t('results.missing')}</p>
        <a class="btn" href={href.home()}>{t('common.home')}</a>
      </div>
    );
  }
  const lang = profile.settings.supportLang;
  const band = (b: number) => cl(`band.${b}`);
  const canContinue = resumable;
  const next = result.nextStep;
  // A plain-text results card for a teacher or classmate (no server: the phone's share sheet or clipboard).
  const shareResult = async () => {
    const lines = [
      `Hanashishou 話匠 · ${t('results.kicker')}`,
      `${cl(`episode.${result.episodeId}.title`, result.packId)} · ${t(`lang.name.${result.target ?? 'en'}`)} · ${new Date(result.at).toLocaleDateString()}`,
      `${t('results.session')}: ${band(result.sessionBand)}${result.provisional ? ` (${t('results.provisional')})` : ''} · ${t('results.overall')}: ${band(result.overallBand)}`,
      ...result.samples.map((s) => `• ${s.text} [${band(s.band)}]`),
      next.features.length ? `${t('results.next')}: ${next.features.map((f) => cl(`feature.${f}`)).join('; ')}` : '',
      t('results.honest'),
    ].filter(Boolean);
    const text = lines.join('\n');
    try {
      if (navigator.share) await navigator.share({ title: 'Hanashishou', text });
      else await navigator.clipboard.writeText(text);
    } catch {
      /* cancelled */
    }
  };

  return (
    <div class="screen results">
      <article class="eval-card" data-testid="evaluator">
        <header class="eval-head">
          <Mascot size="small" />
          <div>
            <div class="card-kicker">{t('results.kicker')}</div>
            <h1>{cl(`episode.${result.episodeId}.title`, result.packId)}</h1>
          </div>
        </header>

        <StepDown />
        {result.packId === TUTORIAL_PACK && (
          <a class="btn primary wide" href={href.check({ from: 'tutorial' })} data-testid="tutorial-levelcheck">
            📏 {t('lc.tutorial.title')}
            <span class="sub">{t('lc.tutorial.sub')}</span>
          </a>
        )}
        <section class="levels">
          <div class="level-box">
            <div class="label">{t('results.session')}</div>
            <div class="value">{band(result.sessionBand)}</div>
            {result.provisional && <div class="chip provisional" title={t('results.provisional.hint')}>{t('results.provisional')}</div>}
          </div>
          <div class="level-box">
            <div class="label">{t('results.overall')}</div>
            <div class="value">{band(result.overallBand)}</div>
          </div>
        </section>
        {result.stretched && <p class="framing">🦁 {t('results.stretched')}</p>}
        {result.provisional && <p class="muted small">{t('results.provisional.hint')}</p>}
        <p class="honest">ℹ️ {t('results.honest')}</p>
        <NextCard next={onward} />
        {rolePlay && mine && onward?.step.kind !== 'roleplay' && (
          <section class="card rp-invite no-print" data-testid="results-roleplay">
            <h2>🎭 {t('roleplay.results.title')}</h2>
            <p>{t('roleplay.results.text')}</p>
            <a class={`btn wide${onward ? '' : ' primary'}`} href={href.rolePlay(result.packId, result.episodeId)}>▶ {t('roleplay.start')}</a>
          </section>
        )}

        <section>
          <h2>{t('results.samples')}</h2>
          {result.samples.length === 0 && <p class="muted">{t('results.noSamples')}</p>}
          {result.samples.map((s) => (
            <div key={s.ladder} class="sample">
              {s.below ? <Neighbour n={s.below} dir="below" label={band(s.below.band)} /> : <div class="neighbour none">{t('results.lowest')}</div>}
              <div class="mine">
                <div class="band-tag">★ {t('results.yours')} · {band(s.band)}</div>
                <p>{s.text}</p>
              </div>
              {s.above ? <Neighbour n={s.above} dir="above" label={band(s.above.band)} /> : <div class="neighbour none">{t('results.highest')}</div>}
            </div>
          ))}
        </section>

        {result.actions && result.actions.length > 0 && (
          <section class="actions-list" data-testid="action-list">
            <h2>✅ {t('results.actions')}</h2>
            <p class="muted small">{t('results.actions.hint')}</p>
            <ul class="checklist">
              {result.actions.map((a) => (
                <li key={a.label}>
                  <BilingualText value={fill(bi(`action.${a.label}`, lang, a.packId), { value: a.value })} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section class="next-step">
          <h2>{t('results.next')}</h2>
          {next.features.length ? (
            <>
              <ul>
                {next.features.map((f) => (
                  <li key={f}>
                    <BilingualText value={bi(`feature.${f}`, lang)} />
                  </li>
                ))}
              </ul>
              {next.practise && (
                <div class="practise">
                  <div class="muted small">🗣️ {t('results.practiseSaying')}</div>
                  <p class="practise-text">“{next.practise}”</p>
                  <div class="row">
                    <button type="button" class="btn small" onClick={() => say(next.practise!)}>🔊 {t('speak.hear')}</button>
                    <button type="button" class="btn small" onClick={() => say(next.practise!, true)}>🐢 {t('speech.slow')}</button>
                  </div>
                </div>
              )}
              {next.scene && (
                <a class={`btn${onward ? '' : ' primary'}`} href={href.play(next.scene.packId, next.scene.episodeId, { sceneId: next.scene.sceneId })}>
                  ▶ {t('results.practise', { scene: cl(`scene.${next.scene.sceneId}.title`, next.scene.packId) })}
                </a>
              )}
            </>
          ) : (
            <p class="muted">{result.sessionBand === 4 ? t('results.next.top') : t('results.next.none')}</p>
          )}
        </section>
      </article>

      <div class="row wrap no-print">
        <button type="button" class="btn" onClick={() => window.print()} data-testid="results-print">🖨️ {t('prog.print')}</button>
        <button type="button" class="btn" onClick={() => void shareResult()} data-testid="results-share">📤 {t('results.shareCard')}</button>
      </div>
      {!result.endedEarly && links.length > 0 && (
        <section class="keep-talking no-print" data-testid="keep-talking">
          <h2>🔗 {t('link.title')}</h2>
          <p class="muted small">{t('link.hint')}</p>
          {links.map((l) => {
            const pk = l.packId ?? result.packId;
            return (
              <a key={`${pk}/${l.episodeId}`} class="btn wide" href={href.play(pk, l.episodeId)} data-testid="keep-talking-link">
                ▶ {cl(`episode.${l.episodeId}.title`, pk)}
              </a>
            );
          })}
        </section>
      )}
      {!result.endedEarly && result.packId !== TUTORIAL_PACK && mine && profile.level.band < 4 && (
        <a class={`btn wide no-print${onward ? '' : ' primary'}`} href={href.play(result.packId, result.episodeId, { up: true })} data-testid="results-up">
          ⬆ {t('results.up')}
          <span class="sub">{t('results.up.hint', { band: band(profile.level.band + 1) })}</span>
        </a>
      )}
      <div class="row actions no-print">
        {canContinue && (
          <a class="btn primary" href={href.play(result.packId, result.episodeId, { resume: true })}>{t('home.continue')}</a>
        )}
        <a class="btn" href={href.play(result.packId, result.episodeId)}>{t('results.again')}</a>
        <a class="btn" href={href.home()}>{t('common.home')}</a>
      </div>
      <button type="button" class="btn ghost wide no-print" data-testid="results-feedback" onClick={() => setFeedback(true)}>💬 {t('fb.button')}</button>
      {feedback && (
        <FeedbackSheet
          context={feedbackContext({ screen: 'results', packId: result.packId, episodeId: result.episodeId, resultId: result.id })}
          lines={result.samples.map((s) => ({ kind: 'choice' as const, text: s.text, ladder: s.ladder, lvl: s.band }))}
          onClose={() => setFeedback(false)}
        />
      )}
    </div>
  );
}

function Neighbour({ n, dir, label }: { n: LadderNeighbour; dir: 'below' | 'above'; label: string }) {
  return (
    <div class={`neighbour ${dir}`}>
      <div class="band-tag">{dir === 'below' ? '↓' : '↑'} {label}</div>
      <p>{n.text}</p>
      <div class="features">
        {dir === 'below' ? t('results.youAdded') : t('results.theyAdd')}: {n.features.map((f) => cl(`feature.${f}`)).join(' · ')}
      </div>
    </div>
  );
}

/** After a few scenes on Full instructions, suggest Standard once. The student decides; Settings can change it back. */
export const STEP_DOWN_AFTER = 5;
function StepDown() {
  const profile = useProfile();
  const st = profile.settings;
  const done = Object.values(profile.scenes).filter((s) => s?.completedAt).length;
  if ((st.guidance ?? 'full') !== 'full' || st.guidanceAsked || done < STEP_DOWN_AFTER) return null;
  const answer = (guidance: 'full' | 'standard') => update('settings', (s) => ({ ...s, guidance, guidanceAsked: true }));
  return (
    <section class="card step-down" data-testid="step-down">
      <p><strong>{t('stepDown.title', { n: done })}</strong></p>
      <p class="muted small">{t('stepDown.text')}</p>
      <div class="row">
        <button type="button" class="btn primary" data-testid="step-down-yes" onClick={() => answer('standard')}>{t('stepDown.yes')}</button>
        <button type="button" class="btn" data-testid="step-down-no" onClick={() => answer('full')}>{t('stepDown.no')}</button>
      </div>
    </section>
  );
}
