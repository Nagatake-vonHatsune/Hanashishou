import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { checkPartner } from '../../scripts/freetalk-content';
import { goalDone, goalItem, goalsFor, lineAbove, lineAt, nextSkill, review, ScriptedPartner, skillsUsed } from '../../src/freetalk/engine';
import { asksRepeat, buysTime, isQuestion, normal, polarity, saysBye } from '../../src/freetalk/match';
import type { TargetLang } from '../../src/content/types';
import { PARTNER_KINDS, type Move, type Partner, type Place } from '../../src/freetalk/types';
import { buildPrompt, ownName, parseWords, wordsToPractise, type PromptChoice } from '../../src/freetalk/prompt';
import { keyWords, parts, spoken } from '../../src/freetalk/words';
import type { VocabEntry } from '../../src/store';

const LANGS: TargetLang[] = ['en', 'ms', 'ja'];
const read = (lang: TargetLang) => {
  const dir = path.resolve(import.meta.dirname, '../../content/freetalk', lang);
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Place);
};
const all = Object.fromEntries(LANGS.map((l) => [l, read(l)])) as Record<TargetLang, Place[]>;
const places = all.en;
const partner = (place: string, id: string) => places.find((p) => p.id === place)!.partners.find((p) => p.id === id)!;
const seeded = (seed: number) => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};
const talk = (p: Partner, situation: string, seed = 5, length: 'short' | 'long' = 'short', lang: TargetLang = 'en') =>
  new ScriptedPartner(p, p.situations.find((s) => s.id === situation)!, { rng: seeded(seed), length, lang });

/** Plays a talk to its end with random choices; throws on a dead end, an endless talk or an unfilled fact. */
function play(p: Partner, situation: string, seed: number, length: 'short' | 'long') {
  const r = seeded(seed * 31 + 7);
  const t = talk(p, situation, seed, length);
  const said: string[] = [];
  let circles = 0;
  const hear = (turn: ReturnType<ScriptedPartner['start']>) => {
    if (turn.how === 'circle') circles++;
    for (const l of turn.lines) {
      if (/[{}]/.test(`${l.en}${l.ja}${l.ms}`)) throw new Error(`unfilled fact in "${l.en}"`);
      said.push(l.en);
    }
  };
  hear(t.start(seed % 2 ? 'them' : 'you'));
  for (let n = 0; !t.over; n++) {
    if (n > 60) throw new Error(`${p.id}/${situation} seed ${seed} does not end`);
    const o = t.options();
    const pool: Move[] = [...o.replies, ...o.replies, ...(r() < 0.4 || !o.replies.length ? o.asks : []), ...(r() < 0.3 || !o.replies.length ? o.topics : []), ...(r() < 0.2 ? o.back : []), ...(n > 8 ? o.byes : [])].map((x) => x.move);
    const pick = (pool.length ? pool : o.byes.map((b) => b.move))[Math.floor(r() * (pool.length || o.byes.length))];
    if (!pick) throw new Error(`${p.id}/${situation} seed ${seed}: nothing to say`);
    hear(t.respond(pick));
  }
  return { said, circles };
}

describe.each(LANGS)('free talk content (%s)', (lang) => {
  const mine = all[lang];
  it('starts with a place to eat and its staff, stranger, colleague and friend', () => {
    expect(mine[0].id).toBe(lang === 'ja' ? 'izakaya' : 'mamak');
    expect(mine[0].partners.map((p) => p.id)).toEqual(['staff', 'stranger', 'colleague', 'friend']);
  });
  it('has as many places, people and ideas as English', () => {
    const count = (ps: Place[]) => ps.map((pl) => pl.partners.map((p) => [p.id, p.topics.length, p.situations.length, p.topics.flatMap((t) => [...t.beats, ...(t.later ?? [])].flatMap((b) => b.replies)).length]));
    expect(count(mine)).toEqual(count(places));
  });
  it('has at least a dozen places, someone of every kind, and the same kind of person as in English', () => {
    const who = (ps: Place[]) => ps.flatMap((pl) => pl.partners.map((p) => `${p.id} ${p.kind}`));
    expect(mine.length).toBeGreaterThanOrEqual(12);
    for (const k of PARTNER_KINDS) expect(who(mine).filter((x) => x.endsWith(` ${k}`)).length).toBeGreaterThanOrEqual(4);
    expect(who(mine)).toEqual(who(places));
  });
  it('gives something to try with everyone, possible in every situation and never a line that jars', () => {
    for (const p of mine.flatMap((x) => x.partners)) {
      expect(p.goals?.length, p.id).toBe(2);
      for (const s of p.situations) expect(goalsFor(p, s).length, `${p.id}/${s.id}`).toBeGreaterThan(0);
      for (const g of p.goals!) for (const h of g.hits) expect((goalItem(p, h) as { off?: unknown }).off, `${p.id} ${h}`).toBe(undefined);
    }
  });
  it('passes the content checks', () => {
    const errors: string[] = [];
    for (const pl of mine) for (const p of pl.partners) checkPartner(p, `${pl.id}/${p.id}`, ['en', 'ja', 'ms'], (w, m) => errors.push(`${w}: ${m}`), lang);
    expect(errors).toEqual([]);
  });
  it('the learner speaks the language being learnt, and every note teaches that language', () => {
    const say = JSON.stringify(mine.map((pl) => pl.partners.map((p) => [p.greet, p.goodbye, p.topics].flat(9)))).match(/"say":\{"1":"[^"]+"/g)!;
    const han = say.filter((x) => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(x.slice(12)));
    expect(han.length).toBe(lang === 'ja' ? say.length : 0);
    if (lang !== 'en') {
      const eng = all.en.flatMap((pl) => pl.partners).flatMap((p) => p.topics).flatMap((t) => [...t.beats, ...(t.later ?? [])]).flatMap((b) => b.replies).map((r) => r.note?.en ?? r.off?.en).filter(Boolean);
      const notes = mine.flatMap((pl) => pl.partners).flatMap((p) => p.topics).flatMap((t) => [...t.beats, ...(t.later ?? [])]).flatMap((b) => b.replies).map((r) => r.note?.en ?? r.off?.en).filter(Boolean);
      expect(notes.filter((n) => eng.includes(n) && /"[A-Z]/.test(n!))).toEqual([]);
    }
  });
  it('finds the idea behind its own lines when they are typed: at least 97 in 100', () => {
    let right = 0;
    let n = 0;
    const missed: string[] = [];
    for (const pl of mine) for (const p of pl.partners) for (const t of p.topics) for (const b of [...t.beats, ...(t.later ?? [])]) {
      const partnerNow = new ScriptedPartner(p, p.situations[0], { rng: () => 0.5, lang });
      Object.assign(partnerNow, { stage: 'talk', topic: t, pending: b, visited: [t.id] }); // straight to this question
      for (const r of b.replies) for (const line of Object.values(r.say)) {
        n++;
        const m = partnerNow.interpret(line!);
        if (m?.kind === 'reply' && m.id === r.id) right++;
        else missed.push(`${p.id}/${t.id}/${b.id}/${r.id}: ${line}`);
      }
    }
    expect(right / n, missed.join('\n')).toBeGreaterThan(0.97);
  });
  it('a higher level is not just a longer line, and many carry a note on why it works', () => {
    const len = (x: string) => (lang === 'ja' ? x.length / 2.5 : x.split(/\s+/).length);
    const both = mine.flatMap((x) => x.partners).flatMap((p) => p.topics.flatMap((t) => [...t.beats, ...(t.later ?? [])]).flatMap((b) => b.replies)).filter((r) => r.say[2] && r.say[3]);
    expect(both.length).toBeGreaterThan(100);
    expect(both.reduce((k, r) => k + len(r.say[3]!) - len(r.say[2]!), 0) / both.length).toBeLessThanOrEqual(2.5);
    expect(both.filter((r) => r.note).length / both.length).toBeGreaterThan(0.4);
  });
  it('shows a few key words that the idea really uses, none inside another', () => {
    for (const p of mine.flatMap((x) => x.partners)) for (const r of p.topics.flatMap((t) => t.beats).flatMap((b) => b.replies)) {
      const k = keyWords(r, 3, lang);
      expect(k.length).toBeGreaterThan(0);
      expect(k.length).toBeLessThanOrEqual(3);
      expect(k.some((a) => k.some((b) => a !== b && b.includes(a)))).toBe(false);
    }
  });
  it('talks always end, never get stuck, never show an empty fact, and nearly all differ', () => {
    for (const p of mine.flatMap((x) => x.partners)) {
      for (const s of p.situations) for (let seed = 1; seed <= 40; seed++) play(p, s.id, seed, seed % 3 ? 'short' : 'long');
      const runs = Array.from({ length: 40 }, (_, i) => play(p, p.situations[0].id, i + 1, 'long'));
      expect(new Set(runs.map((r) => r.said.join('|'))).size).toBeGreaterThan(30);
      expect(runs.filter((r) => r.circles > 0).length).toBeGreaterThan(10);
    }
  });
});

describe('the content checks', () => {
  it('the checks catch a broken link, an unknown fact and a missing meaning', () => {
    const p = structuredClone(partner('mamak', 'staff'));
    p.topics[0].beats[0].replies[0].next = 'nowhere';
    p.topics[0].beats[0].say[0] = { en: 'Hello {ghost}', ja: 'x' };
    const errors: string[] = [];
    checkPartner(p, 'x', ['en', 'ja', 'ms'], (_w, m) => errors.push(m));
    expect(errors.some((e) => e.includes('"nowhere"'))).toBe(true);
    expect(errors.some((e) => e.includes('{ghost}'))).toBe(true);
    expect(errors.some((e) => e.includes('needs ms text'))).toBe(true);
  });
});

describe('a talk', () => {
  it('the same place opens differently with each partner', () => {
    const hellos = places[0].partners.flatMap((p) => p.situations.map((s) => s.hello.en));
    expect(new Set(hellos).size).toBe(hellos.length);
  });
  it('either side can start', () => {
    const them = talk(partner('mamak', 'staff'), 'late').start('them');
    expect(them.lines[0].en).toBe('Hello boss, still awake ah?');
    const t = talk(partner('mamak', 'staff'), 'late');
    expect(t.start('you').lines).toEqual([]);
    expect(t.options().replies.every((r) => r.move.kind === 'greet')).toBe(true);
    expect(t.respond(t.options().replies[0].move).lines.length).toBeGreaterThan(0);
  });
  it('remembers what was ordered', () => {
    const t = talk(partner('mamak', 'staff'), 'rush');
    t.start('them');
    t.respond({ kind: 'reply', id: 'nasi' });
    const turn = t.respond({ kind: 'reply', id: 'lime' });
    expect(turn.lines.at(-1)!.en).toBe('So, nasi goreng and iced lime juice. Eat here or take away?');
    expect(turn.lines.at(-1)!.ja).toMatch('ナシゴレン');
  });
  it('offers the bill only after an order', () => {
    const t = talk(partner('mamak', 'staff'), 'late');
    t.start('them');
    expect(t.options().topics.some((x) => x.id === 'bill')).toBe(false);
    for (const id of ['roti', 'water', 'here']) t.respond({ kind: 'reply', id });
    expect(t.options().topics.some((x) => x.id === 'bill')).toBe(true);
  });
  it('a question in the middle does not lose the thread: the partner answers, then asks again', () => {
    const t = talk(partner('mamak', 'staff'), 'rush');
    t.start('them');
    const turn = t.respond({ kind: 'ask', topic: 'order', id: 'long' });
    expect(turn.how).toBe('circle');
    expect(turn.lines.at(-1)!.en).toBe('So boss, eat what?');
    expect(t.options().replies.some((r) => r.id === 'roti')).toBe(true);
  });
  it('comes back to a question the learner walked away from', () => {
    const p = partner('mamak', 'friend');
    let came = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const t = talk(p, 'game', seed, 'long');
      t.start('them'); // "What happened to us out there?"
      t.respond({ kind: 'open', id: 'weekend' });
      for (let n = 0; n < 8 && !t.over; n++) {
        const o = t.options();
        const move = o.replies[0]?.move ?? o.asks[0]?.move ?? o.topics[0]?.move ?? o.byes[0].move;
        if (t.respond(move).lines.some((l) => l.en === p.dropped.en)) {
          came++;
          break;
        }
      }
    }
    expect(came).toBeGreaterThan(20);
  });
  it('leaves out topics that do not fit the situation', () => {
    const t = talk(partner('mamak', 'staff'), 'rush');
    t.start('them');
    expect(t.options().topics.some((x) => x.id === 'football')).toBe(false);
  });
  it('lets the learner talk on after the partner starts to say goodbye', () => {
    const t = talk(partner('mamak', 'colleague'), 'lunch', 3);
    t.start('them');
    let turn = { how: undefined as string | undefined };
    while (turn.how !== 'wrap') turn = t.respond((t.options().replies[0] ?? t.options().asks[0] ?? t.options().topics[0]).move) as typeof turn;
    const more = t.options().topics[0];
    if (more) {
      t.respond(more.move);
      expect(t.over).toBe(false);
    }
  });
});

describe("the learner's own words", () => {
  const typed = (place: string, id: string, situation: string, text: string) => {
    const t = talk(partner(place, id), situation);
    t.start('them');
    return t.interpret(text);
  };
  it('finds the idea behind a typed line', () => {
    expect(typed('mamak', 'staff', 'rush', 'i want roti canai please')).toEqual({ kind: 'reply', id: 'roti' });
    expect(typed('mamak', 'staff', 'rush', "What's good here?")).toEqual({ kind: 'reply', id: 'rec' });
    expect(typed('mamak', 'staff', 'rush', 'how long does it take')).toEqual({ kind: 'ask', topic: 'order', id: 'long' });
    expect(typed('mamak', 'friend', 'late', 'sorry, my meeting was too long')).toEqual({ kind: 'reply', id: 'sorry' });
    expect(typed('mamak', 'friend', 'quiet', 'Congratulations! That is great news')).toEqual({ kind: 'reply', id: 'congrats' });
    expect(typed('condo', 'neighbour', 'party', "I'm sorry, we were too loud")).toEqual({ kind: 'reply', id: 'sorry' });
    expect(typed('pantry', 'boss', 'monday', 'I just rested at home')).toEqual({ kind: 'reply', id: 'rest' });
  });
  it('takes a plain yes or no as the answer to the open question', () => {
    expect(typed('mamak', 'staff', 'late', 'yes')).toBeNull(); // "Eat what?" has no yes
    const t = talk(partner('mamak', 'colleague'), 'late');
    t.start('them');
    expect(typed('mamak', 'stranger', 'full', 'yes, thank you')).toEqual({ kind: 'reply', id: 'thanks' });
  });
  it('knows "say that again", buying time and goodbye at any point', () => {
    expect(typed('mamak', 'stranger', 'rain', 'Sorry, could you say that again?')).toEqual({ kind: 'repeat' });
    expect(typed('mamak', 'stranger', 'rain', 'hmm, let me think')).toEqual({ kind: 'time' });
    expect(typed('mamak', 'stranger', 'rain', 'I have to go, bye!')?.kind).toBe('bye');
  });
  it('asks once when it does not follow, then lets it go and moves on', () => {
    const p = partner('mamak', 'friend');
    const t = talk(p, 'late');
    t.start('them');
    const first = t.respond({ kind: 'free', text: 'purple bicycles dream quickly' });
    expect(first.how).toBe('lost');
    const second = t.respond({ kind: 'free', text: 'purple bicycles dream quickly' });
    expect(p.moveOn.some((l) => l.en === second.lines[0].en)).toBe(true);
    expect(t.over).toBe(false);
  });
  it('understands typed Malay', () => {
    const ms = (id: string, partnerId: string, situation: string, text: string) => {
      const t = talk(all.ms.find((x) => x.id === id)!.partners.find((x) => x.id === partnerId)!, situation, 5, 'short', 'ms');
      t.start('them');
      return t.interpret(text);
    };
    expect(ms('mamak', 'staff', 'rush', 'nak roti canai')).toEqual({ kind: 'reply', id: 'roti' });
    expect(ms('mamak', 'staff', 'rush', 'apa yang sedap kat sini?')).toEqual({ kind: 'reply', id: 'rec' });
    expect(ms('mamak', 'staff', 'rush', 'lama ke?')).toEqual({ kind: 'ask', topic: 'order', id: 'long' });
    expect(ms('mamak', 'friend', 'late', 'sori, mesyuarat aku lambat habis')).toEqual({ kind: 'reply', id: 'sorry' });
    expect(ms('condo', 'neighbour', 'party', 'maaf puan, kami bising sangat')).toEqual({ kind: 'reply', id: 'sorry' });
    expect(ms('mamak', 'stranger', 'rain', 'Maaf, boleh ulang?')).toEqual({ kind: 'repeat' });
    expect(ms('mamak', 'stranger', 'rain', 'hmm, biar saya fikir')).toEqual({ kind: 'time' });
    expect(ms('mamak', 'stranger', 'rain', 'Okey, saya kena balik. Jumpa lagi!')?.kind).toBe('bye');
    expect([polarity('Tak naklah', 'ms'), polarity('Boleh!', 'ms'), polarity('Tak apa', 'ms'), polarity('Boleh tak?', 'ms')]).toEqual(['no', 'yes', null, null]);
    expect([isQuestion('awak kerja di mana', 'ms'), isQuestion('saya suka teh', 'ms')]).toEqual([true, false]);
  });
  it('understands typed Japanese, which has no spaces', () => {
    const ja = (id: string, partnerId: string, situation: string, text: string) => {
      const t = talk(all.ja.find((x) => x.id === id)!.partners.find((x) => x.id === partnerId)!, situation, 5, 'short', 'ja');
      t.start('them');
      return t.interpret(text);
    };
    expect(ja('izakaya', 'staff', 'rush', 'ビールを一杯もらえますか')).toEqual({ kind: 'reply', id: 'beer' });
    expect(ja('izakaya', 'staff', 'rush', '何がおすすめ？')).toEqual({ kind: 'reply', id: 'rec' });
    expect(ja('izakaya', 'friend', 'late', 'ごめん、会議が長引いて')).toEqual({ kind: 'reply', id: 'sorry' });
    expect(ja('mansion', 'neighbour', 'party', '本当にすみません、うるさかったですよね')).toEqual({ kind: 'reply', id: 'sorry' });
    expect(ja('izakaya', 'stranger', 'rain', 'すみません、もう一度お願いします。')).toEqual({ kind: 'repeat' });
    expect(ja('izakaya', 'stranger', 'rain', 'ええと、ちょっと考えさせてください')).toEqual({ kind: 'time' });
    expect(ja('izakaya', 'stranger', 'rain', 'そろそろ帰ります')?.kind).toBe('bye');
    expect([polarity('いいえ、行きません', 'ja'), polarity('はい、行きます', 'ja'), polarity('大丈夫です', 'ja'), polarity('行きませんか？', 'ja')]).toEqual(['no', 'yes', null, null]);
    expect([isQuestion('どこに住んでいますか', 'ja'), isQuestion('いつもお茶です', 'ja')]).toEqual([true, false]);
    expect(normal('ＯＫ、行く！', 'ja')).toBe('ok行く');
  });
  it('the lines the buttons say for the learner are understood as what they are', () => {
    for (const [lang, again, time] of [['en', 'Sorry, could you say that again?', 'Hmm, let me think for a second.'], ['ms', 'Maaf, boleh ulang sekali lagi?', 'Hmm, biar saya fikir sekejap.'], ['ja', 'すみません、もう一度お願いします。', 'ええと、ちょっと考えさせてください。']] as const) {
      expect([asksRepeat(again, lang), buysTime(time, lang), saysBye(again, lang)]).toEqual([true, true, false]);
    }
  });
  it('reads yes, no and questions', () => {
    expect(polarity("I don't think so")).toBe('no');
    expect(polarity('Sure, why not')).toBe('yes');
    expect(polarity('roti canai')).toBeNull();
    expect(isQuestion('what do you do')).toBe(true);
    expect(isQuestion('I like tea')).toBe(false);
    expect(normal("I can't, thanks!")).toBe('i can not thanks');
  });
});

describe('after the talk', () => {
  it('picks the line for the level and the next one up', () => {
    const say = { 1: 'a', 2: 'b', 4: 'd' };
    expect(lineAt(say, 3)).toEqual({ text: 'b', lvl: 2 });
    expect(lineAbove(say, 2)).toEqual({ text: 'd', lvl: 4 });
    expect(lineAbove(say, 4)).toBeNull();
  });
  it('counts what the learner did and shows a line that jars first', () => {
    const t = talk(partner('mamak', 'friend'), 'late');
    t.start('them');
    t.respond({ kind: 'reply', id: 'deep' });
    t.respond({ kind: 'bye', id: 'bye' });
    while (!t.over) t.respond(t.options().replies[0]?.move ?? { kind: 'bye', id: 'bye' });
    const used = skillsUsed(t.log, true);
    expect(used.answer).toBeGreaterThan(0);
    expect(used.close).toBe(1);
    expect(nextSkill(used)).toBe('ask');
    expect(review(t.log, 2)[0].entry.item!.id).toBe('deep');
  });
});

describe('something to try', () => {
  it('is done once the learner says one of its lines, and not before', () => {
    const p = partner('mamak', 'friend');
    const t = talk(p, 'late');
    t.start('them');
    const g = p.goals!.find((x) => x.id === 'plan')!;
    expect(goalDone(p, g, t.log)).toBe(false);
    t.respond({ kind: 'open', id: 'weekend' });
    for (let n = 0; n < 6 && !goalDone(p, g, t.log); n++) {
      const r = t.options().replies;
      t.respond((r.find((x) => ['yes', 'ok'].includes(x.id)) ?? r[0] ?? t.options().asks[0] ?? t.options().topics[0]).move);
    }
    expect(goalDone(p, g, t.log)).toBe(true);
  });
});

describe('speech', () => {
  it('does not read stage directions aloud', () => {
    expect(spoken('*stirs her tea* Mm. This is good.')).toBe('Mm. This is good.');
    expect(parts('*waits* It is slow.')).toEqual([{ text: 'waits', action: true }, { text: 'It is slow.', action: false }]);
  });
});

describe('the practice prompt', () => {
  const word = (w: string, over: Partial<VocabEntry> = {}): VocabEntry => ({ word: w, packId: 'office', addedAt: 1, srs: { ease: 2.5, interval: 1, reps: 1, due: 10, lapses: 0 }, ...over });
  const choice: PromptChoice = { target: 'en', support: 'ja', band: 2, place: 'A mamak', partner: 'The waiter', situation: 'Lunch rush', words: ['order', 'less sweet'], aid: 'some', correct: 'end' };
  it('puts missed and due words first, only for the language being learnt', () => {
    const deck = { a: word('invoice', { addedAt: 9 }), b: word('postpone', { srs: { ease: 2, interval: 1, reps: 1, due: 99, lapses: 2 } }), c: word('mengemas kini', { target: 'ms' }), d: word('agenda', { lastReviewed: 5 }) };
    expect(wordsToPractise(deck, 'en', 50)).toEqual(['postpone', 'agenda', 'invoice']);
    expect(wordsToPractise(deck, 'ms', 50)).toEqual(['mengemas kini']);
  });
  it('holds the place, partner, level and words, in each interface language', () => {
    for (const ui of ['en', 'ja', 'ms'] as const) {
      const p = buildPrompt(choice, ui);
      for (const x of ['A mamak', 'The waiter', 'Lunch rush', 'B1', 'order', 'less sweet', 'finish']) expect(p).toContain(x);
      expect(p).not.toMatch(/\{\w+\}|undefined/);
    }
  });
  it('changes with the help level and leaves out what is empty', () => {
    expect(buildPrompt({ ...choice, aid: 'full' }, 'en')).toContain('two or three things I could say next');
    expect(buildPrompt({ ...choice, aid: 'none', correct: 'each' }, 'en')).toContain('one short correction');
    const bare = buildPrompt({ ...choice, words: [], situation: '' }, 'en');
    expect(bare).not.toContain('Words I am learning');
    expect(bare).not.toContain('Situation:');
  });
  it("says whose side the app's own descriptions are written from, so the AI app does not play the learner", () => {
    const p = buildPrompt({ ...choice, notes: true, partner: 'A friend, Wei Jie. Teases everyone.', situation: 'You are late.' }, 'en');
    const lines = p.split('\n');
    const note = lines.findIndex((l) => l.includes('"you" in it means me'));
    expect(note).toBeGreaterThan(0);
    expect(lines[note + 1]).toContain('Wei Jie');
    expect(lines[note + 2]).toContain('You are late.');
    expect(buildPrompt({ ...choice, notes: true }, 'ja')).toContain('学習者の私');
    expect(buildPrompt({ ...choice, notes: true }, 'ms')).toContain('bermaksud saya');
    expect(buildPrompt({ ...choice, words: [] }, 'en')).not.toContain('my words');
    expect([ownName('Wei Jie', 'A friend'), ownName('Waiter', 'The waiter'), ownName('Person at your table', 'A stranger'), ownName('健太', 'A friend'), ownName('店員さん', 'The waiter', '店員さん')]).toEqual(['Wei Jie', '', '', '健太', '']);
  });
  it('reads typed words with any comma and drops repeats', () => {
    expect(parseWords('order, bill、 bill ;less sweet,,')).toEqual(['order', 'bill', 'less sweet']);
  });
});
