// What to do next (Sam, 29 Dec 2026: «say the user me or student finishes chapter the end screen will prompt them to continue with another
// related exercise»). Every end screen asks `nextFor` for one step to go on with: what went wrong first, then the rest of the chapter the
// learner is in (role-play, lesson, round, talk card, the next episode), then the next chapter, then an episode for their level.
// A chapter's steps are the ones its class lessons use (src/classlesson/plan.ts), so home practice and class go the same way.
//
// Never round in a circle: what was finished since the app was opened is not offered again (`noteDone`, memory only: nothing is saved),
// and the next step is of another kind than the one just done where there is one. Pure apart from that memory: no DOM, no content loading
// (the screens' side is src/next/NextCard.tsx).
import { recommend } from '../browse/recommend';
import { classLessons, stepHref, type ClassStep } from '../classlesson/plan';
import type { Band, ContentIndex, EpisodeMeta, PackMeta, TargetLang } from '../content/types';
import { TUTORIAL_PACK } from '../random/pick';

export type NextKind = 'redo' | 'roleplay' | 'lesson' | 'grammar' | 'talk' | 'episode';

export interface NextStep {
  kind: NextKind;
  /** The step's name in the «done» memory: «episode:daily-life/mamak_order», «lesson:daily-services», «grammar:articles». */
  id: string;
  href: string;
  /** The episode of an episode or a role-play. */
  packId?: string;
  episodeId?: string;
  /** The Focus lesson or pack. */
  unit?: string;
  /** What waits in Redo my mistakes. */
  left?: number;
}

/** What was just finished: its kind (one of the above, or «exam», «game», «kana», «arena»), its id, and its episode where it has one. */
export interface Finished {
  kind: string;
  id?: string;
  packId?: string;
  episodeId?: string;
  /** A finished lesson's own pack of questions, or a finished round's own pack. */
  pack?: string;
}

export interface NextUp {
  step: NextStep;
  /** The chapter the step belongs to, or the one it leads into. */
  packId?: string;
  chapterId?: string;
  /** The chapter just worked on, when every episode of it is done and this step came from finishing one of them. */
  complete?: { packId: string; chapterId: string };
  /** The step leads into another chapter. */
  leaving: boolean;
}

/** What the engine needs to know about the learner: all read from the profile by the screens' side. */
export interface Learner {
  target: TargetLang;
  band: Band;
  /** Scenes of an episode that are done. */
  scenesDone: (packId: string, ep: EpisodeMeta) => number;
  rolePlayed: (packId: string, episodeId: string) => boolean;
  /** Was any item of this lesson or pack (or this talk card) ever answered? */
  tried: (packOrLesson: string, unit?: string) => boolean;
  /** Mistakes that are due. */
  due: number;
  /** The last episode played in this language, for a screen that belongs to no chapter. */
  last?: { packId: string; episodeId: string };
  /** Focus lessons and the pack each goes with, where it has a pack of questions (absent: not loaded). */
  lessons?: { id: string; pack?: string }[];
  /** Grammar packs that can be played as a round. */
  rounds?: string[];
}

// ---------- the memory ----------

const runs = new Map<string, number>();
let place: { target: TargetLang; packId: string; chapterId: string } | null = null;
const key = (id: string, target: TargetLang) => `${target}|${id}`;
export const noteDone = (id: string, target: TargetLang) => void runs.set(key(id, target), (runs.get(key(id, target)) ?? 0) + 1);
export const timesDone = (id: string, target: TargetLang) => runs.get(key(id, target)) ?? 0;
/** Forget what was done: another learner on this device (and tests). */
export const forgetDone = () => {
  runs.clear();
  place = null;
};

// ---------- a chapter's steps ----------

const chapterOf = (packs: PackMeta[], packId?: string, episodeId?: string) => {
  const pack = packs.find((p) => p.id === packId);
  const chapter = pack?.chapters.find((c) => c.episodes.some((e) => e.id === episodeId));
  return pack && chapter ? { pack, chapter } : undefined;
};
const episodeDone = (l: Learner, packId: string, ep: EpisodeMeta) => ep.scenes.length > 0 && l.scenesDone(packId, ep) >= ep.scenes.length;

function toStep(s: ClassStep): NextStep | null {
  const href = stepHref(s);
  switch (s.kind) {
    case 'episode':
    case 'roleplay':
      return { kind: s.kind, id: `${s.kind}:${s.packId}/${s.episodeId}`, href, packId: s.packId, episodeId: s.episodeId };
    case 'lesson':
      return { kind: 'lesson', id: `lesson:${s.id}`, href, unit: s.id };
    case 'grammar':
      return { kind: 'grammar', id: `grammar:${s.pack}`, href, unit: s.pack };
    case 'talk':
      return { kind: 'talk', id: `talk:${s.pack}/${s.id}`, href, unit: `${s.pack}/${s.id}` };
    default:
      return null; // the exit check belongs to a class
  }
}

/** Is a step still to do: not done before, and not done since the app was opened? */
function isOpen(s: NextStep, packs: PackMeta[], l: Learner): boolean {
  if (timesDone(s.id, l.target)) return false;
  switch (s.kind) {
    case 'episode': {
      const ep = chapterOf(packs, s.packId, s.episodeId)?.chapter.episodes.find((e) => e.id === s.episodeId);
      return !!ep && !episodeDone(l, s.packId!, ep);
    }
    case 'roleplay':
      return !l.rolePlayed(s.packId!, s.episodeId!);
    case 'talk': {
      const [pack, card] = s.unit!.split('/');
      return !l.tried(pack, card);
    }
    case 'lesson':
    case 'grammar':
      return !l.tried(s.unit!);
    default:
      return true;
  }
}

/** Everything a chapter has, in the order its class lessons take it, from the part with `episodeId` on; `open` is what is still to do. */
export function chapterSteps(packs: PackMeta[], packId: string, chapterId: string, l: Learner, episodeId?: string): Array<NextStep & { open: boolean }> {
  const parts = classLessons(packs, l.target).filter((x) => x.packId === packId && x.chapterId === chapterId);
  const from = Math.max(0, parts.findIndex((p) => !!episodeId && p.episodes.includes(episodeId)));
  const seen = new Set<string>();
  return [...parts.slice(from), ...parts.slice(0, from)]
    .flatMap((p) => p.stages.filter((s) => s.id !== 'warmup' && s.id !== 'check').flatMap((s) => s.steps))
    .map(toStep)
    .filter((s): s is NextStep => !!s && !seen.has(s.id) && !!seen.add(s.id))
    .map((s) => ({ ...s, open: isOpen(s, packs, l) }));
}

/** The chapter of this visit, where the last episode or role-play was. */
function placeNow(packs: PackMeta[], target: TargetLang) {
  const pack = place?.target === target ? packs.find((p) => p.id === place!.packId) : undefined;
  const chapter = pack?.chapters.find((c) => c.id === place!.chapterId);
  return pack && chapter ? { pack, chapter } : undefined;
}

// ---------- the step to go on with ----------

export function nextFor(at: Finished, index: Pick<ContentIndex, 'packs'>, l: Learner): NextUp | null {
  const packs = [...index.packs].filter((p) => p.id !== TUTORIAL_PACK).sort((a, b) => a.order - b.order);
  // Where the learner is: the episode just played, else the chapter of this visit, else the last episode ever played.
  const own = chapterOf(packs, at.packId, at.episodeId);
  if (own) place = { target: l.target, packId: own.pack.id, chapterId: own.chapter.id };
  const here =
    own ??
    placeNow(packs, l.target) ??
    chapterOf(packs, l.last?.packId, l.last?.episodeId);
  const complete = own && own.chapter.episodes.every((e) => episodeDone(l, own.pack.id, e)) ? { packId: own.pack.id, chapterId: own.chapter.id } : undefined;
  const steps = here ? chapterSteps(packs, here.pack.id, here.chapter.id, l, at.episodeId ?? l.last?.episodeId) : [];
  const inChapter = (step: NextStep): NextUp => ({ step, packId: here?.pack.id, chapterId: here?.chapter.id, complete, leaving: false });

  // Straight after an episode, its own role-play: the same situation, spoken.
  if (at.kind === 'episode') {
    const spoken = steps.find((s) => s.open && s.kind === 'roleplay' && s.episodeId === at.episodeId);
    if (spoken) return inChapter(spoken);
  }
  // What went wrong, once a visit.
  if (l.due > 0 && at.kind !== 'redo' && !timesDone('redo', l.target)) return inChapter({ kind: 'redo', id: 'redo', href: '#/games/mistakes', left: l.due });
  // A lesson and the round on the same point belong together.
  const lesson = l.lessons?.find((x) => x.pack && x.pack === at.pack);
  if (lesson) {
    const pair = at.kind === 'lesson' ? (l.rounds?.includes(lesson.pack!) ? toStep({ kind: 'grammar', pack: lesson.pack! }) : null) : at.kind === 'grammar' ? toStep({ kind: 'lesson', id: lesson.id }) : null;
    if (pair && isOpen(pair, packs, l)) return inChapter(pair);
  }
  const open = steps.filter((s) => s.open);
  const step = open.find((s) => s.kind !== at.kind) ?? open[0];
  if (step) return inChapter(step);

  // Nothing left here: the next chapter of the same setting with an episode to play, then an episode for the learner's level.
  const episode = (pack: PackMeta, ep: EpisodeMeta): NextStep => toStep({ kind: 'episode', packId: pack.id, episodeId: ep.id })!;
  if (here) {
    const chapters = here.pack.chapters;
    const i = chapters.indexOf(here.chapter);
    for (const ch of [...chapters.slice(i + 1), ...chapters.slice(0, i)]) {
      const ep = ch.episodes.find((e) => isOpen(episode(here.pack, e), packs, l));
      if (ep) return { step: episode(here.pack, ep), packId: here.pack.id, chapterId: ch.id, complete, leaving: true };
    }
  }
  const picks = recommend({ ...(index as ContentIndex), packs }, l.band, (p, e) => l.scenesDone(p.id, e), { lastPackId: here?.pack.id, count: 5 });
  const pick = picks.find((x) => !timesDone(`episode:${x.pack.id}/${x.ep.id}`, l.target) && !(x.pack.id === at.packId && x.ep.id === at.episodeId)) ?? picks[0];
  if (!pick) return null;
  return { step: episode(pick.pack, pick.ep), packId: pick.pack.id, chapterId: chapterOf(packs, pick.pack.id, pick.ep.id)?.chapter.id, complete, leaving: true };
}
