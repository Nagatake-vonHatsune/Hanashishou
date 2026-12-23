// The scripted partner: runs a free talk from the written content, offline. After each thing the learner says, it
// reacts, then chooses what a person would do next: follow the thread, come back to a question the learner left, bring
// up something said earlier, start a topic of its own, or leave room for the learner. Pure apart from the random
// source, so the same seed gives the same talk in a test.

import { asksRepeat, bestMatch, buysTime, mostlyBye, normal, saysBye, type Candidate } from './match';
import type { Band, TargetLang } from '../content/types';
import type { Ask, Beat, Goal, Levels, Line, Move, Options, Partner, Reply, Say, Situation, TalkPartner, Topic, Turn } from './types';

export const LENGTHS = { short: 7, long: 14 } as const;
export type TalkLength = keyof typeof LENGTHS;

/** Turns that must pass before the partner circles back to something. */
const GAP = 2;

export interface LogEntry {
  move: Move;
  /** What the learner's line was, from the content (absent for their own words that nothing matched). */
  item?: Say & Partial<Reply>;
  own?: string;
  turn: number;
}

/** The line for a level: the learner's own, else the nearest one below, else the lowest there is. */
export function lineAt(say: Levels, band: Band): { text: string; lvl: Band } {
  const lvls = (Object.keys(say).map(Number) as Band[]).filter((n) => say[`${n}`]).sort();
  const lvl = [...lvls].reverse().find((n) => n <= band) ?? lvls[0];
  return { text: say[`${lvl}`] ?? '', lvl };
}

/** The next line up from a level, if this idea has one. */
export function lineAbove(say: Levels, lvl: Band): { text: string; lvl: Band } | null {
  const up = (Object.keys(say).map(Number) as Band[]).filter((n) => n > lvl && say[`${n}`]).sort()[0];
  return up ? { text: say[`${up}`]!, lvl: up } : null;
}

export class ScriptedPartner implements TalkPartner {
  readonly log: LogEntry[] = [];
  private facts: Record<string, Line> = {};
  private done = new Set<string>(); // "<topic>/<beat or ask>"
  private visited: string[] = [];
  private topic: Topic | null = null;
  private pending: Beat | null = null;
  private owed: { topic: Topic; beat: Beat; at: number }[] = [];
  private turn = 0;
  private limit: number;
  private lastTopicAt: Record<string, number> = {};
  private stage: 'greeting' | 'talk' | 'wrap' | 'over' = 'greeting';
  private misses = 0;
  private floors = 0;
  private held = false;
  private last: Line[] = [];
  private picks = new Map<Line[], number>();
  private readonly topics: Topic[];
  private readonly partner: Partner;
  private readonly situation: Situation;
  private readonly rng: () => number;
  /** The language the learner is speaking, for understanding what they type. */
  private readonly lang: TargetLang;

  constructor(partner: Partner, situation: Situation, opts: { length?: TalkLength; rng?: () => number; lang?: TargetLang } = {}) {
    this.partner = partner;
    this.situation = situation;
    this.rng = opts.rng ?? Math.random;
    this.lang = opts.lang ?? 'en';
    this.topics = partner.topics.filter((t) => !situation.without?.includes(t.id));
    this.facts = { ...(situation.set ?? {}) };
    this.limit = LENGTHS[opts.length ?? 'short'];
  }

  // ---------- the learner's side ----------

  options(): Options {
    const none: Options = { replies: [], asks: [], topics: [], back: [], byes: [] };
    if (this.stage === 'over') return none;
    if (this.stage === 'greeting') return { ...none, replies: this.partner.greet.map((g) => ({ ...g, move: { kind: 'greet', id: g.id } })) };
    const topics = this.topics
      .filter((t) => t.open && !this.visited.includes(t.id) && (t.needs ?? []).every((f) => this.facts[f]))
      .map((t) => ({ ...t.open!, label: t.label, move: { kind: 'open', id: t.id } as Move }));
    const byes = this.partner.goodbye.map((g) => ({ ...g, move: { kind: 'bye', id: g.id } as Move }));
    if (this.stage === 'wrap') return { ...none, replies: byes, topics };
    return {
      replies: (this.pending?.replies ?? []).map((r) => ({ ...r, move: { kind: 'reply', id: r.id } })),
      asks: this.openAsks().map(({ topic, ask }) => ({ ...ask, move: { kind: 'ask', topic: topic.id, id: ask.id } })),
      topics,
      back: this.visited
        .map((id) => this.find(id))
        .filter((t) => t.id !== this.topic?.id && !!t.back && (this.nextBeat(t) || t.asks.some((a) => this.askOpen(t, a))))
        .map((t) => ({ topic: t.id, label: t.label, move: { kind: 'back', topic: t.id } })),
      byes,
    };
  }

  /** Is this the partner's open question, or is the floor free? */
  get waiting() {
    return !!this.pending;
  }
  get over() {
    return this.stage === 'over';
  }

  // ---------- the partner's side ----------

  start(who: 'them' | 'you'): Turn {
    if (who === 'you') return this.say([]);
    this.stage = 'talk';
    const lines = [this.situation.hello];
    const first = this.situation.topic ? this.topics.find((t) => t.id === this.situation.topic) : undefined;
    if (first && first.beats.length) return this.say([...lines, ...this.enter(first, first.beats[0])]);
    return this.say(lines, { how: 'floor' });
  }

  respond(move: Move): Turn {
    if (this.stage === 'over') return { lines: [], ended: true };
    if (move.kind === 'free') return this.free(move.text);
    if (move.kind !== 'repeat' && move.kind !== 'time') {
      this.turn++;
      this.misses = 0;
    }
    const own = 'text' in move ? move.text : undefined;
    switch (move.kind) {
      case 'repeat':
        this.note(move, undefined, own);
        return { lines: this.last };
      case 'time':
        this.note(move, undefined, own);
        return { lines: [this.pick(this.partner.wait)] };
      case 'greet': {
        const g = this.partner.greet.find((x) => x.id === move.id) ?? this.partner.greet[0];
        this.note(move, g, own);
        this.stage = 'talk';
        const first = this.topics.find((t) => t.id === this.situation.topic && t.start !== 'you');
        if (first?.beats.length) return this.say([this.pick(g.react), ...this.enter(first, first.beats[0])]);
        return this.say([this.pick(g.react)], { how: 'floor' });
      }
      case 'reply': {
        if (this.stage === 'wrap') return this.leave(move.id, move, own);
        const r = this.pending?.replies.find((x) => x.id === move.id);
        if (!r || !this.pending || !this.topic) return this.lost();
        this.note(move, r, own);
        const beat = this.pending;
        this.pending = null;
        Object.assign(this.facts, r.set ?? {});
        if (r.later) this.owed.push({ topic: this.topic, beat, at: this.turn });
        else this.done.add(this.key(this.topic, beat));
        const lines = [this.pick(r.react)];
        const next = r.next ? this.beat(this.topic, r.next) : undefined;
        if (next && this.knows(next)) return this.say([...lines, ...this.enter(this.topic, next)]);
        return this.goOn(lines);
      }
      case 'ask': {
        const t = this.find(move.topic);
        const a = t.asks.find((x) => x.id === move.id);
        if (!a) return this.lost();
        this.note(move, a, own);
        this.done.add(this.key(t, a));
        const lines = [this.pick(a.answer)];
        if (this.stage === 'wrap') this.reopen();
        const next = a.next ? this.beat(t, a.next) : undefined;
        if (next && !this.done.has(this.key(t, next)) && this.knows(next)) {
          this.leaveOpen();
          return this.say([...lines, ...this.enter(t, next)]);
        }
        // The partner's own question is still open: they come round to it again.
        if (this.pending) return this.say(this.pending.again ? [...lines, this.pending.again] : lines, { how: this.pending.again ? 'circle' : undefined });
        this.topic = t;
        this.touch(t);
        if (t.asks.some((x) => this.askOpen(t, x)) && this.rng() < 0.5) return this.say(lines, { how: 'floor' });
        return this.goOn(lines);
      }
      case 'open': {
        const t = this.find(move.id);
        if (!t.open) return this.lost();
        this.note(move, t.open, own);
        if (this.stage === 'wrap') this.reopen();
        this.leaveOpen();
        this.touch(t);
        const lines = [this.pick(t.open.react)];
        const next = t.open.next ? this.beat(t, t.open.next) : undefined;
        if (next && this.knows(next)) return this.say([...lines, ...this.enter(t, next)], { how: 'topic' });
        return this.say(lines, { how: 'floor' });
      }
      case 'back': {
        const t = this.find(move.topic);
        this.note(move, undefined, own);
        this.leaveOpen();
        this.touch(t);
        const owed = this.owed.findIndex((o) => o.topic.id === t.id);
        const next = owed >= 0 ? this.owed.splice(owed, 1)[0].beat : this.nextBeat(t);
        const lines = t.back ? [t.back] : [];
        if (next) return this.say([...lines, ...this.enter(t, next)], { how: 'circle' });
        return this.say(lines, { how: 'circle' });
      }
      case 'bye':
        return this.leave(move.id, move, own);
    }
  }

  /** The learner's own words: work out what they mean, or react the way a person does who did not follow. */
  private free(text: string): Turn {
    const move = this.interpret(text);
    if (move) return { ...this.respond({ ...move, text } as Move), understood: move };
    this.note({ kind: 'free', text }, undefined, text);
    if (this.stage === 'greeting') {
      const g = this.partner.greet[0];
      this.stage = 'talk';
      this.turn++;
      const first = this.topics.find((t) => t.id === this.situation.topic && t.start !== 'you');
      return this.say([this.pick(g.react), ...(first?.beats.length ? this.enter(first, first.beats[0]) : [])]);
    }
    if (++this.misses < 2) return this.lost();
    // Twice in a row: let it go and move on, as people do. The talk never gets stuck.
    this.misses = 0;
    this.turn++;
    if (this.stage === 'wrap') return this.leave(undefined, { kind: 'free', text }, text);
    if (this.pending && this.topic) this.done.add(this.key(this.topic, this.pending));
    this.pending = null;
    return this.goOn([this.pick(this.partner.moveOn)]);
  }

  /** The move a typed line sounds like, or null. */
  interpret(text: string): Move | null {
    if (!normal(text, this.lang)) return null;
    if (asksRepeat(text, this.lang)) return { kind: 'repeat' };
    const o = this.options();
    const c: Candidate<Move>[] = [
      ...o.replies.map((r) => ({ item: r, value: r.move, weight: 1.3, question: false })),
      ...o.asks.map((a) => ({ item: a, value: a.move, weight: a.move.kind === 'ask' && a.move.topic === this.topic?.id ? 1.05 : 0.85, question: true })),
      ...o.topics.map((t) => ({ item: t, value: t.move, weight: 0.85 })),
    ];
    const found = bestMatch(text, c, this.lang);
    if (saysBye(text, this.lang) && (!found || mostlyBye(text, this.lang))) {
      if (this.stage === 'greeting') return found;
      return bestMatch(text, o.byes.map((b) => ({ item: b, value: b.move, weight: 1 })), this.lang) ?? { kind: 'bye', id: this.partner.goodbye[0].id };
    }
    if (found) return found;
    if (buysTime(text, this.lang)) return { kind: 'time' };
    return null;
  }

  // ---------- choosing what comes next ----------

  /** The thread has run out: what would a person do now? */
  private goOn(lines: Line[]): Turn {
    if (this.turn >= this.limit) {
      this.stage = 'wrap';
      return this.say([...lines, this.partner.wrap], { how: 'wrap' });
    }
    const rng = this.rng;
    const same = this.topic && this.nextBeat(this.topic);
    const owed = this.owed.find((o) => this.turn - o.at >= GAP);
    const later = this.laterBeat();
    const fresh = this.topics.filter((t) => t.start !== 'you' && !this.visited.includes(t.id) && t.beats.length && this.knows(t.beats[0]));
    const o = this.options();
    const canLead = this.turn > 1 && (o.topics.length > 0 || o.asks.length > 0) && this.floors < Math.ceil(this.turn / 4);
    const choices: [number, () => Turn][] = [];
    if (owed) choices.push([3, () => {
      this.owed.splice(this.owed.indexOf(owed), 1);
      return this.say([...lines, this.partner.dropped, ...this.enter(owed.topic, owed.beat, true)], { how: 'circle' });
    }]);
    if (later) choices.push([3, () => this.say([...lines, ...this.enter(later.topic, later.beat)], { how: 'circle' })]);
    if (same) choices.push([2.5, () => this.say([...lines, ...this.enter(this.topic!, same)])]);
    if (fresh.length) choices.push([2, () => {
      const t = fresh[Math.floor(rng() * fresh.length)];
      return this.say([...lines, ...this.enter(t, t.beats[0])], { how: 'topic' });
    }]);
    if (canLead) choices.push([1.8, () => {
      this.floors++;
      return this.say([...lines, this.pick(this.partner.floor)], { how: 'floor' });
    }]);
    if (!choices.length) {
      // Nothing left to come back to: sooner than planned, the partner wraps up.
      if (o.topics.length || o.asks.length) return this.say([...lines, this.pick(this.partner.floor)], { how: 'floor' });
      this.stage = 'wrap';
      return this.say([...lines, this.partner.wrap], { how: 'wrap' });
    }
    let r = rng() * choices.reduce((n, [w]) => n + w, 0);
    for (const [w, go] of choices) if ((r -= w) <= 0) return go();
    return choices[choices.length - 1][1]();
  }

  private leave(id: string | undefined, move: Move, own?: string): Turn {
    const g = this.partner.goodbye.find((x) => x.id === id) ?? this.partner.goodbye[0];
    if (move.kind !== 'free') this.note({ kind: 'bye', id: g.id }, g, own);
    // Leaving early: some people have one more thing to say first.
    if (this.stage === 'talk' && this.partner.hold && !this.held && this.turn < this.limit / 2 && (this.owed.length || this.laterBeat())) {
      this.held = true;
      const owed = this.owed.shift();
      const next = owed ?? this.laterBeat();
      this.limit = this.turn + 1;
      this.leaveOpen(false);
      return this.say([this.partner.hold, ...this.enter(next!.topic, next!.beat, !!owed)], { how: 'circle' });
    }
    this.stage = 'over';
    this.pending = null;
    return { ...this.say([this.pick(g.react)]), ended: true };
  }

  private lost(): Turn {
    const lines = [this.pick(this.partner.lost)];
    return { lines, how: 'lost' };
  }

  /** Talking on after the partner began to say goodbye. */
  private reopen() {
    this.stage = 'talk';
    this.limit = this.turn + 3;
  }

  // ---------- small helpers ----------

  private key = (t: Topic, x: { id: string }) => `${t.id}/${x.id}`;
  private find = (id: string) => this.partner.topics.find((t) => t.id === id)!;
  private beat = (t: Topic, id: string) => [...t.beats, ...(t.later ?? [])].find((b) => b.id === id);
  private knows = (b: Beat) => (b.needs ?? []).every((f) => this.facts[f]);
  private askOpen = (t: Topic, a: Ask) => !this.done.has(this.key(t, a));

  private openAsks(): { topic: Topic; ask: Ask }[] {
    const seen = [this.topic, ...this.visited.map((id) => this.find(id)).reverse()].filter((t, i, all): t is Topic => !!t && all.indexOf(t) === i);
    return seen.flatMap((topic) => topic.asks.filter((a) => this.askOpen(topic, a)).map((ask) => ({ topic, ask })));
  }

  /** The next beat of a topic that nothing led into (beats reached only through `next` are not offered here). */
  private nextBeat(t: Topic): Beat | undefined {
    const led = new Set([...t.beats.flatMap((b) => b.replies.map((r) => r.next)), ...t.asks.map((a) => a.next), t.open?.next]);
    return t.beats.find((b, i) => !this.done.has(this.key(t, b)) && b !== this.pending && !this.owed.some((o) => o.beat === b) && this.knows(b) && (!led.has(b.id) || (i === 0 && !this.visited.includes(t.id))));
  }

  private laterBeat(): { topic: Topic; beat: Beat } | undefined {
    for (const t of this.topics)
      for (const b of t.later ?? [])
        if (this.visited.includes(t.id) && t.id !== this.topic?.id && !this.done.has(this.key(t, b)) && this.knows(b) && this.turn - (this.lastTopicAt[t.id] ?? 0) >= GAP) return { topic: t, beat: b };
    return undefined;
  }

  /** The learner moved off an open question: the partner will remember it. */
  private leaveOpen(remember = true) {
    if (this.pending && this.topic && remember) this.owed.push({ topic: this.topic, beat: this.pending, at: this.turn });
    this.pending = null;
  }

  private touch(t: Topic) {
    this.topic = t;
    this.lastTopicAt[t.id] = this.turn;
    if (!this.visited.includes(t.id)) this.visited.push(t.id);
  }

  private enter(t: Topic, b: Beat, again = false): Line[] {
    this.touch(t);
    this.done.add(this.key(t, b));
    this.pending = b.replies.length ? b : null;
    return [again && b.again ? b.again : this.pick(b.say)];
  }

  /** One of several wordings, never the same one twice running. */
  private pick(lines: Line[]): Line {
    if (lines.length < 2) return lines[0];
    let i = Math.floor(this.rng() * lines.length);
    if (i === this.picks.get(lines)) i = (i + 1) % lines.length;
    this.picks.set(lines, i);
    return lines[i];
  }

  private note(move: Move, item?: Say & Partial<Reply>, own?: string) {
    this.log.push({ move, item, own, turn: this.turn });
  }

  private say(lines: Line[], extra: Partial<Turn> = {}): Turn {
    const filled = lines.map((l) => this.fill(l));
    if (filled.length) this.last = filled;
    return { lines: filled, ...extra };
  }

  /** {food} → what the learner ordered, in each language. */
  private fill(l: Line): Line {
    const sub = (s: string | undefined, lang: 'en' | 'ja' | 'ms') => s?.replace(/\{(\w+)\}/g, (m, k: string) => this.facts[k]?.[lang] ?? this.facts[k]?.en ?? m);
    return { en: capital(sub(l.en, 'en')!), ja: sub(l.ja, 'ja'), ms: sub(l.ms, 'ms') };
  }
}

const capital = (s: string) => s.replace(/^\p{Ll}/u, (c) => c.toUpperCase());

// ---------- after the talk ----------

/** The line of the content a goal points at ("<topic>/open", "<topic>/<question>" or "<topic>/<beat>/<reply>"). */
export function goalItem(p: Partner, hit: string): Say | undefined {
  const [topic, a, reply] = hit.split('/');
  const t = p.topics.find((x) => x.id === topic);
  if (!t) return undefined;
  if (reply) return [...t.beats, ...(t.later ?? [])].find((b) => b.id === a)?.replies.find((r) => r.id === reply);
  return a === 'open' ? t.open : t.asks.find((x) => x.id === a);
}

/** The things to try that can happen in this situation (some topics do not come up in every one). */
export function goalsFor(p: Partner, s?: Situation): Goal[] {
  return (p.goals ?? []).filter((g) => g.hits.some((h) => !s?.without?.includes(h.split('/')[0])));
}

export const goalDone = (p: Partner, g: Goal, log: LogEntry[]) => g.hits.some((h) => log.some((e) => e.item && e.item === goalItem(p, h)));

export const SKILLS = ['answer', 'ask', 'topic', 'back', 'check', 'own', 'close'] as const;
export type Skill = (typeof SKILLS)[number];

/** What the learner did to keep the talk going. Counts moves; it does not judge the English. */
export function skillsUsed(log: LogEntry[], ended: boolean): Record<Skill, number> {
  const n = (f: (e: LogEntry) => boolean) => log.filter(f).length;
  return {
    answer: n((e) => e.move.kind === 'reply'),
    ask: n((e) => e.move.kind === 'ask'),
    topic: n((e) => e.move.kind === 'open'),
    back: n((e) => e.move.kind === 'back'),
    check: n((e) => e.move.kind === 'repeat' || e.move.kind === 'time'),
    own: n((e) => !!e.own),
    close: ended && log.some((e) => e.move.kind === 'bye') ? 1 : 0,
  };
}

/** One thing to try next time: the first skill, in this order, that did not come up. */
export const nextSkill = (used: Record<Skill, number>): Skill | undefined => (['ask', 'topic', 'close', 'back', 'own', 'check'] as Skill[]).find((s) => !used[s]);

/** Lines worth another look: the ones that jar with this partner first, then those with a note or a next level up. */
export function review(log: LogEntry[], band: Band, max = 4): { entry: LogEntry; said: string; up: { text: string; lvl: Band } | null }[] {
  const seen = new Set<string>();
  const rows = log
    .filter((e) => e.item && !seen.has(e.item.id) && seen.add(e.item.id))
    .map((entry) => {
      const mine = lineAt(entry.item!.say, band);
      return { entry, said: entry.own ?? mine.text, up: lineAbove(entry.item!.say, mine.lvl) };
    });
  const rank = (r: (typeof rows)[number]) => (r.entry.item!.off ? 0 : r.entry.item!.note ? 1 : r.up ? 2 : 3);
  return rows.filter((r) => rank(r) < 3).sort((a, b) => rank(a) - rank(b)).slice(0, max);
}
