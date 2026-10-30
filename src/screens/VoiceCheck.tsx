// First-run check (SPEC 11): can this device speak English offline? If not, how to get a voice.

import { href, go, useProfile } from '../app/hooks';
import { cs, t } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { chooseVoice, detectPlatform, englishVoices, speak, supported, voiceStatus } from '../speech';
import { useVoices } from '../speech/useVoices';
import { update, SUPPORT_LANGS } from '../store';
import { initialLevel } from '../level';
import { BANDS, type Band } from '../content/types';

export function VoiceCheck({ onboarding }: { onboarding: boolean }) {
  const profile = useProfile();
  useVoices();
  const status = voiceStatus();
  const platform = detectPlatform();
  const voice = chooseVoice(profile.settings.voiceURI);
  const local = englishVoices().filter((v) => v.localService);

  const test = () => speak(t('voice.sample'), { voiceURI: profile.settings.voiceURI, rate: profile.settings.rate });
  const setBand = (b: Band) => {
    update('settings', (s) => ({ ...s, startBand: b }));
    update('level', () => initialLevel(b));
  };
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
          <h2>{t('onboarding.support')}</h2>
          <p class="muted small">{t('settings.support.hint')}</p>
          <div class="segmented">
            {SUPPORT_LANGS.map((l) => (
              <button key={l} type="button" class={`btn${profile.settings.supportLang === l ? ' primary' : ''}`} onClick={() => update('settings', (s) => ({ ...s, supportLang: l }))}>
                {t(`settings.support.${l}`)}
              </button>
            ))}
          </div>
        </div>
      )}

      {onboarding && (
        <div class="card">
          <h2>{t('onboarding.band')}</h2>
          <p class="muted small">{t('onboarding.band.hint')}</p>
          <div class="band-picker">
            {BANDS.map((b) => (
              <button key={b} type="button" class={`btn${profile.level.band === b ? ' primary' : ''}`} onClick={() => setBand(b)}>
                {cs(`band.${b}`)}
              </button>
            ))}
          </div>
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
