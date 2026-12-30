import { useEffect, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { loadIndex } from '../content/loader';
import { t, cl, tTarget } from '../i18n';
import { Mascot } from '../mascot/Mascot';
import { dueToday } from '../vocab/quiz';
import { deckFor } from '../vocab/deck';
import { OptionRows } from '../app/OptionRows';
import { currentTarget, sceneKey, update, SUPPORT_LANGS } from '../store';
import { dueReviews } from '../review';
import { candidates, funScene, pickScene, TUTORIAL_PACK, type SceneCandidate } from '../random/pick';
import type { ContentIndex } from '../content/types';
import { lastCheckLabel } from '../levelcheck/label';
import { loadFocusIndex } from '../content/loader';
import { txIn } from '../focus/logic';
import { tr } from '../classrecord/strings';
import { HomeStudents, useStudents } from './Students';
import type { FocusIndex } from '../focus/types';

/** Scenes played after which Home shows everything by itself. */
const NEW_UNTIL = 3;

export function Home() {
  const profile = useProfile();
  const store = useStudents();
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [suggestion, setSuggestion] = useState<SceneCandidate | null>(null);
  const [focus, setFocus] = useState<FocusIndex | null>(null);
  // A first visit starts short: the tutorial, something for fun and three ways to look further, with everything one tap away. Nobody who
  // had the app before, and no student made by a teacher, gets this Home (src/screens/Welcome.tsx sets the mark).
  const short = !!profile.settings.homeShort && profile.history.length < NEW_UNTIL && store.list.length < 2;
  useEffect(() => {
    void loadFocusIndex().then(setFocus).catch(() => setFocus(null));
    void loadIndex().then((idx) => {
      setIndex(idx);
      // A fresh suggestion each time Home opens: an unplayed scene near the student's level if there is one.
      const { band } = profile.level;
      if (short) return setSuggestion(funScene(idx, band, profile.scenes));
      const near = candidates(idx, { packId: 'any', length: 'any', band });
      setSuggestion(pickScene(near.length ? near : candidates(idx, { packId: 'any', length: 'any', band: 'any' }), profile.scenes));
    });
  }, [store.active]); // and one for the student just switched to
  const another = () => {
    if (!index) return;
    const { band } = profile.level;
    const near = candidates(index, { packId: 'any', length: 'any', band });
    setSuggestion(short ? funScene(index, band, profile.scenes, Math.random, suggestion?.sceneId) : pickScene(near, profile.scenes, Math.random, suggestion?.sceneId));
  };
  const save = profile.save && (profile.save.target ?? 'en') === currentTarget() ? profile.save : null;
  const tutorial = index?.packs.find((p) => p.id === TUTORIAL_PACK)?.chapters[0]?.episodes[0];
  const tutorialDone = !!profile.settings.tutorialSkipped || (!!tutorial && tutorial.scenes.some((s) => profile.scenes[sceneKey(TUTORIAL_PACK, tutorial.id, s.id)]?.completedAt));
  const lastCheck = [...(profile.levelChecks ?? [])].reverse().find((r) => r.target === currentTarget());
  const newLanguage = !profile.levels[currentTarget()] && !lastCheck && !!profile.settings.firstRunDone && Object.keys(profile.levels).length > 0;
  const myDeck = deckFor(profile.vocab);
  const deckSize = Object.keys(myDeck).length;
  // First steps: first among the practice tiles for a Foundation (band 1) learner, after Exam practice otherwise.
  const primerTile = (
    <a class="btn tile" href={href.primer()} data-testid="home-primer">🌱 {tTarget('primer.title')} <span class="sub">{tTarget('primer.home.sub')}</span></a>
  );

  return (
    <div class={`screen home${short ? ' home-first' : ''}`}>
      <header class="title">
        <div class="kanji" lang="ja">話匠</div>
        <h1>Hanashishou</h1>
        <p class="tagline">{t('app.tagline')}</p>
      </header>
      <HomeStudents />
      <Mascot line={save ? t('mascot.welcomeBack') : t('mascot.welcome')} />

      <section class="home-sec" aria-labelledby="home-talk">
        <h2 id="home-talk">🗣️ {t('home.sec.talk')}</h2>
        <nav class="menu">
          {save && (
            <a class="btn primary wide" href={href.play(save.packId, save.episodeId, { resume: true })} data-testid="continue-save">
              ▶ {t('home.continue')}
              <span class="sub">
                {cl(`episode.${save.episodeId}.title`, save.packId)} · {t('play.sceneOf', { n: save.sceneIndex + 1, total: index?.packs.find((p) => p.id === save.packId)?.chapters.flatMap((c) => c.episodes).find((e) => e.id === save.episodeId)?.scenes.length ?? '?' })}
              </span>
            </a>
          )}
          {tutorial && !tutorialDone && (
            <>
              <a class="btn primary wide" href={href.tutorial()} data-testid="home-tutorial">
                🎓 {t('home.tutorial')}
                <span class="sub">{t('home.tutorial.sub')}</span>
              </a>
              <button type="button" class="link-btn small muted" data-testid="home-tutorial-skip" onClick={() => update('settings', (s) => ({ ...s, tutorialSkipped: true }))}>
                {t('tut.skip')}
              </button>
            </>
          )}
          {newLanguage && (
            <a class="btn primary wide" href={href.check()} data-testid="home-new-language">
              📏 {t('home.newLanguage', { language: t(`lang.name.${currentTarget()}`) })}
              <span class="sub">{t('home.newLanguage.sub')}</span>
            </a>
          )}
          {!save && suggestion && (
            <a class={`btn wide${tutorial && !tutorialDone ? '' : ' primary'}`} href={href.play(suggestion.packId, suggestion.episodeId, { sceneId: suggestion.sceneId })} data-testid="start-first">
              {short ? '🎲' : '▶'} {t(short ? 'home.fun' : 'home.start')}
              <span class="sub">
                {suggestion.emoji && <span aria-hidden="true">{suggestion.emoji} </span>}
                {cl(`episode.${suggestion.episodeId}.title`, suggestion.packId)} · {cl(`scene.${suggestion.sceneId}.title`, suggestion.packId)} · {t('browse.minutes', { n: suggestion.minutes })}
              </span>
            </a>
          )}
          {!save && suggestion && (
            <button type="button" class="link-btn small muted" data-testid="home-another" onClick={another}>🔀 {t('random.another')}</button>
          )}
          {index && dueReviews(profile.history, index, profile.settings.targetLang).slice(0, 2).map((d) => (
            <a key={`${d.packId}/${d.episodeId}`} class="btn wide review" href={href.play(d.packId, d.episodeId)} data-testid="home-review">
              🔁 {t('review.title', { title: cl(`episode.${d.episodeId}.title`, d.packId) })}
              <span class="sub">{t('review.sub', { n: d.daysSince })}</span>
            </a>
          ))}
        </nav>
        {/* One tap to a place, one more to a conversation. */}
        {index && !short && (
          <div class="home-places" data-testid="home-places">
            {index.packs.filter((p) => p.id !== TUTORIAL_PACK).map((p) => (
              <a key={p.id} class="home-place" href={href.browse(p.id)} data-testid="home-place">
                <span class="home-place-icon" aria-hidden="true">{p.icon}</span>
                <span>{cl('pack.title', p.id)}</span>
              </a>
            ))}
          </div>
        )}
        {short ? (
          <div class="tiles">
            {profile.level.band === 1 && primerTile}
            <a class="btn tile" href={href.warmup()} data-testid="home-warmup">🔥 {t('warmup.title')} <span class="sub">{t('warmup.home.sub')}</span></a>
            <a class="btn tile" href={href.browse()} data-testid="home-browse">📚 {t('home.browse')} <span class="sub">{t('home.browse.sub')}</span></a>
            <a class="btn tile" href={href.games()} data-testid="home-games">🎮 {t('games.title')} <span class="sub">{t('games.home.sub')}</span></a>
            <a class="btn tile" href={href.settings()}>⚙️ {t('home.settings')} <span class="sub">{t('home.settings.sub')}</span></a>
          </div>
        ) : (
        <div class="tiles">
          <a class="btn tile" href={href.browse()} data-testid="home-browse">📚 {t('home.browse')} <span class="sub">{t('home.browse.sub')}</span></a>
          <a class="btn tile" href={href.random()} data-testid="home-random">🎲 {t('home.random')} <span class="sub">{t('home.random.sub')}</span></a>
          <a class="btn tile" href={href.rolePlay()} data-testid="home-roleplay">🎭 {t('roleplay.title')} <span class="sub">{t('roleplay.home.sub')}</span></a>
          <a class="btn tile" href={href.arena()} data-testid="home-arena">🗣️ {t('arena.title')} <span class="sub">{t('arena.home.sub')}</span></a>
        </div>
        )}
        {short && (
          <button type="button" class="btn wide home-all" data-testid="home-all" onClick={() => update('settings', (s) => ({ ...s, homeShort: false }))}>{t('home.all')}</button>
        )}
      </section>

      {!short && focus && focus.packs.length > 0 && (
        <section class="home-sec" aria-labelledby="home-focus" data-testid="home-focus">
          <h2 id="home-focus">🎯 {t('focus.title')}</h2>
          <p class="muted small">{t('focus.home.sub')}</p>
          <div class="tiles">
            {focus.homes?.map((h) => (
              <a key={h.id} class="btn tile" href={href.topicHome(h.id)} data-testid="home-topic">
                {h.icon} {txIn(h.title, profile.settings.uiLang)} <span class="sub">{t('topicHome.home.sub')}</span>
              </a>
            ))}
            {focus.packs.filter((p) => !focus.homes?.some((h) => h.packs.includes(p.id))).map((p) => (
              <a key={p.id} class="btn tile" href={href.focus(p.id)} data-testid="home-focus-pack">
                {p.icon} {txIn(p.title, profile.settings.uiLang)} <span class="sub">{t(`focus.kind.${p.kind}`)}</span>
              </a>
            ))}
            <a class="btn tile" href={href.focus()} data-testid="home-focus-all">🎯 {t('focus.allPacks')} <span class="sub">{t('focus.home.classHint')}</span></a>
          </div>
        </section>
      )}

      {!short && <section class="home-sec" aria-labelledby="home-practice">
        <h2 id="home-practice">🎮 {t('home.sec.practice')}</h2>
        <div class="tiles">
          {profile.level.band === 1 && primerTile}
          <a class={`btn tile${!save && (tutorialDone || !tutorial) && profile.history.every((r) => (r.target ?? 'en') !== profile.settings.targetLang) ? ' primary' : ''}`} href={href.warmup()} data-testid="home-warmup">
            🔥 {t('warmup.title')} <span class="sub">{t('warmup.home.sub')}</span>
          </a>
          <a class="btn tile" href={href.quick()} data-testid="home-quick">⚡ {t('quick.title')} <span class="sub">{t('quick.home.sub')}</span></a>
          <a class="btn tile" href={href.classLesson()} data-testid="home-class">📋 {t('classlesson.title')} <span class="sub">{t('classlesson.home.sub')}</span></a>
          <a class="btn tile" href={href.exam()} data-testid="home-exam">📝 {t('exam.title')} <span class="sub">{t(profile.settings.targetLang === 'en' ? 'exam.home.sub' : 'exam.home.sub.general')}</span></a>
          {profile.level.band !== 1 && primerTile}
          <a class="btn tile" href={href.games()} data-testid="home-games">🎮 {t('games.title')} <span class="sub">{t('games.home.sub')}</span></a>
          <a class="btn tile" href={href.vocab()} data-testid="home-vocab">
            🃏 {t('home.vocab')} <span class="sub">{t('home.vocab.count', { n: deckSize, due: dueToday(myDeck) })}</span>
          </a>
          <a class="btn tile" href={href.phrases()} data-testid="home-phrases">
            ⭐ {t('phrases.title')} <span class="sub">{t('phrases.home.sub', { n: Object.values(profile.phrases ?? {}).filter((p) => p.target === profile.settings.targetLang).length })}</span>
          </a>
        </div>
      </section>}

      {!short && <section class="home-sec" aria-labelledby="home-me">
        <h2 id="home-me">📈 {t('home.sec.me')}</h2>
        <div class="tiles">
          <a class="btn tile" href={href.check()} data-testid="home-levelcheck">
            📏 {t('lc.title')} <span class="sub">{lastCheck ? lastCheckLabel(lastCheck) : t('lc.home.sub.new')}</span>
          </a>
          <a class="btn tile" href={href.level()}>📈 {t('home.level')} <span class="sub">{cl(`band.${profile.level.band}`)}</span></a>
          <a class="btn tile" href={href.students()} data-testid="home-students">👥 {tr(profile.settings.uiLang, 's.title')} <span class="sub">{tr(profile.settings.uiLang, 's.records')}</span></a>
          <a class="btn tile" href={href.progress()} data-testid="home-progress">📊 {t('prog.title')} <span class="sub">{t('home.progress.sub')}</span></a>
          <a class="btn tile" href={href.frameworks()} data-testid="home-frameworks">🧩 {t('home.frameworks')} <span class="sub">{t('home.frameworks.sub')}</span></a>
          <a class="btn tile" href={href.settings()}>⚙️ {t('home.settings')} <span class="sub">{t('home.settings.sub')}</span></a>
          {tutorial && tutorialDone && <a class="btn tile" href={href.tutorial()}>🎓 {t('home.tutorial.again')}</a>}
        </div>
      </section>}

      <div class="home-audio" data-testid="home-audio">
        <OptionRows rows={['audio']} compact />
      </div>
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
