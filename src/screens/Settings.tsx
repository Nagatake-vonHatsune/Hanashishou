import { useRef, useState } from 'preact/hooks';
import { go, href, useProfile } from '../app/hooks';
import { OptionRows } from '../app/OptionRows';
import { BandPicker } from '../app/BandPicker';
import { sayCheck, voiceSetting } from '../app/say';
import { t } from '../i18n';
import { supported, voicesFor } from '../speech';
import { useVoices } from '../speech/useVoices';
import { FeedbackSheet, feedbackContext } from '../feedback/FeedbackSheet';
import { currentTarget, exportBackup, importBackup, parseBackup, resetProgress, update, type Backup, type Settings as S } from '../store';

export function Settings() {
  const profile = useProfile();
  useVoices();
  const { settings } = profile;
  const [confirmReset, setConfirmReset] = useState(false);
  const set = (patch: Partial<S>) => update('settings', (s) => ({ ...s, ...patch }));
  const target = currentTarget();
  const voices = voicesFor(target);
  const setVoice = (uri: string | undefined) =>
    set({ voices: { ...settings.voices, [target]: uri }, ...(target === 'en' ? { voiceURI: uri } : {}) });

  return (
    <div class="screen settings">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.settings')}</h1>
      </header>

      <section class="card">
        <h2>{t('settings.languages')}</h2>
        <OptionRows rows={['targetLang', 'uiLang', 'supportLang']} />
        {settings.supportLang !== 'en' && <p class="muted small">{t('settings.support.draftNote')}</p>}
      </section>

      <section class="card">
        <h2>{t('settings.play')}</h2>
        <p class="muted small">{t('settings.play.hint')}</p>
        <OptionRows rows={['guidance', 'nudge', 'audio', 'assist', 'timer', 'notepad', 'lineText']} />
      </section>

      <section class="card">
        <h2>{t('settings.look')}</h2>
        <OptionRows rows={['textSize', 'contrast', 'theme']} />
        {profile.settings.targetLang === 'ja' && <OptionRows rows={['furigana']} />}
      </section>

      <section class="card">
        <h2>{t('settings.level')}</h2>
        <p class="muted small">{t('settings.level.hint')}</p>
        <BandPicker />
      </section>

      <section class="card">
        <h2>{t('settings.voice')}</h2>
        {!supported || voices.length === 0 ? (
          <p class="muted">{t('settings.voice.none')}</p>
        ) : (
          <>
            <label class="field">
              <span>{t('settings.voice.pick')}</span>
              <select value={voiceSetting(target) ?? ''} onChange={(e) => setVoice((e.target as HTMLSelectElement).value || undefined)}>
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
            <button type="button" class="btn" onClick={() => sayCheck()}>
              🔊 {t('voice.test')}
            </button>
          </>
        )}
        <OptionRows rows={['autoRead']} compact />
        <a class="btn ghost" href={href.voice()}>{t('settings.voiceCheck')}</a>
      </section>

      <BackupSection />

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
                go(href.home()); // the first visit starts from the top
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
      <FeedbackButton />
      <p class="muted small" data-testid="privacy">🔒 {t('about.privacy')}</p>
      <p class="muted small center">Hanashishou 話匠 · v{__APP_VERSION__}</p>
    </div>
  );
}

// Survives the content reload that follows a restore when the backup switches the learnt language.
let lastBackupMsg: { text: string; ok: boolean } | null = null;

const backupName = () => `hanashishou-backup-${new Date().toISOString().slice(0, 10)}.json`;

/** Progress export and import as a local file. Nothing leaves the device unless the student moves the file. */
function FeedbackButton() {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button type="button" class="btn wide" data-testid="settings-feedback" onClick={() => setOpen(true)}>💬 {t('fb.button')}</button>
      {open && <FeedbackSheet context={feedbackContext({ screen: 'settings' })} onClose={() => setOpen(false)} />}
    </section>
  );
}

function BackupSection() {
  const [msg, setMsgState] = useState<{ text: string; ok: boolean } | null>(lastBackupMsg);
  const setMsg = (m: { text: string; ok: boolean } | null) => {
    lastBackupMsg = m;
    setMsgState(m);
  };
  const [pending, setPending] = useState<Backup | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const file = () => new File([JSON.stringify(exportBackup(__APP_VERSION__))], backupName(), { type: 'application/json' });
  const canShare = typeof navigator.canShare === 'function' && (() => {
    try {
      return navigator.canShare({ files: [file()] });
    } catch {
      return false;
    }
  })();

  const download = () => {
    const f = file();
    const url = URL.createObjectURL(f);
    const a = document.createElement('a');
    a.href = url;
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg({ text: t('settings.backup.saved', { file: f.name }), ok: true });
  };
  const share = async () => {
    try {
      await navigator.share({ files: [file()], title: 'Hanashishou 話匠' });
      setMsg({ text: t('settings.backup.shared'), ok: true });
    } catch (e) {
      if ((e as Error).name !== 'AbortError') download();
    }
  };
  const pickFile = async (e: Event) => {
    const el = e.target as HTMLInputElement;
    const f = el.files?.[0];
    el.value = '';
    if (!f) return;
    try {
      setPending(parseBackup(await f.text()));
      setMsg(null);
    } catch (err) {
      setMsg({ text: t(`settings.backup.err.${(err as Error).message}`), ok: false });
    }
  };

  return (
    <section class="card" data-testid="backup">
      <h2>{t('settings.backup')}</h2>
      <p class="muted small">{t('settings.backup.hint')}</p>
      {pending ? (
        <>
          <p>{t('settings.backup.confirm', { date: new Date(pending.exportedAt).toLocaleString() })}</p>
          <div class="row">
            <button type="button" class="btn" onClick={() => setPending(null)}>{t('common.cancel')}</button>
            <button
              type="button"
              class="btn danger"
              data-testid="backup-confirm"
              onClick={async () => {
                setMsg({ text: t('settings.backup.done'), ok: true });
                setPending(null);
                await importBackup(pending);
              }}
            >
              {t('settings.backup.replace')}
            </button>
          </div>
        </>
      ) : (
        <div class="row wrap">
          <button type="button" class="btn" onClick={download} data-testid="backup-save">💾 {t('settings.backup.save')}</button>
          {canShare && <button type="button" class="btn ghost" onClick={() => void share()}>📤 {t('settings.backup.share')}</button>}
          <button type="button" class="btn" onClick={() => input.current?.click()}>📂 {t('settings.backup.restore')}</button>
          <input ref={input} type="file" accept="application/json,.json" hidden onChange={pickFile} data-testid="backup-file" />
        </div>
      )}
      {msg && <p class={`small ${msg.ok ? 'good-text' : 'bad-text'}`} role="status">{msg.text}</p>}
      <p class="small"><a href={href.katakata()} data-testid="settings-katakata">🦌 {t('katakata.title')}</a></p>
    </section>
  );
}
