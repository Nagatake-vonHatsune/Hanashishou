// What's next on every end screen (Sam, 29 Dec 2026): one related exercise, what went wrong first, never round in a circle, and always
// somewhere to go on to, in the three learnt languages.
import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parseRoute } from '../../src/app/hooks';
import type { ContentIndex, TargetLang } from '../../src/content/types';
import { chapterSteps, forgetDone, nextFor, noteDone, type Finished, type Learner } from '../../src/next';

const CONTENT = path.resolve(import.meta.dirname, '../../content');
const json = (p: string) => JSON.parse(fs.readFileSync(path.join(CONTENT, p), 'utf8'));
type RawPack = { id: string; order: number; icon: string; chapters: { id: string; episodes: { id: string; level?: string }[] }[] };
const index = {
  packs: fs.readdirSync(path.join(CONTENT, 'packs')).map((id) => json(`packs/${id}/pack.json`) as RawPack).map((p) => ({
    id: p.id, order: p.order, icon: p.icon,
    chapters: p.chapters.map((c) => ({ id: c.id, episodes: c.episodes.map((e) => ({ id: e.id, story: e.id, minutes: 5, bands: [1], level: e.level, scenes: [{ id: 'a' }, { id: 'b' }] })) })),
  })),
} as unknown as ContentIndex;

/** A learner whose finished work is a set of step ids, as `NextStep.id` writes them. */
const learner = (did: Set<string>, over: Partial<Learner> = {}): Learner => ({
  target: 'en', band: 2, due: 0,
  scenesDone: (p, e) => (did.has(`episode:${p}/${e.id}`) ? 2 : 0),
  rolePlayed: (p, e) => did.has(`roleplay:${p}/${e}`),
  tried: (p, u) => (u ? did.has(`talk:${p}/${u}`) : did.has(`lesson:${p}`) || did.has(`grammar:${p}`)),
  ...over,
});
const daily = index.packs.find((p) => p.id === 'daily-life')!;
const first = daily.chapters[0].episodes[0].id;
const at = (episodeId = first): Finished => ({ kind: 'episode', id: `episode:daily-life/${episodeId}`, packId: 'daily-life', episodeId });

beforeEach(() => forgetDone());

describe("what's next", () => {
  it('after an episode: its own role-play, then something else of the chapter', () => {
    const did = new Set([at().id!]);
    const a = nextFor(at(), index, learner(did))!;
    expect(a.step).toMatchObject({ kind: 'roleplay', packId: 'daily-life', episodeId: first, href: `#/roleplay/daily-life/${first}` });
    did.add(a.step.id);
    const b = nextFor({ kind: 'roleplay', id: a.step.id, packId: 'daily-life', episodeId: first }, index, learner(did))!;
    expect(b.step.kind).toBe('lesson');
    expect(b.chapterId).toBe(daily.chapters[0].id);
    expect(b.leaving).toBe(false);
  });

  it('mistakes that wait come before new work, once a visit, and never straight after themselves', () => {
    const did = new Set([at().id!, `roleplay:daily-life/${first}`]);
    const l = learner(did, { due: 3 });
    const a = nextFor(at(), index, l)!;
    expect(a.step).toMatchObject({ kind: 'redo', left: 3, href: '#/games/mistakes' });
    noteDone('redo', 'en');
    expect(nextFor({ kind: 'redo', id: 'redo' }, index, l)!.step.kind).not.toBe('redo');
    expect(nextFor({ kind: 'game' }, index, l)!.step.kind).not.toBe('redo');
  });

  it('a lesson and the round on the same point lead to each other', () => {
    const l = learner(new Set(['lesson:tenses-lesson']), { lessons: [{ id: 'tenses-lesson', pack: 'tenses' }, { id: 'daily-social' }], rounds: ['tenses'] });
    expect(nextFor({ kind: 'lesson', id: 'lesson:tenses-lesson', pack: 'tenses' }, index, l)!.step).toMatchObject({ kind: 'grammar', unit: 'tenses' });
    const r = learner(new Set(['grammar:tenses']), { lessons: l.lessons, rounds: l.rounds, tried: () => false });
    expect(nextFor({ kind: 'grammar', id: 'grammar:tenses', pack: 'tenses' }, index, r)!.step).toMatchObject({ kind: 'lesson', unit: 'tenses-lesson' });
    // A lesson with no pack of its own goes on in the usual order.
    expect(nextFor({ kind: 'lesson', id: 'lesson:daily-social' }, index, l)).not.toBeNull();
  });

  it('a screen with no chapter goes on where the learner was; a new learner gets an episode for their level', () => {
    nextFor(at(), index, learner(new Set([at().id!])));
    expect(nextFor({ kind: 'exam', id: 'exam:5' }, index, learner(new Set()))!.chapterId).toBe(daily.chapters[0].id);
    forgetDone();
    const x = nextFor({ kind: 'game' }, index, learner(new Set(), { last: { packId: 'daily-life', episodeId: first } }))!;
    expect(x.chapterId).toBe(daily.chapters[0].id);
    const fresh = nextFor({ kind: 'game' }, index, learner(new Set(), { band: 1 }))!;
    expect(fresh.step.kind).toBe('episode');
    expect(fresh.step.packId).not.toBe('tutorial');
  });

  it('a chapter with every episode done says so, and only for that chapter', () => {
    const eps = daily.chapters[0].episodes.map((e) => e.id);
    const did = new Set(eps.map((e) => `episode:daily-life/${e}`));
    expect(nextFor(at(eps[1]), index, learner(did))!.complete).toEqual({ packId: 'daily-life', chapterId: daily.chapters[0].id });
    did.delete(`episode:daily-life/${eps[0]}`);
    expect(nextFor(at(eps[1]), index, learner(did))!.complete).toBeUndefined();
    expect(nextFor({ kind: 'game' }, index, learner(did))!.complete).toBeUndefined();
  });

  it('when a chapter has nothing left it leads into the next one of the same setting', () => {
    const did = new Set(chapterSteps(index.packs, 'daily-life', daily.chapters[0].id, learner(new Set())).map((s) => s.id));
    const up = nextFor(at(), index, learner(did))!;
    expect(up).toMatchObject({ leaving: true, packId: 'daily-life', chapterId: daily.chapters[1].id });
    expect(up.step.kind).toBe('episode');
  });

  for (const target of ['en', 'ms', 'ja'] as TargetLang[])
    it(`${target}: pressing the button over and over never repeats a step and never stops`, () => {
      const lessons = target === 'en' ? 'focus/lessons' : `focus/targets/${target}/lessons`;
      const ids = fs.readdirSync(path.join(CONTENT, lessons)).map((f) => json(`${lessons}/${f}`) as { id: string; pack?: string });
      for (const pack of index.packs.filter((p) => p.id !== 'tutorial')) {
        forgetDone();
        const did = new Set<string>();
        const e = pack.chapters[0].episodes[0].id;
        let now: Finished = { kind: 'episode', id: `episode:${pack.id}/${e}`, packId: pack.id, episodeId: e };
        const kinds: string[] = [];
        for (let i = 0; i < 60; i++) {
          did.add(now.id!);
          noteDone(now.id!, target);
          const up = nextFor(now, index, learner(did, { target, due: i % 7 === 3 ? 2 : 0, lessons: ids, rounds: [] }))!;
          expect(up, `${pack.id} step ${i}`).not.toBeNull();
          expect(did.has(up.step.id), `${pack.id} step ${i}: ${up.step.id} again`).toBe(false);
          expect(parseRoute(up.step.href).name).not.toBe('home');
          kinds.push(up.step.kind);
          now = { kind: up.step.kind, id: up.step.id, packId: up.step.packId, episodeId: up.step.episodeId, pack: ids.find((x) => x.id === up.step.unit)?.pack };
        }
        expect(new Set(kinds.slice(0, 12)).size, pack.id).toBeGreaterThanOrEqual(4); // a mix, not one kind
      }
    });

  it('everything done: still a replay to offer, never the episode just played', () => {
    const l = learner(new Set(), { scenesDone: () => 2, rolePlayed: () => true, tried: () => true });
    const up = nextFor(at(), index, l)!;
    expect(up.step.kind).toBe('episode');
    expect(up.step.episodeId).not.toBe(first);
  });
});
