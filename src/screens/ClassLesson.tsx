// Class lessons (Sam, 22 Dec 2026): #/class lists a ready-to-teach two-hour lesson for each part of every chapter;
// #/class/<pack>/<chapter>/<part> runs one on the TV: a timeline of seven timed parts, a clock for the part in hand (counting only),
// a teacher tip and the part's steps, each an existing screen. A chip on those screens brings the teacher back (App.tsx).
// The plan is src/classlesson/plan.ts. The teacher's place is kept in the tab's session storage, never in the profile. Opening a
// lesson turns class view on, so the Focus steps record nothing; episodes and the exam check still count for this device's learner.
// …/print is the lesson's booklet on A4 (src/screens/ClassPrint.tsx).
import { classAutoStart } from '../classlog';
import { useEffect, useLayoutEffect, useMemo, useState } from 'preact/hooks';
import { href, useProfile } from '../app/hooks';
import { CLASS_FIT, classLessons, goStage, parsePlace, placeFor, stepHref, type ClassLesson, type ClassPlace, type ClassStep } from '../classlesson/plan';
import { loadFocusIndex, loadFocusPack, loadIndex } from '../content/loader';
import { stageTip } from '../classlesson/tip';
import type { ContentIndex } from '../content/types';
import { txIn } from '../focus/logic';
import type { FocusIndex, TalkPack } from '../focus/types';
import { cl, t, tTarget } from '../i18n';
import { ClassPrint } from './ClassPrint';
import { currentTarget, update } from '../store';

const KEY = 'hanashishou.classLesson';

export function loadClassPlace(): ClassPlace | null {
  try {
    return parsePlace(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}
function savePlace(p: ClassPlace | null): void {
  try {
    if (p) sessionStorage.setItem(KEY, JSON.stringify(p));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage off: the lesson still runs and forgets its place on reload.
  }
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function Head({ title, back }: { title: string; back: string }) {
  return (
    <header class="screen-head">
      <a class="icon-btn" href={back} aria-label={t('common.back')}>←</a>
      <h1>{title}</h1>
    </header>
  );
}

interface Labels {
  focus: FocusIndex | null;
  talk: Record<string, string>;
}

function stepLabel(step: ClassStep, labels: Labels, uiLang: string): string {
  switch (step.kind) {
    case 'episode':
      return `▶ ${cl(`episode.${step.episodeId}.title`, step.packId)}`;
    case 'roleplay':
      return `🎭 ${t('roleplay.title')}: ${cl(`episode.${step.episodeId}.title`, step.packId)}`;
    case 'lesson': {
      const l = labels.focus?.lessons?.find((x) => x.id === step.id);
      return `🎓 ${l ? txIn(l.title, uiLang) : step.id}`;
    }
    case 'grammar': {
      const p = labels.focus?.packs.find((x) => x.id === step.pack);
      return `${p?.icon ?? '🎯'} ${p ? txIn(p.title, uiLang) : step.pack}`;
    }
    case 'talk':
      return `🗣️ ${labels.talk[step.id] ?? step.id}`;
    case 'exam':
      // Malay and Japanese practice names no exam and no part number.
      return `📝 ${currentTarget() === 'en' ? t('classlesson.examPart', { n: step.part }) : `${t('exam.title')} · ${t(`exam.kind.${step.part}.general`)}`}`;
  }
}

export function ClassLessonScreen({ id, print }: { id?: string; print?: string }) {
  const profile = useProfile();
  const uiLang = profile.settings.uiLang;
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [labels, setLabels] = useState<Labels>({ focus: null, talk: {} });
  const target = currentTarget();
  useEffect(() => {
    void loadIndex().then(setIndex);
    void loadFocusIndex()
      .then((focus) => setLabels((l) => ({ ...l, focus })))
      .catch(() => undefined);
    void loadFocusPack<TalkPack>(CLASS_FIT[target].talkPack)
      .then((p) => setLabels((l) => ({ ...l, talk: Object.fromEntries(p.cards.map((c) => [c.id, txIn(c.topic, uiLang)])) })))
      .catch(() => undefined);
  }, [target, uiLang]);
  const lessons = useMemo(() => (index ? classLessons(index.packs, target) : []), [index, target]);

  if (!index) return <div class="screen center">{t('common.loading')}</div>;
  const lesson = id ? lessons.find((l) => l.id === id) : undefined;
  if (lesson && print !== undefined) return <ClassPrint lesson={lesson} arg={print || undefined} uiLang={uiLang} />;
  if (lesson) return <LessonRun lesson={lesson} labels={labels} uiLang={uiLang} classView={profile.settings.focusView === 'class'} />;
  const place = loadClassPlace();
  const resume = place && lessons.find((l) => l.id === place.id);
  let lastPack = '';
  return (
    <div class="screen class-lessons" data-testid="class-lessons">
      <Head title={`📋 ${t('classlesson.title')}`} back={href.home()} />
      <p>{tTarget('classlesson.lead')}</p>
      {resume && (
        <a class="btn primary wide" href={href.classLesson(resume.id)} data-testid="class-continue">
          ▶ {t('classlesson.continue', { stage: place!.stage + 1 })}
          <span class="sub">{cl(`chapter.${resume.chapterId}.title`, resume.packId)}</span>
        </a>
      )}
      <a class="btn wide" href={href.quick()} data-testid="class-quick">⚡ {t('quick.title')}<span class="sub">{t('quick.home.sub')}</span></a>
      <div class="class-list">
        {lessons.map((l) => {
          const head = l.packId !== lastPack;
          lastPack = l.packId;
          const pack = index.packs.find((p) => p.id === l.packId);
          return (
            <>
              {head && <h2 class="class-pack-head">{pack?.icon} {cl('pack.title', l.packId)}</h2>}
              <a key={l.id} class="btn tile class-item" href={href.classLesson(l.id)} data-testid="class-item" data-id={l.id}>
                {cl(`chapter.${l.chapterId}.title`, l.packId)}
                {l.parts > 1 ? ` · ${t('classlesson.partOf', { n: l.part, total: l.parts })}` : ''}
                <span class="sub">
                  {l.episodes.map((e) => cl(`episode.${e}.title`, l.packId)).join(' · ')} · {t('classlesson.minutes', { n: l.minutes })}
                </span>
              </a>
            </>
          );
        })}
      </div>
      <p class="muted small">{t('classlesson.recordNote')}</p>
    </div>
  );
}

function LessonRun({ lesson, labels, uiLang, classView }: { lesson: ClassLesson; labels: Labels; uiLang: string; classView: boolean }) {
  const [place, setPlace] = useState<ClassPlace>(() => {
    const p = loadClassPlace();
    return p && p.id === lesson.id && p.stage < lesson.stages.length ? p : placeFor(lesson.id, Date.now());
  });
  const [now, setNow] = useState(Date.now());
  useEffect(() => savePlace(place), [place]);
  useEffect(() => {
    // Class view for the Focus steps: big text, and nothing recorded unless the Record switch is on.
    if (!classView) update('settings', (s) => ({ ...s, focusView: 'class' }));
    classAutoStart(); // a student's class goes into their record
  }, []);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const go = (i: number) => setPlace((p) => goStage(p, i, lesson.stages.length, Date.now()));
  // Before the paint (as in focus/keys.ts): a key pressed the moment a part shows goes to that part, not the one before.
  useLayoutEffect(() => {
    // Keys: 1 to 4 open a step, → / PageDown the next part, ← / PageUp the previous (a two-button clicker is enough).
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') return void (e.preventDefault(), go(place.stage + 1));
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') return void (e.preventDefault(), go(place.stage - 1));
      const n = Number(e.key);
      const step = lesson.stages[place.stage].steps[n - 1];
      if (n >= 1 && n <= 4 && step) {
        e.preventDefault();
        location.hash = stepHref(step);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [place.stage]);
  const st = lesson.stages[place.stage];
  const used = now - place.since;
  const last = place.stage === lesson.stages.length - 1;
  return (
    <div class="screen class-lesson focus-class" data-testid="class-lesson" data-stage={st.id}>
      <Head title={`📋 ${cl(`chapter.${lesson.chapterId}.title`, lesson.packId)}${lesson.parts > 1 ? ` · ${t('classlesson.partOf', { n: lesson.part, total: lesson.parts })}` : ''}`} back={href.classLesson()} />
      <nav class="lesson-timeline" aria-label={t('lesson.parts')} data-testid="class-timeline">
        <ol>
          {lesson.stages.map((s, n) => (
            <li key={s.id} class={n === place.stage ? 'on' : place.done.includes(n) ? 'past' : ''}>
              <button type="button" class="lesson-stage-btn" data-stage={s.id} aria-current={n === place.stage ? 'step' : undefined} onClick={() => go(n)}>
                <span class="lesson-stage-name">{place.done.includes(n) && n !== place.stage ? '✓ ' : ''}{t(`classlesson.stage.${s.id}`)}</span>
                <span class="lesson-stage-min">{t('lesson.minutes', { n: s.minutes })}</span>
              </button>
            </li>
          ))}
        </ol>
        <p class={`lesson-clock${used > st.minutes * 60_000 ? ' over' : ''}`} role="timer" data-testid="class-clock">
          ⏱️ {mmss(used)} / {st.minutes}:00 · {t('classlesson.total', { n: lesson.minutes })}
        </p>
      </nav>
      <section class="card class-stage" data-testid="class-stage">
        <p class="card-kicker">{t('classlesson.part', { n: place.stage + 1, total: lesson.stages.length })} · {t('lesson.minutes', { n: st.minutes })}</p>
        <h2>{t(`classlesson.stage.${st.id}`)}</h2>
        <div class="lesson-teacher">
          <span class="card-kicker">🧑‍🏫 {t('lesson.teacher')}</span>
          <p>{stageTip(st.id)}</p>
        </div>
        <div class="class-steps">
          {st.steps.map((step, n) => (
            <a key={n} class="btn wide class-step" href={stepHref(step)} data-testid="class-step" data-kind={step.kind}>
              <span class="class-step-num" aria-hidden="true">{n + 1}</span> {stepLabel(step, labels, uiLang)}
            </a>
          ))}
        </div>
      </section>
      <footer class="class-nav">
        <button type="button" class="btn" disabled={place.stage === 0} onClick={() => go(place.stage - 1)} data-testid="class-prev">‹ {t('classlesson.prev')}</button>
        {last ? (
          <a class="btn primary" href={href.classLesson()} onClick={() => savePlace(null)} data-testid="class-finish">✓ {t('classlesson.finish')}</a>
        ) : (
          <button type="button" class="btn primary" onClick={() => go(place.stage + 1)} data-testid="class-next">{t('classlesson.next')} ›</button>
        )}
      </footer>
      <p class="muted small">{t('classlesson.keys')}</p>
      <p class="muted small">{t('classlesson.recordNote')}</p>
      <a class="btn" href={href.classPrint(lesson.id)} data-testid="class-print-link">🖨 {t('classprint.open')}</a>
    </div>
  );
}
