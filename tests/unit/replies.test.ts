import { describe, expect, it } from 'vitest';
import { weakReply } from '../../src/app/player';
import { replyQuestions } from '../../src/replies/practice';
import { TagSet } from '../../src/engine/tags';
import type { InkChoice } from '../../src/engine/runner';
import type { Ladder } from '../../src/content/types';

const c = (index: number, text: string, ...tags: string[]) => ({ index, text, tags: new TagSet(tags) }) as unknown as InkChoice;
const loopChoices = [
  c(0, 'Anywhere is OK.', 'tone: neutral', 'lvl: 1'),
  c(1, 'Just wait. I am coming.', 'tone: blunt', 'lvl: 1'),
  c(2, 'No problem, I will walk to Gate B. Can you wait there?', 'tone: warm', 'lvl: 2', 'ladder: meeting_point'),
  c(3, 'No worries, I will walk over to Gate B. Could you wait near the taxi stand?', 'tone: warm', 'lvl: 3', 'ladder: meeting_point'),
];
const ladders: Record<string, Ladder> = {
  meeting_point: {
    '1': { text: 'I will walk to Gate B.', features: [] },
    '2': { text: 'No problem, I will walk to Gate B. Can you wait there?', features: ['softener', 'request'] },
    '3': { text: 'No worries, I will walk over. Could you wait near the taxi stand?', features: ['detail'] },
    '4': { text: 'That is fine, I will come over. Would you mind waiting by the taxi stand?', features: ['polite_request'] },
  },
};
const seq = () => { let x = 0.37; return () => (x = (x * 9301 + 0.49297) % 1); };

describe('weak replies', () => {
  it('a vague loop option is weak and points to the working reply nearest the student level', () => {
    const w = weakReply(loopChoices[0], loopChoices, true, 2, 'driver')!;
    expect(w.reason).toBe('loop');
    expect(w.better).toBe(loopChoices[2].text);
    expect(w.ladder).toBe('meeting_point');
    expect(w.others).toEqual([loopChoices[1].text]);
  });
  it('a blunt option is weak even outside a loop; a ladder reply is never weak', () => {
    expect(weakReply(loopChoices[1], loopChoices, false, 2)?.reason).toBe('blunt');
    expect(weakReply(loopChoices[2], loopChoices, true, 2)).toBeUndefined();
    expect(weakReply(loopChoices[0], loopChoices, false, 2)).toBeUndefined(); // neutral, not in a loop
  });
  it('builds three to five questions, and "longer" is never the right reason', () => {
    const w = weakReply(loopChoices[0], loopChoices, true, 2, 'driver')!;
    const qs = replyQuestions([w], ladders, 2, () => 'Driver', seq());
    expect(qs.length).toBeGreaterThanOrEqual(3);
    expect(qs.length).toBeLessThanOrEqual(5);
    const why = qs.find((q) => q.kind === 'why')!;
    expect(why.options[why.answer]).toBe('reply.reason.loop');
    const up = qs.find((q) => q.kind === 'up')!;
    expect(up.options[up.answer]).toBe(ladders.meeting_point['3'].text);
    for (const q of qs) expect(q.answer).toBeGreaterThanOrEqual(0);
  });
});
