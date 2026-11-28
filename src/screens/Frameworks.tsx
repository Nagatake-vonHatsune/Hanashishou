// Framework Library (SPEC 9): pattern cards grouped by exchange type, each linking to every scene that uses it.
// A framework is collected once a scene using it has been completed.

import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { bi, cs, t, cl } from '../i18n';
import { BilingualText } from '../nodes/BilingualText';
import { sceneKey } from '../store';
import type { ContentIndex } from '../content/types';
import { loadFocusIndex, loadFocusPack } from '../content/loader';
import { currentTarget } from '../store';
import { txIn } from '../focus/logic';
import { unitKey } from '../focus/record';
import type { TalkPack } from '../focus/types';

/** Free-talk cards in Focus (English only) that suggest a framework: they count as uses too. */
function useTalkCards() {
  const [cards, setCards] = useState<{ packId: string; id: string; framework: string; topic: TalkPack['cards'][number]['topic'] }[]>([]);
  useEffect(() => {
    if (currentTarget() !== 'en') return;
    void loadFocusIndex()
      .then((idx) => Promise.all(idx.packs.filter((p) => p.kind === 'talk').map((p) => loadFocusPack<TalkPack>(p.id))))
      .then((packs) => setCards(packs.flatMap((p) => p.cards.map((c) => ({ packId: p.id, id: c.id, framework: c.framework, topic: c.topic })))))
      .catch(() => setCards([]));
  }, []);
  return cards;
}

export function Frameworks() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  useEffect(() => void loadIndex().then(setIndex), []);
  const talk = useTalkCards();
  if (!index) return <div class="screen center">{t('common.loading')}</div>;

  const uses = (fw: string) =>
    index.packs.flatMap((p) =>
      p.chapters.flatMap((c) => c.episodes.flatMap((ep) => ep.scenes.filter((s) => s.framework === fw).map((s) => ({ packId: p.id, episodeId: ep.id, sceneId: s.id })))),
    );
  const talkUses = (fw: string) => talk.filter((c) => c.framework === fw);
  const talkDone = (c: { packId: string; id: string }) => !!profile.focus?.units?.[unitKey(c.packId, c.id)];
  const got = (k: string) => uses(k).some((u) => profile.scenes[sceneKey(u.packId, u.episodeId, u.sceneId)]?.completedAt) || talkUses(k).some(talkDone);
  // Only frameworks this language can collect (a scene or a talk card uses them).
  const keysShown = Object.keys(index.frameworks).filter((k) => uses(k).length || talkUses(k).length);
  const byType = new Map<string, string[]>();
  for (const key of keysShown) {
    const fw = index.frameworks[key];
    byType.set(fw.type, [...(byType.get(fw.type) ?? []), key]);
  }
  const total = keysShown.length;
  const collected = keysShown.filter(got).length;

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
            const has = got(k);
            return (
              <article key={k} class={`card framework${has ? '' : ' locked'}`} data-testid="framework">
                <h3>{has ? '🧩' : '🔒'} {cs(`framework.${k}.name`)}</h3>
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
                  {talkUses(k).map((c) => (
                    <li key={`talk-${c.id}`}>
                      <a href={href.focus(c.packId, { unit: c.id })} data-testid="framework-talk">
                        {talkDone(c) ? '✓ ' : ''}🎯 {t('focus.title')} · {txIn(c.topic, profile.settings.uiLang)}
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
