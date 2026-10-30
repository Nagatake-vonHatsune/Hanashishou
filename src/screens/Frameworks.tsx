// Framework Library (SPEC 9): pattern cards grouped by exchange type, each linking to every scene that uses it.
// A framework is collected once a scene using it has been completed.

import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { bi, cs, t, cl } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import { sceneKey } from '../store';
import type { ContentIndex } from '../content/types';

export function Frameworks() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  useEffect(() => void loadIndex().then(setIndex), []);
  if (!index) return <div class="screen center">{t('common.loading')}</div>;

  const uses = (fw: string) =>
    index.packs.flatMap((p) =>
      p.chapters.flatMap((c) => c.episodes.flatMap((ep) => ep.scenes.filter((s) => s.framework === fw).map((s) => ({ packId: p.id, episodeId: ep.id, sceneId: s.id })))),
    );
  const byType = new Map<string, string[]>();
  for (const [key, fw] of Object.entries(index.frameworks)) byType.set(fw.type, [...(byType.get(fw.type) ?? []), key]);
  const total = Object.keys(index.frameworks).length;
  const collected = Object.keys(index.frameworks).filter((k) => uses(k).some((u) => profile.scenes[sceneKey(u.packId, u.episodeId, u.sceneId)]?.completedAt)).length;

  return (
    <div class="screen frameworks">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.frameworks')}</h1>
      </header>
      <p class="muted">{t('frameworks.intro', { n: collected, total })}</p>
      {[...byType.entries()].map(([type, keys]) => (
        <section key={type}>
          <h2>{cl(`pattern.${type}`)}</h2>
          {keys.map((k) => {
            const scenes = uses(k);
            const got = scenes.some((u) => profile.scenes[sceneKey(u.packId, u.episodeId, u.sceneId)]?.completedAt);
            return (
              <article key={k} class={`card framework${got ? '' : ' locked'}`} data-testid="framework">
                <h3>{got ? '🧩' : '🔒'} {cs(`framework.${k}.name`)}</h3>
                <BilingualText value={bi(`framework.${k}.summary`, profile.settings.supportLang)} />
                <p class="example">“{cs(`framework.${k}.example`)}”</p>
                <div class="muted small">{t('frameworks.usedIn')}</div>
                <ul class="scene-links">
                  {scenes.map((u) => (
                    <li key={u.sceneId}>
                      <a href={href.play(u.packId, u.episodeId, { sceneId: u.sceneId })}>
                        {profile.scenes[sceneKey(u.packId, u.episodeId, u.sceneId)]?.completedAt ? '✓ ' : ''}
                        {cl('pack.title', u.packId)} · {cl(`scene.${u.sceneId}.title`, u.packId)}
                      </a>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>
      ))}
    </div>
  );
}
