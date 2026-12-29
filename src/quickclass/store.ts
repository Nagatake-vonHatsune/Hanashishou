// The quick class in hand and what the last ones used. The class in hand, and where the teacher is in it, live in the tab's session
// storage, like a class lesson's place. The last picks and settings live in local storage, one entry for each learnt language: IDs of
// words, replies and packs only, so the next class is another one. None of it is in the profile or in a backup file.
import { currentTarget } from '../store';
import { HISTORY_KEEP, parsePlan, QUICK_FOCUS, QUICK_PACES, QUICK_TOPICS, type QuickHistory, type QuickOptions, type QuickPlan } from './plan';

const NOW = 'hanashishou.quickClass';
const LAST = 'hanashishou.quickClass.last';

export interface QuickNow {
  plan: QuickPlan;
  /** Index of the part in hand; -1 while the teacher looks the plan over. */
  part: number;
  done: number[];
  /** When the part in hand was opened, and when the class was started (ms since epoch). */
  since: number;
  started: number;
  /** Cards the teacher marked: «2:0:3» (part, step, card) → well done or once more. */
  marks: Record<string, boolean>;
  /** The phone view was on before this class: it comes back when the class is closed. */
  wasPersonal?: true;
}

export const freshQuick = (plan: QuickPlan): QuickNow => ({ plan, part: -1, done: [], since: 0, started: 0, marks: {} });

/** A stored class; anything malformed is null. */
export function parseQuick(raw: string | null): QuickNow | null {
  if (!raw) return null;
  try {
    const x = JSON.parse(raw) as Partial<QuickNow>;
    const plan = parsePlan(x.plan);
    if (!plan || typeof x.part !== 'number' || x.part < -1 || x.part >= plan.parts.length || typeof x.since !== 'number' || typeof x.started !== 'number') return null;
    if (!Array.isArray(x.done) || !x.done.every((n) => typeof n === 'number') || !x.marks || typeof x.marks !== 'object') return null;
    return { plan, part: x.part, done: x.done, since: x.since, started: x.started, marks: x.marks, ...(x.wasPersonal ? { wasPersonal: true as const } : {}) };
  } catch {
    return null;
  }
}

/** The class in hand in the language being learnt, if there is one. */
export function loadQuick(): QuickNow | null {
  try {
    const x = parseQuick(sessionStorage.getItem(NOW));
    return x && x.plan.target === currentTarget() ? x : null;
  } catch {
    return null;
  }
}
/** After this long a class nobody closed is over, and its chip goes. */
const OVER_AFTER = 6 * 3_600_000;
export function quickUnderWay(now = Date.now()): QuickNow | null {
  const x = loadQuick();
  return x && x.part >= 0 && now - x.started < OVER_AFTER ? x : null;
}
export function saveQuick(x: QuickNow | null): void {
  try {
    if (x) sessionStorage.setItem(NOW, JSON.stringify(x));
    else sessionStorage.removeItem(NOW);
  } catch {
    // Storage off: the class still runs and forgets its place on reload.
  }
}

/** Move to part `i`: the one being left is done and the clock starts again. */
export function goPart(x: QuickNow, i: number, now: number): QuickNow {
  const part = Math.max(0, Math.min(x.plan.parts.length - 1, i));
  if (part === x.part) return x;
  const done = x.part < 0 || x.done.includes(x.part) ? x.done : [...x.done, x.part].sort((a, b) => a - b);
  return { ...x, part, done, since: now, started: x.started || now };
}

interface Last {
  options?: Partial<QuickOptions>;
  history?: QuickHistory;
}
function readAll(): Record<string, Last> {
  try {
    const x = JSON.parse(localStorage.getItem(LAST) ?? '{}') as unknown;
    return x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, Last>) : {};
  } catch {
    return {};
  }
}
function writeLast(change: (x: Last) => Last): void {
  try {
    const all = readAll();
    all[currentTarget()] = change(all[currentTarget()] ?? {});
    localStorage.setItem(LAST, JSON.stringify(all));
  } catch {
    // Storage off or full: the next class may repeat something.
  }
}

/** What the last classes used, newest first. */
export function quickHistory(): QuickHistory {
  const h = readAll()[currentTarget()]?.history;
  const list = (x: unknown): x is string[] => Array.isArray(x) && x.every((y) => typeof y === 'string');
  return Array.isArray(h) ? h.filter((x) => !!x && list(x.keys) && list(x.items)).slice(0, HISTORY_KEEP) : [];
}
export const saveHistory = (history: QuickHistory): void => writeLast((x) => ({ ...x, history }));

/** The settings of the last class, where they still make sense. The level is not kept: it starts at the learner's own each time. */
export function lastOptions(): Partial<Omit<QuickOptions, 'level'>> {
  const o = readAll()[currentTarget()]?.options ?? {};
  return {
    ...(typeof o.minutes === 'number' ? { minutes: o.minutes } : {}),
    ...(o.pace && QUICK_PACES.includes(o.pace) ? { pace: o.pace } : {}),
    ...(o.focus && QUICK_FOCUS.includes(o.focus) ? { focus: o.focus } : {}),
    ...(o.topic && QUICK_TOPICS.includes(o.topic) ? { topic: o.topic } : {}),
  };
}
export const saveOptions = (options: QuickOptions): void => writeLast((x) => ({ ...x, options }));
