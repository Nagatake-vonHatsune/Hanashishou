// Episode picker. Opens on "Start here" (continue, a few picks for the student's level, and the settings as
// tiles) so nobody faces one long list; the full list appears once a setting, difficulty, status or search is chosen.

import { useEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { bi, t, cl, cs } from '../i18n';
import { currentTarget, sceneKey } from '../store';
import { countEpisodes, emptyFilter, filterIndex, isFiltering, patternsIn, STATUSES, type BrowseFilter, type FilterDeps } from '../browse/filter';
import { recommend } from '../browse/recommend';
import { TUTORIAL_PACK } from '../random/pick';
import { EPISODE_LEVELS, type ContentIndex, type EpisodeMeta, type PackMeta } from '../content/types';

// Kept for the session, so coming back from a scene keeps the search and filters.
let lastFilter: BrowseFilter = emptyFilter();

export function Browse({ pack }: { pack?: string }) {
  const profile = useProfile();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  // Opened from a place on Home: straight to that place's conversations.
  const [f, setF] = useState<BrowseFilter>(() => (pack ? (lastFilter = { ...emptyFilter(), packId: pack }) : lastFilter));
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
  const onlyPack = filtering && f.packId !== 'all' && !f.query.trim() && f.status === 'all' && f.pattern === 'all';

  return (
    <div class="screen browse">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>{t('home.browse')}</h1>
      </header>

      <input
        type="search"
        class="browse-search"
        value={f.query}
        placeholder={t('browse.search.ph')}
        aria-label={t('browse.search')}
        data-testid="browse-search"
        onInput={(e) => set({ query: (e.target as HTMLInputElement).value })}
      />

      {!filtering && <StartHere index={index} deps={deps} />}
      {!filtering && <Places index={index} deps={deps} onPick={(packId) => set({ packId })} />}

      <section class="browse-filters">
        {filtering && (
          <button type="button" class="link-btn" data-testid="browse-back" onClick={() => set(emptyFilter())}>
            ← {t('browse.start.title')}
          </button>
        )}
        {onlyPack && (
          <h2 class="browse-place-head">
            {index.packs.find((p) => p.id === f.packId)?.icon} {cl('pack.title', f.packId)}
          </h2>
        )}
        <div class="browse-label">{t('browse.difficulty')}</div>
        <div class="chips" role="group" aria-label={t('browse.difficulty')}>
          {(['all', ...EPISODE_LEVELS] as const).map((lv) => (
            <button key={lv} type="button" class={`chip${f.level === lv ? ' on' : ''}`} aria-pressed={f.level === lv} data-testid={`browse-level-${lv}`} onClick={() => set({ level: lv })}>
              {lv === 'all' ? t('browse.difficulty.all') : t(`difficulty.${lv}`)}
            </button>
          ))}
        </div>
        {f.level !== 'all' && <p class="muted small">{t(`difficulty.${f.level}.hint`)}</p>}
        <details class="browse-more" open={f.status !== 'all' || f.pattern !== 'all'}>
          <summary>{t('browse.moreFilters')}</summary>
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
        </details>
        {filtering && (
          <p class="muted small" data-testid="browse-count">
            {t('browse.count', { n: shown, total })}
            <button type="button" class="link-btn small" onClick={() => set(emptyFilter())}>{t('browse.clear')}</button>
          </p>
        )}
      </section>

      {filtering && packs.length === 0 && <p class="muted" data-testid="browse-none">{t('browse.none')}</p>}
      {filtering &&
        packs.map((pack) => (
          <section key={pack.id} class="setting">
            {!onlyPack && <h2>{pack.icon} {cl('pack.title', pack.id)}</h2>}
            {onlyPack && <p class="muted">{cl('pack.blurb', pack.id)}</p>}
            {pack.chapters.map((ch) => (
              <details key={ch.id} class="chapter" open>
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

/** Continue where you left off, plus three picks for the student's level and progress. */
function StartHere({ index, deps }: { index: ContentIndex; deps: FilterDeps }) {
  const profile = useProfile();
  const target = currentTarget();
  const save = profile.save && (profile.save.target ?? 'en') === target ? profile.save : null;
  const mine = profile.history.filter((r) => (r.target ?? 'en') === target);
  const picks = recommend(index, profile.level.band, deps.done, { lastPackId: mine[mine.length - 1]?.packId, skipPacks: [TUTORIAL_PACK], count: 3 });
  const findEp = (packId: string, epId: string) => index.packs.find((p) => p.id === packId)?.chapters.flatMap((c) => c.episodes).find((e) => e.id === epId);
  const saved = save && findEp(save.packId, save.episodeId);
  return (
    <section class="card start-here" data-testid="browse-start">
      <h2>🧭 {t('browse.start.title')}</h2>
      <p class="muted small">{mine.length ? t('browse.start.sub', { level: cl(`band.${profile.level.band}`) }) : t('browse.start.new')}</p>
      {save && saved && (
        <a class="btn primary wide" href={href.play(save.packId, save.episodeId, { resume: true })} data-testid="browse-continue">
          ▶ {t('browse.start.continue')}: {saved.emoji} {cl(`episode.${save.episodeId}.title`, save.packId)}
        </a>
      )}
      <div class="picks">
        {picks.map(({ pack, ep, reason }) => (
          <a key={`${pack.id}/${ep.id}`} class="pick" href={href.play(pack.id, ep.id)} data-testid="browse-pick">
            <span class="pick-emoji" aria-hidden="true">{ep.emoji ?? pack.icon}</span>
            <span class="pick-body">
              <strong>{cl(`episode.${ep.id}.title`, pack.id)}</strong>
              <span class="muted small">
                {pack.icon} {cl('pack.title', pack.id)} · {t('browse.minutes', { n: ep.minutes })}
              </span>
            </span>
            <span class={`difficulty difficulty-${ep.level ?? 'core'}`}>{reason === 'started' ? t('browse.start.started') : reason === 'replay' ? t('browse.start.replay') : t(`difficulty.${ep.level ?? 'core'}`)}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/** Each setting as a tile with its progress; tapping one shows only that setting. */
function Places({ index, deps, onPick }: { index: ContentIndex; deps: FilterDeps; onPick: (packId: string) => void }) {
  return (
    <section class="places">
      <h2>{t('browse.places')}</h2>
      <p class="muted small">{t('browse.places.sub')}</p>
      <div class="place-grid">
        {index.packs
          .filter((p) => p.id !== TUTORIAL_PACK)
          .map((pack) => {
            const eps = pack.chapters.flatMap((c) => c.episodes);
            const done = eps.filter((ep) => deps.done(pack, ep) >= ep.scenes.length).length;
            const starters = eps.filter((ep) => ep.level === 'starter').length;
            return (
              <button key={pack.id} type="button" class="place" data-testid="browse-place" onClick={() => onPick(pack.id)}>
                <span class="place-icon" aria-hidden="true">{pack.icon}</span>
                <strong>{cl('pack.title', pack.id)}</strong>
                <span class="muted small">{t('browse.place.count', { n: eps.length, starters })}</span>
                <span class="place-bar" aria-label={t('browse.place.progress', { done, total: eps.length })}>
                  <span style={{ width: `${eps.length ? Math.round((done / eps.length) * 100) : 0}%` }} />
                </span>
              </button>
            );
          })}
      </div>
    </section>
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
        <span class={`difficulty difficulty-${ep.level ?? 'core'}`} data-testid="episode-difficulty">{t(`difficulty.${ep.level ?? 'core'}`)}</span>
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
