import { beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { TagSet } from '../../src/engine/tags';
import type { InkChoice } from '../../src/engine/runner';
import { Player } from '../../src/app/player';
import { replyQuestions } from '../../src/replies/practice';
import { HIGH_KINDS, ladderOf, LOW_KINDS, mixReplies, notThese, pickTrap, trapWhy } from '../../src/replies/traps';
import type { Band, ContentIndex, PackData, Trap } from '../../src/content/types';
import { getProfile, update } from '../../src/store';

const choice = (index: number, text: string, tags: string[]): InkChoice => ({ index, text, tags: new TagSet(tags) });
const trap = (text: string, bands: Band[], extra: Partial<Trap> = {}): Trap => ({ text, bands, tone: 'warm', kind: bands[0] <= 2 ? 'grammar' : 'face', why: { en: 'because', ja: 'だから' }, ...extra });
const choices = [
  choice(0, 'Can you send it?', ['tone: warm', 'lvl: 1', 'ladder: ask']),
  choice(1, 'Could you send it?', ['tone: warm', 'lvl: 2', 'ladder: ask']),
  choice(2, 'Send it.', ['tone: blunt', 'lvl: 1']),
];
const seq = () => { let x = 0.37; return () => (x = (x * 9301 + 0.49297) % 1); };

describe('wrong replies', () => {
  it('picks one for the band, or none', () => {
    const list = [trap('low', [1, 2]), trap('high', [3, 4])];
    expect(pickTrap(list, 2, () => 0.99)?.text).toBe('low');
    expect(pickTrap(list, 4, () => 0)?.text).toBe('high');
    expect(pickTrap([list[0]], 3)).toBeUndefined();
    expect(pickTrap(undefined, 1)).toBeUndefined();
  });
  it('mixes it in with every story choice kept, in changing places', () => {
    const rng = seq();
    const places = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const mixed = mixReplies(choices, trap('x', [1, 2]), rng);
      expect(mixed).toHaveLength(4);
      expect(mixed.flatMap((r) => (r.kind === 'choice' ? [r.choice.index] : [])).sort()).toEqual([0, 1, 2]);
      places.add(mixed.findIndex((r) => r.kind === 'trap'));
    }
    expect(places.size).toBe(4);
    expect(ladderOf(choices)).toBe('ask');
  });
  it('explains every option that did not work, whichever reply was picked', () => {
    const t = trap('x', [1, 2]);
    expect(notThese(choices, choices[1], false, { trap: t, tried: false }).map((n) => n.text)).toEqual(['x', 'Send it.']);
    expect(notThese(choices, choices[2], false, { trap: t, tried: true })).toEqual([{ text: 'x', trap: t, tried: true }]);
    expect(trapWhy(t, 'ja')).toBe('だから');
    expect(trapWhy(t, 'ms')).toBe('because');
  });
});

describe('wrong replies in the content', () => {
  const index = JSON.parse(fs.readFileSync('public/content/index.json', 'utf8')) as ContentIndex;
  for (const target of index.targets) {
    const packs = index.byTarget[target].packs.map((p) => JSON.parse(fs.readFileSync(`public/content/${target}/packs/${p.id}.json`, 'utf8')) as PackData);
    const all = packs.flatMap((p) => Object.values(p.traps ?? {}).flat());
    if (!all.length) continue; // Malay and Japanese follow in the next change
    it(`${target}: every key moment outside the tutorial has a plain one and a subtle one`, () => {
      for (const p of packs) for (const key of Object.keys(p.ladders)) {
        if (p.id === 'tutorial') { expect(p.traps?.[key]).toBeUndefined(); continue; }
        for (const b of [1, 2, 3, 4] as Band[]) expect(pickTrap(p.traps?.[key], b), `${target} ${p.id}/${key} band ${b}`).toBeTruthy();
      }
      expect(all.filter((x) => x.bands[0] <= 2).every((x) => LOW_KINDS.includes(x.kind))).toBe(true);
      expect(all.filter((x) => x.bands[0] >= 3).every((x) => HIGH_KINDS.includes(x.kind))).toBe(true);
    });
    it(`${target}: at band 4 the wrong reply is not usually the shortest or the longest`, () => {
      // Against the two graded replies on screen with it (chance is one in three); otherwise size alone gives it away.
      let shortest = 0;
      let longest = 0;
      let n = 0;
      for (const p of packs) for (const [key, list] of Object.entries(p.traps ?? {})) for (const x of list) {
        if (x.bands[0] < 3) continue;
        const right = [p.ladders[key]['3'].text.length, p.ladders[key]['4'].text.length];
        n++;
        if (x.text.length < Math.min(...right)) shortest++;
        if (x.text.length > Math.max(...right)) longest++;
      }
      expect(shortest / n).toBeLessThan(0.45);
      expect(longest / n).toBeLessThan(0.45);
    });
  }
});

describe('a wrong reply in a scene', () => {
  const index = JSON.parse(fs.readFileSync('public/content/index.json', 'utf8')) as ContentIndex;
  const pack = JSON.parse(fs.readFileSync('public/content/en/packs/office.json', 'utf8')) as PackData;
  const episode = index.byTarget.en.packs.find((p) => p.id === 'office')!.chapters.flatMap((c) => c.episodes)[0];
  let spoken: string[];
  let player: Player;
  /** Play on until a moment with a wrong reply on offer. */
  const toTrap = () => {
    for (let i = 0; i < 200; i++) {
      const it = player.interaction;
      if (it.kind === 'choices' && it.replies) return it;
      if (it.kind === 'continue') player.advance();
      else if (it.kind === 'choices') player.choose(it.choices.find((c) => c.tags.has('correct') || c.tags.has('ladder')) ?? it.choices[0]);
      else if (it.kind === 'speak') player.rateSpeech('smooth');
      else if (it.kind === 'game') player.finishGame({ score: 1, mistakes: [] });
      else player.nextScene();
    }
    throw new Error('no wrong reply met');
  };
  beforeEach(() => {
    spoken = [];
    update('level', (l) => ({ ...l, band: 3 }));
    player = new Player({ index, pack, packId: 'office', episode, storyJson: pack.stories[episode.story].en, say: (t) => spoken.push(t), onChange: () => {} });
    player.startAt(0);
  });

  it('stays at the choice, is never spoken, and is offered again as practice', () => {
    const it1 = toTrap();
    const bad = it1.replies!.flatMap((r) => (r.kind === 'trap' ? [r.trap] : []))[0];
    const items = player.items.length;
    player.tryTrap();
    player.tryTrap(); // a second tap does nothing
    const it2 = player.interaction;
    expect(it2.kind === 'choices' && it2.tried).toBe(true);
    expect(player.items.length).toBe(items);
    expect(player.weak).toHaveLength(1);
    expect(player.weak[0]).toMatchObject({ reason: 'trap', text: bad.text, why: bad.why });
    expect(player.weak[0].better).toBeTruthy();
    expect(player.session.signals.at(-1)).toMatchObject({ kind: 'choice', value: 0 });
    const good = it1.choices.find((c) => c.tags.has('ladder'))!;
    player.choose(good);
    if (player.interaction.kind === 'speak') player.rateSpeech('smooth');
    const card = player.items.find((i) => i.kind === 'ladder');
    expect(card?.kind === 'ladder' && card.not?.find((n) => n.tried)?.text).toBe(bad.text);
    expect(spoken).not.toContain(bad.text);
    const qs = replyQuestions(player.weak, pack.ladders, getProfile().level.band, () => 'Someone', seq());
    expect(qs.find((q) => q.kind === 'works')!.explain.why).toEqual(bad.why);
  });
  it('explains the wrong reply even when the right one is picked first', () => {
    const at = toTrap();
    player.choose(at.choices.find((c) => c.tags.has('ladder'))!);
    if (player.interaction.kind === 'speak') player.rateSpeech('smooth');
    const card = player.items.find((i) => i.kind === 'ladder');
    expect(card?.kind === 'ladder' && card.not?.some((n) => n.trap && !n.tried)).toBe(true);
    expect(player.weak).toHaveLength(0);
  });
});
