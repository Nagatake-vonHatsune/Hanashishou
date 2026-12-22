// The action line and the gentle nudge (src/nudge): when a tip is due, where it goes, that every kind of action has its line in
// the three interface languages, and what a scene outlines and shows as the step the student is at.
import { describe, expect, it } from 'vitest';
import { NUDGE, nudgeDue, nudgePlace, nudgeWait } from '../../src/nudge/nudge';
import { bare } from '../../src/nudge/steps';
import { ACTION_ICON } from '../../src/nudge/ActionLine';
import { pathStep, type GuideKind } from '../../src/nodes/Guide';
import { readNow } from '../../src/nodes/Interaction';
import type { Item, Player } from '../../src/app/player';
import en from '../../content/lang/en/ui.json';
import ja from '../../content/lang/ja/ui.json';
import ms from '../../content/lang/ms/ui.json';

describe('nudge timing', () => {
  it('waits 20 seconds, longer for a long text, never more than a minute', () => {
    expect(nudgeWait(0)).toBe(20_000);
    expect(nudgeWait(NUDGE.free + 100)).toBe(30_000);
    expect(nudgeWait(5000)).toBe(60_000);
  });
  it('is due only after the wait, and never in the rest after a tip', () => {
    expect(nudgeDue(19_999, 0, 0, 0)).toBe(false);
    expect(nudgeDue(20_000, 0, 0, 0)).toBe(true);
    expect(nudgeDue(20_000, 0, 0, NUDGE.free + 50)).toBe(false);
    expect(nudgeDue(100_000, 0, 120_000, 0)).toBe(false);
  });
  it('rests two minutes after a tip, longer after one the student closed', () => {
    expect(NUDGE.rest).toBeGreaterThanOrEqual(120_000);
    expect(NUDGE.closedRest).toBeGreaterThan(NUDGE.rest);
  });
  it('goes under the target, above it, or at the bottom', () => {
    expect(nudgePlace({ top: 200, bottom: 400 }, 60, 800)).toEqual({ top: 412, side: 'below' });
    expect(nudgePlace({ top: 500, bottom: 780 }, 60, 800)).toEqual({ top: 428, side: 'above' });
    expect(nudgePlace({ top: 20, bottom: 790 }, 60, 800)).toEqual({ top: 732, side: 'bottom' });
  });
});

describe('action lines', () => {
  const strings = { en, ja, ms } as Record<string, Record<string, string>>;
  it('has every line and tip in English, Japanese and Malay, naming the same things', () => {
    const own = ['find', 'correct', 'spot', 'read']; // these always bring the screen's own wording
    const keys = [...Object.keys(ACTION_ICON).filter((k) => !own.includes(k)).map((k) => `action.${k}`), ...Object.keys(en).filter((k) => /^(nudge|guide\.path|guide\.choose|opt\.nudge)/.test(k))];
    expect(keys.length).toBeGreaterThan(40);
    for (const l of ['en', 'ja', 'ms'])
      for (const k of keys) {
        expect(strings[l][k], `${l} ${k}`).toBeTruthy();
        for (const v of ['{btn}', '{who}']) expect(strings[l][k].includes(v), `${l} ${k} ${v}`).toBe(strings.en[k].includes(v));
      }
  });
  it('names a button without its icons', () => {
    expect(bare('🔊 Listen')).toBe('Listen');
    expect(bare('Continue ▶')).toBe('Continue');
    expect(bare('▶ シーン開始')).toBe('シーン開始');
    expect(bare('🤔 I\'m not sure')).toBe("I'm not sure");
  });
});

describe('a turn in a scene', () => {
  it('puts every kind of step on the path: scene, their line, your turn, done', () => {
    const at = (k: GuideKind) => pathStep(k);
    expect([at('start'), at('predict')]).toEqual([0, 0]);
    expect(at('continue')).toBe(1);
    expect([at('choose'), at('recall'), at('speak'), at('game.sentence_builder')]).toEqual([2, 2, 2, 2]);
    expect(at('end')).toBe(3);
  });
  it('outlines what to read now', () => {
    const line = (id: string) => ({ kind: 'line', id, speaker: 'Aina', text: id }) as unknown as Item;
    const you = { kind: 'you', id: 'y', text: 'y' } as unknown as Item;
    const player = (kind: string, items: Item[], start = false) => ({ interaction: { kind, start }, items }) as unknown as Player;
    const ids = (p: Player, g?: 'full' | 'minimal') => readNow(p, g).map((i) => (i as unknown as { id: string }).id);
    expect(ids(player('continue', [line('a'), line('b')]))).toEqual(['b']);
    expect(ids(player('continue', [line('a'), line('b')]), 'minimal')).toEqual([]);
    expect(ids(player('continue', [line('a')], true))).toEqual([]);
    expect(ids(player('choices', [line('a'), you, line('b'), line('c')]))).toEqual(['b', 'c']);
    expect(ids(player('choices', [line('a'), you]))).toEqual([]);
  });
});
