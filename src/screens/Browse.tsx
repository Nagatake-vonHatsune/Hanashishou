import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { bi, t, cl } from '../i18n';
import { sceneKey } from '../store';
import type { ContentIndex } from '../content/types';

export function Browse() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  useEffect(() => void loadIndex().then(setIndex), []);
  if (!index) return <div class="screen center">{t('common.loading')}</div>;
  return (
    <div class="screen browse">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.browse')}</h1>
      </header>
      {index.packs.map((pack) => (
        <section key={pack.id} class="setting">
          <h2>{pack.icon} {cl('pack.title', pack.id)}</h2>
          <p class="muted">{cl('pack.blurb', pack.id)}</p>
          {pack.chapters.map((ch) => (
            <div key={ch.id} class="chapter">
              <h3>{cl(`chapter.${ch.id}.title`, pack.id)}</h3>
              {ch.episodes.map((ep) => {
                const done = ep.scenes.filter((s) => profile.scenes[sceneKey(pack.id, ep.id, s.id)]?.completedAt).length;
                return (
                  <div key={ep.id} class="episode card">
                    <a class="pair-link small" href={href.play(pack.id, ep.id, { pair: true })} data-testid="pair-link">👥 {t('pair.link')}</a>
                    <a class="episode-link" href={href.play(pack.id, ep.id)}>
                      <strong>{ep.emoji && <span class="ep-emoji" aria-hidden="true">{ep.emoji} </span>}{cl(`episode.${ep.id}.title`, pack.id)}</strong>
                      <span class="muted"> · {t('browse.minutes', { n: ep.minutes })}</span>
                      <span class={`progress-mark${done === ep.scenes.length ? ' complete' : ''}`}>
                        {done === ep.scenes.length ? '✓' : `${done}/${ep.scenes.length}`}
                      </span>
                      <p>{cl(`episode.${ep.id}.blurb`, pack.id)}</p>
                      {(() => {
                        const b = bi(`episode.${ep.id}.blurb`, profile.settings.supportLang, pack.id);
                        return b.support && !b.placeholder ? <p class="muted small" lang={b.lang}>{b.support}</p> : null;
                      })()}
                    </a>
                    <ol class="scene-list">
                      {ep.scenes.map((s) => (
                        <li key={s.id}>
                          <a href={href.play(pack.id, ep.id, { sceneId: s.id })}>
                            {profile.scenes[sceneKey(pack.id, ep.id, s.id)]?.completedAt ? '✓ ' : ''}
                            {cl(`scene.${s.id}.title`, pack.id)}
                            <span class="muted"> · {t('browse.minutes', { n: s.minutes })}</span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
