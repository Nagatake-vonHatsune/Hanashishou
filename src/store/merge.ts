// Two copies of one learner made into one (Sam, 30 Dec 2026: a student takes their progress home in a file, works on it, and brings it back).
// The same way as Kata-Kata's mergeStates (src/core/savefile.ts there): what either side has is kept, and where both have the same thing the
// one used last, or the better result, stays. Counts take the larger of the two, never the sum, so the same file twice changes nothing.
// Settings are the caller's (src/store/students.ts): how a device looks and sounds never travels.
import type { TargetLang } from '../content/types';
import type { ExamProgress, FocusProgress, LevelCheckRecord, Mistake, ProfileData, SaveSlot, SceneProgress, VocabEntry } from './index';

const LANGS: TargetLang[] = ['en', 'ja', 'ms'];
const HISTORY = 100;
const CHECKS = 50;
const MISTAKES = 40; // MAX_MISTAKES
const RUNS = 30; // MAX_EXAM_RUNS
const MARKS = 10;

/** Every key of both; `both` decides where the two have it. */
function join<T>(a: Record<string, T> | undefined, b: Record<string, T> | undefined, both: (mine: T, theirs: T) => T): Record<string, T> {
  const out: Record<string, T> = { ...a };
  for (const [k, v] of Object.entries(b ?? {})) out[k] = out[k] === undefined ? v : both(out[k], v);
  return out;
}
const max = (a = 0, b = 0): number => Math.max(a, b);
const byAt = (a: { at: number }, b: { at: number }): number => a.at - b.at;

/** When the learner last did something in a language, so the level worked at last is the one kept. */
function lastIn(p: ProfileData, lang: TargetLang): number {
  const of = (t?: string): boolean => (t ?? 'en') === lang;
  const scene = (k: string): boolean => (/^(ja|ms):/.exec(k)?.[1] ?? 'en') === lang;
  return Math.max(
    0,
    ...p.history.filter((h) => of(h.target)).map((h) => h.at),
    ...p.levelChecks.filter((c) => of(c.target)).map((c) => c.at),
    ...Object.values(p.vocab).filter((v) => of(v.target)).map((v) => max(v.addedAt, v.lastReviewed)),
    ...Object.entries(p.scenes).filter(([k]) => scene(k)).map(([, s]) => s.lastPlayedAt),
  );
}
function levels(a: ProfileData, b: ProfileData): ProfileData['levels'] {
  const out = { ...a.levels };
  for (const l of LANGS) {
    const theirs = b.levels[l];
    if (theirs && (!out[l] || lastIn(b, l) > lastIn(a, l))) out[l] = theirs;
  }
  return out;
}

const scene = (a: SceneProgress, b: SceneProgress): SceneProgress => {
  const done = max(a.completedAt, b.completedAt);
  return { plays: max(a.plays, b.plays), lastPlayedAt: max(a.lastPlayedAt, b.lastPlayedAt), ...(done ? { completedAt: done } : {}) };
};

const word = (a: VocabEntry, b: VocabEntry): VocabEntry => {
  const x = max(a.lastReviewed);
  const y = max(b.lastReviewed);
  const theirs = y > x || (x === y && b.srs.reps > a.srs.reps);
  return { ...(theirs ? b : a), addedAt: Math.min(a.addedAt, b.addedAt) };
};

/** A conversation left half way: this device's stays; the file's only where there is none here and it was not finished here since. */
function save(a: ProfileData, b: ProfileData): SaveSlot | null {
  if (a.save || !b.save) return a.save ?? null;
  const s = b.save;
  const over = a.history.some((h) => h.episodeId === s.episodeId && h.packId === s.packId && (h.target ?? 'en') === (s.target ?? 'en') && h.at >= s.session.startedAt);
  return over ? null : s;
}

/** One entry a concept (or an id, for records from before concepts): the one that moved last, with every question missed on either side. */
function mistakes(a: Mistake[], b: Mistake[]): Mistake[] {
  const out: Mistake[] = [];
  for (const m of [...a, ...b]) {
    const i = out.findIndex((x) => x.id === m.id || (!!m.concept && x.concept === m.concept && x.target === m.target));
    if (i < 0) {
      out.push(m);
      continue;
    }
    const x = out[i];
    const theirs = m.at > x.at || (m.at === x.at && max(m.step) > max(x.step));
    const missed = [...new Set([...(x.missed ?? []), ...(m.missed ?? [])])];
    out[i] = { ...(theirs ? m : x), ...(missed.length ? { missed } : {}) };
  }
  return out.length > MISTAKES ? [...out].sort(byAt).slice(-MISTAKES) : out;
}

/** An email draft written on both sides: where one holds the other, the longer; otherwise both, one under the other. */
const draft = (a: string, b: string): string => (a.includes(b) ? a : b.includes(a) ? b : `${a}\n\n---\n\n${b}`);
const AIDS = ['full', 'some', 'none'];
function focus(a: FocusProgress, b: FocusProgress): FocusProgress {
  const out: FocusProgress = {
    ...a,
    units: join(a.units, b.units, (x, y) => ({ tries: max(x.tries, y.tries), right: max(x.right, y.right), last: max(x.last, y.last), lastRight: y.last > x.last ? y.lastRight : x.lastRight })),
    drafts: join(a.drafts, b.drafts, draft),
  };
  if (a.lessons || b.lessons)
    out.lessons = join(a.lessons, b.lessons, (x, y) => {
      const [old, now] = y.at > x.at ? [x, y] : [y, x];
      return { ...now, scores: { ...old.scores, ...now.scores }, recorded: [...new Set([...now.recorded, ...old.recorded])] };
    });
  if (a.primer || b.primer) out.primer = join(a.primer, b.primer, (x, y) => ({ ...(y.best > x.best ? y : x), at: max(x.at, y.at) }));
  if (a.roleplays || b.roleplays)
    out.roleplays = join(a.roleplays, b.roleplays, (x, y) => ({ aid: AIDS.indexOf(y.aid) > AIDS.indexOf(x.aid) ? y.aid : x.aid, times: max(x.times, y.times), at: max(x.at, y.at) }));
  if (a.freetalk || b.freetalk) out.freetalk = join(a.freetalk, b.freetalk, (x, y) => ({ times: max(x.times, y.times), at: max(x.at, y.at) }));
  return out;
}

type Mock = NonNullable<NonNullable<ExamProgress['mocks']>[TargetLang]>;
/** A full mock under way here is never taken away; otherwise the one started last, or the one further on. */
function mock(a: Mock, b: Mock): Mock {
  if (a.startedAt === b.startedAt) return !a.finishedAt && (b.finishedAt || Object.keys(b.answers).length > Object.keys(a.answers).length) ? b : a;
  if (!a.finishedAt) return a;
  return b.startedAt > a.startedAt ? b : a;
}
function exam(a: ExamProgress, b: ExamProgress): ExamProgress {
  const runs = [...a.runs];
  for (const r of b.runs) if (!runs.some((x) => x.at === r.at && x.kind === r.kind)) runs.push(r);
  runs.sort((x, y) => y.at - x.at);
  const last = a.lastMixed ?? b.lastMixed;
  return {
    ...a,
    runs: runs.slice(0, RUNS),
    seen: join(a.seen, b.seen, max),
    ...(last ? { lastMixed: last } : {}),
    ...(a.mocks || b.mocks ? { mocks: join(a.mocks as Record<string, Mock>, b.mocks as Record<string, Mock>, mock) as ExamProgress['mocks'] } : {}),
  };
}

function checks(a: LevelCheckRecord[], b: LevelCheckRecord[]): LevelCheckRecord[] {
  const m = new Map(a.map((c) => [c.id, c]));
  for (const c of b) {
    const mine = m.get(c.id);
    if (!mine) {
      m.set(c.id, c);
      continue;
    }
    const marks = [...(mine.marks ?? [])];
    for (const k of c.marks ?? []) if (!marks.some((x) => x.at === k.at && x.skill === k.skill && x.task === k.task)) marks.push(k);
    if (marks.length) m.set(c.id, { ...mine, marks: marks.sort(byAt).slice(-MARKS) });
  }
  return [...m.values()].sort(byAt).slice(-CHECKS);
}

/** `mine` with everything `theirs` has more of. The settings are those of `mine`. Neither is changed. */
export function mergeProfiles(mine: ProfileData, theirs: ProfileData): ProfileData {
  const ids = new Set(mine.history.map((h) => h.id));
  const run = mine.checkRun ?? theirs.checkRun ?? null;
  return {
    ...mine,
    levels: levels(mine, theirs),
    scenes: join(mine.scenes, theirs.scenes, scene),
    save: save(mine, theirs),
    history: [...mine.history, ...theirs.history.filter((h) => !ids.has(h.id))].sort(byAt).slice(-HISTORY),
    vocab: join(mine.vocab, theirs.vocab, word),
    vocabStats: join(mine.vocabStats, theirs.vocabStats, (x, y) => (y.total > x.total ? y : x)),
    levelChecks: checks(mine.levelChecks, theirs.levelChecks),
    // A Level Check half done in the file is over if one was finished here since.
    checkRun: run && !mine.checkRun && mine.levelChecks.some((c) => c.target === run.target && c.at >= run.at) ? null : run,
    memory: Object.fromEntries(LANGS.filter((l) => mine.memory[l] || theirs.memory[l]).map((l) => [l, { ...theirs.memory[l], ...mine.memory[l] }])),
    phrases: { ...theirs.phrases, ...mine.phrases },
    mistakes: mistakes(mine.mistakes, theirs.mistakes),
    focus: focus(mine.focus, theirs.focus),
    exam: exam(mine.exam, theirs.exam),
  };
}
