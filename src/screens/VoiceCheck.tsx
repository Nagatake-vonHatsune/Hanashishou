// First-run check (SPEC 11): can this device speak English offline? If not, how to get a voice.

import { useState } from 'preact/hooks';
import { href, go, parseRoute, useProfile } from '../app/hooks';
import { t } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { detectPlatform, isFallbackVoice, supported, voicesFor, voiceStatus, SAMPLE_TEXTS } from '../speech';
import { currentVoice, sayCheck } from '../app/say';
import { currentTarget } from '../store';
import { OptionRows } from '../app/OptionRows';
import { BandPicker } from '../app/BandPicker';
import { useVoices } from '../speech/useVoices';
import { update } from '../store';
import type { OptionKey } from '../app/options';

/** First-run comfort check, one setting at a time with a live preview, before the voice check. */
const COMFORT: { key: string; rows: OptionKey[]; preview: boolean }[] = [
  { key: 'language', rows: ['targetLang', 'uiLang', 'supportLang'], preview: false },
  { key: 'guidance', rows: ['guidance'], preview: false },
  { key: 'textSize', rows: ['textSize'], preview: true },
  { key: 'theme', rows: ['theme'], preview: true },
  { key: 'contrast', rows: ['contrast'], preview: true },
  { key: 'furigana', rows: ['furigana'], preview: false },
];

function ComfortCheck({ onDone }: { onDone: () => void }) {
  const { settings } = useProfile();
  const steps = COMFORT.filter((c) => c.key !== 'furigana' || settings.targetLang === 'ja');
  const [i, setI] = useState(0);
  const step = steps[i];
  return (
    <div class="screen comfort" data-testid="comfort">
      <header class="screen-head">
        {i > 0 && <button type="button" class="icon-btn" aria-label={t('common.back')} onClick={() => setI(i - 1)}>←</button>}
        <h1>{t('comfort.title')}</h1>
      </header>
      <div class="lc-progress" aria-hidden="true">
        {steps.map((c, k) => <span key={c.key} class={k < i ? 'done' : k === i ? 'now' : ''} />)}
      </div>
      <p class="muted small">{t('comfort.stepOf', { n: i + 1, total: steps.length })}</p>
      {i === 0 && <Mascot size="small" line={t('comfort.intro')} />}
      <div class="card">
        <h2>{t(`comfort.${step.key}`)}</h2>
        <p class="muted small">{t(`comfort.${step.key}.hint`)}</p>
        <OptionRows rows={step.rows} />
      </div>
      {step.preview && (
        <div class="card comfort-preview" aria-label={t('comfort.preview')}>
          <p class="muted small">{t('comfort.preview')}</p>
          <div class="msg them">
            <div class="avatar" aria-hidden="true">🦁</div>
            <div class="msg-body">
              <div class="who">Sifu Shishi-ou</div>
              <div class="bubble" lang={settings.targetLang}>{SAMPLE_TEXTS[settings.targetLang] ?? SAMPLE_TEXTS.en}</div>
            </div>
          </div>
          <p>{t('comfort.sample')}</p>
          <div class="row"><button type="button" class="btn small primary">{t('comfort.sampleButton')}</button><span class="small comfort-link">{t('comfort.sampleLink')}</span></div>
        </div>
      )}
      {i + 1 < steps.length ? (
        <button type="button" class="btn primary wide" data-testid="comfort-next" onClick={() => setI(i + 1)}>{t('comfort.next')} ▶</button>
      ) : (
        <button type="button" class="btn primary wide" data-testid="comfort-next" onClick={onDone}>{t('comfort.finish')} ▶</button>
      )}
      <button type="button" class="link-btn small muted" data-testid="comfort-skip" onClick={onDone}>{t('comfort.skip')}</button>
    </div>
  );
}

export function VoiceCheck({ onboarding }: { onboarding: boolean }) {
  useVoices();
  const [comfortDone, setComfortDone] = useState(!onboarding);
  const target = currentTarget();
  const status = voiceStatus(target);
  const platform = detectPlatform();
  const voice = currentVoice();
  const local = voicesFor(target).filter((v) => v.localService);

  const test = () => sayCheck();
  const done = () => {
    update('settings', (s) => ({ ...s, firstRunDone: true }));
    // A deep link (e.g. from Kata-Kata) is still in the address bar: leave it, and the route opens now that the check is done.
    // Only the voice screen itself and an empty address go to Home.
    const name = parseRoute(location.hash).name;
    if (name === 'home' || name === 'voice') go(href.home());
  };

  if (!comfortDone) return <ComfortCheck onDone={() => setComfortDone(true)} />;

  return (
    <div class="screen voice-check">
      <header class="screen-head">
        {!onboarding && <a class="icon-btn" href={href.settings()} aria-label={t('common.back')}>←</a>}
        <h1>{t('voice.title')}</h1>
      </header>
      {onboarding && <Mascot size="small" line={t('voice.intro')} />}

      <div class={`card status status-${status}`} data-testid="voice-status">
        <strong>{t(`voice.status.${status}`)}</strong>
        <p>{t(`voice.status.${status}.detail`)}</p>
        {isFallbackVoice(voice, target) && <p class="small">{t('voice.fallbackId')}</p>}
        {voice && <p class="muted small">{t('voice.using', { name: voice.name, lang: voice.lang })}{voice.localService ? ` · ${t('voice.offline')}` : ` · ${t('voice.online')}`}</p>}
        {local.length > 0 && <p class="muted small">{t('voice.localCount', { n: local.length })}</p>}
      </div>

      {supported && voice && (
        <button type="button" class="btn primary wide" onClick={test}>🔊 {t('voice.test')}</button>
      )}
      <p class="muted small">{t('voice.airplaneTip')}</p>

      {status !== 'offline-ready' && (
        <div class="card howto">
          <h2>{t('voice.howto.title')}</h2>
          <p>{t(`voice.howto.${platform}`)}</p>
          <p class="muted small">{t('voice.howto.after')}</p>
        </div>
      )}

      {onboarding && (
        <div class="card">
          <h2>{t('onboarding.audio')}</h2>
          <OptionRows rows={['audio']} />
        </div>
      )}

      {onboarding && (
        <div class="card">
          <h2>{t('onboarding.band')}</h2>
          <p class="muted small">{t('onboarding.band.hint')}</p>
          <BandPicker />
        </div>
      )}

      {onboarding && (
        <div class="card">
          <h2>{t('onboarding.play')}</h2>
          <p class="muted small">{t('settings.play.hint')}</p>
          <OptionRows rows={['assist', 'timer']} compact />
        </div>
      )}

      {onboarding ? (
        <button type="button" class="btn primary wide" onClick={done} data-testid="onboarding-done">{t('onboarding.done')}</button>
      ) : (
        <a class="btn wide" href={href.settings()}>{t('common.back')}</a>
      )}
    </div>
  );
}
