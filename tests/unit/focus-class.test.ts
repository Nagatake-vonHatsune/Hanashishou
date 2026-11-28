// Focus class view (SPEC 8.2): the "Record for this learner" switch and the presenter-clicker key map.

import { beforeEach, describe, expect, it } from 'vitest';
import { dispatch, keyAction, registerKeys, type KeyHandlers } from '../../src/focus/keys';
import { draftFor, recordScored, recordsFor, recordTalk, saveDraft, unitRecord } from '../../src/focus/record';
import { getProfile, update } from '../../src/store';
import { initialLevel } from '../../src/level';

/** Everything of the learner's that a run could touch. Settings (the view, the switch) are not the learner's data. */
const learnerData = () => {
  const { settings: _s, ...rest } = getProfile();
  void _s;
  return JSON.parse(JSON.stringify(rest));
};

/** What a Focus screen does after an answer: ask the profile whether to record, then pass the answer on. */
const run = () => {
  const record = recordsFor(getProfile().settings);
  recordScored('tenses', 'ten-11', 3, 0, { record }); // a missed item one band above the learner: a mistake and a stretch signal
  recordScored('tenses', 'ten-02', 2, 1, { record });
  recordTalk('talk', 'small-talk', 2, 'smooth', { record });
  saveDraft('reschedule', 'Could we move the meeting to Thursday?', { record });
};

describe('Class view: Record for this learner', () => {
  beforeEach(() => {
    update('settings', (s) => ({ ...s, focusView: 'class', focusRecord: undefined }));
    update('level', () => initialLevel(2));
    update('mistakes', () => []);
    update('focus', () => ({ units: {}, drafts: { reschedule: 'my saved private draft' } }));
  });

  it('is off by default in class view, and always on in the phone view', () => {
    expect(recordsFor({})).toBe(true);
    expect(recordsFor({ focusView: 'personal' })).toBe(true);
    expect(recordsFor({ focusView: 'personal', focusRecord: false })).toBe(true);
    expect(recordsFor({ focusView: 'class' })).toBe(false);
    expect(recordsFor({ focusView: 'class', focusRecord: false })).toBe(false);
    expect(recordsFor({ focusView: 'class', focusRecord: true })).toBe(true);
  });

  it('switch off: a class run records nothing for the device learner', () => {
    expect(recordsFor(getProfile().settings)).toBe(false);
    const before = learnerData();
    run();
    expect(learnerData()).toEqual(before); // no level signal, no mistake, no unit result, no talk attempt, no draft
    expect(getProfile().level.recent).toHaveLength(0);
    expect(getProfile().mistakes).toHaveLength(0);
    expect(unitRecord('talk', 'small-talk')).toBeUndefined();
    expect(getProfile().focus.drafts.reschedule).toBe('my saved private draft');
  });

  it('switch off: the learner\'s saved email text is not shown on the class screen either', () => {
    expect(draftFor('reschedule', { record: false })).toBe('');
    expect(draftFor('reschedule')).toBe('my saved private draft');
  });

  it('switch on: class runs record as normal', () => {
    update('settings', (s) => ({ ...s, focusRecord: true }));
    expect(recordsFor(getProfile().settings)).toBe(true);
    run();
    expect(getProfile().mistakes.filter((m) => m.kind === 'focus')).toHaveLength(1); // the missed item
    expect(getProfile().level.recent.length).toBeGreaterThanOrEqual(2); // minigame accuracy and the speak-aloud rating
    expect(unitRecord('talk', 'small-talk')).toMatchObject({ tries: 1, right: 1 });
    expect(unitRecord('tenses', 'ten-11')).toMatchObject({ tries: 1, right: 0 });
    expect(getProfile().focus.drafts.reschedule).toBe('Could we move the meeting to Thursday?');
  });

  it('Redo my mistakes (the learner\'s own practice) never passes the switch and records as usual', () => {
    recordScored('tenses', 'ten-01', 2, 0, { signal: false });
    expect(getProfile().mistakes.filter((m) => m.kind === 'focus')).toHaveLength(1);
    expect(unitRecord('tenses', 'ten-01')).toMatchObject({ tries: 1 });
  });
});

describe('Focus key map (keyboard and presenter clicker)', () => {
  const cls = { classView: true };
  const phone = { classView: false };
  const types = (keys: string[], o = cls) => keys.map((k) => keyAction(k, o)?.type);

  it('→ / Space / PageDown are next, ← / PageUp are back', () => {
    expect(types(['ArrowRight', ' ', 'PageDown'])).toEqual(['next', 'next', 'next']);
    expect(types(['ArrowLeft', 'PageUp'])).toEqual(['back', 'back']);
  });

  it('1 to 4 choose (0-based), and nothing else is a number', () => {
    expect(['1', '2', '3', '4'].map((k) => keyAction(k, cls))).toEqual([0, 1, 2, 3].map((n) => ({ type: 'choose', n })));
    expect(keyAction('5', cls)).toBeNull();
    expect(keyAction('0', cls)).toBeNull();
  });

  it('R reveals, P plays, H hides or shows the support text, in either case', () => {
    expect(types(['r', 'R'])).toEqual(['reveal', 'reveal']);
    expect(types(['p', 'P'])).toEqual(['play', 'play']);
    expect(types(['h', 'H'])).toEqual(['support', 'support']);
  });

  it('Enter goes on, and unrelated keys do nothing', () => {
    expect(keyAction('Enter', cls)).toEqual({ type: 'enter' });
    expect(types(['a', 'Tab', 'Escape', 'ArrowUp', 'ArrowDown', 'Home'])).toEqual([undefined, undefined, undefined, undefined, undefined, undefined]);
  });

  it('on the phone only 1 to 4 and Enter work: Space, arrows and letters keep their normal jobs', () => {
    expect(types(['1', '4', 'Enter'], phone)).toEqual(['choose', 'choose', 'enter']);
    expect(types([' ', 'ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 'r', 'p', 'h'], phone)).toEqual(Array(8).fill(undefined));
  });

  it('keys go to the most recent screen that handles them, and H is handled by the screen itself', () => {
    const log: string[] = [];
    const item: KeyHandlers = { next: () => log.push('item.next'), choose: (n) => log.push(`item.choose${n}`), reveal: () => log.push('item.reveal') };
    const round: KeyHandlers = { back: () => log.push('round.back'), next: () => log.push('round.next') };
    const off1 = registerKeys({ current: round });
    const off2 = registerKeys({ current: item });
    dispatch({ type: 'next' }, () => log.push('support'));
    dispatch({ type: 'back' }, () => log.push('support'));
    dispatch({ type: 'choose', n: 2 }, () => log.push('support'));
    dispatch({ type: 'support' }, () => log.push('support'));
    expect(dispatch({ type: 'play' }, () => undefined)).toBe(false); // nobody plays audio here
    off2();
    dispatch({ type: 'next' }, () => undefined);
    off1();
    expect(dispatch({ type: 'next' }, () => undefined)).toBe(false);
    expect(log).toEqual(['item.next', 'round.back', 'item.choose2', 'support', 'round.next']);
  });
});
