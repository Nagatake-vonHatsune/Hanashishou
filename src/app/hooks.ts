import { useLayoutEffect, useState } from 'preact/hooks';
import { getProfile, subscribe, type Profile } from '../store';
import { parseLinkParams, type LinkParams, type LinkTarget } from './links';
import { currentEpisodeId } from '../content/renamed';

// Both hooks listen from the first commit (a layout effect), not after the first paint: a change in that gap was missed.
export function useProfile(): Profile {
  const [p, setP] = useState(getProfile());
  useLayoutEffect(() => subscribe(() => setP(getProfile())), []);
  return p;
}

export type Route =
  | { name: 'home' }
  | { name: 'browse'; pack?: string }
  | { name: 'play'; packId: string; episodeId: string; sceneId?: string; resume?: boolean; pair?: boolean; up?: boolean; target?: LinkTarget }
  | { name: 'results'; id: string }
  | { name: 'level' }
  | { name: 'random' }
  | { name: 'vocab' }
  | { name: 'frameworks' }
  | { name: 'settings' }
  | { name: 'voice' }
  | { name: 'check'; resultId?: string; from?: string; target?: LinkTarget }
  | { name: 'games'; game?: string }
  | { name: 'progress'; report: boolean }
  | { name: 'phrases' }
  | { name: 'tutorial' }
  | { name: 'warmup' }
  | { name: 'katakata'; ui?: string }
  | { name: 'focus'; pack?: string; unit?: string; section?: string; mode?: string; target?: LinkTarget; topic?: string }
  | { name: 'exam'; kind?: string; mode?: string }
  | { name: 'primer'; chapter?: string; target?: LinkTarget }
  /** Role-plays: #/roleplay, or #/roleplay/<pack>/<episode> (src/roleplay). */
  | { name: 'roleplay'; packId?: string; episodeId?: string }
  | { name: 'kana'; set?: string }
  /** The free talk arena: #/arena, #/arena/<place>/<partner>, and #/arena/prompt (the prompt builder; `from` presets it). */
  | { name: 'arena'; place?: string; partner?: string; from?: string }
  /** Class lessons: #/class, or #/class/<pack>/<chapter>/<part> (src/classlesson/plan.ts); …/print[/<kind>[-v]] is its booklet
   *  (src/screens/ClassPrint.tsx; print is '' for the default student copy). */
  | { name: 'class'; id?: string; print?: string }
  /** Students: #/students, #/students/<id>, #/students/<id>/<class>; a class sent from Kata-Kata: #/class-in?d=… (src/screens/Students.tsx). */
  | { name: 'students'; id?: string; cls?: string }
  | { name: 'classin' }
  /** A homework set a teacher sent: #/homework?d=… (src/classrecord/homework.ts). */
  | { name: 'homework'; set: string }
  /** The quick class: #/quick, then …/plan, …/now, …/cards/<step> and …/done (src/screens/QuickClass.tsx). */
  | { name: 'quick'; view?: string; step?: number };

/** The query string of a hash route (after the first "?"). */
const hashQuery = (hash: string) => {
  const i = hash.indexOf('?');
  return new URLSearchParams(i < 0 ? '' : hash.slice(i + 1));
};

/** Deep-link parameters of a hash (target, topic, return chip); see links.ts. */
export const parseLink = (hash: string): LinkParams => parseLinkParams(hashQuery(hash));

export function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent);
  const q = new URLSearchParams(query);
  switch (parts[0]) {
    case 'browse':
      return { name: 'browse', pack: q.get('pack') ?? undefined };
    case 'play':
      if (parts[1] && parts[2]) return { name: 'play', packId: parts[1], episodeId: currentEpisodeId(parts[2]), sceneId: q.get('scene') ?? undefined, resume: q.has('resume'), pair: q.has('pair'), ...(q.has('up') ? { up: true } : {}), target: parseLink(hash).target };
      break;
    case 'results':
      if (parts[1]) return { name: 'results', id: parts[1] };
      break;
    case 'level':
      return { name: 'level' };
    case 'random':
      return { name: 'random' };
    case 'vocab':
      return { name: 'vocab' };
    case 'frameworks':
      return { name: 'frameworks' };
    case 'settings':
      return { name: 'settings' };
    case 'voice':
      return { name: 'voice' };
    case 'progress':
      return { name: 'progress', report: parts[1] === 'report' };
    case 'phrases':
      return { name: 'phrases' };
    case 'tutorial':
      return { name: 'tutorial' };
    case 'warmup':
      return { name: 'warmup' };
    case 'games':
      return { name: 'games', game: parts[1] };
    case 'check':
      return { name: 'check', resultId: parts[1], from: q.get('from') ?? undefined, ...(!parts[1] && parseLink(hash).target ? { target: parseLink(hash).target } : {}) };
    case 'katakata':
      return { name: 'katakata', ui: q.get('ui') ?? undefined };
    case 'exam':
      return { name: 'exam', kind: parts[1], mode: q.get('mode') ?? undefined };
    case 'primer':
      return { name: 'primer', chapter: parts[1], ...(parts[1] && parseLink(hash).target ? { target: parseLink(hash).target } : {}) };
    case 'roleplay':
      return { name: 'roleplay', packId: parts[1], episodeId: parts[2] ? currentEpisodeId(parts[2]) : undefined };
    case 'kana':
      return { name: 'kana', set: parts[1] };
    case 'arena':
      return { name: 'arena', place: parts[1], partner: parts[2], from: q.get('from') ?? undefined };
    case 'class':
      return { name: 'class', id: parts.length >= 4 ? parts.slice(1, 4).join('/') : undefined, ...(parts.length >= 5 && parts[4] === 'print' ? { print: parts[5] ?? '' } : {}) };
    case 'students':
      return { name: 'students', id: parts[1], cls: parts[2] };
    case 'homework':
      return { name: 'homework', set: q.get('d') ?? '' };
    case 'class-in':
      return { name: 'classin' };
    case 'quick':
      return { name: 'quick', view: parts[1], ...(parts[1] === 'cards' ? { step: Number(parts[2]) || 0 } : {}) };
    case 'focus':
      {
      const link = parseLink(hash);
      return { name: 'focus', pack: parts[1], unit: parts[2], ...(parts[1] === 'topic' && parts[3] ? { section: parts[3] } : {}), mode: q.get('mode') ?? undefined, target: link.target, topic: link.topic };
    }
  }
  return { name: 'home' };
}

export const href = {
  home: () => '#/',
  students: () => '#/students',
  browse: (pack?: string) => `#/browse${pack ? `?pack=${encodeURIComponent(pack)}` : ''}`,
  play: (packId: string, episodeId: string, opts: { sceneId?: string; resume?: boolean; pair?: boolean; up?: boolean } = {}) => {
    const q = new URLSearchParams();
    if (opts.sceneId) q.set('scene', opts.sceneId);
    if (opts.resume) q.set('resume', '1');
    if (opts.pair) q.set('pair', '1');
    if (opts.up) q.set('up', '1');
    const qs = q.toString();
    return `#/play/${encodeURIComponent(packId)}/${encodeURIComponent(episodeId)}${qs ? `?${qs}` : ''}`;
  },
  results: (id: string) => `#/results/${encodeURIComponent(id)}`,
  level: () => '#/level',
  random: () => '#/random',
  vocab: () => '#/vocab',
  frameworks: () => '#/frameworks',
  settings: () => '#/settings',
  voice: () => '#/voice',
  phrases: () => '#/phrases',
  tutorial: () => '#/tutorial',
  warmup: () => '#/warmup',
  katakata: () => '#/katakata',
  progress: (report = false) => `#/progress${report ? '/report' : ''}`,
  /** Lesson mode: #/focus/lesson/<id> ("lesson" is a reserved pack id). */
  lesson: (id: string) => `#/focus/lesson/${encodeURIComponent(id)}`,
  /** A topic home: #/focus/topic/<id>, one of its sections, or a round of it ("topic" is a reserved pack id). */
  topicHome: (id: string, section?: string, mode?: string) => `#/focus/topic/${encodeURIComponent(id)}${section ? `/${encodeURIComponent(section)}` : ''}${section && mode ? `?mode=${encodeURIComponent(mode)}` : ''}`,
  focus: (pack?: string, opts: { unit?: string; mode?: string } = {}) =>
    `#/focus${pack ? `/${encodeURIComponent(pack)}` : ''}${pack && opts.unit ? `/${encodeURIComponent(opts.unit)}` : ''}${opts.mode ? `?mode=${encodeURIComponent(opts.mode)}` : ''}`,
  /** Exam practice: #/exam, or #/exam/<5|6|7|mini>?mode=practice|timed. */
  exam: (kind?: string | number, mode?: string) => `#/exam${kind !== undefined ? `/${encodeURIComponent(String(kind))}` : ''}${kind !== undefined && mode ? `?mode=${encodeURIComponent(mode)}` : ''}`,
  /** One kana or first-kanji set (Japanese learners); the list is on #/primer. */
  kana: (set: string) => `#/kana/${encodeURIComponent(set)}`,
  /** First steps: #/primer, or #/primer/<chapter id>. */
  primer: (chapter?: string) => `#/primer${chapter ? `/${encodeURIComponent(chapter)}` : ''}`,
  /** Role-plays: #/roleplay (the list), or one episode's. */
  rolePlay: (packId?: string, episodeId?: string) => `#/roleplay${packId && episodeId ? `/${encodeURIComponent(packId)}/${encodeURIComponent(episodeId)}` : ''}`,
  /** The free talk arena: the places, or one partner. */
  arena: (place?: string, partner?: string) => `#/arena${place && partner ? `/${encodeURIComponent(place)}/${encodeURIComponent(partner)}` : ''}`,
  /** Its prompt builder, optionally set to «<place>/<partner>». */
  arenaPrompt: (from?: string) => `#/arena/prompt${from ? `?from=${encodeURIComponent(from)}` : ''}`,
  /** Class lessons: #/class, or one lesson by its id «<pack>/<chapter>/<part>». */
  classLesson: (id?: string) => `#/class${id ? '/' + id.split('/').map(encodeURIComponent).join('/') : ''}`,
  classPrint: (id: string, arg?: string) => `#/class/${id.split('/').map(encodeURIComponent).join('/')}/print${arg ? '/' + arg : ''}`,
  /** The quick class: its start page, or one of its screens. */
  quick: (view?: 'plan' | 'now' | 'done') => `#/quick${view ? `/${view}` : ''}`,
  games: (game?: string) => `#/games${game ? `/${encodeURIComponent(game)}` : ''}`,
  check: (opts: { resultId?: string; from?: string } = {}) =>
    `#/check${opts.resultId ? `/${encodeURIComponent(opts.resultId)}` : ''}${opts.from ? `?from=${encodeURIComponent(opts.from)}` : ''}`,
};

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useLayoutEffect(() => {
    const on = () => setRoute(parseRoute(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const go = (hash: string) => {
  location.hash = hash;
};
