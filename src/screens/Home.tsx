import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { cs, t } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { dueCount } from '../vocab/deck';
import type { ContentIndex } from '../content/types';

export function Home() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  useEffect(() => void loadIndex().then(setIndex), []);
  const save = profile.save;
  const firstEpisode = index?.packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => ({ packId: p.id, e }))))[0];
  const deckSize = Object.keys(profile.vocab).length;

  return (
    <div class="screen home">
      <header class="title">
        <div class="kanji" lang="ja">話匠</div>
        <h1>Hanashishou</h1>
        <p class="tagline">{t('app.tagline')}</p>
      </header>
      <Mascot line={save ? t('mascot.welcomeBack') : t('mascot.welcome')} />

      <nav class="menu">
        {save && (
          <a class="btn primary wide" href={href.play(save.packId, save.episodeId, { resume: true })} data-testid="continue-save">
            ▶ {t('home.continue')}
            <span class="sub">
              {cs(`episode.${save.episodeId}.title`, save.packId)} · {t('play.sceneOf', { n: save.sceneIndex + 1, total: index?.packs.find((p) => p.id === save.packId)?.chapters.flatMap((c) => c.episodes).find((e) => e.id === save.episodeId)?.scenes.length ?? '?' })}
            </span>
          </a>
        )}
        {!save && firstEpisode && (
          <a class="btn primary wide" href={href.play(firstEpisode.packId, firstEpisode.e.id)} data-testid="start-first">
            ▶ {t('home.start')}
            <span class="sub">{cs(`episode.${firstEpisode.e.id}.title`, firstEpisode.packId)}</span>
          </a>
        )}
        <a class="btn wide" href={href.browse()}>📚 {t('home.browse')}</a>
        <button type="button" class="btn wide" disabled>🎲 {t('home.random')} <span class="soon">{t('common.soon')}</span></button>
        <button type="button" class="btn wide" disabled>
          🃏 {t('home.vocab')} <span class="soon">{t('home.vocab.count', { n: deckSize, due: dueCount(profile.vocab) })} · {t('common.soon')}</span>
        </button>
        <button type="button" class="btn wide" disabled>🧩 {t('home.frameworks')} <span class="soon">{t('common.soon')}</span></button>
        <a class="btn wide" href={href.level()}>📈 {t('home.level')} <span class="sub">{cs(`band.${profile.level.band}`)}</span></a>
        <a class="btn wide" href={href.settings()}>⚙️ {t('home.settings')}</a>
      </nav>
      <p class="footnote muted">{t('app.offlineNote')}</p>
    </div>
  );
}
