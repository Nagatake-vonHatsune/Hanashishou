// Phrasebook: lines the student starred (☆) during conversations, for the language being learnt.
// Listen, search, remove, or practise them in the game room as Sentence Builder puzzles.

import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex, loadPack } from '../content/loader';
import { t, cl } from '../i18n';
import { say } from '../app/say';
import { canListen } from '../store';
import { phrasesFor, phraseTiles, removePhrase } from '../phrases';
import { normalise } from '../browse/filter';

export function Phrasebook() {
  const profile = useProfile();
  const target = profile.settings.targetLang;
  const [query, setQuery] = useState('');
  useEffect(() => void loadIndex(), []);
  const all = phrasesFor(target, profile.phrases);
  // Japanese lines get the small kana of the scenes they came from, once those packs are in (src/app/readings.tsx).
  const [, setReady] = useState(0);
  const packs = target === 'ja' ? [...new Set(all.map((p) => p.packId))].sort().join() : '';
  useEffect(() => {
    if (packs) void Promise.all(packs.split(',').map((id) => loadPack(id, 'ja').catch(() => null))).then(() => setReady((n) => n + 1));
  }, [packs]);
  const q = normalise(query);
  const list = q ? all.filter((p) => normalise(p.text).includes(q)) : all;
  const practisable = all.filter((p) => phraseTiles(p.text, p.target)).length;

  return (
    <div class="screen phrasebook">
      <header class="screen-head">
        <a class="icon-btn" href={href.home()} aria-label={t('common.home')}>←</a>
        <h1>⭐ {t('phrases.title')}</h1>
      </header>
      <p class="muted">{t('phrases.intro')}</p>
      {all.length === 0 ? (
        <p class="card muted" data-testid="phrases-empty">{t('phrases.empty')}</p>
      ) : (
        <>
          <div class="row wrap">
            <input type="search" class="browse-search" value={query} placeholder={t('phrases.search')} aria-label={t('phrases.search')} onInput={(e) => setQuery((e.target as HTMLInputElement).value)} />
          </div>
          {practisable > 0 && (
            <a class="btn primary wide" href={href.games('phrases')} data-testid="phrases-practise">🧱 {t('phrases.practise', { n: practisable })}</a>
          )}
          <ul class="phrase-list" data-testid="phrase-list">
            {list.map((p) => (
              <li key={p.text} class="card phrase">
                <p class="phrase-text" lang={p.target}>{p.text}</p>
                <p class="muted small">
                  {p.mine ? t('phrases.mine') : p.speaker} · {cl(`episode.${p.episodeId}.title`, p.packId)}
                </p>
                <div class="row">
                  {canListen() && (
                    <>
                      <button type="button" class="icon-btn" aria-label={t('speech.replay')} onClick={() => say(p.text)}>🔊</button>
                      <button type="button" class="icon-btn" aria-label={t('speech.slow')} onClick={() => say(p.text, true)}>🐢</button>
                    </>
                  )}
                  <a class="btn small ghost" href={href.play(p.packId, p.episodeId, { sceneId: p.sceneId })}>▶ {t('phrases.open')}</a>
                  <button type="button" class="btn small ghost" aria-label={t('phrases.remove')} onClick={() => removePhrase(p.target, p.text)}>✕ {t('phrases.remove')}</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
