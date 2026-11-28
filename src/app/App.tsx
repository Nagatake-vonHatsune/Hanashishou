import { useEffect, useState } from 'preact/hooks';
import { useProfile, useRoute } from './hooks';
import { UpdateBanner } from './UpdateBanner';
import { Home } from '../screens/Home';
import { Browse } from '../screens/Browse';
import { Play } from '../screens/Play';
import { Results } from '../screens/Results';
import { MyLevel } from '../screens/MyLevel';
import { Settings } from '../screens/Settings';
import { VoiceCheck } from '../screens/VoiceCheck';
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
import { Focus } from '../screens/Focus';
import { loadIndex } from '../content/loader';
import { loadStrings, setUiLang } from '../i18n';
import { TEXT_SCALE } from './options';
import { loadProfile } from '../store';
import { loadVoices } from '../speech';
import { t } from '../i18n';

export function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const route = useRoute();
  const profile = useProfile();

  const target = profile.settings.targetLang ?? 'en';
  const [loadedTarget, setLoadedTarget] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      try {
        await loadProfile();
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
        await loadStrings(index.packs.map((p) => p.id), index.languages, target);
        setLoadedTarget(target);
      } catch (e) {
        setError((e as Error).message);
      }
    })();
  }, [ready, target]);

  const { uiLang, theme, textSize, contrast } = profile.settings;
  setUiLang(uiLang);
  useEffect(() => {
    const root = document.documentElement;
    root.lang = uiLang;
    root.dataset.theme = theme;
    root.style.fontSize = `${TEXT_SCALE[textSize] * 100}%`;
    root.dataset.contrast = contrast ?? 'normal';
  }, [uiLang, theme, textSize, contrast]);

  // A new screen starts at its top (Home after the first-run check used to open scrolled to the bottom).
  const firstRunDone = profile.settings.firstRunDone;
  useEffect(() => window.scrollTo(0, 0), [route.name, firstRunDone]);

  if (error) return <div class="screen center"><p>{t('error.load')}</p><p class="muted small">{error}</p></div>;
  if (!ready || loadedTarget !== target) return <div class="screen center">{t('common.loading')}</div>;

  let screen;
  // Arriving from Kata-Kata skips ahead to the import, so onboarding then starts with Malay already set.
  if (!profile.settings.firstRunDone && route.name !== 'play' && route.name !== 'katakata') screen = <VoiceCheck onboarding />;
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
        screen = <VoiceCheck onboarding={false} />;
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
        screen = <Focus pack={route.pack} unit={route.unit} mode={route.mode} key={`${route.pack ?? ''}/${route.unit ?? ''}/${route.mode ?? ''}`} />;
        break;
      case 'katakata':
        screen = <FromKatakata ui={route.ui} />;
        break;
      default:
        screen = <Home />;
    }
  return (
    <>
      {screen}
      <UpdateBanner />
    </>
  );
}
