// Before the tutorial: what to expect in four steps, in the student's own language and in the language they are
// learning (beginners and advanced students start from different places). Start, skip, or find your level first.

import { useEffect, useState } from 'preact/hooks';
import { go, href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { t, tIn } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { update } from '../store';
import { TUTORIAL_PACK } from '../random/pick';

const STEPS = [
  ['👆', 'tut.step.continue'],
  ['💬', 'tut.step.choose'],
  ['🗣️', 'tut.step.say'],
  ['🦁', 'tut.step.why'],
] as const;

export function TutorialIntro() {
  const profile = useProfile();
  const [episodeId, setEpisodeId] = useState<string | null>(null);
  useEffect(() => void loadIndex().then((i) => setEpisodeId(i.packs.find((p) => p.id === TUTORIAL_PACK)?.chapters[0]?.episodes[0]?.id ?? null)), []);
  const { uiLang, targetLang } = profile.settings;
  const both = uiLang !== targetLang; // show the learnt language underneath when it differs from the interface
  const skip = () => {
    update('settings', (s) => ({ ...s, tutorialSkipped: true }));
    go(href.home());
  };
  return (
    <div class="screen tutorial-intro" data-testid="tutorial-intro">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>🎓 {t('home.tutorial')}</h1>
      </header>
      <Mascot line={t('tut.intro')} />
      {both && <p class="muted small" lang={targetLang}>{tIn(targetLang, 'tut.intro')}</p>}
      <ol class="tut-steps">
        {STEPS.map(([icon, key]) => (
          <li key={key} class="card">
            <span class="tut-icon" aria-hidden="true">{icon}</span>
            <div>
              <p>{t(key)}</p>
              {both && <p class="muted small" lang={targetLang}>{tIn(targetLang, key)}</p>}
            </div>
          </li>
        ))}
      </ol>
      <p class="muted small">{t('tut.time')}</p>
      {episodeId && (
        <a class="btn primary wide" href={href.play(TUTORIAL_PACK, episodeId)} data-testid="tutorial-start">▶ {t('tut.start')}</a>
      )}
      <a class="btn wide" href={href.check({ from: 'tutorial' })}>📏 {t('tut.checkFirst')}</a>
      <button type="button" class="btn ghost wide" data-testid="tutorial-skip" onClick={skip}>⏭ {t('tut.skip')}</button>
    </div>
  );
}
