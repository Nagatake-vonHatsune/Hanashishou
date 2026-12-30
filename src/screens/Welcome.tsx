// The first visit (Sam, 30 Dec 2026: new users have to manage «without my presence as facilitator»). Two short pages: the languages, then the
// level, the sound and how to start (the tutorial, a short scene for fun, or a look around). Text size, colours, contrast, help and the rest
// are one tap away here and in Settings; before, they were five pages of their own ahead of the first conversation.

import { useEffect, useState } from 'preact/hooks';
import { go, href, parseRoute, useProfile } from '../app/hooks';
import { BandPicker } from '../app/BandPicker';
import { OptionRows } from '../app/OptionRows';
import { OPTION_VALUES, type OptionKey } from '../app/options';
import { sayCheck, currentVoice } from '../app/say';
import { loadIndex } from '../content/loader';
import { t } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { funScene } from '../random/pick';
import { detectPlatform, isFallbackVoice, SAMPLE_TEXTS, supported, voiceStatus } from '../speech';
import { useVoices } from '../speech/useVoices';
import { chooseUi, currentTarget, learn, update, type UiLang } from '../store';
import type { ContentIndex, TargetLang } from '../content/types';

/** Set aside for whoever wants them, one page with a live preview. */
const MORE: OptionKey[] = ['textSize', 'theme', 'contrast', 'guidance', 'audio', 'assist', 'timer'];

function Choice<V extends string>({ name, label, values, current, onPick }: { name: OptionKey; label: string; values: V[]; current: V; onPick: (v: V) => void }) {
  return (
    <div class="option-row" data-option={name}>
      <div class="option-label">{label}</div>
      <div class="segmented">
        {values.map((v) => (
          <button key={v} type="button" class={`btn${current === v ? ' primary' : ''}`} aria-pressed={current === v} lang={v} onClick={() => onPick(v)}>
            {t(`opt.${name}.${v}`)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Languages({ onDone }: { onDone: () => void }) {
  const { settings } = useProfile();
  return (
    <div class="screen welcome" data-testid="comfort">
      <header class="screen-head"><h1>{t('welcome.title')}</h1></header>
      <Mascot size="small" line={t('welcome.intro')} />
      <div class="card">
        <Choice name="uiLang" label={t('welcome.ui')} values={OPTION_VALUES.uiLang as UiLang[]} current={settings.uiLang} onPick={(v) => update('settings', (s) => chooseUi(s, v))} />
      </div>
      <div class="card">
        <Choice name="targetLang" label={t('welcome.learn')} values={OPTION_VALUES.targetLang as TargetLang[]} current={currentTarget()} onPick={(v) => update('settings', (s) => learn(s, v))} />
      </div>
      {/* In Japanese or Malay the explanations are in that language too. In English they can carry a second one underneath. */}
      {settings.uiLang === 'en' && (
        <div class="card"><OptionRows rows={['supportLang']} compact /></div>
      )}
      <button type="button" class="btn primary wide" data-testid="comfort-next" onClick={onDone}>{t('comfort.next')} ▶</button>
    </div>
  );
}

function More({ onDone }: { onDone: () => void }) {
  const { settings } = useProfile();
  return (
    <div class="screen welcome" data-testid="welcome-more">
      <header class="screen-head">
        <button type="button" class="icon-btn" aria-label={t('common.back')} onClick={onDone}>←</button>
        <h1>{t('comfort.title')}</h1>
      </header>
      <div class="card"><OptionRows rows={settings.targetLang === 'ja' ? [...MORE, 'furigana'] : MORE} /></div>
      <div class="card comfort-preview" role="group" aria-label={t('comfort.preview')}>
        <p class="muted small">{t('comfort.preview')}</p>
        <div class="msg them">
          <div class="avatar" aria-hidden="true">🦁</div>
          <div class="msg-body">
            <div class="who">Sifu Shishi-ou</div>
            <div class="bubble" lang={settings.targetLang}>{SAMPLE_TEXTS[settings.targetLang] ?? SAMPLE_TEXTS.en}</div>
          </div>
        </div>
        <p>{t('comfort.sample')}</p>
      </div>
      <button type="button" class="btn primary wide" data-testid="welcome-more-done" onClick={onDone}>{t('comfort.finish')}</button>
    </div>
  );
}

export function Welcome() {
  useVoices();
  const profile = useProfile();
  const [page, setPage] = useState<'languages' | 'start' | 'more'>('languages');
  const [index, setIndex] = useState<ContentIndex | null>(null);
  useEffect(() => void loadIndex().then(setIndex).catch(() => setIndex(null)), [profile.settings.targetLang]);
  useEffect(() => window.scrollTo(0, 0), [page]);

  if (page === 'languages') return <Languages onDone={() => setPage('start')} />;
  if (page === 'more') return <More onDone={() => setPage('start')} />;

  const target = currentTarget();
  const status = voiceStatus(target);
  const voice = currentVoice();
  // A deep link (e.g. from Kata-Kata) is still in the address bar: leave it, and the route opens now that the first run is done.
  // Only the voice screen itself and an empty address let the learner choose how to start.
  const name = parseRoute(location.hash).name;
  const linked = name !== 'home' && name !== 'voice';
  const done = (to?: string) => {
    if (to) location.hash = to;
    else if (!linked) go(href.home());
    update('settings', (s) => ({ ...s, firstRunDone: true, homeShort: true }));
  };
  const fun = index && funScene(index, profile.level.band, profile.scenes);

  return (
    <div class="screen welcome" data-testid="welcome-start">
      <header class="screen-head">
        <button type="button" class="icon-btn" aria-label={t('common.back')} onClick={() => setPage('languages')}>←</button>
        <h1>{t('welcome.ready')}</h1>
      </header>
      <div class="card">
        <h2>{t('onboarding.band')}</h2>
        <p class="muted small">{t('onboarding.band.hint', { language: t(`lang.name.${target}`) })}</p>
        <BandPicker short />
      </div>
      <div class="card" data-testid="voice-status">
        <h2>{t('welcome.sound')}</h2>
        {supported && voice && <button type="button" class="btn wide" onClick={() => sayCheck()}>🔊 {t('voice.test')}</button>}
        <p class="muted small">{t(voice ? 'welcome.sound.hint' : 'welcome.sound.none', { language: t(`lang.name.${target}`) })}</p>
        {isFallbackVoice(voice, target) && <p class="muted small">{t('voice.fallbackId')}</p>}
        {status !== 'offline-ready' && (
          <details>
            <summary>{t('voice.howto.title', { language: t(`lang.name.${target}`) })}</summary>
            <p>{t(`voice.howto.${detectPlatform()}`, { language: t(`lang.name.${target}`) })}</p>
          </details>
        )}
      </div>
      {linked ? (
        <button type="button" class="btn primary wide" onClick={() => done()} data-testid="onboarding-done">{t('onboarding.done')}</button>
      ) : (
        <>
          <button type="button" class="btn primary wide" onClick={() => done(href.tutorial())} data-testid="welcome-tutorial">
            🎓 {t('tut.start')}
            <span class="sub">{t('welcome.tutorial.sub')}</span>
          </button>
          {fun && (
            <button type="button" class="btn wide" onClick={() => done(href.play(fun.packId, fun.episodeId, { sceneId: fun.sceneId }))} data-testid="welcome-fun">
              🎲 {t('welcome.fun')}
              <span class="sub">{t('welcome.fun.sub', { n: fun.minutes })}</span>
            </button>
          )}
          <button type="button" class="btn ghost wide" onClick={() => done()} data-testid="onboarding-done">{t('welcome.look')}</button>
        </>
      )}
      <button type="button" class="link-btn small muted" data-testid="welcome-options" onClick={() => setPage('more')}>{t('welcome.more')}</button>
    </div>
  );
}
