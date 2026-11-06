import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { t, cl } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { dueToday } from '../vocab/quiz';
import { deckFor } from '../vocab/deck';
import { OptionRows } from '../app/OptionRows';
import { currentTarget, sceneKey, update, SUPPORT_LANGS } from '../store';
import { dueReviews } from '../review';
import { candidates, pickScene, TUTORIAL_PACK, type SceneCandidate } from '../random/pick';
import type { ContentIndex } from '../content/types';
import { lastCheckLabel } from './LevelCheck';

export function Home() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [suggestion, setSuggestion] = useState<SceneCandidate | null>(null);
  useEffect(() => {
    void loadIndex().then((idx) => {
      setIndex(idx);
      // A fresh suggestion each time Home opens: an unplayed scene near the student's level if there is one.
      const { band } = profile.level;
      const near = candidates(idx, { packId: 'any', length: 'any', band });
      setSuggestion(pickScene(near.length ? near : candidates(idx, { packId: 'any', length: 'any', band: 'any' }), profile.scenes));
    });
  }, []);
  const save = profile.save && (profile.save.target ?? 'en') === currentTarget() ? profile.save : null;
  const tutorial = index?.packs.find((p) => p.id === TUTORIAL_PACK)?.chapters[0]?.episodes[0];
  const tutorialDone = !!profile.settings.tutorialSkipped || (!!tutorial && tutorial.scenes.some((s) => profile.scenes[sceneKey(TUTORIAL_PACK, tutorial.id, s.id)]?.completedAt));
  const lastCheck = [...(profile.levelChecks ?? [])].reverse().find((r) => r.target === currentTarget());
  const newLanguage = !profile.levels[currentTarget()] && !lastCheck && !!profile.settings.firstRunDone && Object.keys(profile.levels).length > 0;
  const myDeck = deckFor(profile.vocab);
  const deckSize = Object.keys(myDeck).length;

  return (
    <div class="screen home">
      <header class="title">
        <div class="kanji" lang="ja">話匠</div>
        <h1>Hanashishou</h1>
        <p class="tagline">{t('app.tagline')}</p>
      </header>
      <Mascot line={save ? t('mascot.welcomeBack') : t('mascot.welcome')} />

      <div class="home-audio" data-testid="home-audio">
        <OptionRows rows={['audio']} compact />
      </div>

      <nav class="menu">
        {save && (
          <a class="btn primary wide" href={href.play(save.packId, save.episodeId, { resume: true })} data-testid="continue-save">
            ▶ {t('home.continue')}
            <span class="sub">
              {cl(`episode.${save.episodeId}.title`, save.packId)} · {t('play.sceneOf', { n: save.sceneIndex + 1, total: index?.packs.find((p) => p.id === save.packId)?.chapters.flatMap((c) => c.episodes).find((e) => e.id === save.episodeId)?.scenes.length ?? '?' })}
            </span>
          </a>
        )}
        {tutorial && !tutorialDone && (
          <>
            <a class="btn primary wide" href={href.tutorial()} data-testid="home-tutorial">
              🎓 {t('home.tutorial')}
              <span class="sub">{t('home.tutorial.sub')}</span>
            </a>
            <button type="button" class="link-btn small muted" data-testid="home-tutorial-skip" onClick={() => update('settings', (s) => ({ ...s, tutorialSkipped: true }))}>
              {t('tut.skip')}
            </button>
          </>
        )}
        <a class={`btn wide${!save && (tutorialDone || !tutorial) && profile.history.every((r) => (r.target ?? 'en') !== profile.settings.targetLang) ? ' primary' : ''}`} href={href.warmup()} data-testid="home-warmup">
          🔥 {t('warmup.title')} <span class="sub">{t('warmup.home.sub')}</span>
        </a>
        {newLanguage && (
          <a class="btn primary wide" href={href.check()} data-testid="home-new-language">
            📏 {t('home.newLanguage', { language: t(`lang.name.${currentTarget()}`) })}
            <span class="sub">{t('home.newLanguage.sub')}</span>
          </a>
        )}
        {!save && suggestion && (
          <a class={`btn wide${tutorial && !tutorialDone ? '' : ' primary'}`} href={href.play(suggestion.packId, suggestion.episodeId, { sceneId: suggestion.sceneId })} data-testid="start-first">
            ▶ {t('home.start')}
            <span class="sub">
              {suggestion.emoji && <span aria-hidden="true">{suggestion.emoji} </span>}
              {cl(`episode.${suggestion.episodeId}.title`, suggestion.packId)} · {cl(`scene.${suggestion.sceneId}.title`, suggestion.packId)}
            </span>
          </a>
        )}
        {index && dueReviews(profile.history, index, profile.settings.targetLang).slice(0, 2).map((d) => (
          <a key={`${d.packId}/${d.episodeId}`} class="btn wide review" href={href.play(d.packId, d.episodeId)} data-testid="home-review">
            🔁 {t('review.title', { title: cl(`episode.${d.episodeId}.title`, d.packId) })}
            <span class="sub">{t('review.sub', { n: d.daysSince })}</span>
          </a>
        ))}
        <a class="btn wide" href={href.browse()} data-testid="home-browse">📚 {t('home.browse')} <span class="sub">{t('home.browse.sub')}</span></a>
        <a class="btn wide" href={href.random()} data-testid="home-random">🎲 {t('home.random')}</a>
        <a class="btn wide" href={href.check()} data-testid="home-levelcheck">
          📏 {t('lc.title')} <span class="sub">{lastCheck ? lastCheckLabel(lastCheck) : t('lc.home.sub.new')}</span>
        </a>
        <a class="btn wide" href={href.games()} data-testid="home-games">🎮 {t('games.title')} <span class="sub">{t('games.home.sub')}</span></a>
        <a class="btn wide" href={href.vocab()} data-testid="home-vocab">
          🃏 {t('home.vocab')} <span class="sub">{t('home.vocab.count', { n: deckSize, due: dueToday(myDeck) })}</span>
        </a>
        <a class="btn wide" href={href.phrases()} data-testid="home-phrases">
          ⭐ {t('phrases.title')} <span class="sub">{t('phrases.home.sub', { n: Object.values(profile.phrases ?? {}).filter((p) => p.target === profile.settings.targetLang).length })}</span>
        </a>
        <a class="btn wide" href={href.frameworks()} data-testid="home-frameworks">🧩 {t('home.frameworks')}</a>
        <a class="btn wide" href={href.progress()} data-testid="home-progress">📊 {t('prog.title')}</a>
        <a class="btn wide" href={href.level()}>📈 {t('home.level')} <span class="sub">{cl(`band.${profile.level.band}`)}</span></a>
        <a class="btn wide" href={href.settings()}>⚙️ {t('home.settings')}</a>
        {tutorial && tutorialDone && <a class="btn wide ghost" href={href.tutorial()}>🎓 {t('home.tutorial.again')}</a>}
      </nav>
      <div class="lang-switch" role="group" aria-label={t('opt.uiLang')}>
        <span class="muted small">{t('home.language')}</span>
        {SUPPORT_LANGS.map((l) => (
          <button
            key={l}
            type="button"
            class={`chip${profile.settings.uiLang === l && profile.settings.supportLang === l ? ' on' : ''}`}
            onClick={() => update('settings', (s) => ({ ...s, uiLang: l, supportLang: l }))}
          >
            {t(`lang.${l}`)}
          </button>
        ))}
      </div>
      <p class="footnote muted">{t('app.offlineNote')}</p>
    </div>
  );
}
