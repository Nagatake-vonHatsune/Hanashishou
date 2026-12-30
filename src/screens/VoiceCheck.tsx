// The voice check (SPEC 11), from Settings: can this device speak offline? If not, how to get a voice. The first visit is Welcome.tsx.

import { href } from '../app/hooks';
import { t } from '../i18n';
import { detectPlatform, isFallbackVoice, supported, voicesFor, voiceStatus } from '../speech';
import { currentVoice, sayCheck } from '../app/say';
import { currentTarget } from '../store';
import { useVoices } from '../speech/useVoices';

export function VoiceCheck() {
  useVoices();
  const target = currentTarget();
  const status = voiceStatus(target);
  const platform = detectPlatform();
  const voice = currentVoice();
  const local = voicesFor(target).filter((v) => v.localService);

  const test = () => sayCheck();
  return (
    <div class="screen voice-check">
      <header class="screen-head">
        <a class="icon-btn" href={href.settings()} aria-label={t('common.back')}>←</a>
        <h1>{t('voice.title')}</h1>
      </header>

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

      <a class="btn wide" href={href.settings()}>{t('common.back')}</a>
    </div>
  );
}
