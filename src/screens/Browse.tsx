import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { bi, t, cl, cs } from '../i18n';
import { sceneKey } from '../store';
import { countEpisodes, emptyFilter, filterIndex, isFiltering, patternsIn, STATUSES, type BrowseFilter, type FilterDeps } from '../browse/filter';
import type { ContentIndex, EpisodeMeta, PackMeta } from '../content/types';

// Kept for the session, so coming back from a scene keeps the search and filters.
let lastFilter: BrowseFilter = emptyFilter();

export function Browse() {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [f, setF] = useState<BrowseFilter>(lastFilter);
  useEffect(() => void loadIndex().then(setIndex), []);
  const set = (patch: Partial<BrowseFilter>) => setF((cur) => (lastFilter = { ...cur, ...patch }));
  const support = profile.settings.supportLang;

  const deps: FilterDeps = useMemo(
    () => ({
      done: (pack, ep) => ep.scenes.filter((s) => profile.scenes[sceneKey(pack.id, ep.id, s.id)]?.completedAt).length,
      texts: (pack, ep) => {
        const keys = [`episode.${ep.id}.title`, `episode.${ep.id}.blurb`, ...ep.scenes.map((s) => `scene.${s.id}.title`)];
        return keys.flatMap((k) => [cs(k, pack.id), cl(k, pack.id), bi(k, support, pack.id).support ?? '']);
      },
    }),
    [profile.scenes, support],
  );
  const packs = useMemo(() => (index ? filterIndex(index, f, deps) : []), [index, f, deps]);
  if (!index) return <div class="screen center">{t('common.loading')}</div>;
  const total = countEpisodes(index.packs);
  const shown = countEpisodes(packs);
  const filtering = isFiltering(f);

  return (
    <div class="screen browse">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.browse')}</h1>
      </header>

      <div class="browse-filters">
        <input
          type="search"
          class="browse-search"
          value={f.query}
          placeholder={t('browse.search.ph')}
          aria-label={t('browse.search')}
          data-testid="browse-search"
          onInput={(e) => set({ query: (e.target as HTMLInputElement).value })}
        />
        <div class="chips" role="group" aria-label={t('browse.status')}>
          {STATUSES.map((s) => (
            <button key={s} type="button" class={`chip${f.status === s ? ' on' : ''}`} aria-pressed={f.status === s} data-testid={`browse-status-${s}`} onClick={() => set({ status: s })}>
              {t(`browse.status.${s}`)}
            </button>
          ))}
        </div>
        <div class="row wrap">
          <select value={f.packId} aria-label={t('browse.setting')} data-testid="browse-pack" onChange={(e) => set({ packId: (e.target as HTMLSelectElement).value })}>
            <option value="all">{t('browse.setting.all')}</option>
            {index.packs.map((p) => <option key={p.id} value={p.id}>{p.icon} {cl('pack.title', p.id)}</option>)}
          </select>
          <select value={f.pattern} aria-label={t('browse.skill')} data-testid="browse-skill" onChange={(e) => set({ pattern: (e.target as HTMLSelectElement).value })}>
            <option value="all">{t('browse.skill.all')}</option>
            {patternsIn(index).map((p) => <option key={p} value={p}>{cl(`pattern.${p}`)}</option>)}
          </select>
        </div>
        <p class="muted small" data-testid="browse-count">
          {t('browse.count', { n: shown, total })}
          {filtering && <button type="button" class="link-btn small" onClick={() => set(emptyFilter())}>{t('browse.clear')}</button>}
        </p>
      </div>

      {packs.length === 0 && <p class="muted" data-testid="browse-none">{t('browse.none')}</p>}
      {packs.map((pack) => (
        <section key={pack.id} class="setting">
          <h2>{pack.icon} {cl('pack.title', pack.id)}</h2>
          {!filtering && <p class="muted">{cl('pack.blurb', pack.id)}</p>}
          {pack.chapters.map((ch) => (
            <details key={`${ch.id}-${filtering}`} class="chapter" open>
              <summary>
                <h3>{cl(`chapter.${ch.id}.title`, pack.id)} <span class="muted small">· {ch.episodes.length}</span></h3>
              </summary>
              {ch.episodes.map((ep) => <EpisodeCard key={ep.id} pack={pack} ep={ep} done={deps.done(pack, ep)} />)}
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}

function EpisodeCard({ pack, ep, done }: { pack: PackMeta; ep: EpisodeMeta; done: number }) {
  const profile = useProfile();
  const b = bi(`episode.${ep.id}.blurb`, profile.settings.supportLang, pack.id);
  return (
    <div class="episode card" data-testid="browse-episode">
      <a class="pair-link small" href={href.play(pack.id, ep.id, { pair: true })} data-testid="pair-link">👥 {t('pair.link')}</a>
      <a class="episode-link" href={href.play(pack.id, ep.id)}>
        <strong>{ep.emoji && <span class="ep-emoji" aria-hidden="true">{ep.emoji} </span>}{cl(`episode.${ep.id}.title`, pack.id)}</strong>
        <span class="muted"> · {t('browse.minutes', { n: ep.minutes })}</span>
        <span class={`progress-mark${done === ep.scenes.length ? ' complete' : ''}`}>
          {done === ep.scenes.length ? '✓' : `${done}/${ep.scenes.length}`}
        </span>
        <p>{cl(`episode.${ep.id}.blurb`, pack.id)}</p>
        {/* the support line only when it adds something: not when it repeats the interface-language blurb above */}
        {b.support && !b.placeholder && b.support !== cl(`episode.${ep.id}.blurb`, pack.id) && <p class="muted small" lang={b.lang}>{b.support}</p>}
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
}
