import { useEffect, useState } from 'preact/hooks';
import { go, href, parseLink, useProfile, useRoute } from './hooks';
import { chipHref, withoutTarget, type LinkTarget, type ReturnChip } from './links';
import { UpdateBanner } from './UpdateBanner';
import { FlagButton } from '../feedback/FlagButton';
import { Home } from '../screens/Home';
import { Browse } from '../screens/Browse';
import { Play } from '../screens/Play';
import { Results } from '../screens/Results';
import { MyLevel } from '../screens/MyLevel';
import { Settings } from '../screens/Settings';
import { VoiceCheck } from '../screens/VoiceCheck';
import { Welcome } from '../screens/Welcome';
import { Random } from '../screens/Random';
import { Vocabulary } from '../screens/Vocabulary';
import { Frameworks } from '../screens/Frameworks';
import { LevelCheck } from '../screens/LevelCheck';
import { Games } from '../screens/Games';
import { Phrasebook } from '../screens/Phrasebook';
import { TutorialIntro } from '../screens/TutorialIntro';
import { WarmupGame } from '../screens/WarmupGame';
import { Progress } from '../screens/Progress';
import { FromKatakata } from '../screens/FromKatakata';
import { Kana } from '../screens/Kana';
import { Focus } from '../screens/Focus';
import { Exam } from '../screens/Exam';
import { Primer } from '../screens/Primer';
import { RolePlayScreen } from '../screens/RolePlay';
import { FreeTalkScreen } from '../screens/FreeTalk';
import { loadIndex, loadReadings } from '../content/loader';
import type { Furigana } from '../content/types';
import { setReadings, showFurigana } from './readings';
import { loadStrings, setUiLang } from '../i18n';
import { TEXT_SCALE } from './options';
import { learn, loadProfile, update } from '../store';
import { loadVoices } from '../speech';
import { t } from '../i18n';
import { watchForPauses } from '../nudge/steps';
import { ClassLessonScreen, loadClassPlace } from '../screens/ClassLesson';
import { ClassIn, HomeworkScreen, RecBar, Students, takeClassLink } from '../screens/Students';
import { loadClass } from '../classlog';
import { loadStudents, onStudents } from '../store/students';
import { forgetDone } from '../next';
import { QuickClass } from '../screens/QuickClass';
import { quickUnderWay } from '../quickclass/store';

/** Screens a link may open before the first-run steps: an episode, the import from Kata-Kata, homework, and a teacher's students. */
const SKIPS_ONBOARDING = new Set(['play', 'katakata', 'students', 'classin', 'homework']);

export function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const route = useRoute();
  const profile = useProfile();
  if (route.name === 'classin') takeClassLink();

  const target = profile.settings.targetLang ?? 'en';
  const [loadedTarget, setLoadedTarget] = useState<string | null>(null);
  const [readings, setReadingMap] = useState<Furigana | null>(null);
  useEffect(() => {
    (async () => {
      try {
        await loadProfile();
        await loadStudents();
        await loadClass();
        onStudents(forgetDone); // «done just now» is the learner's who did it
        void loadVoices();
        setReady(true);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, []);
  // (Re)load content strings whenever the learnt language changes.
  useEffect(() => {
    if (!ready) return;
    (async () => {
      try {
        const index = await loadIndex(target);
        const [map] = await Promise.all([target === 'ja' ? loadReadings() : null, loadStrings(index.packs.map((p) => p.id), index.languages, target)]);
        setReadingMap(map);
        setLoadedTarget(target);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [ready, target]);

  // Return chip from Kata-Kata: set by a link that carries from/back, kept while the learner stays in that screen
  // (any route of the same kind, e.g. Focus pack to round), dropped as soon as they leave it. An episode's results are still the episode.
  const [chip, setChip] = useState<{ chip: ReturnChip; scope: string } | null>(null);
  useEffect(() => {
    const link = parseLink(location.hash);
    setChip((cur) => (link.chip ? { chip: link.chip, scope: route.name } : cur && (cur.scope === route.name || (cur.scope === 'play' && route.name === 'results')) ? cur : null));
  }, [route]);

  const { uiLang, theme, textSize, contrast } = profile.settings;
  setUiLang(uiLang);
  // The kana sets ask for the reading, so nothing gives it away there.
  setReadings(route.name !== 'kana' && showFurigana(profile) ? readings : null);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = uiLang;
    root.dataset.theme = theme;
    root.style.fontSize = `${TEXT_SCALE[textSize] * 100}%`;
    root.dataset.contrast = contrast ?? 'normal';
  }, [uiLang, theme, textSize, contrast]);

  // The gentle nudge: one clock for the whole app (src/nudge).
  useEffect(() => (ready ? watchForPauses() : undefined), [ready]);

  // A new screen starts at its top (Home after the first-run check used to open scrolled to the bottom).
  const firstRunDone = profile.settings.firstRunDone;
  useEffect(() => window.scrollTo(0, 0), [route.name, firstRunDone]);

  if (error) return <div class="screen center"><p>{t('error.load')}</p><p class="muted small">{error}</p></div>;
  if (!ready || loadedTarget !== target) return <div class="screen center">{t('common.loading')}</div>;

  // ?target= on a lesson, a Focus pack, a First steps chapter, an episode or the Level Check: the learner decides before anything changes. Each learnt language
  // has its own lessons, packs and chapters, so Cancel on such a link goes home (it is not in the current language's list).
  const ownLanguage = (route.name === 'focus' && !!route.pack) || route.name === 'primer';
  const requested: LinkTarget | undefined = route.name === 'play' || route.name === 'check' || ownLanguage ? route.target : undefined;
  const askTarget = requested && requested !== target ? requested : undefined;
  const cancelTarget = () => {
    if (ownLanguage) go(href.home());
    else location.replace(withoutTarget(location.hash));
  };
  const confirmTarget = (to: LinkTarget) => {
    update('settings', (s) => learn(s, to));
    location.replace(withoutTarget(location.hash));
  };

  let screen;
  // Arriving from Kata-Kata skips ahead to the import, so onboarding then starts with Malay already set.
  if (!profile.settings.firstRunDone && !SKIPS_ONBOARDING.has(route.name)) screen = <Welcome />;
  else if (askTarget) screen = <TargetConfirm to={askTarget} current={target} onConfirm={() => confirmTarget(askTarget)} onCancel={cancelTarget} />;
  else
    switch (route.name) {
      case 'browse':
        screen = <Browse pack={route.pack} key={route.pack ?? 'all'} />;
        break;
      case 'play':
        screen = <Play route={route} />;
        break;
      case 'results':
        screen = <Results id={route.id} />;
        break;
      case 'level':
        screen = <MyLevel />;
        break;
      case 'random':
        screen = <Random />;
        break;
      case 'vocab':
        screen = <Vocabulary />;
        break;
      case 'frameworks':
        screen = <Frameworks />;
        break;
      case 'settings':
        screen = <Settings />;
        break;
      case 'voice':
        screen = <VoiceCheck />;
        break;
      case 'progress':
        screen = <Progress report={route.report} key={String(route.report)} />;
        break;
      case 'phrases':
        screen = <Phrasebook />;
        break;
      case 'tutorial':
        screen = <TutorialIntro />;
        break;
      case 'warmup':
        screen = <WarmupGame />;
        break;
      case 'games':
        screen = <Games game={route.game} key={route.game ?? 'menu'} />;
        break;
      case 'check':
        screen = <LevelCheck resultId={route.resultId} key={route.resultId ?? 'new'} />;
        break;
      case 'focus':
        screen = <Focus pack={route.pack} unit={route.unit} section={route.section} mode={route.mode} topic={route.topic} key={`${route.pack ?? ''}/${route.unit ?? ''}/${route.section ?? ''}/${route.mode ?? ''}/${route.topic ?? ''}`} />;
        break;
      case 'exam':
        screen = <Exam kind={route.kind} mode={route.mode} />;
        break;
      case 'primer':
        screen = <Primer chapter={route.chapter} key={route.chapter ?? ''} />;
        break;
      case 'roleplay':
        screen = <RolePlayScreen packId={route.packId} episodeId={route.episodeId} key={`${route.packId ?? ''}/${route.episodeId ?? ''}`} />;
        break;
      case 'kana':
        screen = <Kana set={route.set} key={route.set ?? ''} />;
        break;
      case 'arena':
        screen = <FreeTalkScreen placeId={route.place} partnerId={route.partner} from={route.from} />;
        break;
      case 'katakata':
        screen = <FromKatakata ui={route.ui} />;
        break;
      case 'class':
        screen = <ClassLessonScreen id={route.id} print={route.print} key={`${route.id ?? 'list'}/${route.print ?? ''}`} />;
        break;
      case 'students':
        screen = <Students id={route.id} cls={route.cls} key={`${route.id ?? ''}/${route.cls ?? ''}`} />;
        break;
      case 'homework':
        screen = <HomeworkScreen packed={route.set} key={route.set} />;
        break;
      case 'classin':
        screen = <ClassIn />;
        break;
      case 'quick':
        screen = <QuickClass view={route.view} step={route.step} key={route.view ?? 'setup'} />;
        break;
      default:
        screen = <Home />;
    }
  const onboarding = !profile.settings.firstRunDone && !SKIPS_ONBOARDING.has(route.name);
  const chipUrl = chip && !onboarding ? chipHref(chip.chip) : null;
  // A step opened from a class lesson: a chip back to the lesson (the place lives in the tab's session storage).
  // A quick class has the same chip; with both in hand, the one opened last keeps it.
  const inStep = !onboarding && !['class', 'quick', 'home'].includes(route.name);
  const place = inStep ? loadClassPlace() : null;
  const quick = inStep ? quickUnderWay() : null;
  const quickChip = !!quick && (!place || quick.since >= place.since);
  const classPlace = quickChip ? null : place;
  return (
    <>
      <RecBar />
      {chipUrl && chip && (
        <nav class="return-chip-bar">
          <a class="return-chip" href={chipUrl} rel="noopener" aria-label={t('link.back.aria')} data-testid="return-chip" data-concept={chip.chip.concept}>{t('link.back.katakata')}</a>
        </nav>
      )}
      {classPlace && (
        <a class="class-chip" href={href.classLesson(classPlace.id)} data-testid="class-chip">📋 {t('classlesson.back')}</a>
      )}
      {quickChip && (
        <a class="class-chip" href={href.quick('now')} data-testid="quick-chip">⚡ {t('quick.back')}</a>
      )}
      {route.name === 'play' && !askTarget ? screen : <main class="app-main">{screen}</main>}
      {!askTarget && <FlagButton screen={route.name} />}
      <UpdateBanner />
    </>
  );
}

/** "Switch to Malay for this?": a link asked for another learnt language. Nothing changes until the learner agrees. */
function TargetConfirm({ to, current, onConfirm, onCancel }: { to: LinkTarget; current: string; onConfirm: () => void; onCancel: () => void }) {
  const lang = t(`lang.name.${to}`);
  return (
    <div class="screen center" data-testid="target-confirm" role="alertdialog" aria-labelledby="target-confirm-title">
      <section class="card">
        <h1 id="target-confirm-title">{t('link.target.title', { lang })}</h1>
        <p class="muted">{t('link.target.body', { lang, current: t(`lang.name.${current}`) })}</p>
        <div class="row">
          <button type="button" class="btn ghost" onClick={onCancel} data-testid="target-cancel">{t('common.cancel')}</button>
          <button type="button" class="btn primary" onClick={onConfirm} data-testid="target-switch">{t('link.target.switch', { lang })}</button>
        </div>
      </section>
    </div>
  );
}
