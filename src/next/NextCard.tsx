// «What's next» on an end screen (src/next/index.ts picks the step): one clear button to a related exercise and a line on why. The
// screen's own buttons (again, home) stay under it. In class view and while a class lesson or a quick class is open nothing shows: the teacher sets the pace.
import { useEffect, useState } from 'preact/hooks';
import { href } from '../app/hooks';
import { loadFocusIndex, loadIndex } from '../content/loader';
import type { ContentIndex } from '../content/types';
import { txIn } from '../focus/logic';
import type { FocusIndex } from '../focus/types';
import { cl, t } from '../i18n';
import { dueMistakesFor } from '../mistakes';
import { rolePlayRecord } from '../roleplay';
import { quickUnderWay } from '../quickclass/store';
import { loadClassPlace } from '../screens/ClassLesson';
import { currentTarget, getProfile, sceneKey } from '../store';
import { nextFor, noteDone, type Finished, type Learner, type NextUp } from './index';

/** Under this share right, «again» stays the screen's main button and the next step waits beside it. */
export const PASS_ON = 0.6;
export const passOn = (right: number, total: number) => total > 0 && right / total >= PASS_ON;

function learner(focus: FocusIndex | null): Learner {
  const p = getProfile();
  const target = currentTarget();
  const units = Object.keys(p.focus?.units ?? {});
  const last = [...p.history].reverse().find((h) => (h.target ?? 'en') === target);
  return {
    target,
    band: p.level.band,
    scenesDone: (packId, ep) => ep.scenes.filter((s) => p.scenes[sceneKey(packId, ep.id, s.id, target)]?.completedAt).length,
    rolePlayed: (packId, episodeId) => !!rolePlayRecord(packId, episodeId),
    tried: (pack, unit) => (unit ? units.includes(`${pack}/${unit}`) : units.some((u) => u.startsWith(`${pack}/`))),
    due: dueMistakesFor(target).length,
    last: last && { packId: last.packId, episodeId: last.episodeId },
    lessons: focus?.lessons,
    rounds: focus?.packs.filter((x) => x.kind === 'grammar').map((x) => x.id),
  };
}

export interface Next extends NextUp {
  focus: FocusIndex | null;
}

/**
 * What to go on with after `at`, or null: while it loads, where there is nothing to say, when `at` is null, and in class. Finishing
 * is noted once per `at.id`, so the same exercise is not offered straight back.
 */
export function useNext(at: Finished | null, inClass = false): Next | null {
  const [next, setNext] = useState<Next | null>(null);
  const on = !!at && !inClass;
  const sign = at ? `${at.kind}|${at.id ?? ''}` : '';
  useEffect(() => {
    setNext(null);
    if (!at || !on || loadClassPlace() || quickUnderWay()) return;
    if (at.id) noteDone(at.id, currentTarget());
    let off = false;
    void Promise.all([loadIndex(), loadFocusIndex().catch(() => null)])
      .then(([index, focus]: [ContentIndex, FocusIndex | null]) => {
        const up = off ? null : nextFor(at, index, learner(focus));
        if (up) setNext({ ...up, focus });
      })
      .catch(() => undefined); // offline before the lists were ever loaded: the screen keeps its own buttons
    return () => {
      off = true;
    };
  }, [sign, on]);
  return next;
}

function label(n: Next): string {
  const { step, focus } = n;
  const ui = getProfile().settings.uiLang;
  switch (step.kind) {
    case 'redo':
      return `🔁 ${t('games.mistakes')}`;
    case 'roleplay':
      return `🎭 ${t('next.roleplay', { name: cl(`episode.${step.episodeId}.title`, step.packId) })}`;
    case 'episode':
      return `▶ ${cl(`episode.${step.episodeId}.title`, step.packId)}`;
    case 'lesson': {
      const m = focus?.lessons?.find((x) => x.id === step.unit);
      return m ? `${m.icon} ${t('next.lesson', { name: txIn(m.title, ui) })}` : `📚 ${t('lesson.title')}`;
    }
    case 'grammar': {
      const m = focus?.packs.find((x) => x.id === step.unit);
      return m ? `${m.icon} ${t('next.round', { name: txIn(m.title, ui) })}` : `🎯 ${t('focus.title')}`;
    }
    case 'talk':
      return `🗣️ ${t('next.talk')}`;
  }
}

function why(n: Next): string {
  const chapter = n.packId && n.chapterId ? cl(`chapter.${n.chapterId}.title`, n.packId) : '';
  if (n.step.kind === 'redo') return t('next.why.redo', { n: n.step.left ?? 0 });
  if (n.step.kind === 'episode') return t(n.leaving ? 'next.why.chapter' : 'next.why.episode', { name: chapter });
  return t(`next.why.${n.step.kind}`);
}

/** The card. `quiet`: another button of the screen is the main one (a round that did not go well). */
export function NextCard({ next, quiet = false }: { next: Next | null; quiet?: boolean }) {
  if (!next) return null;
  return (
    <section class="card next-card no-print" data-testid="next-card" data-kind={next.step.kind} data-id={next.step.id} data-complete={next.complete ? '1' : undefined}>
      {next.complete && <p role="status" data-testid="next-complete"><strong>🏁 {t('next.complete', { name: cl(`chapter.${next.complete.chapterId}.title`, next.complete.packId) })}</strong></p>}
      <h2 class="card-kicker">{t('next.title')}</h2>
      <p class="muted small">{why(next)}</p>
      <a class={`btn wide${quiet ? '' : ' primary'}`} href={next.step.href} data-testid="next-go">{label(next)}</a>
    </section>
  );
}

/** Home, on every end screen. */
export const HomeLink = () => <a class="btn ghost" href={href.home()} data-testid="end-home">{t('common.home')}</a>;
