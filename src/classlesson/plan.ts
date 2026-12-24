// Class lessons (Sam, 22 Dec 2026: «run a full class just using the content built into this system»). A ready-to-teach two-hour
// class for each part of a chapter, in each learnt language (English, Malay, Japanese): two episodes of a setting, with their
// openers, a Focus lesson on the same kind of situation, a warm-up and a trouble-spot round in class view, a talk card and a short
// exam-style exit check (sentence questions from each language's exam practice). The steps are screens the app already has; this module only
// plans them. Pure: no DOM, no state (the screen is src/screens/ClassLesson.tsx).
import type { PackMeta, TargetLang } from '../content/types';

export type ClassStageId = 'warmup' | 'episodeA' | 'lesson' | 'episodeB' | 'trouble' | 'talk' | 'check';
export const CLASS_STAGES: ClassStageId[] = ['warmup', 'episodeA', 'lesson', 'episodeB', 'trouble', 'talk', 'check'];

/** Planned minutes per stage: 120 in all (a Saturday block). */
export const CLASS_STAGE_MINUTES: Record<ClassStageId, number> = { warmup: 10, episodeA: 25, lesson: 30, episodeB: 20, trouble: 10, talk: 15, check: 10 };

/** A screen to open for a step. `kind` says what it is, for its label. */
export type ClassStep =
  | { kind: 'episode'; packId: string; episodeId: string }
  | { kind: 'roleplay'; packId: string; episodeId: string }
  | { kind: 'lesson'; id: string }
  | { kind: 'grammar'; pack: string }
  | { kind: 'talk'; pack: string; id: string }
  | { kind: 'exam'; part: 5 };

export interface ClassStage {
  id: ClassStageId;
  minutes: number;
  steps: ClassStep[];
}

export interface ClassLesson {
  /** `<pack>/<chapter>/<part>`, as in the route #/class/<pack>/<chapter>/<part>. */
  id: string;
  packId: string;
  chapterId: string;
  /** 1-based part of the chapter, and how many parts the chapter has. */
  part: number;
  parts: number;
  episodes: string[];
  stages: ClassStage[];
  minutes: number;
}

/** Packs with no class lessons: the tutorial teaches the app, not English. */
export const NO_LESSONS = new Set(['tutorial']);
/** Settings whose episodes have role-plays (content/roleplays); their class lessons offer them. A test keeps this in step. */
export const ROLEPLAY_PACKS = new Set(['daily-life', 'home-condo', 'health', 'office', 'social']);
/** Episodes per lesson; a chapter's odd last episode joins the lesson before it (stage B then has two). */
export const EPISODES_PER_LESSON = 2;

/** The Focus lessons and talk cards that fit each chapter's situations, used in turn by the chapter's parts. */
export const CHAPTER_FIT: Record<string, { lessons: string[]; talk: string[] }> = {
  'getting-around': { lessons: ['prepositions-lesson', 'daily-services'], talk: ['describe-process', 'report-problem'] },
  'eating-out': { lessons: ['daily-services'], talk: ['handle-complaint'] },
  shopping: { lessons: ['daily-services', 'softening-lesson'], talk: ['handle-complaint', 'small-talk'] },
  errands: { lessons: ['daily-services'], talk: ['report-problem'] },
  travel: { lessons: ['prepositions-lesson'], talk: ['explain-delay'] },
  'seeing-a-doctor': { lessons: ['daily-health'], talk: ['report-problem'] },
  'staying-well': { lessons: ['daily-health'], talk: ['describe-process'] },
  'living-in-a-condo': { lessons: ['daily-home', 'softening-lesson', 'daily-social'], talk: ['report-problem', 'small-talk', 'handle-complaint'] },
  'working-with-colleagues': { lessons: ['tenses-lesson', 'softening-lesson', 'biz-calls', 'biz-team-presentation'], talk: ['project-update', 'explain-delay', 'negotiate-deadline', 'appraisal-weakness'] },
  meetings: { lessons: ['biz-meetings', 'biz-numbers'], talk: ['disagree-meeting', 'summarise-meeting', 'opinion-proposal'] },
  'small-talk': { lessons: ['daily-social'], talk: ['small-talk', 'intro-company'] },
};
/** Any chapter not listed (the social chapters, new ones) takes these. */
export const DEFAULT_FIT = { lessons: ['daily-social', 'softening-lesson'], talk: ['small-talk', 'describe-process'] };

/** Warm-up rounds (core grammar packs) and trouble-spot rounds, taken in turn across all lessons. */
export const WARMUP_PACKS = ['tenses', 'prepositions', 'softening'];
export const TROUBLE_PACKS = [
  'articles', 'countables', 'in-on-at', 'present-perfect', 'sounds',
  // Ideas the Malay and Japanese questions tested first (Sam, 24 Dec 2026: carry each idea into every language it fits).
  'joining', 'passive', 'giving', 'negation', 'must-might', 'describing', 'amounts', 'word-building', 'idioms', 'people',
];

type Fit = { lessons: string[]; talk: string[] };
/** What a learnt language's class lessons draw on. The exit check is the same for all: Part 5 of its exam practice. */
export interface ClassFit {
  chapters: Record<string, Fit>;
  other: Fit;
  warmup: string[];
  trouble: string[];
  /** The Focus pack of the talk cards. */
  talkPack: string;
}

/** The Malay and Japanese lessons are the English ones ported as "<lang>-<id>"; their core packs differ by language. */
const ported = (lang: 'ms' | 'ja', ids: string[]) => ids.map((id) => `${lang}-${CORE_LESSON[lang][id] ?? id}`);
const CORE_LESSON: Record<'ms' | 'ja', Record<string, string>> = {
  ms: { 'tenses-lesson': 'aspect-lesson', 'prepositions-lesson': 'prepositions-lesson', 'softening-lesson': 'polite-lesson' },
  ja: { 'tenses-lesson': 'aspect-lesson', 'prepositions-lesson': 'particles-lesson', 'softening-lesson': 'polite-lesson' },
};
/** The talk cards are each language's own, so they are matched to the chapters by hand. */
const TALK: Record<'ms' | 'ja', Record<string, string[]>> = {
  ms: {
    'getting-around': ['directions', 'delivery-problem'],
    'eating-out': ['food-stall', 'team-lunch'],
    shopping: ['complaint-handled', 'food-stall'],
    errands: ['delivery-problem', 'complaint-handled'],
    travel: ['hometown', 'directions'],
    'seeing-a-doctor': ['delivery-problem', 'weekend'],
    'staying-well': ['weekend', 'team-lunch'],
    'living-in-a-condo': ['complaint-handled', 'delivery-problem', 'hometown'],
    'working-with-colleagues': ['project-update', 'delay-supplier', 'team-lunch', 'change-at-work'],
    meetings: ['project-update', 'delay-supplier', 'change-at-work'],
    'small-talk': ['weekend', 'intro-company'],
    '': ['festival', 'weekend', 'hometown'],
  },
  ja: {
    'getting-around': ['kl-tour', 'japan-trip'],
    'eating-out': ['food', 'holidays'],
    shopping: ['delivery-problem', 'food'],
    errands: ['delivery-problem', 'mistake'],
    travel: ['japan-trip', 'kl-tour'],
    'seeing-a-doctor': ['delivery-problem', 'weekend'],
    'staying-well': ['weekend', 'suggestion'],
    'living-in-a-condo': ['delivery-problem', 'suggestion', 'weekend'],
    'working-with-colleagues': ['project-update', 'delay', 'mistake', 'career'],
    meetings: ['suggestion', 'project-update', 'delay'],
    'small-talk': ['jikoshoukai', 'holidays'],
    '': ['holidays', 'weekend', 'food'],
  },
};
const portedFit = (lang: 'ms' | 'ja', warmup: string[], trouble: string[]): ClassFit => {
  const talk = (ch: string) => TALK[lang][ch].map((id) => `${lang}-talk-${id}`);
  return {
    chapters: Object.fromEntries(Object.entries(CHAPTER_FIT).map(([ch, f]) => [ch, { lessons: ported(lang, f.lessons), talk: talk(ch) }])),
    other: { lessons: ported(lang, DEFAULT_FIT.lessons), talk: talk('') },
    warmup,
    trouble,
    talkPack: `${lang}-talk`,
  };
};
const MS_CORE = ['ms-aspect', 'ms-prepositions', 'ms-polite'];
const JA_CORE = ['ja-aspect', 'ja-particles', 'ja-polite'];
const MS_TROUBLE = ['ms-affixes', 'ms-passive', 'ms-linkers', 'ms-sounds', 'ms-change', 'ms-giving', 'ms-negation', 'ms-amounts', 'ms-describing'];
const JA_TROUBLE = [
  'ja-forms', 'ja-pairs', 'ja-counters', 'ja-giving', 'ja-sounds',
  'ja-joining', 'ja-passive', 'ja-negation', 'ja-must-might', 'ja-describing', 'ja-telling', 'ja-amounts', 'ja-names', 'ja-word-building', 'ja-idioms',
];
/** The trouble-spot round falls back on a core pack (never the lesson's warm-up) where a language has no trouble-spot packs. */
export const CLASS_FIT: Record<TargetLang, ClassFit> = {
  en: { chapters: CHAPTER_FIT, other: DEFAULT_FIT, warmup: WARMUP_PACKS, trouble: TROUBLE_PACKS, talkPack: 'talk' },
  ms: portedFit('ms', MS_CORE, MS_TROUBLE),
  ja: portedFit('ja', JA_CORE, JA_TROUBLE),
};

const pickIn = <T,>(xs: T[], i: number): T => xs[i % xs.length];

/** Split a chapter's episodes into lessons of two; a lone last episode joins the lesson before it. */
export function chunkEpisodes(ids: string[]): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < ids.length; i += EPISODES_PER_LESSON) out.push(ids.slice(i, i + EPISODES_PER_LESSON));
  if (out.length > 1 && out[out.length - 1].length === 1) out[out.length - 2].push(...out.pop()!);
  return out;
}

/** Every class lesson of a learnt language, pack by pack in the packs' order, chapter by chapter. */
export function classLessons(packs: PackMeta[], target: TargetLang = 'en'): ClassLesson[] {
  const plan = CLASS_FIT[target];
  const out: ClassLesson[] = [];
  let n = 0;
  for (const pack of [...packs].sort((a, b) => a.order - b.order)) {
    if (NO_LESSONS.has(pack.id)) continue;
    for (const ch of pack.chapters) {
      const groups = chunkEpisodes(ch.episodes.map((e) => e.id));
      const fit = plan.chapters[ch.id] ?? plan.other;
      groups.forEach((eps, i) => {
        // Each episode, then its role-play: the same kind of situation again, spoken (src/roleplay).
        const ep = (id: string): ClassStep[] => [
          { kind: 'episode', packId: pack.id, episodeId: id },
          ...(ROLEPLAY_PACKS.has(pack.id) ? [{ kind: 'roleplay' as const, packId: pack.id, episodeId: id }] : []),
        ];
        const steps: Record<ClassStageId, ClassStep[]> = {
          warmup: [{ kind: 'grammar', pack: pickIn(plan.warmup, n) }],
          episodeA: ep(eps[0]),
          lesson: [{ kind: 'lesson', id: pickIn(fit.lessons, i) }],
          episodeB: eps.slice(1).flatMap(ep),
          trouble: [{ kind: 'grammar', pack: plan.trouble.length ? pickIn(plan.trouble, n) : pickIn(plan.warmup, n + 1) }],
          talk: [{ kind: 'talk', pack: plan.talkPack, id: pickIn(fit.talk, i) }],
          check: [{ kind: 'exam', part: 5 }],
        };
        const stages = CLASS_STAGES.filter((s) => steps[s].length).map((s) => ({ id: s, minutes: CLASS_STAGE_MINUTES[s], steps: steps[s] }));
        out.push({ id: `${pack.id}/${ch.id}/${i + 1}`, packId: pack.id, chapterId: ch.id, part: i + 1, parts: groups.length, episodes: eps, stages, minutes: stages.reduce((a, s) => a + s.minutes, 0) });
        n++;
      });
    }
  }
  return out;
}

/** The route (hash) a step opens. Grammar rounds are mixed bands; the exam check is Part 5 in practice mode. */
export function stepHref(step: ClassStep): string {
  switch (step.kind) {
    case 'episode':
      return `#/play/${encodeURIComponent(step.packId)}/${encodeURIComponent(step.episodeId)}`;
    case 'roleplay':
      return `#/roleplay/${encodeURIComponent(step.packId)}/${encodeURIComponent(step.episodeId)}`;
    case 'lesson':
      return `#/focus/lesson/${encodeURIComponent(step.id)}`;
    case 'grammar':
      return `#/focus/${encodeURIComponent(step.pack)}?mode=mix`;
    case 'talk':
      return `#/focus/${encodeURIComponent(step.pack)}/${encodeURIComponent(step.id)}`;
    case 'exam':
      return `#/exam/${step.part}?mode=practice`;
  }
}

/** Where the teacher is in a class lesson (kept by the screen for the tab's session, never in the profile). */
export interface ClassPlace {
  id: string;
  stage: number;
  done: number[];
  since: number;
}

export const placeFor = (id: string, now: number): ClassPlace => ({ id, stage: 0, done: [], since: now });

export function goStage(p: ClassPlace, i: number, total: number, now: number): ClassPlace {
  const stage = Math.max(0, Math.min(total - 1, i));
  if (stage === p.stage) return p;
  const done = p.done.includes(p.stage) ? p.done : [...p.done, p.stage].sort((a, b) => a - b);
  return { ...p, stage, done, since: now };
}

export function parsePlace(raw: string | null): ClassPlace | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Partial<ClassPlace>;
    if (typeof p.id !== 'string' || typeof p.stage !== 'number' || !Array.isArray(p.done) || typeof p.since !== 'number') return null;
    if (!p.done.every((x) => typeof x === 'number')) return null;
    return { id: p.id, stage: p.stage, done: p.done, since: p.since };
  } catch {
    return null;
  }
}
