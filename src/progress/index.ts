// Progress metrics: computed on the device from what is already saved (sessions, scenes, levels, Level Checks,
// vocabulary). Nothing is sent anywhere. Practice time is an estimate from scene lengths.

import type { Band, ContentIndex, TargetLang } from '../content/types';
import type { LevelCheckRecord, Profile } from '../store';
import { sceneKey } from '../store';
import { levelRecords } from '../levelcheck/diagnose';

export const DAY = 24 * 60 * 60 * 1000;
export const MASTERED_DAYS = 21; // a word whose review interval reaches three weeks counts as mastered

export interface WeekCompare {
  thisWeek: number;
  lastWeek: number;
}

export interface LangStats {
  target: TargetLang;
  started: boolean;
  band?: Band;
  scenesDone: number;
  scenesTotal: number;
  episodesDone: number;
  episodesTotal: number;
  minutes: number; // estimated practice time, all time
  minutesWeek: WeekCompare;
  sessions: number;
  sessionsWeek: WeekCompare;
  firstBands?: number; // average session level of the first five sessions
  recentBands?: number; // average session level of the last five sessions
  words: number;
  mastered: number;
  frameworksDone: number;
  frameworksTotal: number;
  firstCheck?: LevelCheckRecord;
  latestCheck?: LevelCheckRecord;
  lastActive?: number;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : undefined);
const inWeek = (at: number, now: number, weeksAgo: 0 | 1) => at > now - (weeksAgo + 1) * 7 * DAY && at <= now - weeksAgo * 7 * DAY;

export function langStats(profile: Profile, target: TargetLang, index: ContentIndex, now = Date.now()): LangStats {
  const packs = index.byTarget[target]?.packs ?? [];
  const episodes = packs.flatMap((p) => p.chapters.flatMap((c) => c.episodes.map((e) => ({ packId: p.id, ep: e }))));
  const scenes = episodes.flatMap(({ packId, ep }) => ep.scenes.map((s) => ({ packId, ep, s, prog: profile.scenes[sceneKey(packId, ep.id, s.id, target)] })));
  const done = scenes.filter((x) => x.prog?.completedAt);
  const played = scenes.filter((x) => x.prog?.plays);
  const minutesOf = (filter: (at: number) => boolean) => played.filter((x) => filter(x.prog!.lastPlayedAt)).reduce((n, x) => n + x.s.minutes, 0);

  const history = profile.history.filter((r) => (r.target ?? 'en') === target).sort((a, b) => a.at - b.at);
  const checks = levelRecords(profile.levelChecks, target);
  const deck = Object.values(profile.vocab).filter((e) => (e.target ?? 'en') === target);

  const usesFramework = (fw: string) => scenes.filter((x) => x.s.framework === fw);
  const frameworks = Object.keys(index.frameworks).filter((fw) => usesFramework(fw).length);
  const activity = [...history.map((r) => r.at), ...played.map((x) => x.prog!.lastPlayedAt), ...deck.map((e) => e.lastReviewed ?? 0)].filter(Boolean);

  return {
    target,
    started: !!profile.levels[target] || history.length > 0 || checks.length > 0,
    band: profile.levels[target]?.band,
    scenesDone: done.length,
    scenesTotal: scenes.length,
    episodesDone: episodes.filter(({ packId, ep }) => ep.scenes.every((s) => profile.scenes[sceneKey(packId, ep.id, s.id, target)]?.completedAt)).length,
    episodesTotal: episodes.length,
    minutes: played.reduce((n, x) => n + x.s.minutes * x.prog!.plays, 0),
    minutesWeek: { thisWeek: minutesOf((at) => inWeek(at, now, 0)), lastWeek: minutesOf((at) => inWeek(at, now, 1)) },
    sessions: history.length,
    sessionsWeek: { thisWeek: history.filter((r) => inWeek(r.at, now, 0)).length, lastWeek: history.filter((r) => inWeek(r.at, now, 1)).length },
    firstBands: avg(history.slice(0, 5).map((r) => r.sessionBand)),
    recentBands: history.length > 5 ? avg(history.slice(-5).map((r) => r.sessionBand)) : undefined,
    words: deck.length,
    mastered: deck.filter((e) => e.srs.interval >= MASTERED_DAYS).length,
    frameworksDone: frameworks.filter((fw) => usesFramework(fw).some((x) => x.prog?.completedAt)).length,
    frameworksTotal: frameworks.length,
    firstCheck: checks[0],
    latestCheck: checks.length > 1 ? checks[checks.length - 1] : undefined,
    lastActive: activity.length ? Math.max(...activity) : undefined,
  };
}

/** Days in a row with any practice (any language), ending today or yesterday. */
export function streak(profile: Profile, now = Date.now()): number {
  const dayOf = (at: number) => Math.floor((at - new Date(at).getTimezoneOffset() * 60000) / DAY);
  const days = new Set<number>();
  for (const r of profile.history) days.add(dayOf(r.at));
  for (const s of Object.values(profile.scenes)) if (s.lastPlayedAt) days.add(dayOf(s.lastPlayedAt));
  for (const e of Object.values(profile.vocab)) if (e.lastReviewed) days.add(dayOf(e.lastReviewed));
  let d = dayOf(now);
  if (!days.has(d)) d -= 1;
  let n = 0;
  while (days.has(d)) {
    n++;
    d--;
  }
  return n;
}

/** Accuracy per quiz mode (0..1), only for modes tried at least once. */
export function quizAccuracy(profile: Profile): { mode: string; rate: number; total: number }[] {
  return Object.entries(profile.vocabStats ?? {})
    .filter(([, s]) => s.total > 0)
    .map(([mode, s]) => ({ mode, rate: s.right / s.total, total: s.total }));
}

/** Change between two numbers, as a sign the screen can turn into an arrow. */
export const trend = (now?: number, before?: number): 'up' | 'down' | 'same' | null =>
  now === undefined || before === undefined ? null : now > before + 0.05 ? 'up' : now < before - 0.05 ? 'down' : 'same';
