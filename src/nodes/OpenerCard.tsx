// The opener: a short passage at the start of an episode that sets the scene before the conversation, read on screen
// or listened to (text-to-speech), then one comprehension question. Some are shaped like exam texts (a notice, an
// email, an announcement). Content: content/packs/<pack>/openers.json (docs/AUTHORING.md "Openers").

import { useContext, useMemo, useState } from 'preact/hooks';
import { t } from '../i18n';
import { getProfile } from '../store';
import { PlayContext } from './context';
import { Furi } from './Furigana';
import { SceneImage } from './SceneImage';
import { ActionLine } from '../nudge/ActionLine';
import type { Opener, OpenerCheck } from '../content/types';

const KIND_ICON = { scene: '📖', message: '💬', notice: '📋', email: '✉️', announcement: '📢' } as const;

/**
 * The version for the student's band: bands 1 and 2 get the easy text and question when there is one. The question
 * is drawn from that one and the opener's alternatives (`alts`), so a replayed episode can ask something else.
 */
export function openerFor(o: Opener, band: number, rng: () => number = Math.random): { text: string; check: OpenerCheck } {
  const easy = band <= 2;
  const pool = [(easy && o.easyCheck) || o.check, ...(o.alts ?? [])];
  return { text: (easy && o.easy) || o.text, check: pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))] };
}

/** What text-to-speech reads: the heading (subject, notice title), then the passage. */
export function openerSpeech(o: Opener, text: string): string {
  return [o.title, text].filter(Boolean).join('. ').replace(/\.\.\s/g, '. ');
}

export function OpenerCard({ opener, onAnswer }: { opener: Opener; onAnswer: (correct: boolean) => void }) {
  const ctx = useContext(PlayContext);
  // One draw per showing: the question stays put while the card is open.
  const [draw] = useState(Math.random);
  const { text, check } = openerFor(opener, getProfile().level.band, () => draw);
  const options = useMemo(() => check.options.map((o, i) => ({ o, i })).sort(() => Math.random() - 0.5), [check]);
  const [listenOnly, setListenOnly] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const speech = openerSpeech(opener, text);
  const answered = picked !== null;
  const lang = ctx.pack.target;

  const listen = (slow = false) => ctx.say(speech, slow);
  const pick = (i: number) => {
    if (answered) return;
    setPicked(i);
    onAnswer(i === 0);
  };

  return (
    <section class={`card opener opener-${opener.kind}`} data-testid="opener" aria-label={t('opener.title')}>
      <div class="card-kicker">
        <span aria-hidden="true">{KIND_ICON[opener.kind]} </span>
        {t('opener.title')} · {t(`opener.kind.${opener.kind}`)}
      </div>
      {!answered && <ActionLine kind="opener" />}
      <SceneImage episodeId={ctx.episodeId} />
      {ctx.canSpeak && (
        <div class="opener-tools">
          <button type="button" class="btn small" onClick={() => listen()} data-testid="opener-listen">🔊 {t('opener.listen')}</button>
          <button type="button" class="icon-btn" aria-label={t('speech.slow')} onClick={() => listen(true)}>🐢</button>
          {!answered && (
            <button
              type="button"
              class="btn small ghost"
              aria-pressed={listenOnly}
              data-testid="opener-listen-only"
              onClick={() => {
                const next = !listenOnly;
                setListenOnly(next);
                if (next) listen();
              }}
            >
              🎧 {listenOnly ? t('opener.showText') : t('opener.listenOnly')}
            </button>
          )}
        </div>
      )}
      {listenOnly && !answered ? (
        <p class="muted small opener-hidden" data-testid="opener-hidden">{t('opener.hiddenHint')}</p>
      ) : (
        <div class="opener-text" lang={lang} data-testid="opener-text">
          {opener.from && <p class="opener-from muted small"><Furi text={opener.from} /></p>}
          {opener.title && <p class="opener-heading"><strong><Furi text={opener.title} /></strong></p>}
          {text.split('\n').map((para, i) => (
            <p key={i}><Furi text={para} /></p>
          ))}
        </div>
      )}
      <div class="opener-check" role="group" aria-label={check.q}>
        <p class="opener-q" lang={lang}><strong><Furi text={check.q} /></strong></p>
        <div class="choices">
          {options.map(({ o, i }) => (
            <button
              key={i}
              type="button"
              lang={lang}
              class={`btn opener-option${answered && i === 0 ? ' good' : ''}${answered && i === picked && i !== 0 ? ' miss' : ''}`}
              disabled={answered}
              aria-pressed={picked === i}
              data-testid="opener-option"
              data-correct={i === 0 ? 'true' : undefined}
              onClick={() => pick(i)}
            >
              <Furi text={o} />
            </button>
          ))}
        </div>
        {answered && (
          <p class={`opener-result ${picked === 0 ? 'good' : 'miss'}`} data-testid="opener-result" role="status">
            {picked === 0 ? `✓ ${t('opener.right')}` : `✗ ${t('opener.wrong')}`} {t('opener.ready')}
          </p>
        )}
      </div>
    </section>
  );
}
