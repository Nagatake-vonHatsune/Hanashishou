// The quick class (Sam, 29 Dec 2026: «create a random class lesson set so I could press kata kata or Hanashishou and the class length and
// pace and you can put together a revision style set of mixed exercises and tasks»). The teacher says how long the class is, how fast it
// goes and the level; this module puts together a class of timed parts: a warm-up, practice and speaking in turns, and a check at the
// end. A step is a screen the app already has (a grammar round, a role-play, exam practice, a game) or a speaking card drawn from the
// settings' own words, reply ladders and stories, so new content needs nothing here, in any learnt language. What the last classes used
// is left out while there is anything else, and what the learner on this device got wrong comes up more often.
// Pure: no DOM, nothing loaded and nothing saved (src/quickclass/pool.ts loads, store.ts keeps, src/screens/QuickClass.tsx draws).
// Kata-Kata has the same class at #/kilat (its src/core/kilat.ts); the two are kept alike on purpose.
import { LEVELS_FOR_BAND } from '../browse/recommend';
import type { Band, EpisodeLevel, TargetLang } from '../content/types';

export type Rng = () => number;

export const QUICK_MINUTES = [15, 30, 45, 60, 90, 120] as const;
export const QUICK_PACES = ['gentle', 'steady', 'brisk'] as const;
export type QuickPace = (typeof QUICK_PACES)[number];
export const QUICK_FOCUS = ['balanced', 'speaking', 'grammar', 'words', 'input'] as const;
export type QuickFocus = (typeof QUICK_FOCUS)[number];
/** Which settings the class draws on. */
export const QUICK_TOPICS = ['any', 'everyday', 'work', 'social'] as const;
export type QuickTopic = (typeof QUICK_TOPICS)[number];

export interface QuickOptions {
  minutes: number;
  pace: QuickPace;
  level: Band;
  topic: QuickTopic;
  focus: QuickFocus;
}

export type PartKind = 'warmup' | 'recall' | 'listen' | 'read' | 'drill' | 'build' | 'speak' | 'act' | 'game' | 'break' | 'check';
/** The kinds a part in the middle of the class can be changed to. */
export const CORE_KINDS: PartKind[] = ['recall', 'listen', 'read', 'drill', 'build', 'speak', 'act', 'game'];
export const PART_ICON: Record<PartKind, string> = { warmup: '☀️', recall: '📇', listen: '🎧', read: '📖', drill: '🎯', build: '🧱', speak: '🗣️', act: '🎭', game: '🎲', break: '☕', check: '✅' };

/** The cards the quick class draws itself. The app cannot correct free speech, so each one leaves the listening to the teacher. */
export const TASKS = ['hello', 'words', 'better', 'explain', 'chain', 'truths', 'minute', 'retell', 'change', 'today', 'wrap'] as const;
export type TaskId = (typeof TASKS)[number];
/** What one card shows: words («pack/word»), a reply ladder («pack/key») with the level it starts from, or an episode («pack/episode»). */
export interface QuickCard {
  words?: string[];
  ladder?: string;
  from?: 1 | 2 | 3;
  episode?: string;
}

/** A step: a screen to open, or cards. */
export type QuickStep =
  | { kind: 'episode' | 'roleplay'; packId: string; episodeId: string }
  | { kind: 'grammar'; pack: string; mode: string }
  | { kind: 'talk' | 'email'; pack: string; id: string }
  | { kind: 'exam'; part: number }
  | { kind: 'arena'; place: string; partner: string }
  | { kind: 'game'; game: string }
  | { kind: 'primer'; id: string }
  | { kind: 'cards'; task: TaskId; cards: QuickCard[] };

export interface QuickPart {
  kind: PartKind;
  minutes: number;
  steps: QuickStep[];
  /** What was chosen, for not choosing it again: «grammar:tenses», «task:chain». */
  keys: string[];
}
export interface QuickPlan {
  v: 1;
  target: TargetLang;
  options: QuickOptions;
  parts: QuickPart[];
  /** Everything this plan has shown so far, swapped parts included. */
  used: string[];
}

/** What the last classes used, newest first. */
export type QuickHistory = Array<{ keys: string[]; items: string[] }>;
export const HISTORY_KEEP = 6;
/** The last classes whose choices are left out while there is anything else. */
export const HISTORY_SKIP = 2;

/** What there is to choose from in one learnt language (src/quickclass/pool.ts). `topic` absent: it fits every topic. */
type Topic = Exclude<QuickTopic, 'any'>;
export interface QuickPool {
  target: TargetLang;
  words: { id: string; band: Band; topic: Topic }[];
  ladders: { id: string; topic: Topic }[];
  episodes: { packId: string; id: string; level: EpisodeLevel; topic: Topic; roleplay: boolean }[];
  /** Grammar packs and the levels they have items at. */
  grammar: { id: string; bands: Band[] }[];
  talks: { pack: string; id: string; band: Band }[];
  emails: { pack: string; id: string; band: Band }[];
  partners: { place: string; id: string; topic: Topic }[];
  /** Exam practice parts that have sets. */
  exam: number[];
  /** Vocabulary quiz modes and tile games with something in them. */
  games: string[];
  /** First steps chapters, for level 1 (absent for Malay: its beginners' course is Kata-Kata). */
  primer: string[];
  /** There is a voice for the listening parts. */
  canHear: boolean;
}

/** What is known of the learner on this device, to bring up what they find hard and what they have met. */
export interface QuickLearner {
  band: Band;
  /** Grammar packs and exam parts with mistakes waiting. */
  weakPacks: string[];
  weakParts: number[];
  /** Words waiting for review («pack/word»), and episodes played («pack/episode»). */
  dueWords: string[];
  played: string[];
  /** Mistakes waiting in Redo my mistakes. */
  mistakes: number;
}
export const NO_LEARNER: QuickLearner = { band: 2, weakPacks: [], weakParts: [], dueWords: [], played: [], mistakes: 0 };

// ---------------------------------------------------------------- the shape of a class

/** Minutes a part in the middle lasts, about: a gentle class stays longer on fewer things. */
const BLOCK: Record<QuickPace, number> = { gentle: 13, steady: 9, brisk: 6 };
const MOST_PARTS = 12;
export const BREAK_FROM = 90;
export const BREAK_MINUTES = 5;

/** The parts of the middle, in the order they join as the class gets longer. Speaking is always one of the first two. */
export const MIX: Record<QuickFocus, PartKind[]> = {
  balanced: ['speak', 'drill', 'act', 'recall', 'read', 'build', 'speak', 'listen', 'game', 'act', 'drill', 'speak'],
  speaking: ['speak', 'act', 'recall', 'speak', 'drill', 'act', 'listen', 'speak', 'game', 'build', 'act', 'speak'],
  grammar: ['drill', 'speak', 'build', 'drill', 'act', 'read', 'drill', 'speak', 'recall', 'build', 'game', 'listen'],
  words: ['recall', 'speak', 'game', 'read', 'recall', 'speak', 'build', 'listen', 'game', 'act', 'recall', 'drill'],
  input: ['read', 'speak', 'listen', 'recall', 'read', 'act', 'drill', 'listen', 'speak', 'build', 'read', 'game'],
};
const USES: PartKind[] = ['speak', 'act', 'game'];
const PRACTICE: PartKind[] = ['recall', 'listen', 'read', 'drill', 'build'];
const WEIGHT: Record<PartKind, number> = { warmup: 1, recall: 0.8, listen: 1, read: 1.1, drill: 1, build: 0.8, speak: 1.3, act: 1.3, game: 0.8, break: 1, check: 1 };

/** Practice first, then its use: the practice parts are shared out in front of the speaking parts and games, so the middle ends on one. */
export function inOrder(kinds: PartKind[]): PartKind[] {
  // From the end backwards: speaking, then acting or a game, then speaking again.
  const talk = kinds.filter((k) => k === 'speak');
  const other = [...kinds.filter((k) => k === 'act'), ...kinds.filter((k) => k === 'game')];
  const uses: PartKind[] = [];
  while (talk.length || other.length) uses.unshift(...other.splice(0, 1), ...talk.splice(0, 1));
  const practice = kinds.filter((k) => PRACTICE.includes(k)).sort((a, b) => PRACTICE.indexOf(a) - PRACTICE.indexOf(b));
  if (!uses.length) return practice;
  const out: PartKind[] = [];
  /** The next practice part: in the usual order, never the kind just done, and a kind with many parts to place in good time. */
  const nextOne = (): PartKind => {
    const left = practice.filter((k) => k !== out[out.length - 1]);
    const many = left.find((k) => practice.filter((x) => x === k).length > practice.length / 2);
    const k = many ?? left[0] ?? practice[0];
    practice.splice(practice.indexOf(k), 1);
    return k;
  };
  uses.forEach((u, g) => {
    for (let n = Math.ceil(practice.length / (uses.length - g)); n > 0; n--) out.push(nextOne());
    out.push(u);
  });
  return out;
}

/** Share `total` whole minutes out by weight, none under `least`. */
export function shareMinutes(total: number, weights: number[], least = 3): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const out = weights.map((w) => Math.max(least, Math.floor((total * w) / sum)));
  let rest = total - out.reduce((a, b) => a + b, 0);
  for (let i = 0; rest !== 0 && i < 500; i++) {
    const k = i % out.length;
    if (rest > 0) {
      out[k]++;
      rest--;
    } else if (out[k] > least) {
      out[k]--;
      rest++;
    }
  }
  return out;
}

/** The kinds and minutes of a class; the minutes add up to its length. */
export function shapeOf(o: Pick<QuickOptions, 'minutes' | 'pace' | 'focus'>): { kind: PartKind; minutes: number }[] {
  const edge = Math.min(10, Math.max(3, Math.round(o.minutes * 0.1)));
  const rest = o.minutes >= BREAK_FROM ? BREAK_MINUTES : 0;
  const middle = o.minutes - 2 * edge - rest;
  const n = Math.min(MOST_PARTS, Math.max(2, Math.round(middle / BLOCK[o.pace])));
  const kinds = inOrder(MIX[o.focus].slice(0, n));
  const minutes = shareMinutes(middle, kinds.map((k) => WEIGHT[k]));
  const core = kinds.map((kind, i) => ({ kind, minutes: minutes[i] }));
  if (rest) {
    // The break comes after a speaking part, as near the middle as there is one.
    let at = 0;
    let best = Infinity;
    let sum = 0;
    core.forEach((p, i) => {
      sum += p.minutes;
      const off = Math.abs(sum - middle / 2) + (USES.includes(p.kind) ? 0 : middle);
      if (i < core.length - 1 && off < best) {
        best = off;
        at = i + 1;
      }
    });
    core.splice(at, 0, { kind: 'break', minutes: rest });
  }
  return [{ kind: 'warmup', minutes: edge }, ...core, { kind: 'check', minutes: edge }];
}

// ---------------------------------------------------------------- choosing

interface Ctx {
  plan: Pick<QuickPlan, 'used' | 'options'>;
  pool: QuickPool;
  learner: QuickLearner;
  history: QuickHistory;
  rng: Rng;
}
/** One thing that can be put on the screen. */
interface Cand {
  key: string;
  weight: number;
  step: () => QuickStep | null;
}

/** Take up to `n`, by weight; what this plan or the last classes used only when nothing else is left (the longest ago first). */
function take<T>(list: T[], n: number, keyOf: (x: T) => string, weightOf: (x: T) => number, c: Ctx, seen: 'keys' | 'items'): T[] {
  const age = new Map<string, number>();
  c.history.forEach((h, i) => h[seen].forEach((k) => age.has(k) || age.set(k, i)));
  const used = new Set(c.plan.used);
  const tier = (x: T): number => {
    const k = keyOf(x);
    if (used.has(k)) return 100;
    const a = age.get(k);
    return a === undefined || a >= HISTORY_SKIP ? 0 : HISTORY_SKIP - a;
  };
  return list
    .map((x) => ({ x, t: tier(x), r: Math.pow(c.rng(), 1 / Math.max(0.01, weightOf(x))) }))
    .sort((a, b) => a.t - b.t || b.r - a.r)
    .slice(0, n)
    .map((y) => y.x);
}

const fits = (c: Ctx) => (x: { topic: Topic }): boolean => c.plan.options.topic === 'any' || x.topic === c.plan.options.topic;
/** Near the class's level: at it best, one below for revision, one above now and then. */
const bandWeight = (band: number, level: Band): number => (band === level ? 3 : band === level - 1 ? 1.5 : band === level + 1 ? 0.6 : 0.05);

/** Words near the level, those waiting for the learner's review first among equals. */
function pickWords(n: number, c: Ctx): string[] {
  const { level } = c.plan.options;
  const due = new Set(c.learner.dueWords);
  const near = c.pool.words.filter((w) => fits(c)(w) && Math.abs(w.band - level) <= 1);
  return take(near, n, (w) => w.id, (w) => bandWeight(w.band, level) * (due.has(w.id) ? 3 : 1), c, 'items').map((w) => w.id);
}
const ladderFrom = (level: Band): 1 | 2 | 3 => (level > 3 ? 3 : level) as 1 | 2 | 3;
/** Replies to say better: the class sees the line at its level (or the one below the top) and looks for the next one up. */
const pickLadders = (n: number, c: Ctx): QuickCard[] =>
  take(c.pool.ladders.filter(fits(c)), n, (x) => x.id, () => 1, c, 'items').map((x) => ({ ladder: x.id, from: ladderFrom(c.plan.options.level) }));

type Ep = QuickPool['episodes'][number];
const epId = (e: Ep): string => `${e.packId}/${e.id}`;
/** Episodes that suit the level; those this learner has played come up more often, because this is revision. */
const epWeight = (e: Ep, c: Ctx): number => {
  const i = LEVELS_FOR_BAND[c.plan.options.level].indexOf(e.level);
  return (i === 0 ? 2 : i > 0 ? 1 : 0.1) * (c.learner.played.includes(epId(e)) ? 3 : 1);
};
const pickEpisodes = (n: number, c: Ctx, playedOnly = false): string[] =>
  take(c.pool.episodes.filter((e) => fits(c)(e) && (!playedOnly || c.learner.played.includes(epId(e)))), n, (e) => `topic:${epId(e)}`, (e) => epWeight(e, c), c, 'items').map(epId);

/** Seconds for one word, one reply to say better and one speaking card at each pace. */
export const WORD_SECONDS: Record<QuickPace, number> = { gentle: 45, steady: 30, brisk: 20 };
export const LADDER_SECONDS: Record<QuickPace, number> = { gentle: 150, steady: 90, brisk: 60 };
export const TALK_SECONDS: Record<QuickPace, number> = { gentle: 240, steady: 150, brisk: 100 };
/** Minutes for one grammar round or game, for one text or listening set, and for one conversation. */
const ROUND: Record<QuickPace, number> = { gentle: 10, steady: 7, brisk: 5 };
const TEXT: Record<QuickPace, number> = { gentle: 14, steady: 10, brisk: 8 };
const fit = (minutes: number, seconds: number, least: number, most: number): number => Math.min(most, Math.max(least, Math.round((minutes * 60) / seconds)));

/** The cards of a task. */
function cardsFor(task: TaskId, minutes: number, c: Ctx): QuickCard[] {
  const { pace } = c.plan.options;
  const n = fit(minutes, TALK_SECONDS[pace], 1, 8);
  const sets = (count: number, size: number): QuickCard[] => {
    const words = pickWords(count * size, c);
    const out: QuickCard[] = [];
    while (words.length >= size) out.push({ words: words.splice(0, size) });
    return out;
  };
  switch (task) {
    case 'hello':
    case 'wrap':
      return [{}];
    case 'words':
    case 'today':
      return sets(fit(minutes, WORD_SECONDS[pace], 4, 24), 1);
    case 'better':
      return pickLadders(fit(minutes, LADDER_SECONDS[pace], 2, 10), c);
    case 'explain':
      return sets(fit(minutes, TALK_SECONDS[pace] * 0.5, 2, 12), 1);
    case 'chain':
      return sets(n, 4);
    case 'truths':
      return sets(n, 3);
    case 'minute':
      return pickEpisodes(n, c).map((episode) => ({ episode }));
    case 'retell':
      return pickEpisodes(1, c, true).map((episode) => ({ episode }));
    case 'change':
      return [];
  }
}
function cardStep(task: TaskId, minutes: number, c: Ctx): QuickStep | null {
  const cards = cardsFor(task, minutes, c);
  return cards.length ? { kind: 'cards', task, cards } : null;
}

/** The words, replies and episodes a step puts on its cards, for the history and the check at the end. */
export const itemsOf = (step: QuickStep): string[] =>
  step.kind === 'cards' ? step.cards.flatMap((x) => [...(x.words ?? []), ...(x.ladder ? [x.ladder] : []), ...(x.episode ? [`topic:${x.episode}`] : [])]) : [];

/** Listening and reading parts of the exam practice that suit each level. */
const LISTENING: Record<Band, number[]> = { 1: [1, 2], 2: [1, 2, 3], 3: [2, 3, 4], 4: [3, 4] };
const READING: Record<Band, number[]> = { 1: [6], 2: [6, 7], 3: [6, 7], 4: [7, 6] };

/** What a kind of part can be made of. `minutes` is what one of them has to fill. */
function candidates(kind: PartKind, minutes: number, c: Ctx): Cand[] {
  const { pool, learner } = c;
  const { level } = c.plan.options;
  // What the learner got wrong keeps its share of the draw however many packs there are.
  const weak = Math.max(4, pool.grammar.length / 4);
  const task = (id: TaskId, weight = 1): Cand => ({ key: `task:${id}`, weight, step: () => cardStep(id, minutes, c) });
  const game = (id: string, weight = 1): Cand[] => (pool.games.includes(id) ? [{ key: `game:${id}`, weight, step: () => ({ kind: 'game', game: id }) }] : []);
  const exam = (parts: number[], weight = 1): Cand[] =>
    parts.filter((p) => pool.exam.includes(p)).map((part) => ({ key: `exam:${part}`, weight: weight * (learner.weakParts.includes(part) ? 2 : 1), step: () => ({ kind: 'exam', part }) }));
  // The round is at the class's level; at the learner's own level it is the app's mix, which also asks what they missed.
  const mode = level > 1 && level === learner.band ? 'mix' : String(Math.max(2, level));
  switch (kind) {
    case 'warmup':
      return [task('hello', 0.8), task('words'), task('better', level > 1 ? 1 : 0.5), ...game('mixed', 0.7)];
    case 'recall':
      return [
        task('words', 2),
        ...(['synonym', 'antonym', 'best_word', 'usage', 'opposite', 'nuance'] as const).flatMap((g) => game(g, 0.5)),
        ...(learner.mistakes >= 4 ? [{ key: 'game:mistakes', weight: 2, step: (): QuickStep => ({ kind: 'game', game: 'mistakes' }) }] : []),
      ];
    case 'listen':
      return pool.canHear ? exam(LISTENING[level]) : [];
    case 'read':
      return [
        ...exam(READING[level], 2),
        ...(level > 1 ? pool.emails.map((e): Cand => ({ key: `email:${e.id}`, weight: 0.4 * bandWeight(e.band, level), step: () => ({ kind: 'email', pack: e.pack, id: e.id }) })) : []),
      ];
    case 'drill':
      return [
        ...pool.grammar
          .filter((p) => mode === 'mix' || p.bands.includes(Number(mode) as Band))
          .map((p): Cand => ({ key: `grammar:${p.id}`, weight: learner.weakPacks.includes(p.id) ? weak : 1, step: () => ({ kind: 'grammar', pack: p.id, mode }) })),
        ...(level === 1 ? pool.primer.map((id): Cand => ({ key: `primer:${id}`, weight: 3, step: () => ({ kind: 'primer', id }) })) : []),
      ];
    case 'build':
      return [...game('sentence_builder', 1.2), ...(level > 1 ? game('phrase_fit') : [])];
    case 'speak':
      return [
        task('better', 1.6),
        task('explain'),
        task('minute', level > 1 ? 1.2 : 0.4),
        ...(level > 1 ? [task('chain'), task('truths')] : []),
        ...(learner.played.length ? [task('retell', 0.8)] : []),
        ...pool.talks.map((x): Cand => ({ key: `talk:${x.id}`, weight: level > 1 ? 0.25 * bandWeight(x.band, level) : 0.02, step: () => ({ kind: 'talk', pack: x.pack, id: x.id }) })),
      ];
    case 'act':
      return [
        ...pool.episodes.filter((e) => fits(c)(e) && e.roleplay).map((e): Cand => ({ key: `roleplay:${epId(e)}`, weight: epWeight(e, c), step: () => ({ kind: 'roleplay', packId: e.packId, episodeId: e.id }) })),
        ...pool.partners.filter(fits(c)).map((p): Cand => ({ key: `arena:${p.place}/${p.id}`, weight: level > 1 ? 2 : 0.5, step: () => ({ kind: 'arena', place: p.place, partner: p.id }) })),
        // An episode played together takes about ten minutes.
        ...(minutes >= 9 ? pool.episodes.filter(fits(c)).map((e): Cand => ({ key: `episode:${epId(e)}`, weight: 0.6 * epWeight(e, c), step: () => ({ kind: 'episode', packId: e.packId, episodeId: e.id }) })) : []),
      ];
    case 'game':
      return [...game('mixed', 1.5), ...['synonym', 'antonym', 'best_word', 'usage', 'opposite', 'nuance', 'phrase_fit', 'sentence_builder'].flatMap((g) => game(g, 0.7))];
    default:
      return [];
  }
}

/** How many things a part of this kind holds. */
function howMany(kind: PartKind, minutes: number, pace: QuickPace): number {
  const times = (each: number): number => Math.max(1, Math.round(minutes / each));
  if (kind === 'drill' || kind === 'game' || kind === 'build') return times(ROUND[pace]);
  if (kind === 'read' || kind === 'listen') return times(TEXT[pace]);
  if (kind === 'warmup') return minutes >= 6 ? 2 : 1;
  // A long speaking part has two tasks: one task for a quarter of an hour goes stale.
  if (kind === 'speak') return minutes >= 10 ? 2 : 1;
  return 1;
}

function makePart(kind: PartKind, minutes: number, c: Ctx): QuickPart | null {
  if (kind === 'break') return { kind, minutes, steps: [], keys: [] };
  if (kind === 'check') return checkPart(minutes, c);
  const n = howMany(kind, minutes, c.plan.options.pace);
  const list = take(candidates(kind, minutes / n, c), Infinity, (x) => x.key, (x) => x.weight, c, 'keys');
  const steps: QuickStep[] = [];
  const keys: string[] = [];
  for (const x of list) {
    if (keys.length >= n) break;
    const step = x.step();
    if (!step) continue;
    steps.push(step);
    keys.push(x.key);
    c.plan.used.push(x.key, ...itemsOf(step));
  }
  if (!steps.length) return null;
  // Done once with the app's help; now again without it, with something changed. After an episode, the class tells it again.
  const first = steps[0];
  if (kind === 'act' && minutes >= 7 && first.kind === 'roleplay') steps.push({ kind: 'cards', task: 'change', cards: [{ episode: `${first.packId}/${first.episodeId}` }] });
  if (kind === 'act' && minutes >= 11 && first.kind === 'episode') steps.push({ kind: 'cards', task: 'retell', cards: [{ episode: `${first.packId}/${first.episodeId}` }] });
  return { kind, minutes, steps, keys };
}

/** The check at the end: the words and replies of this very class, then a sentence from everybody. */
function checkPart(minutes: number, c: Ctx): QuickPart {
  const { pace, level } = c.plan.options;
  const n = fit(minutes * 0.6, WORD_SECONDS[pace] * 1.3, 4, 12);
  const today = new Set(c.plan.used);
  const again = <T extends { id: string }>(list: T[], size: number): string[] =>
    take(list.filter((x) => today.has(x.id)), size, (x) => x.id, () => 1, { ...c, plan: { ...c.plan, used: [] }, history: [] }, 'items').map((x) => x.id);
  const ladders = again(c.pool.ladders, Math.round(n * 0.3));
  const words = again(c.pool.words, n - ladders.length);
  if (words.length < n - ladders.length) words.push(...pickWords(n - ladders.length - words.length, c));
  const cards: QuickCard[] = [...words.map((w) => ({ words: [w] })), ...ladders.map((ladder) => ({ ladder, from: ladderFrom(level) }))];
  const steps: QuickStep[] = [...(cards.length ? [{ kind: 'cards' as const, task: 'today' as const, cards }] : []), { kind: 'cards', task: 'wrap', cards: [{}] }];
  c.plan.used.push(...words, ...ladders);
  return { kind: 'check', minutes, steps, keys: [] };
}

/** What stands in for a kind there is nothing for. */
const INSTEAD: PartKind[] = ['speak', 'recall', 'build'];

/** A new class, or null when there is nothing to teach. */
export function planQuick(options: QuickOptions, pool: QuickPool, learner: QuickLearner = NO_LEARNER, history: QuickHistory = [], rng: Rng = Math.random): QuickPlan | null {
  const plan: QuickPlan = { v: 1, target: pool.target, options, parts: [], used: [] };
  const c: Ctx = { plan, pool, learner, history, rng };
  for (const { kind, minutes } of shapeOf(options)) {
    const part = [kind, ...INSTEAD].reduce<QuickPart | null>((p, k) => p ?? makePart(k, minutes, c), null);
    if (part) plan.parts.push(part);
  }
  return plan.parts.some((p) => CORE_KINDS.includes(p.kind)) ? plan : null;
}

/** The plan with part `i` made again from other things, or as another kind of part. The minutes stay. Null when there is nothing else. */
export function swapPart(plan: QuickPlan, i: number, pool: QuickPool, kind: PartKind = plan.parts[i].kind, learner: QuickLearner = NO_LEARNER, history: QuickHistory = [], rng: Rng = Math.random): QuickPlan | null {
  const old = plan.parts[i];
  const used = [...plan.used];
  const made = makePart(kind, old.minutes, { plan: { ...plan, used }, pool, learner, history, rng });
  if (!made || JSON.stringify(made.steps) === JSON.stringify(old.steps)) return null;
  return { ...plan, used, parts: plan.parts.map((p, k) => (k === i ? made : p)) };
}

/** What to remember of a class: its choices and its items, as it stands (a part swapped away was not taught). */
export const remember = (plan: QuickPlan, history: QuickHistory): QuickHistory =>
  [{ keys: plan.parts.flatMap((p) => p.keys), items: [...new Set(plan.parts.flatMap((p) => p.steps.flatMap(itemsOf)))] }, ...history].slice(0, HISTORY_KEEP);

/** The minutes left for the parts after the one in hand. */
export const minutesAfter = (plan: QuickPlan, i: number): number => plan.parts.slice(i + 1).reduce((a, p) => a + p.minutes, 0);

/** The route (hash) a step opens; cards open the quick class's own card screen for step `i`. */
export function stepHref(step: QuickStep, i: number): string {
  const e = encodeURIComponent;
  switch (step.kind) {
    case 'episode':
      return `#/play/${e(step.packId)}/${e(step.episodeId)}`;
    case 'roleplay':
      return `#/roleplay/${e(step.packId)}/${e(step.episodeId)}`;
    case 'grammar':
      return `#/focus/${e(step.pack)}?mode=${e(step.mode)}`;
    case 'talk':
    case 'email':
      return `#/focus/${e(step.pack)}/${e(step.id)}`;
    case 'exam':
      return `#/exam/${step.part}?mode=practice`;
    case 'arena':
      return `#/arena/${e(step.place)}/${e(step.partner)}`;
    case 'game':
      return `#/games/${e(step.game)}`;
    case 'primer':
      return `#/primer/${e(step.id)}`;
    case 'cards':
      return `#/quick/cards/${i}`;
  }
}

// ---------------------------------------------------------------- reading a stored class back

const STEP_KINDS = ['episode', 'roleplay', 'grammar', 'talk', 'email', 'exam', 'arena', 'game', 'primer', 'cards'];
const isPart = (p: unknown): p is QuickPart => {
  const x = p as Partial<QuickPart> | null;
  return !!x && typeof x.kind === 'string' && x.kind in PART_ICON && typeof x.minutes === 'number' && Array.isArray(x.keys) && Array.isArray(x.steps) &&
    x.steps.every((y) => !!y && STEP_KINDS.includes(y.kind) && (y.kind !== 'cards' || (TASKS.includes(y.task) && Array.isArray(y.cards) && y.cards.length > 0)));
};
/** A plan from storage; anything malformed is null (no class in progress). */
export function parsePlan(x: unknown): QuickPlan | null {
  const p = x as Partial<QuickPlan> | null;
  if (!p || p.v !== 1 || !['en', 'ja', 'ms'].includes(p.target ?? '') || !p.options || !Array.isArray(p.used) || !Array.isArray(p.parts) || !p.parts.length) return null;
  return p.parts.every(isPart) ? (p as QuickPlan) : null;
}
