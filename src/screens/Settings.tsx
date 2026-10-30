import { useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { cs, t } from '../i18n';
import { englishVoices, speak, supported } from '../speech';
import { useVoices } from '../speech/useVoices';
import { resetProgress, update, SUPPORT_LANGS, type Settings as S } from '../store';
import { initialLevel } from '../level';
import { BANDS, type Band } from '../content/types';
import type { NotepadMode } from '../notepad';

export function Settings() {
  const profile = useProfile();
  useVoices();
  const { settings } = profile;
  const [confirmReset, setConfirmReset] = useState(false);
  const set = (patch: Partial<S>) => update('settings', (s) => ({ ...s, ...patch }));
  const voices = englishVoices();

  return (
    <div class="screen settings">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.settings')}</h1>
      </header>

      <section class="card">
        <h2>{t('settings.level')}</h2>
        <p class="muted small">{t('settings.level.hint')}</p>
        <div class="band-picker">
          {BANDS.map((b) => (
            <button
              key={b}
              type="button"
              class={`btn${profile.level.band === b ? ' primary' : ''}`}
              onClick={() => {
                set({ startBand: b as Band });
                update('level', () => initialLevel(b));
              }}
            >
              {cs(`band.${b}`)}
            </button>
          ))}
        </div>
      </section>

      <section class="card">
        <h2>{t('settings.support')}</h2>
        <div class="segmented">
          {SUPPORT_LANGS.map((l) => (
            <button key={l} type="button" class={`btn${settings.supportLang === l ? ' primary' : ''}`} onClick={() => set({ supportLang: l })}>
              {t(`settings.support.${l}`)}
            </button>
          ))}
        </div>
        <p class="muted small">{t('settings.support.hint')}</p>
        {settings.supportLang !== 'en' && <p class="muted small">{t('settings.support.draftNote')}</p>}
      </section>

      <section class="card">
        <h2>{t('settings.voice')}</h2>
        {!supported || voices.length === 0 ? (
          <p class="muted">{t('settings.voice.none')}</p>
        ) : (
          <>
            <label class="field">
              <span>{t('settings.voice.pick')}</span>
              <select value={settings.voiceURI ?? ''} onChange={(e) => set({ voiceURI: (e.target as HTMLSelectElement).value || undefined })}>
                <option value="">{t('settings.voice.auto')}</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang}){v.localService ? ` · ${t('voice.offline')}` : ` · ${t('voice.online')}`}
                  </option>
                ))}
              </select>
            </label>
            <label class="field">
              <span>{t('settings.rate', { rate: settings.rate.toFixed(2) })}</span>
              <input type="range" min="0.6" max="1.3" step="0.05" value={settings.rate} onInput={(e) => set({ rate: Number((e.target as HTMLInputElement).value) })} />
            </label>
            <button type="button" class="btn" onClick={() => speak(t('voice.sample'), { voiceURI: settings.voiceURI, rate: settings.rate })}>
              🔊 {t('voice.test')}
            </button>
          </>
        )}
        <label class="field check">
          <input type="checkbox" checked={settings.autoRead} onChange={(e) => set({ autoRead: (e.target as HTMLInputElement).checked })} />
          <span>{t('settings.autoRead')}</span>
        </label>
        <a class="btn ghost" href={href.voice()}>{t('settings.voiceCheck')}</a>
      </section>

      <section class="card">
        <h2>{t('notepad.title')}</h2>
        <div class="segmented">
          {(['assist', 'recall', 'off'] as NotepadMode[]).map((m) => (
            <button key={m} type="button" class={`btn${settings.notepad === m ? ' primary' : ''}`} onClick={() => set({ notepad: m })}>
              {t(`notepad.mode.${m}`)}
            </button>
          ))}
        </div>
        <p class="muted small">{t(`notepad.mode.${settings.notepad}.hint`)}</p>
      </section>

      <section class="card danger">
        <h2>{t('settings.reset')}</h2>
        <p class="muted small">{t('settings.reset.hint')}</p>
        {confirmReset ? (
          <div class="row">
            <button type="button" class="btn" onClick={() => setConfirmReset(false)}>{t('common.cancel')}</button>
            <button
              type="button"
              class="btn danger"
              onClick={async () => {
                await resetProgress();
                setConfirmReset(false);
              }}
            >
              {t('settings.reset.confirm')}
            </button>
          </div>
        ) : (
          <button type="button" class="btn danger" onClick={() => setConfirmReset(true)}>{t('settings.reset')}</button>
        )}
      </section>
      <p class="muted small center">Hanashishou 話匠 · v{__APP_VERSION__}</p>
    </div>
  );
}
