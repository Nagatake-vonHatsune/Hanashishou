import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { t, cl } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { dueToday } from '../vocab/quiz';
import { deckFor } from '../vocab/deck';
import { OptionRows } from '../app/OptionRows';
import { currentTarget, update, SUPPORT_LANGS } from '../store';
import type { ContentIndex } from '../content/types';

export function Home() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  useEffect(() => void loadIndex().then(setIndex), []);
  const save = profile.save && (profile.save.target ?? 'en') === currentTarget() ? profile.save : null;
  const firstEpisode = index?.packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => ({ packId: p.id, e }))))[0];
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
        {!save && firstEpisode && (
          <a class="btn primary wide" href={href.play(firstEpisode.packId, firstEpisode.e.id)} data-testid="start-first">
            ▶ {t('home.start')}
            <span class="sub">{cl(`episode.${firstEpisode.e.id}.title`, firstEpisode.packId)}</span>
          </a>
        )}
        <a class="btn wide" href={href.browse()}>📚 {t('home.browse')}</a>
        <a class="btn wide" href={href.random()} data-testid="home-random">🎲 {t('home.random')}</a>
        <a class="btn wide" href={href.vocab()} data-testid="home-vocab">
          🃏 {t('home.vocab')} <span class="sub">{t('home.vocab.count', { n: deckSize, due: dueToday(myDeck) })}</span>
        </a>
        <a class="btn wide" href={href.frameworks()} data-testid="home-frameworks">🧩 {t('home.frameworks')}</a>
        <a class="btn wide" href={href.level()}>📈 {t('home.level')} <span class="sub">{cl(`band.${profile.level.band}`)}</span></a>
        <a class="btn wide" href={href.settings()}>⚙️ {t('home.settings')}</a>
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
