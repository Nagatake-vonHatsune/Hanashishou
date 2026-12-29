// The quick class (Sam, 29 Dec 2026: «class length and pace and you can put together a revision style set of mixed exercises and tasks»):
// the minutes add up at every length and pace, speaking is always in it, every step opens something that exists in each learnt language,
// one class after another does not repeat itself, a part can be swapped, and what is stored reads back safely.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { href, parseRoute } from '../../src/app/hooks';
import { BANDS, TARGET_LANGS, type TargetLang } from '../../src/content/types';
import {
  BREAK_FROM, CORE_KINDS, itemsOf, minutesAfter, NO_LEARNER, parsePlan, planQuick, QUICK_FOCUS, QUICK_MINUTES, QUICK_PACES, QUICK_TOPICS, remember, shapeOf, stepHref, swapPart, TASKS,
  type QuickHistory, type QuickOptions, type QuickPlan,
} from '../../src/quickclass/plan';
import { loadQuickContent, quickLearner, type QuickContent } from '../../src/quickclass/pool';
import { freshQuick, goPart, parseQuick } from '../../src/quickclass/store';
import type { Profile } from '../../src/store';
import { seededRng } from '../../src/vocab/quiz';

const PUBLIC = path.resolve(import.meta.dirname, '../../public');
const ui = (l: string) => JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, `../../content/lang/${l}/ui.json`), 'utf8')) as Record<string, string>;
const content = {} as Record<TargetLang, QuickContent>;
beforeAll(async () => {
  vi.stubGlobal('fetch', async (url: string) => {
    const file = path.join(PUBLIC, decodeURIComponent(url));
    return fs.existsSync(file) ? { ok: true, json: async () => JSON.parse(fs.readFileSync(file, 'utf8')) } : { ok: false, status: 404 };
  });
  for (const t of TARGET_LANGS) {
    content[t] = await loadQuickContent(t);
    content[t].pool.canHear = true;
  }
}, 60_000);

const base: QuickOptions = { minutes: 60, pace: 'steady', level: 2, topic: 'any', focus: 'balanced' };
const steps = (p: QuickPlan) => p.parts.flatMap((x) => x.steps);

describe('the shape of a quick class', () => {
  it('fills exactly the time asked for, with a warm-up, speaking and a check, and a break in long classes', () => {
    for (const minutes of QUICK_MINUTES)
      for (const pace of QUICK_PACES)
        for (const focus of QUICK_FOCUS) {
          const s = shapeOf({ minutes, pace, focus });
          const at = `${minutes} ${pace} ${focus}`;
          expect(s.reduce((a, p) => a + p.minutes, 0), at).toBe(minutes);
          expect([s[0].kind, s[s.length - 1].kind], at).toEqual(['warmup', 'check']);
          expect(s.some((p) => p.kind === 'speak'), at).toBe(true);
          expect(s.filter((p) => p.kind === 'break').length, at).toBe(minutes >= BREAK_FROM ? 1 : 0);
          expect(Math.min(...s.map((p) => p.minutes)), at).toBeGreaterThanOrEqual(3);
          s.forEach((p, i) => i && expect(p.kind, `${at}, part ${i}`).not.toBe(s[i - 1].kind));
        }
  });
  it('a brisk class has more parts than a gentle one', () => {
    for (const minutes of [30, 60, 120]) expect(shapeOf({ ...base, minutes, pace: 'brisk' }).length).toBeGreaterThan(shapeOf({ ...base, minutes, pace: 'gentle' }).length);
  });
});

describe('what goes into it', () => {
  it('has words, replies, episodes, role-plays, partners, exam practice and games in every learnt language', () => {
    for (const t of TARGET_LANGS) {
      const { pool } = content[t];
      expect(pool.words.length, t).toBeGreaterThan(250);
      expect(pool.ladders.length, t).toBeGreaterThan(100);
      expect(pool.episodes.length, t).toBe(74);
      expect(pool.partners.length, t).toBeGreaterThan(20);
      expect(pool.exam, t).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(pool.games, t).toEqual(expect.arrayContaining(['mixed', 'best_word', 'sentence_builder', 'phrase_fit']));
      expect(pool.primer.length > 0, t).toBe(t !== 'ms');
    }
  });
  it('every step opens something that exists, at every level, topic and focus', () => {
    for (const t of TARGET_LANGS) {
      const { pool, packs } = content[t];
      const words = new Set(pool.words.map((w) => w.id));
      const ladders = new Set(pool.ladders.map((w) => w.id));
      let seed = 1;
      for (const level of BANDS)
        for (const topic of QUICK_TOPICS)
          for (const focus of QUICK_FOCUS) {
            const plan = planQuick({ ...base, level, topic, focus, minutes: 90, pace: 'brisk' }, pool, { ...NO_LEARNER, band: 2, mistakes: 5 }, [], seededRng(seed++))!;
            const at = `${t} ${level} ${topic} ${focus}`;
            expect(plan.parts.reduce((a, p) => a + p.minutes, 0), at).toBe(90);
            for (const s of steps(plan)) {
              const r = parseRoute(stepHref(s, 0));
              expect(r.name, `${at} ${JSON.stringify(s)}`).not.toBe('home');
              if (s.kind === 'cards') {
                expect(s.cards.length, `${at} ${s.task}`).toBeGreaterThan(0);
                for (const c of s.cards) {
                  c.words?.forEach((w) => expect(words.has(w), w).toBe(true));
                  if (c.ladder) expect(ladders.has(c.ladder) && !!packs[c.ladder.split('/')[0]].ladders[c.ladder.split('/')[1]][String(c.from! + 1) as '2'].text, c.ladder).toBe(true);
                }
              }
              if (s.kind === 'grammar') expect(r).toMatchObject({ name: 'focus', pack: s.pack });
              if (s.kind === 'grammar' && s.mode !== 'mix') expect(pool.grammar.find((g) => g.id === s.pack)!.bands).toContain(Number(s.mode));
              if (s.kind === 'email' || s.kind === 'talk') expect(r).toMatchObject({ name: 'focus', pack: s.pack, unit: s.id });
              if (s.kind === 'arena') expect(r).toMatchObject({ name: 'arena', place: s.place, partner: s.partner });
              if (s.kind === 'exam') expect(r).toMatchObject({ name: 'exam', kind: String(s.part), mode: 'practice' });
            }
          }
    }
  });
  it('keeps to the topic and stays near the level', () => {
    const { pool } = content.en;
    const plan = planQuick({ ...base, minutes: 120, topic: 'work', level: 3 }, pool, NO_LEARNER, [], seededRng(7))!;
    for (const s of steps(plan)) {
      if (s.kind === 'episode' || s.kind === 'roleplay') expect(s.packId).toBe('office');
      if (s.kind === 'cards') for (const w of s.cards.flatMap((c) => c.words ?? [])) expect(pool.words.find((x) => x.id === w), w).toMatchObject({ topic: 'work' });
      if (s.kind === 'cards') for (const w of s.cards.flatMap((c) => c.words ?? [])) expect(Math.abs(pool.words.find((x) => x.id === w)!.band - 3), w).toBeLessThanOrEqual(1);
    }
  });
  it('the check at the end asks for words and replies of this very class', () => {
    const plan = planQuick({ ...base, focus: 'words' }, content.ms.pool, NO_LEARNER, [], seededRng(3))!;
    const end = plan.parts[plan.parts.length - 1];
    const before = new Set(plan.parts.slice(0, -1).flatMap((p) => p.steps.flatMap(itemsOf)));
    const asked = itemsOf(end.steps[0]);
    expect(end.steps.map((s) => s.kind === 'cards' && s.task)).toEqual(['today', 'wrap']);
    expect(asked.filter((x) => before.has(x)).length).toBeGreaterThan(asked.length / 2);
  });
  it('brings up what the learner got wrong more often', () => {
    const { pool } = content.en;
    const count = (weak: string[]) =>
      Array.from({ length: 60 }, (_, i) => planQuick({ ...base, minutes: 15, focus: 'grammar' }, pool, { ...NO_LEARNER, weakPacks: weak }, [], seededRng(i + 1))!).filter((p) => p.parts.some((x) => x.keys.includes('grammar:articles'))).length;
    expect(count(['articles'])).toBeGreaterThan(count([]) + 3);
  });
  it('reads the learner without changing anything', () => {
    const profile = {
      level: { band: 3 },
      mistakes: [{ id: 'a', kind: 'focus', target: 'en', focusPack: 'articles', unitId: 'x', at: 1 }, { id: 'b', kind: 'exam', target: 'en', setId: 's1', questionId: 'q', at: 1 }, { id: 'c', kind: 'focus', target: 'ja', focusPack: 'ja-pairs', unitId: 'x', at: 1 }],
      vocab: { 'en:entrance': { target: 'en', word: 'entrance', packId: 'daily-life', addedAt: 1, lastReviewed: 2, srs: { due: 5, reps: 1 } } },
      history: [{ target: 'en', packId: 'daily-life', episodeId: 'mamak_order' }],
    } as unknown as Profile;
    const before = JSON.stringify(profile);
    expect(quickLearner(profile, 'en', () => 5, 10)).toEqual({ band: 3, weakPacks: ['articles'], weakParts: [5], dueWords: ['daily-life/entrance'], played: ['daily-life/mamak_order'], mistakes: 2 });
    expect(JSON.stringify(profile)).toBe(before);
  });
});

describe('one class after another', () => {
  it('leaves out what the last two classes used', () => {
    for (const t of TARGET_LANGS) {
      let history: QuickHistory = [];
      for (let i = 0; i < 6; i++) {
        const plan = planQuick(base, content[t].pool, NO_LEARNER, history, seededRng(i + 11))!;
        const items = new Set(plan.parts.slice(0, -1).flatMap((p) => p.steps.flatMap(itemsOf)));
        const last = new Set(history.slice(0, 2).flatMap((h) => h.items));
        expect([...items].filter((x) => last.has(x)), `${t} class ${i + 1}`).toEqual([]);
        const same = plan.parts.flatMap((p) => p.keys).filter((k) => /^(grammar|roleplay|arena|episode|email|talk):/.test(k) && history.slice(0, 2).some((h) => h.keys.includes(k)));
        expect(same, `${t} class ${i + 1}`).toEqual([]);
        history = remember(plan, history);
      }
      expect(history.length).toBe(6);
    }
  });
  it('swaps one part for another of its kind or of another kind, and leaves the rest', () => {
    const { pool } = content.ja;
    const plan = planQuick(base, pool, NO_LEARNER, [], seededRng(5))!;
    plan.parts.forEach((p, i) => {
      if (!CORE_KINDS.includes(p.kind)) return;
      for (const kind of [p.kind, 'speak', 'act', 'drill'] as const) {
        const x = swapPart(plan, i, pool, kind, NO_LEARNER, [], seededRng(9));
        if (!x) continue;
        expect(x.parts[i]).toMatchObject({ kind, minutes: p.minutes });
        expect(x.parts[i].steps).not.toEqual(p.steps);
        expect(x.parts.filter((_, k) => k !== i)).toEqual(plan.parts.filter((_, k) => k !== i));
      }
    });
  });
});

describe('the class in hand', () => {
  it('moves from part to part and reads back; anything malformed is no class', () => {
    const plan = planQuick(base, content.en.pool, NO_LEARNER, [], seededRng(2))!;
    const a = goPart(freshQuick(plan), 0, 1000);
    const b = goPart(a, 1, 5000);
    expect([a.started, b.started, b.since, b.part, b.done]).toEqual([1000, 1000, 5000, 1, [0]]);
    expect(goPart(b, 99, 6000).part).toBe(plan.parts.length - 1);
    expect(minutesAfter(plan, 0)).toBe(60 - plan.parts[0].minutes);
    expect(parseQuick(JSON.stringify(b))).toEqual(b);
    for (const bad of [null, '', '{', '{}', JSON.stringify({ ...b, part: 99 }), JSON.stringify({ ...b, plan: { ...plan, target: 'xx' } }), JSON.stringify({ ...b, plan: { ...plan, parts: [{ kind: 'speak' }] } })]) expect(parseQuick(bad)).toBeNull();
    expect(parsePlan({ ...plan, parts: [{ ...plan.parts[1], steps: [{ kind: 'cards', task: 'nope', cards: [{}] }] }] })).toBeNull();
  });
  it('has its own addresses', () => {
    expect(parseRoute(href.quick())).toEqual({ name: 'quick', view: undefined });
    expect(parseRoute(href.quick('now'))).toEqual({ name: 'quick', view: 'now' });
    expect(parseRoute('#/quick/cards/2')).toEqual({ name: 'quick', view: 'cards', step: 2 });
  });
  it('names every part, tip, card, pace, topic and focus in the three interface languages', () => {
    const keys = [
      ...['warmup', 'break', 'check', ...CORE_KINDS].flatMap((k) => [`quick.part.${k}`, `quick.tip.${k}`]),
      ...TASKS.flatMap((k) => [`quick.talk.${k}`, `quick.how.${k}`]),
      ...QUICK_PACES.flatMap((k) => [`quick.pace.${k}`, `quick.paceAbout.${k}`]),
      ...QUICK_TOPICS.map((k) => `quick.topic.${k}`),
      ...QUICK_FOCUS.map((k) => `quick.focus.${k}`),
    ];
    const en = Object.keys(ui('en')).filter((k) => k.startsWith('quick.'));
    for (const l of ['en', 'ja', 'ms']) {
      const s = ui(l);
      expect([...keys, ...en].filter((k) => !s[k]), l).toEqual([]);
    }
  });
});
