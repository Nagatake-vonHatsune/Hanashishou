// Class lessons (Sam, 22 Dec 2026): every episode of every setting (but the tutorial) is in exactly one lesson, every lesson fits
// a two-hour block, every step names content that exists, the route round-trips, and the teacher's place moves and parses safely.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { CHAPTER_FIT, CLASS_FIT, CLASS_STAGES, CLASS_STAGE_MINUTES, chunkEpisodes, classLessons, DEFAULT_FIT, goStage, parsePlace, placeFor, ROLEPLAY_PACKS, stepHref, TROUBLE_PACKS, WARMUP_PACKS } from '../../src/classlesson/plan';
import { href, parseRoute } from '../../src/app/hooks';
import type { PackMeta } from '../../src/content/types';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, p), 'utf8'));
const packs: PackMeta[] = fs
  .readdirSync(path.join(CONTENT, 'packs'))
  .map((id) => json(`packs/${id}/pack.json`))
  .map((p) => ({ id: p.id, order: p.order, icon: p.icon, chapters: p.chapters.map((c: { id: string; episodes: Array<{ id: string }> }) => ({ id: c.id, episodes: c.episodes.map((e) => ({ id: e.id })) })) }) as unknown as PackMeta);
const lessons = classLessons(packs);
const talkIds: string[] = json('focus/talk.json').cards.map((c: { id: string }) => c.id);
const lessonIds = fs.readdirSync(path.join(CONTENT, 'focus', 'lessons')).map((f) => f.replace(/\.json$/, ''));

describe('class lessons', () => {
  it('the planned minutes add up to two hours', () => {
    expect(Object.values(CLASS_STAGE_MINUTES).reduce((a, b) => a + b, 0)).toBe(120);
  });
  it('every episode of every setting but the tutorial is in exactly one lesson, in order', () => {
    for (const p of packs) {
      const inLessons = lessons.filter((l) => l.packId === p.id).flatMap((l) => l.episodes);
      const all = p.chapters.flatMap((c) => c.episodes.map((e) => e.id));
      expect(inLessons, p.id).toEqual(p.id === 'tutorial' ? [] : all);
    }
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
  });
  it('a lesson has two or three episodes, or one in a one-episode chapter, and fits 100 to 120 minutes', () => {
    for (const l of lessons) {
      const chapter = packs.find((p) => p.id === l.packId)!.chapters.find((c) => c.id === l.chapterId)!;
      expect(l.episodes.length, l.id).toBeLessThanOrEqual(3);
      if (chapter.episodes.length > 1) expect(l.episodes.length, l.id).toBeGreaterThanOrEqual(2);
      expect(l.minutes, l.id).toBeLessThanOrEqual(120);
      expect(l.minutes, l.id).toBeGreaterThanOrEqual(100);
      expect(l.stages.map((s) => s.id).every((s) => CLASS_STAGES.includes(s))).toBe(true);
    }
  });
  it('chunks of two; a lone last episode joins the lesson before it', () => {
    expect(chunkEpisodes(['a', 'b', 'c', 'd'])).toEqual([['a', 'b'], ['c', 'd']]);
    expect(chunkEpisodes(['a', 'b', 'c'])).toEqual([['a', 'b', 'c']]);
    expect(chunkEpisodes(['a', 'b', 'c', 'd', 'e'])).toEqual([['a', 'b'], ['c', 'd', 'e']]);
    expect(chunkEpisodes(['a'])).toEqual([['a']]);
  });
  it('every step names content that exists: Focus lessons, grammar packs, talk cards, episodes', () => {
    for (const fit of [...Object.values(CHAPTER_FIT), DEFAULT_FIT]) {
      for (const id of fit.lessons) expect(lessonIds, id).toContain(id);
      for (const id of fit.talk) expect(talkIds, id).toContain(id);
    }
    for (const id of [...WARMUP_PACKS, ...TROUBLE_PACKS]) expect(json(`focus/${id}.json`).kind, id).toBe('grammar');
    for (const ch of Object.keys(CHAPTER_FIT)) expect(packs.some((p) => p.chapters.some((c) => c.id === ch)), ch).toBe(true);
    for (const l of lessons)
      for (const s of l.stages)
        for (const step of s.steps) {
          const route = parseRoute(stepHref(step));
          if (step.kind === 'episode') expect(route).toMatchObject({ name: 'play', packId: step.packId, episodeId: step.episodeId });
          if (step.kind === 'roleplay') expect(route).toMatchObject({ name: 'roleplay', packId: step.packId, episodeId: step.episodeId });
          if (step.kind === 'lesson') expect(route).toMatchObject({ name: 'focus', pack: 'lesson', unit: step.id });
          if (step.kind === 'grammar') expect(route).toMatchObject({ name: 'focus', pack: step.pack, mode: 'mix' });
          if (step.kind === 'talk') expect(route).toMatchObject({ name: 'focus', pack: 'talk', unit: step.id });
          if (step.kind === 'exam') expect(route).toMatchObject({ name: 'exam', kind: '5', mode: 'practice' });
        }
  });
  it('every episode of a setting with role-plays is followed by its role-play, and each one exists', () => {
    expect([...ROLEPLAY_PACKS].sort()).toEqual(fs.readdirSync(path.join(CONTENT, 'roleplays')).map((f) => f.replace('.json', '')).filter((id) => id !== 'tutorial').sort());
    for (const id of ROLEPLAY_PACKS) {
      const has = Object.keys(json(`roleplays/${id}.json`));
      const steps = lessons.filter((l) => l.packId === id).flatMap((l) => l.stages.flatMap((s) => s.steps));
      const played = steps.flatMap((s, i) => (s.kind === 'roleplay' ? [{ id: s.episodeId, before: steps[i - 1] }] : []));
      expect(played.map((x) => x.id)).toEqual(steps.flatMap((s) => (s.kind === 'episode' ? [s.episodeId] : [])));
      for (const x of played) {
        expect(has, x.id).toContain(x.id);
        expect(x.before).toMatchObject({ kind: 'episode', episodeId: x.id });
      }
    }
  });
  it('Malay and Japanese have the same lessons, on their own packs, lessons, talk cards and exam practice', () => {
    for (const target of ['ms', 'ja'] as const) {
      const dir = `focus/targets/${target}`;
      const talk: string[] = json(`${dir}/${target}-talk.json`).cards.map((c: { id: string }) => c.id);
      const ls = classLessons(packs, target);
      expect(ls.map((l) => [l.id, l.episodes, l.minutes])).toEqual(lessons.map((l) => [l.id, l.episodes, l.minutes]));
      expect(json(`exam/${target}/part5.json`).sets.length, target).toBeGreaterThanOrEqual(10);
      expect(Object.keys(CLASS_FIT[target].chapters)).toEqual(Object.keys(CHAPTER_FIT));
      for (const l of ls) {
        const grammar: string[] = [];
        for (const step of l.stages.flatMap((s) => s.steps)) {
          if (step.kind === 'exam') expect(parseRoute(stepHref(step))).toMatchObject({ name: 'exam', kind: '5', mode: 'practice' });
          if (step.kind === 'episode') expect(fs.existsSync(path.join(CONTENT, 'packs', step.packId, 'targets', target, 'story', `${step.episodeId}.ink`)), step.episodeId).toBe(true);
          if (step.kind === 'roleplay') expect(json(`roleplays/${step.packId}.json`)[step.episodeId].targets[target], step.episodeId).toBeTruthy();
          if (step.kind === 'lesson') expect(fs.existsSync(path.join(CONTENT, dir, 'lessons', `${step.id}.json`)), step.id).toBe(true);
          if (step.kind === 'talk') {
            expect(talk, l.id).toContain(step.id);
            expect(parseRoute(stepHref(step))).toMatchObject({ name: 'focus', pack: `${target}-talk`, unit: step.id });
          }
          if (step.kind === 'grammar') {
            expect(json(`${dir}/${step.pack}.json`).kind, step.pack).toBe('grammar');
            grammar.push(step.pack);
          }
        }
        // The warm-up and the trouble spot are different rounds; the exit check is the language's own exam practice.
        expect(new Set(grammar).size, l.id).toBe(2);
        expect(l.stages.at(-1)!.steps.map((x) => x.kind), l.id).toEqual(['exam']);
      }
    }
  });
  it('the route names a lesson by its id, and href makes that route', () => {
    for (const l of lessons) expect(parseRoute(href.classLesson(l.id))).toEqual({ name: 'class', id: l.id });
    expect(parseRoute('#/class')).toEqual({ name: 'class', id: undefined });
    expect(parseRoute('#/class/office')).toEqual({ name: 'class', id: undefined });
  });
});

describe('the teacher’s place in a class lesson', () => {
  it('moving on marks the part done and restarts the clock, within the lesson', () => {
    let p = placeFor('office/meetings/1', 10);
    p = goStage(p, 1, 7, 20);
    expect(p).toEqual({ id: 'office/meetings/1', stage: 1, done: [0], since: 20 });
    expect(goStage(p, 99, 7, 30).stage).toBe(6);
    expect(goStage(p, 1, 7, 40)).toBe(p);
  });
  it('a malformed stored place is ignored', () => {
    expect(parsePlace(null)).toBeNull();
    expect(parsePlace('{')).toBeNull();
    expect(parsePlace('{"id":1,"stage":0,"done":[],"since":1}')).toBeNull();
    expect(parsePlace(JSON.stringify(placeFor('a/b/1', 5)))).toEqual({ id: 'a/b/1', stage: 0, done: [], since: 5 });
  });
  it('the screen keeps its place in session storage, never in the profile', () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, '../../src/screens/ClassLesson.tsx'), 'utf8');
    expect(src).toContain('sessionStorage');
    // The one profile write is the class-view display setting.
    expect(src.match(/update\(/g)?.length).toBe(1);
    expect(src).toContain("update('settings', (s) => ({ ...s, focusView: 'class' }))");
  });
});
