// First-run check (SPEC 11): can this device speak English offline? If not, how to get a voice.

import { href, go } from '../app/hooks';
import { t } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { detectPlatform, isFallbackVoice, supported, voicesFor, voiceStatus } from '../speech';
import { currentVoice, sayCheck } from '../app/say';
import { currentTarget } from '../store';
import { OptionRows } from '../app/OptionRows';
import { BandPicker } from '../app/BandPicker';
import { useVoices } from '../speech/useVoices';
import { update } from '../store';

export function VoiceCheck({ onboarding }: { onboarding: boolean }) {
  useVoices();
  const target = currentTarget();
  const status = voiceStatus(target);
  const platform = detectPlatform();
  const voice = currentVoice();
  const local = voicesFor(target).filter((v) => v.localService);

  const test = () => sayCheck();
  const done = () => {
    update('settings', (s) => ({ ...s, firstRunDone: true }));
    go(href.home());
  };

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
          <h2>{t('onboarding.support')}</h2>
          <OptionRows rows={['targetLang', 'uiLang', 'supportLang']} compact />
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
