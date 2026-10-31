import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { t, cl } from '../i18n';
import { candidates, pickScene, type RandomFilters, type SceneCandidate } from '../random/pick';
import { BANDS, type ContentIndex } from '../content/types';
import { sceneKey } from '../store';

export function Random() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [f, setF] = useState<RandomFilters>({ packId: 'any', length: 'any', band: profile.level.band });
  const [pick, setPick] = useState<SceneCandidate | null>(null);
  useEffect(() => void loadIndex().then(setIndex), []);
  useEffect(() => {
    if (index) setPick(pickScene(candidates(index, f), profile.scenes));
  }, [index, f.packId, f.length, f.band]);
  if (!index) return <div class="screen center">{t('common.loading')}</div>;

  const set = (patch: Partial<RandomFilters>) => setF({ ...f, ...patch });
  const progress = pick && profile.scenes[sceneKey(pick.packId, pick.episodeId, pick.sceneId)];

  return (
    <div class="screen random">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.random')}</h1>
      </header>
      <section class="card filters">
        <label class="field">
          <span>{t('random.setting')}</span>
          <select value={f.packId} onChange={(e) => set({ packId: (e.target as HTMLSelectElement).value })}>
            <option value="any">{t('random.any')}</option>
            {index.packs.map((p) => (
              <option key={p.id} value={p.id}>{p.icon} {cl('pack.title', p.id)}</option>
            ))}
          </select>
        </label>
        <div class="field">
          <span>{t('random.length')}</span>
          <div class="segmented">
            {(['any', 'short', 'long'] as const).map((l) => (
              <button key={l} type="button" class={`btn small${f.length === l ? ' primary' : ''}`} onClick={() => set({ length: l })}>
                {t(`random.length.${l}`)}
              </button>
            ))}
          </div>
        </div>
        <div class="field">
          <span>{t('random.band')}</span>
          <div class="segmented">
            <button type="button" class={`btn small${f.band === 'any' ? ' primary' : ''}`} onClick={() => set({ band: 'any' })}>{t('random.any')}</button>
            {BANDS.map((b) => (
              <button key={b} type="button" class={`btn small${f.band === b ? ' primary' : ''}`} onClick={() => set({ band: b })}>
                {cl(`band.${b}`)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {pick ? (
        <section class="card random-pick" data-testid="random-pick">
          <div class="card-kicker">{t(progress ? 'random.leastRecent' : 'random.unplayed')}</div>
          {pick.emoji && <div class="scene-strip" aria-hidden="true">{pick.emoji}</div>}
          <h2>{cl(`scene.${pick.sceneId}.title`, pick.packId)}</h2>
          <p class="muted">
            {cl('pack.title', pick.packId)} · {cl(`episode.${pick.episodeId}.title`, pick.packId)} · {t('browse.minutes', { n: pick.minutes })}
          </p>
          <div class="row">
            <a class="btn primary" href={href.play(pick.packId, pick.episodeId, { sceneId: pick.sceneId })} data-testid="random-play">▶ {t('random.play')}</a>
            <button type="button" class="btn" onClick={() => setPick(pickScene(candidates(index, f), profile.scenes, Math.random, pick.sceneId))}>
              🎲 {t('random.another')}
            </button>
          </div>
        </section>
      ) : (
        <p class="muted">{t('random.none')}</p>
      )}
    </div>
  );
}
