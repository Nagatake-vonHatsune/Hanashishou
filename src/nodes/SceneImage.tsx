// The scene picture above an opener (src/visuals). Lazy-loaded, sized up front so nothing jumps, and hidden if the
// file can't load (an old cache, a missing file), so the card always works without it.

import { useState } from 'preact/hooks';
import { getProfile } from '../store';
import { VISUAL_SIZE, sceneVisual, visualAlt, visualSrc, visualSrcSet } from '../visuals';

export function SceneImage({ episodeId }: { episodeId: string }) {
  const [failed, setFailed] = useState(false);
  const v = sceneVisual(episodeId);
  if (!v || failed) return null;
  const lang = getProfile().settings.uiLang;
  return (
    <figure class="scene-image" data-testid="scene-image">
      <img
        src={visualSrc(v, 1280)}
        srcset={visualSrcSet(v)}
        sizes="(max-width: 720px) 100vw, 680px"
        width={VISUAL_SIZE.width}
        height={VISUAL_SIZE.height}
        loading="lazy"
        decoding="async"
        alt={visualAlt(v, lang)}
        lang={lang}
        onError={() => setFailed(true)}
      />
    </figure>
  );
}
